"""OpenAI-compatible Chat Completions and Responses for selected audience messages."""
import base64
import json
import os
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from .catalog import ROOT
from .windows_secret import protect

SETTINGS = ROOT / "runtime" / "chat-api.json"


class ChatAPIError(Exception):
    """Only fixed operator-facing diagnostics may leave this module."""


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def chat_completion(instructions, data, cancelled):
    if cancelled():
        return {}
    try:
        matrix = os.getenv("AITO_LIVE_CHAT")
        if matrix is None:
            settings = json.loads(SETTINGS.read_text(encoding="utf-8-sig")) if SETTINGS.exists() else {}
            key = (os.getenv("SHOP_CHAT_API_KEY") or settings.get("api_key", "")).strip()
        else:
            settings = json.loads(matrix)
            secret = settings.get("protectedKey")
            key = protect(base64.b64decode(secret, validate=True), settings["scope"], decrypt=True).decode("ascii") if secret else ""
        endpoint = settings.get("base_url", "").strip().rstrip("/")
        model = settings.get("model", "").strip()
        url = urlsplit(endpoint)
    except (OSError, ValueError, KeyError, RuntimeError, AttributeError, TypeError):
        raise ChatAPIError("弹幕 API 配置格式有误。") from None
    if not any((endpoint, model, key)):
        return None
    if not all((endpoint, model, key)):
        raise ChatAPIError("请补全弹幕 API 的服务地址、模型名和 Key。")
    local_http = url.scheme == "http" and url.hostname in {"localhost", "127.0.0.1", "::1"}
    if (not url.hostname or not (url.scheme == "https" or local_http)
            or url.username is not None or url.password is not None or url.query or url.fragment):
        raise ChatAPIError("请填写服务商的 HTTPS API 基础地址，本机服务也支持 HTTP。")
    if not key.isascii() or any(not 33 <= ord(c) <= 126 for c in key):
        raise ChatAPIError("请检查弹幕 API Key 格式。")
    # A key is only ever attached to the configured origin, never to prompts or diagnostics.
    instructions += '\n只输出一个 JSON 对象，字段 action 和 text 均为字符串。'
    user_input = json.dumps(data, ensure_ascii=False)
    responses_api = url.path.endswith("/responses")
    if responses_api:
        api_url = endpoint
        payload = {"model": model, "instructions": instructions, "input": user_input, "store": False}
    else:
        api_url = endpoint if url.path.endswith("/chat/completions") else endpoint + "/chat/completions"
        messages = [{"role": "system", "content": instructions}, {"role": "user", "content": user_input}]
        payload = {"model": model, "messages": messages, "stream": False}
    try:
        request = Request(api_url, data=json.dumps(payload).encode(), headers={
            "Content-Type": "application/json", "Authorization": "Bearer " + key})
        with build_opener(_NoRedirect()).open(request, timeout=15) as response:
            raw = response.read(131073)
    except HTTPError as exc:
        code = exc.code
        exc.close()
        raise ChatAPIError(f"弹幕 API 请求失败（HTTP {code}）。") from None
    except (URLError, OSError, ValueError, HTTPException):
        raise ChatAPIError("弹幕 API 连接失败或超时。") from None
    if cancelled():
        return {}
    try:
        if len(raw) > 131072:
            raise ValueError
        body = json.loads(raw)
        if responses_api:
            if body.get("status") != "completed":
                raise ValueError
            content = "".join(part["text"] for item in body["output"] if item.get("type") == "message"
                              for part in item["content"] if part.get("type") == "output_text")
        else:
            content = body["choices"][0]["message"]["content"]
        content = content.strip()
        if content.startswith("```json") and content.endswith("```"):
            content = content[7:-3].strip()
        result = json.loads(content)
        if (not isinstance(result, dict) or result.get("action") not in ("chat","clarify","missing","skip")
                or not isinstance(result.get("text"), str) or key in result["text"]):
            raise ValueError
        return result
    except (ValueError, KeyError, TypeError, IndexError, AttributeError):
        raise ChatAPIError("弹幕 API 返回的答复格式无效。") from None
