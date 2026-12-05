import json
from threading import Event, Thread
import unittest
from unittest.mock import Mock, patch

from websockets.sync.server import serve
from studio.upstream_input import dy, Config, UPSTREAM, EventSink, ListenerLifetime
from studio.upstream import narration_segments

class UpstreamTests(unittest.TestCase):
    def test_new_product_question_gets_through_while_chat_is_generating(self):
        sink = EventSink()
        entered, release, answered = Event(), Event(), Event()
        def forward(data):
            if data["content"] == "闲聊":
                entered.set()
                release.wait(2)
            else:
                answered.set()
        try:
            with patch.object(sink, "_forward", side_effect=forward):
                sink.process_data({"content":"闲聊"}, "comment")
                self.assertTrue(entered.wait(1))
                sink.process_data({"content":"多少钱"}, "comment")
                self.assertTrue(answered.wait(1))
        finally:
            release.set()
            sink.close()

    def test_native_douyin_websocket_message(self):
        def publish(connection):
            data=json.dumps({"User":{"Nickname":"小夏"},"Content":"这款多大？"},ensure_ascii=False)
            connection.send(json.dumps({"Type":1,"Data":data}))
            connection.close()
        sink=Mock()
        config=Config(str(UPSTREAM/"config.json"))
        with serve(publish,"127.0.0.1",0) as server:
            background=Thread(target=server.serve_forever,daemon=True)
            background.start()
            address=f"ws://127.0.0.1:{server.socket.getsockname()[1]}"
            original=dy.websocket.WebSocketApp
            with patch.object(dy.websocket,"WebSocketApp",side_effect=lambda _url,**kw:original(address,**kw)):
                dy.start_listen(config,None,sink,"dy",ListenerLifetime())
            server.shutdown()
        sink.process_data.assert_called_once_with({"platform":"dy","username":"小夏","content":"这款多大？"},"comment")

    def test_upstream_splits_long_narration(self):
        lines=narration_segments(("欢迎来到我们今天的商品介绍直播间。我们接下来会介绍两种不同容量的杯子。",))
        self.assertEqual(len(lines),2)
