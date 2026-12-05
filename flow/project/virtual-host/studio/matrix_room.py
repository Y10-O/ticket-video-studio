"""Run an isolated loopback stage. Each launch is scoped to one MongoDB session."""
import argparse
import hashlib
import hmac
import json
import os
import socket
import sys
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from uuid import UUID

import uvicorn
from fastapi import HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse, RedirectResponse

from . import badminton, catalog, tickets
from .matrix_obs import Obs, obs_password
from .server import create_app
from .voice import DesktopVoice
from websocket import create_connection, WebSocketTimeoutException


def ticket(key, role):
    return hmac.new(key.encode(), role.encode(), hashlib.sha256).hexdigest()


def write_json(path, value):
    temporary = path.with_suffix(".new")
    temporary.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")
    deadline = time.monotonic() + 3
    while True:
        try:
            os.replace(temporary, path)
            return
        except PermissionError as exc:
            # Windows can deny replacement while another process is reading the last heartbeat.
            if getattr(exc, "winerror", None) not in (5, 32, 33) or time.monotonic() >= deadline:
                raise
            time.sleep(.05)


class StageVoice(DesktopVoice):
    """Expose the current WAV to this room's browser source without desktop playback."""
    current = None

    def play(self, path):
        self.current = Path(path)

    def stop(self):
        self.current = None


def room_app(setup, folder):
    scene = setup["catalog"]
    drawing_desk = scene == "workroom"
    origin = None
    local_catalog = folder / "catalog.json"
    if not drawing_desk:
        origin = {"products": catalog.CATALOG, "tickets": tickets.CATALOG, "badminton": badminton.CATALOG}[scene]
        if not local_catalog.exists():
            local_catalog.write_bytes(origin.read_bytes())
    voice_settings = json.loads((catalog.ROOT / "resources" / "voice.json").read_text(encoding="utf-8-sig"))
    selected = setup.get("voice")
    if selected == "windows":
        voice_settings["engine"] = "windows"
    elif selected and selected.startswith("kokoro:"):
        voice_settings.update(engine="kokoro", speaker_id=int(selected.split(":", 1)[1]))
    elif selected:
        voice_settings.update(engine="edge-tts", voice=selected)
    voice = StageVoice(directory=folder / "speech" if drawing_desk else None, settings=voice_settings)
    key = setup["key"]
    app = create_app(voice, local_catalog, token=ticket(key, "desk"), source_catalog=origin,
                     drawing_desk=drawing_desk, matrix_host=setup["hostName"])
    cookie = "studio_" + setup["session"]
    roles = {role: ticket(key, role) for role in ("preview", "output", "desk")}

    @app.middleware("http")
    async def authorize(request: Request, call_next):
        path = request.url.path
        role = next((name for name, secret in roles.items()
                     if hmac.compare_digest(request.cookies.get(cookie + "_" + name, ""), secret)), None)
        # A desk can have a silent preview open in another tab. Grant the strongest role.
        if hmac.compare_digest(request.cookies.get(cookie + "_desk", ""), roles["desk"]):
            role = "desk"
        if not path.startswith("/enter/"):
            readable = path in ("/stage", "/api/state", "/audio") or path.startswith(("/ui/", "/live2d/", "/vendor/"))
            if not role or (role != "desk" and (not readable or request.method not in ("GET", "HEAD"))):
                if path in ("/", "/stage") and request.method == "GET" and "text/html" in request.headers.get("accept", ""):
                    return PlainTextResponse("请回到 AiToEarn「矩阵直播」，从当前账号卡片重新打开舞台或导播台。"
                                             "如果本场已结束，请先点击「预热直播」。", status_code=403,
                                             headers={"Cache-Control": "no-store"})
                return JSONResponse({"detail": "Access denied"}, status_code=403)
        response = await call_next(request)
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/enter/{token}/{role}")
    def enter(token: str, role: str):
        if role not in roles or not hmac.compare_digest(token, roles[role]):
            raise HTTPException(403)
        target = {"preview": "/stage", "output": "/stage?audio=1", "desk": "/"}[role]
        response = RedirectResponse(target, status_code=303)
        # The dashboard may be on localhost while the top-level stage opens on 127.0.0.1.
        response.set_cookie(cookie + "_" + role, token, httponly=True, samesite="lax")
        return response

    @app.get("/audio")
    def audio_clip(start: float):
        show = app.state.show
        with show.cond:
            if not voice.current or not show.playing or show.playing.get("start") != start:
                raise HTTPException(404)
            return FileResponse(voice.current, media_type="audio/wav")

    return app


def oba_port(settings, account):
    try:
        ports = json.loads(settings.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return None
    if not isinstance(ports, dict):
        return None
    port = ports.get(account)
    if type(port) is int and 0 < port < 65536 and list(ports.values()).count(port) == 1:
        return port
    return None


def read_oba(folder, account, show, stopping, *, port_override=None):
    """OBA frames carry no account ID. Only use the account's unique local port."""
    settings = folder.parent / "oba.json"
    while not stopping.is_set():
        port = port_override if port_override is not None else oba_port(settings, account)
        if port is None:
            return
        try:
            ws = create_connection(f"ws://127.0.0.1:{port}", timeout=2, http_no_proxy=["127.0.0.1"])
            try:
                while not stopping.is_set():
                    try:
                        raw = ws.recv()
                    except WebSocketTimeoutException:
                        if port_override is None and oba_port(settings, account) != port:
                            break
                        continue
                    if not raw or stopping.is_set() or (port_override is None and oba_port(settings, account) != port):
                        break
                    try:
                        event = json.loads(raw)
                        if isinstance(event, dict) and event.get("msg_type") == "comment" and isinstance(event.get("content"), str):
                            show.comment(event["content"][:300], str(event.get("nick_name") or "观众")[:40],
                                         str(event.get("msg_id") or "")[:128], "抖音弹幕")
                    except (TypeError, ValueError):
                        continue
            finally:
                ws.close()
        except Exception:
            # OBA may be restarted while this room remains on air.
            pass
        stopping.wait(3)


@contextmanager
def exclusive(path):
    import msvcrt
    with path.open("a+b") as handle:
        handle.seek(0)
        if not handle.read(1):
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
        try:
            yield
        finally:
            handle.seek(0)
            msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)


def run(folder, recover=False):
    setup = json.loads((folder / "setup.json").read_text(encoding="utf-8"))
    port = None
    def report(state, detail=""):
        write_json(folder / "report.json", {"state": state, "detail": detail, "at": time.time(), **({"port": port} if port else {})})

    obs = None
    server = None
    marker = folder / "obs-output.json"
    stopping = threading.Event()
    try:
        if recover or (folder / "stop").exists():
            return
        if setup["catalog"] == "workroom" and setup.get("mode") != "rehearsal":
            report("failed", "workroomRehearsalOnly")
            return
        app = room_app(setup, folder)
        listener = socket.socket()
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
        server = uvicorn.Server(uvicorn.Config(app, access_log=False, log_level="warning"))
        thread = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
        thread.start()
        deadline = time.monotonic() + 25
        while not server.started:
            if not thread.is_alive() or time.monotonic() > deadline:
                raise RuntimeError("stageStartup")
            time.sleep(.05)
        if setup["catalog"] != "workroom":
            app.state.show.control("start", "operator")
        if setup["catalog"] in ("products", "workroom") and ("obaPort" not in setup or setup["obaPort"]):
            options = {"port_override": setup["obaPort"]} if setup.get("obaPort") else {}
            threading.Thread(target=read_oba, args=(folder, setup["account"], app.state.show, stopping),
                             kwargs=options, daemon=True).start()
        if setup["mode"] == "stream":
            outputs = json.loads((folder.parent / "obs.json").read_text(encoding="utf-8-sig"))
            binding = outputs[setup["account"]]
            obs_port = binding["port"]
            if sum(item["port"] == obs_port for item in outputs.values()) != 1:
                raise ValueError("Duplicate OBS binding")
            obs = Obs(obs_port, obs_password(obs_port))
            url = f"http://127.0.0.1:{port}/enter/{ticket(setup['key'], 'output')}/output"
            name = obs.prepare(url)
            if (folder / "stop").exists():
                return
            write_json(marker, {"port": obs_port, "source": name, "url": url})
            obs.call("StartStream")
        last_bytes, last_progress = 0, time.monotonic()
        while not (folder / "stop").exists():
            if not thread.is_alive():
                raise RuntimeError("stageExited")
            if obs:
                status = obs.call("GetStreamStatus")
                if status["outputActive"] and status["outputBytes"] > last_bytes:
                    last_bytes, last_progress = status["outputBytes"], time.monotonic()
                    report("ready")
                elif time.monotonic() - last_progress > 15:
                    raise RuntimeError("outputStalled")
            else:
                report("ready")
            time.sleep(.6)
    except Exception:
        if not marker.exists():
            report("failed", "stageOrOutputSetup")
            return
    finally:
        stopping.set()
        if server:
            server.should_exit = True
        if obs:
            obs.close()
        if marker.exists():
            try:
                selected = json.loads(marker.read_text(encoding="utf-8"))
                outputs = json.loads((folder.parent / "obs.json").read_text(encoding="utf-8-sig"))
                binding = outputs[setup["account"]]
                if selected["port"] != binding["port"] or sum(item["port"] == selected["port"] for item in outputs.values()) != 1:
                    raise ValueError("Binding changed")
                control = Obs(binding["port"], obs_password(binding["port"]))
                try:
                    if control.call("GetStreamStatus")["outputActive"]:
                        if not control.owns(selected["source"], selected["url"]):
                            raise ValueError("Output ownership changed")
                        control.call("StopStream")
                        for _ in range(25):
                            if not control.call("GetStreamStatus")["outputActive"]:
                                break
                            time.sleep(.2)
                        else:
                            raise RuntimeError("OBS did not stop")
                finally:
                    control.close()
                report("verify", "verifyPlatform")
            except Exception:
                report("unknown", "checkObs")
        elif (folder / "stop").exists() or recover:
            report("stopped")
    if not marker.exists():
        report("stopped")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("session", type=UUID)
    parser.add_argument("--recover", action="store_true")
    args = parser.parse_args()
    root = catalog.ROOT / "runtime" / "live" / str(args.session)
    try:
        with exclusive(root / "process.lock"):
            run(root, args.recover)
    except OSError:
        sys.exit(1)
