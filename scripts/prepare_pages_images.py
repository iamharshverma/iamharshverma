"""Repair base64-wrapped image mirrors in the Pages artifact, not source files."""

import argparse
import base64
import binascii
from pathlib import Path


def matches_image(data: bytes) -> bool:
    # Browsers sniff supported image bytes; legacy mirrors can have mixed extensions.
    return (
        (data.startswith(b"RIFF") and data[8:12] == b"WEBP")
        or data.startswith(b"\x89PNG\r\n\x1a\n")
        or data.startswith(b"\xff\xd8\xff")
        or data.startswith((b"GIF87a", b"GIF89a"))
        or (data[4:8] == b"ftyp" and data[8:12] in {b"avif", b"avis"})
    )


def prepare_images(root: Path) -> int:
    repaired = 0
    for path in sorted(root.rglob("*")):
        extension = path.suffix.lower()
        if not path.is_file() or extension not in {".webp", ".png", ".jpg", ".jpeg"}:
            continue
        data = path.read_bytes()
        if matches_image(data):
            continue
        try:
            decoded = base64.b64decode(b"".join(data.split()), validate=True)
        except (binascii.Error, ValueError) as error:
            raise ValueError(f"Invalid Pages image: {path}") from error
        if not matches_image(decoded):
            raise ValueError(f"Invalid Pages image: {path}")
        path.write_bytes(decoded)
        print(f"Restored image bytes: {path}")
        repaired += 1
    return repaired


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    args = parser.parse_args()
    if not args.root.is_dir():
        parser.error("Image directory does not exist")
    print(f"Repaired {prepare_images(args.root)} encoded image(s).")