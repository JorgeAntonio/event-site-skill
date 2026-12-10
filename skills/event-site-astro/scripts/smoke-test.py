"""Drive a built event site in a real browser and check the things that usually break.

Usage:  python smoke-test.py <project_dir> [--shots DIR] [--browser chromium|chrome|msedge]

Serves <project_dir>/dist on a free local port (build first with `npm run build`) and checks, on a
desktop and a phone-sized viewport and again with `prefers-reduced-motion: reduce`:
  - no uncaught errors or console errors, and no horizontal scroll
  - the hero: "See the projects" -> "Reveal projects" reaches the stage, and the next button moves on
  - the project index, the criteria buttons, the participants filter and search
  - the winner reveal (when the site has a winner), /winner and /gallery, robots.txt and sitemap.xml
With --shots it also saves screenshots of what it saw. Exit status 1 when a check fails.
It only talks to its own local server and never submits anything.
"""
import argparse
import functools
import http.server
import json
import pathlib
import sys
import threading
import urllib.request

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sys.exit("Playwright is not installed. Run: pip install -r requirements.txt  (in the skill's scripts/ folder)")

failures = []


def check(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + (f"  ({detail})" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def serve(directory):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):  # keep the test output readable
            pass

    handler = functools.partial(Quiet, directory=str(directory))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def launch(p, preferred):
    for name in [preferred] if preferred else ["chromium", "chrome", "msedge"]:
        try:
            return p.chromium.launch() if name == "chromium" else p.chromium.launch(channel=name)
        except Exception:
            continue
    sys.exit("No browser could be launched. Install one with:  python -m playwright install chromium")


def new_page(browser, viewport, mobile=False, reduced=False):
    ctx = browser.new_context(
        viewport=viewport, is_mobile=mobile, has_touch=mobile, device_scale_factor=1,
        reduced_motion="reduce" if reduced else "no-preference",
    )
    page = ctx.new_page()
    page.errors = []  # type: ignore[attr-defined]
    page.on("pageerror", lambda e: page.errors.append(str(e)[:200]))
    page.on("console", lambda m: m.type == "error" and page.errors.append(m.text[:200]))
    return page


def fetch_status(url):
    try:
        return urllib.request.urlopen(url, timeout=10).status
    except Exception as e:
        return getattr(e, "code", 0)


def home_checks(page, base, label, shots, full):
    page.goto(base + "/", wait_until="load")
    page.wait_for_timeout(1500)
    check(f"{label}: no horizontal scroll", page.evaluate("document.documentElement.scrollWidth") <= page.evaluate("innerWidth"))
    if shots:
        page.screenshot(path=str(shots / f"{label}-hero.png"))
    n_projects = page.locator(".card").count()
    check(f"{label}: one hero card per project", n_projects > 0 and page.locator(".row").count() == n_projects, f"{n_projects} cards")

    if full:
        page.click("[data-go='b']")
        page.wait_for_function("getComputedStyle(document.querySelector('.headB')).visibility === 'visible'", timeout=20000)
        page.click("[data-go='p0']")
        page.wait_for_function("getComputedStyle(document.querySelector('.stage')).visibility === 'visible' && getComputedStyle(document.querySelector('.stage')).opacity > 0.9", timeout=25000)
        page.wait_for_timeout(1500)
        check(f"{label}: the project stage appears", True)
        if shots:
            page.screenshot(path=str(shots / f"{label}-stage.png"))
        if n_projects > 1:
            page.click("[data-step='1']")
            page.wait_for_function("document.querySelectorAll('.dots i')[1].classList.contains('on')", timeout=25000)
            check(f"{label}: the next button moves to the second project", True)

    # index, criteria, participants
    page.evaluate("document.querySelector('#event').scrollIntoView()")
    page.wait_for_timeout(1200)
    buttons = page.locator(".crit button")
    if buttons.count() > 1:
        before = page.inner_text("#critText")
        buttons.nth(1).click()
        page.wait_for_timeout(700)
        check(f"{label}: criteria buttons change the text", page.inner_text("#critText") != before)
    page.evaluate("document.querySelector('#people').scrollIntoView()")
    page.wait_for_timeout(1200)
    total = page.locator("#wall li").count()
    letters = page.locator(".letters button")
    if letters.count() > 2:
        letters.nth(1).click()
        page.wait_for_timeout(400)
        shown = page.locator("#wall li:not(.off)").count()
        check(f"{label}: the initial filter narrows the wall", 0 < shown < total, f"{shown} of {total}")
        letters.nth(0).click()
        page.wait_for_timeout(400)
        check(f"{label}: 'All' restores the wall", page.locator("#wall li:not(.off)").count() == total)
    page.fill("#search", "zzzzzz")
    page.wait_for_timeout(400)
    check(f"{label}: search with no match shows the empty message", page.is_visible("#noPeople"))
    page.fill("#search", "")
    check(f"{label}: no errors on the home page", not page.errors, "; ".join(page.errors[:3]))

    if page.locator("#reveal").count():
        page.evaluate("document.querySelector('#winners').scrollIntoView()")
        page.wait_for_timeout(1200)
        page.click("#reveal")
        page.wait_for_function("document.querySelector('.winner').classList.contains('on')", timeout=10000)
        check(f"{label}: the winner is revealed", True)
        if shots:
            page.wait_for_timeout(1200)
            page.screenshot(path=str(shots / f"{label}-winner.png"))


def other_pages(page, base, label):
    for path in ("/winner", "/gallery"):
        response = page.goto(base + path, wait_until="load")
        page.wait_for_timeout(800)
        check(f"{label}: {path} loads", response is not None and response.status == 200 and page.locator("main").count() == 1)
        check(f"{label}: {path} has no horizontal scroll", page.evaluate("document.documentElement.scrollWidth") <= page.evaluate("innerWidth"))
    check(f"{label}: no errors on the secondary pages", not page.errors, "; ".join(page.errors[:3]))


def main(a):
    dist = pathlib.Path(a.project).resolve() / "dist"
    if not (dist / "index.html").is_file():
        sys.exit(f"{dist}/index.html not found: run `npm run build` in {a.project} first.")
    shots = pathlib.Path(a.shots).resolve() if a.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
    server = serve(dist)
    base = f"http://127.0.0.1:{server.server_address[1]}"
    try:
        check("robots.txt is served", fetch_status(base + "/robots.txt") == 200)
        check("sitemap.xml is served", fetch_status(base + "/sitemap.xml") == 200)
        with sync_playwright() as p:
            browser = launch(p, a.browser)
            for label, viewport, mobile, reduced, full in [
                ("desktop", {"width": 1440, "height": 900}, False, False, True),
                ("mobile", {"width": 390, "height": 844}, True, False, True),
                ("reduced-motion", {"width": 1440, "height": 900}, False, True, False),
            ]:
                page = new_page(browser, viewport, mobile, reduced)
                home_checks(page, base, label, shots, full)
                other_pages(page, base, label)
                page.context.close()
            browser.close()
    finally:
        server.shutdown()
    print(json.dumps({"failed": failures}))
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--shots")
    ap.add_argument("--browser", choices=["chromium", "chrome", "msedge"])
    main(ap.parse_args())
