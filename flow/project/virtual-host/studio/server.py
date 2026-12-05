import hmac
import os
import secrets
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import badminton, catalog, tickets, workroom
from .session import Show
from .voice import DesktopVoice
from .upstream import UPSTREAM, SendMessage

WEB = Path(__file__).parent / "web"

class Control(BaseModel):
    action: str
    mode: str = "operator"

class Choice(BaseModel):
    id: str = Field(min_length=1, max_length=80)

def create_app(voice=None, path=catalog.CATALOG, token=None, source_catalog=None, drawing_desk=False, matrix_host=None):
    token = token or secrets.token_urlsafe(32)
    origin = source_catalog or path
    ticket_rehearsal = origin in (badminton.CATALOG, tickets.CATALOG)

    @asynccontextmanager
    async def lifespan(app):
        app.state.show = Show(None if drawing_desk else catalog.read(path), voice or DesktopVoice(), path,
                              sketchbook=workroom.Sketchbook(host_name=matrix_host or "晓伊") if drawing_desk else None)
        try:
            if matrix_host:
                app.state.show.matrix_host = matrix_host
            if drawing_desk:
                app.state.show.control("start", "rehearsal")
            yield
        finally:
            app.state.show.close()

    app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost","127.0.0.1","testserver"])

    @app.middleware("http")
    async def local_access(request: Request, call_next):
        if request.method not in ("GET","HEAD"):
            if not hmac.compare_digest(request.headers.get("x-studio-key","").encode(), token.encode()):
                return JSONResponse({"detail":"连接码无效，请从本机导播台重新复制"}, status_code=403)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(ValueError)
    async def bad_input(request, exc):
        return JSONResponse({"detail":str(exc)},status_code=400)

    @app.get("/")
    def dashboard():
        return FileResponse(WEB / "index.html")

    @app.get("/stage")
    def stage():
        if drawing_desk:
            return FileResponse(WEB / "workroom.html")
        return FileResponse(WEB / ("badminton.html" if ticket_rehearsal else "stage.html"))

    @app.get("/api/pair")
    def pair(request: Request):
        if request.headers.get("sec-fetch-site") == "cross-site":
            raise HTTPException(403)
        return {"key":token}

    @app.get("/api/state")
    def state():
        show = app.state.show
        state = show.snapshot()
        if hasattr(show, "matrix_host"):
            state["hostName"] = show.matrix_host
        return state

    @app.get("/api/catalog")
    def products():
        with app.state.show.cond:
            return app.state.show.products

    @app.post("/api/catalog")
    def update(rows: list[dict]):
        if drawing_desk:
            raise HTTPException(403, "纯聊天工位不使用商品资料")
        if ticket_rehearsal:
            raise HTTPException(403, "此排练使用独立的示例赛事资料")
        app.state.show.replace_products(rows)
        return {"ok":True}

    @app.post("/api/control")
    def control(cmd: Control):
        app.state.show.control(cmd.action, cmd.mode)
        return {"ok":True}

    @app.post("/api/select")
    def select(choice: Choice):
        app.state.show.select(choice.id)
        return {"ok":True}

    @app.post("/api/tickets/work")
    def select_work(work: dict[str, str]):
        if origin != tickets.CATALOG:
            raise HTTPException(404)
        show = app.state.show
        ident = tickets.lookup_work(show.products, work.get("url", ""))
        show.select(ident)
        return {"id":ident}

    @app.post("/api/approve")
    def approve(choice: Choice):
        app.state.show.approve(choice.id)
        return {"ok":True}

    @app.post("/send")
    def upstream_event(msg: SendMessage):
        if msg.type != "comment":
            return {"code":200,"message":"已忽略非弹幕事件"}
        data = msg.data
        if (drawing_desk or ticket_rehearsal) and data.get("platform") != "local":
            raise HTTPException(403, "本地排练只接收测试弹幕")
        content = data.get("content")
        if not isinstance(content, str):
            raise ValueError("缺少弹幕文本")
        source = "测试" if data.get("platform") == "local" else "抖音弹幕"
        result = app.state.show.comment(content, str(data.get("username","观众"))[:40],
                                        str(data.get("event_id",""))[:128], source)
        return {"code":200, "message":result}

    app.mount("/ui", StaticFiles(directory=WEB), name="ui")
    app.mount("/vendor", StaticFiles(directory=WEB.parent / "vendor"), name="vendor")
    app.mount("/live2d", StaticFiles(directory=UPSTREAM / "Live2D"), name="live2d")
    return app

if __name__ == "__main__":
    import argparse
    import uvicorn
    parser = argparse.ArgumentParser()
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--badminton", action="store_true")
    modes.add_argument("--tickets", action="store_true")
    modes.add_argument("--workroom", action="store_true")
    args = parser.parse_args()
    path = tickets.CATALOG if args.tickets else badminton.CATALOG if args.badminton else catalog.CATALOG
    uvicorn.run(create_app(path=path, drawing_desk=args.workroom),
                host="127.0.0.1", port=int(os.getenv("SHOP_PORT","18660")), access_log=False)
