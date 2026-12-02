import unittest

from submit_indexnow import build_payload, load_public_key, load_sitemap_urls


class IndexNowConfigurationTest(unittest.TestCase):
    def test_public_key_and_every_sitemap_url_form_a_valid_submission(self):
        key = load_public_key()
        urls = load_sitemap_urls()
        payload = build_payload(key, urls)

        self.assertGreaterEqual(len(urls), 200)
        self.assertEqual(len(urls), len(set(urls)))
        self.assertEqual(payload["host"], "www.iamharshverma.com")
        self.assertEqual(
            payload["keyLocation"],
            f"https://www.iamharshverma.com/{key}.txt",
        )
        self.assertEqual(payload["urlList"], urls)

    def test_mixed_hosts_are_rejected(self):
        with self.assertRaisesRegex(ValueError, "one canonical host"):
            build_payload(
                "0217d8b65bfb71916ebf0edc694b6450",
                ["https://www.iamharshverma.com/", "https://www.harshverma.me/"],
            )


if __name__ == "__main__":
    unittest.main()
