import json
import pathlib
import re

FILES = [
    "index.html",
    "product/opencode.html",
    "product/xanny-cloud.html",
    "product/launchkit.html",
    "product/ops-bot.html",
    "product/jailbreak-packs.html",
]

for file in FILES:
    text = pathlib.Path(file).read_text(encoding="utf-8")
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S)
    types = [json.loads(block)["@type"] for block in blocks]
    print(f"{file}: {types}")
