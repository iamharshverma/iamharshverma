#!/usr/bin/env python3
"""Notify IndexNow participants about the canonical URLs in the public sitemap."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlparse
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ENDPOINT = "https://api.indexnow.org/indexnow"
KEY_PATTERN = re.compile(r"[A-Za-z0-9-]{8,128}")
SITEMAP_NAMESPACE = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def load_public_key(public_dir: Path = ROOT / "public") -> str:
    """Find the single root text file whose name and contents are the same key."""
    keys = []
    for path in public_dir.glob("*.txt"):
        key = path.stem
        if KEY_PATTERN.fullmatch(key) and path.read_text(encoding="utf-8").strip() == key:
            keys.append(key)
    if len(keys) != 1:
        raise ValueError(f"Expected exactly one IndexNow key file, found {len(keys)}")
    return keys[0]


def load_sitemap_urls(sitemap: Path = ROOT / "public" / "sitemap.xml") -> list[str]:
    root = ET.parse(sitemap).getroot()
    urls = [node.text.strip() for node in root.findall("s:url/s:loc", SITEMAP_NAMESPACE) if node.text]
    if not urls:
        raise ValueError("The sitemap contains no URLs")
    if len(urls) != len(set(urls)):
        raise ValueError("The sitemap contains duplicate URLs")
    if len(urls) > 10_000:
        raise ValueError("IndexNow accepts at most 10,000 URLs per submission")
    return urls


def build_payload(key: str, urls: list[str]) -> dict[str, object]:
    parsed = [urlparse(url) for url in urls]
    hosts = {item.netloc for item in parsed}
    if len(hosts) != 1 or any(item.scheme != "https" for item in parsed):
        raise ValueError("Every submitted URL must use HTTPS on one canonical host")
    host = hosts.pop()
    if any(not item.path or item.query or item.fragment for item in parsed):
        raise ValueError("Submitted canonical URLs cannot contain query strings or fragments")
    return {
        "host": host,
        "key": key,
        "keyLocation": f"https://{host}/{key}.txt",
        "urlList": urls,
    }


def submit(payload: dict[str, object], endpoint: str = DEFAULT_ENDPOINT) -> int:
    request = Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "iamharshverma-indexnow/1.0",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=60) as response:
            status = response.status
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"IndexNow returned HTTP {error.code}: {detail}") from error
    if status not in (200, 202):
        raise RuntimeError(f"IndexNow returned unexpected HTTP {status}")
    return status


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Validate and summarize without sending")
    parser.add_argument("--endpoint", default=DEFAULT_ENDPOINT, help=argparse.SUPPRESS)
    args = parser.parse_args()

    key = load_public_key()
    urls = load_sitemap_urls()
    payload = build_payload(key, urls)
    if args.dry_run:
        print(json.dumps({**payload, "urlList": f"{len(urls)} canonical URLs"}, indent=2))
        return
    status = submit(payload, args.endpoint)
    meaning = "submitted" if status == 200 else "received; key validation pending"
    print(f"IndexNow HTTP {status}: {len(urls)} canonical URLs {meaning}.")


if __name__ == "__main__":
    main()
