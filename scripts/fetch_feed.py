#!/usr/bin/env python3
"""Lee las últimas publicaciones de las cuentas de Instagram (tipo Creador) y guarda feed.json
y las fotos en img/ig. Los tokens vienen de variables de entorno (secretos de GitHub).
Si falta un token o falla una cuenta, esa cuenta se saltea y el resto sigue."""
import datetime
import json
import os
import pathlib
import urllib.parse
import urllib.request

ACCOUNTS = [("adriantaus", "IG_TOKEN_ADRIANTAUS"), ("ath.electricidad", "IG_TOKEN_ATH")]
FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp"
MAX_PER_ACCOUNT = 12
MAX_TOTAL = 18
OUT = pathlib.Path("feed.json")
IMG = pathlib.Path("img/ig")


def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read()


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    posts, status = [], {}
    for user, env in ACCOUNTS:
        token = os.environ.get(env, "").strip()
        if not token:
            status[user] = "sin token"
            continue
        url = ("https://graph.instagram.com/me/media?limit=%d&fields=%s&access_token=%s"
               % (MAX_PER_ACCOUNT, FIELDS, urllib.parse.quote(token)))
        try:
            data = json.loads(fetch(url))
        except Exception as e:  # no se imprime la URL: lleva el token
            status[user] = "error: " + type(e).__name__
            continue
        for m in data.get("data", []):
            src = m.get("thumbnail_url") if m.get("media_type") == "VIDEO" else m.get("media_url")
            src = src or m.get("media_url") or m.get("thumbnail_url")
            if not src:
                continue
            local = IMG / (m["id"] + ".jpg")
            if not local.exists():
                try:
                    local.write_bytes(fetch(src))  # las URLs de Instagram vencen: se guarda la foto
                except Exception:
                    continue
            posts.append({
                "id": m["id"], "account": user, "img": "img/ig/%s.jpg" % m["id"],
                "permalink": m.get("permalink", ""),
                "caption": (m.get("caption") or "").strip().split("\n")[0][:140],
                "timestamp": m.get("timestamp", ""),
            })
        status[user] = "ok"

    posts.sort(key=lambda p: p["timestamp"], reverse=True)
    posts = posts[:MAX_TOTAL]
    keep = {p["id"] + ".jpg" for p in posts}
    for f in IMG.glob("*.jpg"):  # se borran las fotos que ya no están en el feed
        if f.name not in keep:
            f.unlink()
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    OUT.write_text(json.dumps({"updated": now, "status": status, "posts": posts},
                              ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps({"status": status, "posts": len(posts)}))


if __name__ == "__main__":
    main()
