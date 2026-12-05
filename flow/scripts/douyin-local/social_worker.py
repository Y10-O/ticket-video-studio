"""Run one SAU operation in a private directory and a separate Python process."""

import asyncio
import ctypes
import json
import multiprocessing
import os
import subprocess
import sys
from pathlib import Path
from threading import Thread


def account_file(folder, platform):
    return folder / "cookies" / f"{platform}_account.json"


def bind_process_tree():
    # A Windows Job closes the browser and the interactive biliup console when this worker exits.
    if os.name == "nt":
        from ctypes import wintypes as wt

        class Basic(ctypes.Structure):
            _fields_ = [(n, t) for n, t in (
                ("process_time", ctypes.c_int64), ("job_time", ctypes.c_int64), ("flags", wt.DWORD),
                ("minimum", ctypes.c_size_t), ("maximum", ctypes.c_size_t), ("active", wt.DWORD),
                ("affinity", ctypes.c_size_t), ("priority", wt.DWORD), ("scheduling", wt.DWORD))]

        class Limits(ctypes.Structure):
            _fields_ = [("basic", Basic), ("io", ctypes.c_uint64 * 6), ("memory", ctypes.c_size_t * 4)]

        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.CreateJobObjectW.argtypes = [wt.LPVOID, wt.LPCWSTR]
        kernel.CreateJobObjectW.restype = wt.HANDLE
        kernel.SetInformationJobObject.argtypes = [wt.HANDLE, ctypes.c_int, wt.LPVOID, wt.DWORD]
        kernel.AssignProcessToJobObject.argtypes = [wt.HANDLE, wt.HANDLE]
        handle = kernel.CreateJobObjectW(None, None)
        limits = Limits()
        limits.basic.flags = 0x2000  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
        if not (handle and kernel.SetInformationJobObject(handle, 9, ctypes.byref(limits), ctypes.sizeof(limits))
                and kernel.AssignProcessToJobObject(handle, wt.HANDLE(-1))):
            raise ctypes.WinError(ctypes.get_last_error())
    parent = multiprocessing.parent_process()
    if parent:
        def stop_with_parent():
            parent.join()
            os._exit(3)
        Thread(target=stop_with_parent, daemon=True).start()


async def standard_context(context):
    return context


async def dispatch(platform, action, args, folder):
    import conf
    conf.BASE_DIR = folder
    conf.LOCAL_CHROME_HEADLESS = False
    from utils import base_social_media
    base_social_media.set_init_script = standard_context
    import sau_cli

    saved = account_file(folder, platform)
    if platform == "bilibili":
        from uploader.bilibili_uploader import runtime
        runtime.get_biliup_runtime_root = lambda: Path(os.environ.get("AITO_BILIUP_HOME") or
                                                      Path(os.environ["AITO_DOUYIN_DATA"]) / "tools" / "biliup")
        if action == "login":
            binary = runtime.ensure_biliup_binary(force_check=False)
            if os.name != "nt":
                raise RuntimeError("Interactive biliup login requires the Windows desktop launcher")
            return subprocess.run([str(binary), "-u", str(saved), "login"], cwd=folder,
                                  creationflags=subprocess.CREATE_NEW_CONSOLE, close_fds=True).returncode
    if platform == "tiktok":
        from uploader.tk_uploader.main_chrome import TiktokVideo, cookie_auth, get_tiktok_cookie
        if action == "login":
            await get_tiktok_cookie(str(saved))
        elif action == "check":
            state = json.loads(saved.read_text(encoding="utf-8"))
            valid = any(c.get("value") and c.get("name") in ("sessionid", "sessionid_ss")
                        and c.get("domain", "").lstrip(".").split(".")[-2:] == ["tiktok", "com"]
                        for c in state.get("cookies", []))
            return 0 if valid and await cookie_auth(str(saved)) else 1
        else:
            await TiktokVideo(args["title"], args["file"], [], 0, str(saved)).main()
        return 0

    parser = sau_cli.build_parser()
    parsed = parser.parse_args(command_args(platform, action, args))
    return await sau_cli.dispatch(parsed)


def command_args(platform, action, args):
    cli = [platform, action, "--account=account"]
    if platform != "bilibili" and (action.startswith("upload-") or
            (action == "login" and platform not in ("dayu", "xueqiu", "zhihu", "wechat"))):
        cli.append("--headed")
    for name, value in args.items():
        if name == "images":
            cli.extend(["--images", *value])
        else:
            cli.append(f"--{name}={value}")
    return cli


def entry(platform, action, args, directory):
    folder = Path(directory)
    os.chdir(folder)
    sys.path.insert(0, os.environ["AITO_SAU_ROOT"])
    bind_process_tree()
    # SAU can print QR codes, account identifiers and full tool receipts. Keep them out of service logs.
    with open(os.devnull, "w", encoding="utf-8") as sink:
        sys.stdout = sys.stderr = sink
        try:
            code = asyncio.run(dispatch(platform, action, args, folder))
        except BaseException:
            code = 2
    raise SystemExit(code or 0)


def invoke(platform, action, args, folder, timeout):
    proc = multiprocessing.get_context("spawn").Process(target=entry, args=(platform, action, args, str(folder)))
    proc.start()
    try:
        proc.join(timeout)
        if proc.is_alive():
            raise TimeoutError(action)
        return proc.exitcode
    finally:
        if proc.is_alive():
            proc.terminate()
            proc.join()
        proc.close()
