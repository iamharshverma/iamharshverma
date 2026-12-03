import base64
import tempfile
import unittest
from pathlib import Path

from prepare_pages_images import prepare_images


class PreparePagesImagesTests(unittest.TestCase):
    def test_base64_webp_is_restored_to_binary(self):
        image = b"RIFF\x04\x00\x00\x00WEBPVP8 "
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "thumbnail.webp"
            path.write_bytes(base64.b64encode(image))
            self.assertEqual(prepare_images(Path(directory)), 1)
            self.assertEqual(path.read_bytes(), image)

    def test_binary_image_is_unchanged(self):
        image = b"\x89PNG\r\n\x1a\nimage-data"
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "thumbnail.png"
            path.write_bytes(image)
            self.assertEqual(prepare_images(Path(directory)), 0)
            self.assertEqual(path.read_bytes(), image)

    def test_invalid_image_blocks_deployment(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "thumbnail.webp"
            path.write_bytes(base64.b64encode(b"not an image"))
            with self.assertRaisesRegex(ValueError, "Invalid Pages image"):
                prepare_images(Path(directory))

    def test_supported_image_with_legacy_extension_is_preserved(self):
        image = b"\x89PNG\r\n\x1a\nimage-data"
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "legacy.jpg"
            path.write_bytes(image)
            self.assertEqual(prepare_images(Path(directory)), 0)
            self.assertEqual(path.read_bytes(), image)


if __name__ == "__main__":
    unittest.main()