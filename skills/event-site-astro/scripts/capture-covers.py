"""Screenshot the home page of each project to use as its cover image.

Usage:  python -P capture-covers.py <projects.json> <out_dir> [--browser msedge]

projects.json maps a project id (the name of its JSON file in src/content/projects) to a URL:
    {"sample-one": "https://example.com/", "sample-two": "https://example.org/"}

Writes <out_dir>/<id>.jpg at 1280x800. It only loads the page and scrolls it a little to trigger
lazy images and entrance animations; it never clicks or submits anything. Look at every image
afterwards: cookie banners, loading screens and empty hero images need a longer --wait or a retry.
"""
import argparse
import asyncio
import json
import os

from playwright.async_api import async_playwright


async def main(a):
    os.makedirs(a.out_dir, exist_ok=True)
    with open(a.projects, encoding="utf-8") as fh:
        sites = json.load(fh)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel=a.browser)
        for pid, url in sites.items():
            ctx = await b.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
            pg = await ctx.new_page()
            try:
                await pg.goto(url, wait_until="load", timeout=60000)
                await pg.wait_for_timeout(a.wait)
                for y in (400, 0):
                    await pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})")
                    await pg.wait_for_timeout(500)
                await pg.screenshot(path=f"{a.out_dir}/{pid}.jpg", type="jpeg", quality=88)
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
    ap.add_argument("--browser", default="msedge", help="Playwright channel: msedge or chrome")
    asyncio.run(main(ap.parse_args()))
