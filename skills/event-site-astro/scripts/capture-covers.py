"""Screenshot the home page of each project to use as its cover image.

Usage:  python capture-covers.py <projects.json> <out_dir> [--wait MS] [--browser msedge|chrome|chromium]
                                 [--allow-private]

projects.json maps a project id (the name of its JSON file in src/content/projects) to a URL:
    {"sample-one": "https://example.com/", "sample-two": "https://example.org/"}

Writes <out_dir>/<id>.jpg at 1280x800. It only loads the page and scrolls it a little to trigger
lazy images and entrance animations; it never clicks or submits anything. Look at every image
afterwards: cookie banners, loading screens and empty hero images need a longer --wait or a retry.

Safety: only http(s) URLs are accepted, ids may only contain letters, digits, hyphens and underscores
(they become file names), and private-network addresses are refused unless --allow-private is given.
"""
import argparse
import asyncio
import ipaddress
import json
import os
import re
import socket
import sys
from urllib.parse import urlparse

try:
    from playwright.async_api import async_playwright
except ImportError:
    sys.exit("Playwright is not installed. Run: pip install -r requirements.txt  (in the skill's scripts/ folder)")


def url_problem(url, allow_private):
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return "only http:// and https:// URLs are accepted"
    host = parsed.hostname
    if allow_private or host in ("localhost", "127.0.0.1", "::1"):
        return None
    try:
        for info in socket.getaddrinfo(host, None):
            ip = ipaddress.ip_address(info[4][0].split("%")[0])
            if ip.is_private or ip.is_link_local or ip.is_loopback:
                return f"{host} resolves to a private address ({ip}); use --allow-private if you mean it"
    except socket.gaierror:
        pass  # the browser will report the DNS failure
    return None


async def launch(p, preferred):
    order = [preferred] if preferred else ["msedge", "chrome", "chromium"]
    errors = []
    for name in order:
        try:
            b = await (p.chromium.launch() if name == "chromium" else p.chromium.launch(channel=name))
            print(f"browser: {name}")
            return b
        except Exception as e:
            errors.append(f"{name}: {str(e).splitlines()[0][:100]}")
    sys.exit("No browser could be launched (" + "; ".join(errors) + ").\nInstall one with:  python -m playwright install chromium")


async def main(a):
    with open(a.projects, encoding="utf-8") as fh:
        sites = json.load(fh)
    if not isinstance(sites, dict):
        sys.exit("projects.json must be an object mapping project ids to URLs")
    os.makedirs(a.out_dir, exist_ok=True)
    async with async_playwright() as p:
        b = await launch(p, a.browser)
        for pid, url in sites.items():
            if not re.fullmatch(r"[A-Za-z0-9_-]+", pid):
                print("SKIP", pid, "(the id may only contain letters, digits, hyphens and underscores)")
                continue
            problem = url_problem(url, a.allow_private)
            if problem:
                print("SKIP", pid, problem)
                continue
            ctx = await b.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
            pg = await ctx.new_page()
            try:
                await pg.goto(url, wait_until="load", timeout=60000)
                await pg.wait_for_timeout(a.wait)
                for y in (400, 0):
                    await pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})")
                    await pg.wait_for_timeout(500)
                await pg.screenshot(path=os.path.join(a.out_dir, f"{pid}.jpg"), type="jpeg", quality=88)
                print("ok  ", pid, await pg.title())
            except Exception as e:  # keep going: one slow site must not stop the rest
                print("FAIL", pid, str(e)[:120])
            await ctx.close()
        await b.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("projects")
    ap.add_argument("out_dir")
    ap.add_argument("--wait", type=int, default=4000, help="ms to wait after load")
    ap.add_argument("--browser", choices=["msedge", "chrome", "chromium"], help="browser to use (default: first one available)")
    ap.add_argument("--allow-private", action="store_true", help="allow private-network addresses")
    asyncio.run(main(ap.parse_args()))
