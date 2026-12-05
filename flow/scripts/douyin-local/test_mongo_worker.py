"""Offline scheduling tests for the MongoDB-backed browser executor."""

import io
from pathlib import Path
import tempfile
import time
import unittest
from unittest.mock import patch
from uuid import uuid4

from flask import abort

from mongo_worker import make_remote_app


class ScheduleStore:
    def __init__(self, root):
        self.root = Path(root)
        self.jobs = {}
        self.due = set()

    def call(self, operation, **data):
        if operation == "platform":
            return {"platform": "douyin"}
        if operation == "schedule-status":
            return {"exists": data["id"] in self.jobs}
        if operation == "schedule":
            self.jobs[data["id"]] = data
            return {"id": data["id"]}
        if operation == "due":
            return {"ids": list(self.due)}
        job = self.jobs[data["id"]]
        if operation == "claim-schedule":
            assert data["mediaReady"]
            return {**job, "ticket": "fixture-ticket", "session": "{}"}
        if operation == "cancel-schedule":
            if job["owner"] != data["owner"]:
                abort(404)
            self.due.discard(data["id"])
            return {}
        raise AssertionError(operation)


class ScheduledPublishTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.store = ScheduleStore(folder.name)
        self.uploaded = []

        async def publish(_job, **fields):
            self.uploaded.append((fields["title"], fields["video"].read_bytes()))

        self.app = make_remote_app(self.store, publish, lambda auth: auth)
        self.client = self.app.test_client()

    def upload(self, account, job, at, *, preview=False):
        path = "scheduled-product-videos" if preview else "scheduled-videos"
        data = {"title": "Scheduled clip", "scheduledAt": str(at), "video": (io.BytesIO(b"test"), "test.mp4")}
        if preview:
            data.update(productLink="https://www.douyin.com/example", productTitle="Test", intent="preview")
        return self.request(f"/accounts/{account}/{path}/{job}", data=data)

    def request(self, route, owner="owner", **kwargs):
        return self.client.post(route, base_url="http://127.0.0.1:3086",
                                headers={"Origin": "http://127.0.0.1:6061", "Authorization": owner}, **kwargs)

    def test_durable_media_waits_until_claim_and_can_be_retried(self):
        account, job = str(uuid4()), str(uuid4())
        at = int(time.time()) + 90
        self.assertEqual(self.upload(account, job, at).status_code, 202)
        self.assertEqual(self.upload(account, job, at).status_code, 202)
        self.assertFalse(self.uploaded)
        media = self.store.root / "scheduled-media" / job / "video.mp4"
        self.assertEqual(media.read_bytes(), b"test")
        self.store.due.add(job)

        class RunInline:
            def __init__(self, *, target, daemon):
                self.target = target

            def start(self):
                self.target()

        with patch("mongo_worker.Thread", RunInline), patch("mongo_worker.sleep", side_effect=InterruptedError):
            with self.assertRaises(InterruptedError):
                self.app.start_scheduler()

        self.assertEqual(self.uploaded, [("Scheduled clip", b"test")])
        self.assertFalse(media.exists())
        self.assertEqual(self.upload(account, job, at).status_code, 200)

    def test_cancel_keeps_media_until_authenticated_and_rejects_scheduled_preview(self):
        account, job = str(uuid4()), str(uuid4())
        at = int(time.time()) + 90
        self.assertEqual(self.upload(account, job, at, preview=True).status_code, 400)
        self.assertEqual(self.request(f'/accounts/{account}/videos/{job}', data={'scheduledAt': at}).status_code, 400)
        self.assertEqual(self.upload(account, job, at).status_code, 202)
        route = f"/jobs/{job}/cancel-schedule"
        self.assertEqual(self.request(route, owner="other").status_code, 404)
        self.assertTrue((self.store.root / "scheduled-media" / job).exists())
        self.assertEqual(self.request(route).status_code, 204)
        self.assertFalse((self.store.root / "scheduled-media" / job).exists())
