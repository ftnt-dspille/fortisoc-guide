#!/usr/bin/env python3
"""Fail when a markdown picture would render distorted or unreadably small.

Relearn caps images at the content width (max-width: 100%) but keeps a fixed
?height=, so a wide picture with a height gets squashed sideways. Rules:
  1. a fixed ?height= whose natural aspect needs more than MAX_W px of width -> distorted
  2. a fixed ?height= below MIN_H px on a screenshot wider than 900 px -> too small to read
  3. ?width= and ?height= together -> distorted unless they match the aspect
Run: python3 .github/scripts/check_images.py   (exit 1 on any finding)
"""
import pathlib, re, struct, sys

MAX_W, MIN_H = 1100, 500
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent / "content"
IMG = re.compile(r"!\[[^\]]*\]\(([^)\s?]+)\?([^)\s]*)\)")


def png_size(p):
    with open(p, "rb") as f:
        head = f.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return struct.unpack(">II", head[16:24])


def main():
    bad = []
    for md in ROOT.rglob("*.md"):
        for n, line in enumerate(md.read_text(encoding="utf-8").splitlines(), 1):
            for src, q in IMG.findall(line):
                img = md.parent / src
                size = png_size(img) if img.suffix == ".png" and img.exists() else None
                if not size:
                    continue
                w, h = size
                prm = dict(kv.split("=", 1) for kv in q.split("&") if "=" in kv)
                hp = re.match(r"(\d+)px", prm.get("height", ""))
                wp = re.match(r"(\d+)px", prm.get("width", ""))
                where = f"{md.relative_to(ROOT.parent)}:{n} {src} ({w}x{h})"
                if hp and wp and abs(int(wp[1]) / int(hp[1]) - w / h) > 0.05 * w / h:
                    bad.append(f"{where}: width and height do not match the picture's ratio")
                elif hp and int(hp[1]) * w / h > MAX_W:
                    bad.append(f"{where}: height={hp[1]}px needs {int(int(hp[1]) * w / h)}px of width; it will be squashed. Drop ?height=")
                elif hp and int(hp[1]) < MIN_H and w > 900:
                    bad.append(f"{where}: height={hp[1]}px shrinks a {w}px screenshot until it is unreadable. Drop ?height=")
    for b in bad:
        print(b)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
