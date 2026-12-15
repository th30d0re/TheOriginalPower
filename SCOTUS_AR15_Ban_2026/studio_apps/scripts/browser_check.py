#!/usr/bin/env python3
"""Browser check + screenshots for the Argument Studio apps.

Starts the Vite gallery on 127.0.0.1:5195, opens both windows via real dock
clicks, exercises Esc/focus/seek, and captures 1920x1080 screenshots into
studio_apps/screenshots/.

Requires: python3 -m playwright (chromium cached) and `npm install` done here.
"""
import json
import socket
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
BASE = "http://127.0.0.1:5195"


def wait_for_port(port: int, timeout: float = 30) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=1):
                return
        except OSError:
            time.sleep(0.25)
    raise RuntimeError(f"port {port} never came up")


def main() -> int:
    SHOTS.mkdir(exist_ok=True)
    server = subprocess.Popen(
        ["npm", "run", "dev"], cwd=ROOT,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    failures: list[str] = []
    try:
        wait_for_port(5195)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1920, "height": 1080})
            console_errors: list[str] = []
            page.on("pageerror", lambda exc: console_errors.append(str(exc)))
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

            page.goto(BASE)
            page.wait_for_selector(".dock")

            # Open both windows through the dock, as a user would.
            page.click('[data-launcher="speaking-time"]')
            page.click('[data-launcher="leanings"]')
            page.wait_for_selector('[data-window="speaking-time"]')
            page.wait_for_selector('[data-window="leanings"]')
            page.wait_for_selector(".ranked-bars .ranked-row")
            page.wait_for_selector(".diverging-chart .leaning-row")

            if page.locator(".labels-pending").count():
                failures.append("Leanings shows 'Labels are not ready yet' even though both label files exist")

            # Windows stay on screen.
            for wid in ("speaking-time", "leanings"):
                box = page.locator(f'[data-window="{wid}"]').bounding_box()
                if not box or box["x"] < 0 or box["y"] < 0 or box["x"] + box["width"] > 1920 or box["y"] + box["height"] > 1080:
                    failures.append(f"{wid} window out of bounds: {box}")
                overflow = page.locator(f'[data-window="{wid}"] .window-body').evaluate(
                    "el => el.scrollWidth - el.clientWidth")
                if overflow > 1:
                    failures.append(f"{wid} window-body overflows horizontally by {overflow}px")

            # Focus moved into the window on open; Esc closes and focus returns to the dock.
            page.locator('[data-window="leanings"] .window-body').click(position={"x": 200, "y": 60})
            page.keyboard.press("Escape")
            page.wait_for_selector('[data-window="leanings"]', state="detached")
            focused = page.evaluate("document.activeElement && document.activeElement.getAttribute('data-launcher')")
            if focused != "leanings":
                failures.append(f"focus did not return to the leanings launcher (got {focused!r})")
            page.click('[data-launcher="leanings"]')
            page.wait_for_selector('[data-window="leanings"]')

            # A timeline block seeks the playhead.
            page.locator('[data-window="speaking-time"] .timeline-block').nth(3).click()
            clock = page.locator(".system-actions span").inner_text()
            if not clock.startswith("playing"):
                failures.append("system clock did not render after seek")

            page.screenshot(path=str(SHOTS / "both-windows.png"))

            # Leanings: select a justice with a wide bar and open its remarks.
            page.locator('[data-window="leanings"] .leaning-row').nth(0).locator(".bar-arm.challengers, .bar-arm.respondents").first.click()
            page.wait_for_selector('[data-window="leanings"] .remark')
            page.screenshot(path=str(SHOTS / "leanings-remarks.png"))

            # Speaking time: table view.
            page.locator('[data-window="speaking-time"] .table-toggle').click()
            page.wait_for_selector('[data-window="speaking-time"] table')
            page.screenshot(path=str(SHOTS / "speaking-time-table.png"))
            page.locator('[data-window="speaking-time"] .table-toggle').click()

            # Playhead scope at ~1:25.
            page.locator('[data-window="speaking-time"] .segmented >> text=To playhead').click()
            page.screenshot(path=str(SHOTS / "speaking-time-playhead.png"))

            # OpenDyslexic on, both windows.
            page.click(".system-actions button")
            page.wait_for_timeout(300)
            if not page.evaluate("document.fonts.check('16px \"OpenDyslexic Local\"')"):
                failures.append("OpenDyslexic local font did not resolve in dyslexic mode")
            for wid in ("speaking-time", "leanings"):
                overflow = page.locator(f'[data-window="{wid}"] .window-body').evaluate(
                    "el => el.scrollWidth - el.clientWidth")
                if overflow > 1:
                    failures.append(f"{wid} window-body overflows horizontally by {overflow}px with OpenDyslexic on")
            page.screenshot(path=str(SHOTS / "dyslexic-on.png"))

            if console_errors:
                failures.append(f"console errors: {json.dumps(console_errors[:5])}")
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()

    if failures:
        print("BROWSER CHECK FAILURES:")
        for failure in failures:
            print(" -", failure)
        return 1
    print("browser check passed; screenshots in", SHOTS)
    return 0


if __name__ == "__main__":
    sys.exit(main())
