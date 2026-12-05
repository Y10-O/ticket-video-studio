"""Connect the upstream dy listener to the shop when a compatible local feed is available."""
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from threading import BoundedSemaphore
from urllib.request import Request, urlopen

from .upstream import UPSTREAM
from luna.infra.config import Config
from luna.platforms import dy

DESK = "http://127.0.0.1:18660"

class EventSink:
    def __init__(self):
        self.workers = ThreadPoolExecutor(max_workers=6)
        self.available = BoundedSemaphore(6)

    def process_data(self, data, kind):
        if kind != "comment" or not self.available.acquire(blocking=False):
            return
        self.workers.submit(self._send, data)

    def _send(self, data):
        try:
            self._forward(data)
        except (OSError, ValueError, KeyError) as exc:
            print(f"导播台未接收此条弹幕：{exc}", flush=True)
        finally:
            self.available.release()

    def _forward(self, data):
        # A new desk process issues a fresh local token.
        with urlopen(DESK + "/api/pair", timeout=3) as response:
            token = json.load(response)["key"]
        body = json.dumps({"type":"comment","data":data}).encode()
        req = Request(DESK + "/send",data=body,headers={"Content-Type":"application/json","X-Studio-Key":token})
        with urlopen(req, timeout=90) as response:
            print(json.load(response)["message"], flush=True)

    def close(self):
        self.workers.shutdown(wait=True, cancel_futures=True)

class ListenerLifetime:
    def join(self):
        # The stock listener normally joins the scheduler here. This adapter has no scheduler.
        pass

def main():
    os.chdir(UPSTREAM)
    config = Config(str(UPSTREAM / "config.json"))
    print("等待 AI-Vtuber 兼容弹幕源 ws://127.0.0.1:8888，Ctrl+C 退出", flush=True)
    sink = EventSink()
    try:
        while True:
            dy.start_listen(config, None, sink, "dy", ListenerLifetime())
            time.sleep(3)
    finally:
        sink.close()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
