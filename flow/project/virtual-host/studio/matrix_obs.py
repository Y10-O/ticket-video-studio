"""Control one operator-configured OBS instance on loopback (obs-websocket v5)."""
import base64
import hashlib
import json
import ctypes
from ctypes import wintypes
from uuid import uuid4

from websocket import create_connection


def digest(value):
    return base64.b64encode(hashlib.sha256(value.encode()).digest()).decode()


def obs_password(port):
    """Read the current Windows user's generic credential without writing its value to disk."""
    class Credential(ctypes.Structure):
        _fields_ = [("Flags", wintypes.DWORD), ("Type", wintypes.DWORD),
                    ("TargetName", wintypes.LPWSTR), ("Comment", wintypes.LPWSTR),
                    ("LastWritten", wintypes.FILETIME), ("BlobSize", wintypes.DWORD),
                    ("Blob", ctypes.c_void_p), ("Persist", wintypes.DWORD),
                    ("AttributeCount", wintypes.DWORD), ("Attributes", ctypes.c_void_p),
                    ("TargetAlias", wintypes.LPWSTR), ("UserName", wintypes.LPWSTR)]
    api = ctypes.WinDLL("Advapi32", use_last_error=True)
    pointer = ctypes.POINTER(Credential)()
    if not api.CredReadW(ctypes.c_wchar_p(f"AiToEarn/OBS/{port}"), 1, 0, ctypes.byref(pointer)):
        raise OSError("Missing Windows OBS credential")
    try:
        data = pointer.contents
        return ctypes.string_at(data.Blob, data.BlobSize).decode("utf-16-le").rstrip("\x00")
    finally:
        api.CredFree(pointer)


class Obs:
    def __init__(self, port, password):
        self.socket = create_connection(f"ws://127.0.0.1:{port}", timeout=4,
                                        suppress_origin=True, http_no_proxy=["127.0.0.1"])
        try:
            hello = self.receive(0)
            auth = hello.get("authentication")
            if not auth:
                raise ValueError("OBS authentication required")
            self.send(1, {"rpcVersion": 1, "eventSubscriptions": 0,
                          "authentication": digest(digest(password + auth["salt"]) + auth["challenge"])})
            self.receive(2)
        except Exception:
            self.close()
            raise

    def close(self):
        self.socket.close()

    def receive(self, opcode):
        message = json.loads(self.socket.recv())
        if message.get("op") != opcode:
            raise ValueError("Unexpected OBS response")
        return message["d"]

    def send(self, opcode, data):
        self.socket.send(json.dumps({"op": opcode, "d": data}))

    def call(self, name, **params):
        request_id = str(uuid4())
        self.send(6, {"requestId": request_id, "requestType": name, "requestData": params})
        response = self.receive(7)
        if response["requestId"] != request_id or not response["requestStatus"]["result"]:
            raise ValueError(f"OBS request failed: {name}")
        return response.get("responseData", {})

    def source(self):
        scene = self.call("GetCurrentProgramScene")["currentProgramSceneName"]
        items = self.call("GetSceneItemList", sceneName=scene)["sceneItems"]
        if len(items) != 1 or items[0].get("inputKind") != "browser_source" or not items[0]["sceneItemEnabled"]:
            raise ValueError("Dedicated scene requires one enabled browser source")
        if any(self.call("GetSpecialInputs").values()):
            raise ValueError("Disable global audio devices in the dedicated profile")
        return items[0]["sourceName"]

    def prepare(self, url):
        if self.call("GetStreamStatus")["outputActive"]:
            raise ValueError("OBS already streaming")
        source = self.source()
        self.call("SetInputSettings", inputName=source, inputSettings={
            "url": url, "is_local_file": False, "reroute_audio": True, "width": 720, "height": 1280,
        }, overlay=True)
        if self.call("GetInputMute", inputName=source)["inputMuted"]:
            raise ValueError("Dedicated browser audio is muted")
        return source

    def owns(self, source, url):
        return self.source() == source and self.call("GetInputSettings", inputName=source)["inputSettings"].get("url") == url
