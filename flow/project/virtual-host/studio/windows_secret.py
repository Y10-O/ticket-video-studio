"""Protect presenter credentials for the local executor's Windows identity."""
import base64
import ctypes
import json
import sys
from ctypes import wintypes


class Blob(ctypes.Structure):
    _fields_ = [("size", wintypes.DWORD), ("data", ctypes.c_void_p)]


def protect(data, scope, *, decrypt=False):
    key_data = ctypes.create_string_buffer(data)
    scope_data = ctypes.create_string_buffer(scope.encode("utf-8"))
    source = Blob(len(data), ctypes.addressof(key_data))
    entropy = Blob(len(scope_data) - 1, ctypes.addressof(scope_data))
    result = Blob()
    crypto = ctypes.windll.crypt32
    operation = crypto.CryptUnprotectData if decrypt else crypto.CryptProtectData
    if not operation(ctypes.byref(source), None, ctypes.byref(entropy), None, None, 1, ctypes.byref(result)):
        raise RuntimeError("Windows credential operation failed")
    try:
        return ctypes.string_at(result.data, result.size)
    finally:
        ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(result.data))


if __name__ == "__main__":
    try:
        request = json.load(sys.stdin)
        sealed = protect(request["apiKey"].encode("ascii"), request["scope"])
        sys.stdout.write(base64.b64encode(sealed).decode("ascii"))
    except Exception:
        sys.exit(1)
