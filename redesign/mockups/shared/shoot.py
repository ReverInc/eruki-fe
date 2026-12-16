"""Screenshot one direction's pages at the owner's laptop size and a phone size.

Usage: python3 -I shoot.py <direction-dir>
Writes <direction-dir>/shots/<page>-<size>.png. AniList images are blocked in this
environment, so every cover shows the fallback art; covers load in a normal browser.
"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright

SIZES = {"desktop": (1920, 1032), "laptop": (1440, 900), "mobile": (390, 844)}
PAGES = ["home", "info", "watch"]

async def main(d):
    d = pathlib.Path(d).resolve()
    out = d / "shots"; out.mkdir(exist_ok=True)
    async with async_playwright() as p:
        for name, (w, h) in SIZES.items():
            # One browser per size: this single-process Chromium exits when a context closes.
            b = await p.chromium.launch(executable_path="/tmp/chromium", args=["--no-sandbox", "--no-zygote", "--single-process"])
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=name == "mobile", has_touch=name == "mobile")
            await ctx.route("**/*anilist.co/**", lambda r: r.abort())
            for page in PAGES:
                f = d / f"{page}.html"
                if not f.exists():
                    continue
                pg = await ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(f.as_uri(), wait_until="networkidle")
                await pg.wait_for_timeout(600)
                await pg.screenshot(path=str(out / f"{page}-{name}.png"))
                await pg.screenshot(path=str(out / f"{page}-{name}-full.png"), full_page=True)
                over = await pg.evaluate("document.documentElement.scrollWidth - innerWidth")
                print(f"{page}-{name}: {'OK' if not errs and over <= 0 else ''} errors={errs} hscroll={over}px")
                await pg.close()
            await b.close()

asyncio.run(main(sys.argv[1]))
