import base64
import json
import os
import unittest
from unittest.mock import patch

from studio.chat_api import ChatAPIError, chat_completion
from studio.windows_secret import protect


@unittest.skipUnless(os.name == "nt", "Windows presenter credentials use DPAPI")
class PresenterSecretTest(unittest.TestCase):
    def test_key_is_bound_to_the_owner_and_provider(self):
        secret = b"rehearsal-fixture"
        scope = "A|https://provider.example"
        sealed = protect(secret, scope)
        self.assertNotIn(secret, sealed)
        self.assertEqual(protect(sealed, scope, decrypt=True), secret)
        for wrong_scope in ("B|https://provider.example", "A|https://other.example"):
            settings = {"model": "test", "base_url": "https://provider.example",
                        "scope": wrong_scope, "protectedKey": base64.b64encode(sealed).decode("ascii")}
            with patch.dict(os.environ, {"AITO_LIVE_CHAT": json.dumps(settings)}), patch("studio.chat_api.build_opener") as opener:
                with self.assertRaises(ChatAPIError) as error:
                    chat_completion("test", {}, lambda: False)
                self.assertNotIn(secret.decode(), str(error.exception))
                opener.assert_not_called()

    def test_matrix_without_provider_does_not_use_standalone_key(self):
        with patch.dict(os.environ, {"AITO_LIVE_CHAT": "{}", "SHOP_CHAT_API_KEY": "standalone-fixture"}):
            self.assertIsNone(chat_completion("test", {}, lambda: False))
