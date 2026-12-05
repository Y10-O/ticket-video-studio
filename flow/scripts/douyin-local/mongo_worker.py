"""Browser executor. Durable state and credentials belong to the local main API."""

import asyncio
import json
import os
import shutil
from pathlib import Path
from threading import Thread, Lock
from time import sleep, time
from uuid import UUID

import requests
from flask import Flask, abort, g, jsonify, request
from werkzeug.exceptions import HTTPException

from product import parse_product
from tickets import parse_ticket
from account_videos import register_account_videos
from publish_history import find_work, read_creator_list
from social import CHANNELS, form_schema, job_folder, make_post, run_social


class MainStore:
    def __init__(self, root, token):
        self.root = Path(root).resolve()
        self.media = self.root / "uploads"
        self.media.mkdir(parents=True, exist_ok=True)
        self.token = token
        self.api_port = int(os.environ.get("AITO_SOURCE_SERVER_PORT", "3002"))

    def call(self, op, **body):
        with requests.Session() as client:
            client.trust_env = False
            try:
                response = client.post(f"http://127.0.0.1:{self.api_port}/local-channels/executor/" + op,
                                       headers={"x-local-executor": self.token}, json=body,
                                       allow_redirects=False, timeout=20)
                data = response.json()
            except (requests.RequestException, ValueError):
                abort(503)
        if not response.ok or data.get("code") != 0:
            abort(response.status_code if 400 <= response.status_code < 600 else 409)
        return data["data"]

    async def reconcile(self, jid, owner=None, page=None, ticket=None):
        row = self.call("lookup", id=jid, owner=owner) if owner else self.call(
            "worker-lookup", id=jid, ticket=ticket)
        try:
            lookup = find_work(page, row) if page is not None else read_creator_list(row)
            result, match = await asyncio.wait_for(lookup, timeout=45)
        except Exception:
            result, match = "unavailable", None
        return self.call("receipt", id=jid, ticket=row["ticket"], previous=row["work_id"],
                         result=result, match=match)["result"]




class BrowserJob:
    def __init__(self, store, task):
        self.store, self.id, self.account, self.ticket = store, task["id"], task["account"], task["ticket"]

    def step(self, action, **data):
        return self.store.call("step", id=self.id, ticket=self.ticket, action=action, **data)

    def state(self):
        return self.step("inspect")["state"]

    def product(self):
        return self.step("inspect")["product"]

    def update_product(self, stage, observed):
        self.step("product", stage=stage, observed=observed)

    def set_state(self, state):
        self.step("state", state=state)

    def begin_submit(self, product_text=None):
        self.step("submit", observed=product_text)

    def expire(self):
        self.step("expire")

    def save_session(self, state):
        self.step("bind", session=state)

    def bind_douyin(self, state, uid, nickname):
        self.step("bind", session=state, uid=uid, nickname=nickname)

    def submitted(self, state):
        self.step("submitted", session=state)

    def fail(self):
        self.step("fail")


def make_remote_app(store, browser, authenticate, social_runner=run_social):
    from server import ORIGINS, PORT, VIDEO_TYPES
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 2 * 1024**3
    checking = Lock()
    schedule_lock = Lock()
    scheduled_media = store.root / 'scheduled-media'
    register_account_videos(app, store)

    @app.before_request
    def authorize():
        if request.host != f"127.0.0.1:{PORT}" or request.headers.get("Origin") not in ORIGINS:
            abort(403)
        if request.method == "OPTIONS":
            return "", 204
        g.owner = authenticate(request.headers.get("Authorization", ""))

    @app.after_request
    def cors(response):
        if request.headers.get("Origin") in ORIGINS:
            response.headers.update({"Access-Control-Allow-Origin": request.headers["Origin"], "Vary": "Origin",
                "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS"})
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(HTTPException)
    def error(exc):
        return jsonify(error=exc.code), exc.code

    def start(job, run, cleanup=None):
        def work():
            try:
                asyncio.run(run())
            except Exception as exc:
                app.logger.warning("Local job %s stopped (%s)", job.id, type(exc).__name__)
                job.fail()
            finally:
                if cleanup:
                    cleanup()
        try:
            Thread(target=work, daemon=True).start()
        except RuntimeError:
            job.fail()
            if cleanup:
                cleanup()
            raise

    @app.get("/social/<platform>/forms")
    def forms(platform):
        if platform not in CHANNELS:
            abort(404)
        return jsonify({mode:form_schema(platform,mode) for mode in CHANNELS[platform]["modes"]})

    @app.post("/login")
    def login():
        data=request.get_json()
        if not isinstance(data,dict):
            abort(400)
        platform=data.get("platform","douyin")
        if not isinstance(platform,str) or platform not in CHANNELS:
            abort(400)
        task=store.call("start",owner=g.owner,kind="login",platform=platform,account=data.get("account"),alias=data.get("alias"))
        if not task["existing"]:
            job=BrowserJob(store,task)
            start(job, lambda: browser(job) if platform=="douyin" else social_runner(job,platform,saved=task["session"]))
        return jsonify(id=task["id"]),202

    @app.delete("/accounts/<uuid:aid>")
    def remove(aid):
        store.call("remove",owner=g.owner,account=str(aid))
        return "",204

    @app.post("/jobs/<uuid:jid>/confirm")
    def confirm(jid):
        store.call("confirm",owner=g.owner,id=str(jid))
        return "",204

    @app.post("/jobs/<uuid:jid>/product-review")
    def review(jid):
        data=request.get_json()
        if not isinstance(data,dict):
            abort(400)
        store.call("review",owner=g.owner,id=str(jid),action=data.get("action"),workUrl=data.get("workUrl"))
        return "",204

    @app.post("/publish-history/<uuid:jid>/check")
    def check(jid):
        if not checking.acquire(blocking=False):
            abort(409)
        try:
            return jsonify(result=asyncio.run(store.reconcile(str(jid),owner=g.owner)))
        finally:
            checking.release()

    def read_post(platform, mode, route, folder):
        if route == 'social':
            spec = make_post(platform, mode, folder)
            return {'title': spec['args']['title'], 'post': spec}
        title = request.form.get('title', '').strip()
        description = request.form.get('description', '').strip()
        video = request.files.get('video')
        extension = Path(video.filename or '').suffix.lower() if video else ''
        if not 1 <= len(title) <= 30 or len(description) > 2000 or extension not in VIDEO_TYPES:
            abort(400)
        path = folder / ('video' + extension)
        video.save(path)
        if not path.stat().st_size:
            abort(400)
        return {'title': title, 'video': str(path), 'description': description}

    def launch(task, platform, folder, payload):
        job = BrowserJob(store, task)
        if 'post' in payload:
            run = lambda: social_runner(job, platform, saved=task['session'], post=payload['post'])
        else:
            run = lambda: browser(job, session=task['session'], video=Path(payload['video']),
                                  title=payload['title'], description=payload['description'])
        start(job, run, lambda: shutil.rmtree(folder, ignore_errors=True))

    @app.post('/jobs/<uuid:jid>/cancel-schedule')
    def cancel_schedule(jid):
        store.call('cancel-schedule', owner=g.owner, id=str(jid))
        with schedule_lock:
            shutil.rmtree(scheduled_media / str(jid), ignore_errors=True)
        return '', 204

    def dispatch_scheduled():
        while True:
            try:
                for jid in store.call('due')['ids']:
                    folder = scheduled_media / str(UUID(jid))
                    try:
                        payload = json.loads((folder / 'payload.json').read_text(encoding='utf-8'))
                    except (OSError, ValueError):
                        payload = None
                    try:
                        task = store.call('claim-schedule', id=jid, mediaReady=payload is not None)
                    except HTTPException as exc:
                        if exc.code in (404, 409):
                            continue
                        raise
                    if 'ticket' in task:
                        launch(task, payload['platform'], folder, payload)
                    elif task['state'] in ('failed', 'canceled'):
                        shutil.rmtree(folder, ignore_errors=True)
            except Exception as exc:
                app.logger.warning('Scheduled publish check stopped (%s)', type(exc).__name__)
            sleep(5)

    app.start_scheduler = lambda: Thread(target=dispatch_scheduled, daemon=True).start()

    @app.post("/accounts/<uuid:aid>/posts/<uuid:jid>/<mode>",defaults={"route":"social"})
    @app.post("/accounts/<uuid:aid>/videos/<uuid:jid>",defaults={"mode":"video","route":"video"})
    @app.post("/accounts/<uuid:aid>/product-videos/<uuid:jid>",defaults={"mode":"video","route":"product"})
    @app.post('/accounts/<uuid:aid>/scheduled-posts/<uuid:jid>/<mode>', defaults={'route': 'social', 'scheduled': True})
    @app.post('/accounts/<uuid:aid>/scheduled-videos/<uuid:jid>', defaults={'mode': 'video', 'route': 'video', 'scheduled': True})
    @app.post('/accounts/<uuid:aid>/scheduled-product-videos/<uuid:jid>', defaults={'mode': 'video', 'route': 'product', 'scheduled': True})
    @app.post('/accounts/<uuid:aid>/ticket-videos/<uuid:jid>', defaults={'mode': 'video', 'route': 'ticket'})
    @app.post('/accounts/<uuid:aid>/scheduled-ticket-videos/<uuid:jid>', defaults={'mode': 'video', 'route': 'ticket', 'scheduled': True})
    def publish(aid, jid, mode, route, scheduled=False):
        account, job_id = str(aid), str(jid)
        platform=store.call("platform",owner=g.owner,account=account)["platform"]
        if mode not in CHANNELS[platform]["modes"] or ((platform=="douyin" and mode=="video") != (route!="social")):
            abort(400)
        product=None
        if route != "ticket" and "ticket" in request.form:
            abort(400)
        if route in ("ticket", "product"):
            try:
                if route == "ticket":
                    if any(key in request.form for key in ("productLink", "productTitle")) or len(request.form.getlist("ticket")) != 1:
                        abort(400)
                    product = parse_ticket(json.loads(request.form["ticket"]))
                else:
                    product=parse_product(request.form.get("productLink",""),request.form.get("productTitle",""))
            except ValueError:
                abort(400)
            intent=request.form.get("intent", None if route == "ticket" else "publish")
            if intent not in ("publish","preview"):
                abort(400)
            product["preview"]=int(intent=="preview")
        elif any(k in request.form for k in ("productTitle","productLink","intent")):
            abort(400)
        scheduled_at = request.form.get('scheduledAt')
        if scheduled_at is not None and not scheduled:
            abort(400)
        if scheduled:
            if scheduled_at is None or not scheduled_at.isascii() or not scheduled_at.isdecimal() or len(scheduled_at) > 12 or (product and product['preview']):
                abort(400)
            at = int(scheduled_at)
            folder = scheduled_media / job_id
            with schedule_lock:
                saved = folder / 'payload.json'
                if saved.exists():
                    payload = json.loads(saved.read_text(encoding='utf-8'))
                    if payload['account'] != account or payload['owner'] != g.owner or payload['at'] != at or payload['product'] != product:
                        abort(409)
                else:
                    if store.call('schedule-status', owner=g.owner, id=job_id, account=account, at=at, product=product)['exists']:
                        return jsonify(id=job_id), 200
                    if at <= int(time()):
                        abort(400)
                    shutil.rmtree(folder, ignore_errors=True)
                    folder.mkdir(parents=True)
                    try:
                        payload = read_post(platform, mode, route, folder)
                        payload.update(platform=platform, account=account, owner=g.owner, at=at, product=product)
                        saved.write_text(json.dumps(payload), encoding='utf-8')
                    except Exception:
                        shutil.rmtree(folder, ignore_errors=True)
                        raise
                try:
                    store.call('schedule', owner=g.owner, id=job_id, account=account, kind=mode,
                               platform=platform, product=product, title=payload['title'], at=at)
                except HTTPException as exc:
                    if exc.code in (400, 404):
                        shutil.rmtree(folder, ignore_errors=True)
                    raise
            return jsonify(id=job_id), 202

        task=store.call('start',id=job_id,owner=g.owner,account=account,kind=mode,platform=platform,product=product)
        if task['existing']:
            return jsonify(id=job_id), 200
        job = BrowserJob(store, task)
        folder = job_folder(job)
        try:
            folder.mkdir(parents=True)
            payload = read_post(platform, mode, route, folder)
            job.step('title', title=payload['title'])
            launch(task, platform, folder, payload)
        except Exception:
            job.fail()
            shutil.rmtree(folder, ignore_errors=True)
            raise
        return jsonify(id=job_id), 202
    return app
