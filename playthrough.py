"""Full playthrough of NEXUS through the real UI: every region, mission, part,
check and challenge, plus knowledge scans, persistence and panels."""
import sys, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/index.html"
OUT = "test-screenshots"
import os; os.makedirs(OUT, exist_ok=True)
errors = []
SHOT_MISSIONS = {"w1m4", "w2m2", "w2m3", "w2m4", "w3m1", "w3m3", "w4m4", "w4c", "w5m3", "w5m4", "w6m3", "w1m1", "w6c"}


def run(name, viewport, mobile=False, shots=True):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        ctx = b.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
        pg = ctx.new_page()
        pg.on("console", lambda m: m.type in ("error", "warning") and errors.append(f"[{name}] {m.type}: {m.text}"))
        pg.on("pageerror", lambda e: errors.append(f"[{name}] pageerror: {e}"))
        pg.on("requestfailed", lambda r: errors.append(f"[{name}] failed: {r.url}"))
        pg.goto(URL)
        pg.wait_for_selector("#screen-menu.active", timeout=20000)
        pg.evaluate("NEXUS.settings.set('reduceMotion', true)")
        if shots: pg.screenshot(path=f"{OUT}/{name}-menu.png")

        pg.click("#btn-new-game"); pg.wait_for_timeout(300)
        pg.fill("#input-player-name", "Ada"); pg.click("#btn-create-start")
        pg.wait_for_selector("#screen-story.active")
        for _ in range(10):
            if pg.evaluate("NEXUS.ui.currentScreen()") != "story": break
            pg.click("#btn-story-next"); pg.wait_for_timeout(60)
        pg.wait_for_selector("#screen-assess.active")
        if shots: pg.screenshot(path=f"{OUT}/{name}-prescan.png")
        # pre-scan: answer first option each time (baseline will be low)
        for _ in range(20):
            pg.click("#assess-body .w-option >> nth=0"); pg.wait_for_timeout(30)
        pg.click("#btn-assess-done"); pg.wait_for_selector("#screen-map.active")
        pre = pg.evaluate("NEXUS.state.get().progress.assess.pre.score")
        assert pre is not None
        if shots: pg.wait_for_timeout(400); pg.screenshot(path=f"{OUT}/{name}-map.png")

        for wid in range(1, 7):
            # enter through the map
            pg.evaluate("NEXUS.ui.closeAllModals()")
            if pg.evaluate("NEXUS.ui.currentScreen()") == "world": pg.click("#btn-world-back"); pg.wait_for_selector("#screen-map.active")
            assert "locked" not in pg.get_attribute(f".hotspot[data-world='{wid}']", "class"), f"world {wid} locked on map"
            pg.click(f".hotspot[data-world='{wid}']", force=True); pg.wait_for_timeout(200)
            pg.click(".modal-actions .btn-primary"); pg.wait_for_selector("#screen-world.active")
            while pg.is_visible("#btn-world-next"):
                pg.click("#btn-world-next"); pg.wait_for_timeout(40)
            if shots and wid in (1, 4): pg.screenshot(path=f"{OUT}/{name}-world{wid}.png")
            ids = pg.evaluate(f"NEXUS.content.world({wid}).missions.map(m=>m.id).concat([NEXUS.content.world({wid}).challenge.id])")
            for mid in ids:
                pg.click(f".mission-card[data-mission='{mid}']"); pg.wait_for_selector("#screen-mission.active")
                if shots and mid in SHOT_MISSIONS: pg.screenshot(path=f"{OUT}/{name}-{mid}-learn.png")
                pg.click("#btn-to-practice"); pg.wait_for_timeout(80)
                parts = pg.evaluate("NEXUS.mission.current().run.m.practice.length")
                for i in range(parts):
                    if mid == "w1m1" and i == 0:
                        pg.click(".w-submit")  # deliberate wrong order first
                        pg.wait_for_timeout(50)
                    pg.evaluate("NEXUS.mission.current().widget.solve()")
                    pg.wait_for_timeout(120)
                    if shots and mid in SHOT_MISSIONS and i == 0: pg.screenshot(path=f"{OUT}/{name}-{mid}-practice.png")
                    assert pg.is_visible("#btn-part-next"), f"{mid} part {i} not solved"
                    pg.click("#btn-part-next"); pg.wait_for_timeout(60)
                if pg.is_visible("#btn-check-next") or pg.evaluate("NEXUS.mission.current().run.step") == "check":
                    pg.evaluate("NEXUS.mission.current().widget.solve()")
                    pg.click("#btn-check-next")
                pg.wait_for_selector("#btn-result-back")
                if shots and mid in ("w1m1", "w6c"): pg.screenshot(path=f"{OUT}/{name}-{mid}-result.png")
                rec = pg.evaluate(f"NEXUS.state.get().progress.missions['{mid}']")
                assert rec and rec["best"] > 0, mid
                if mid == "w1m1": assert rec["first"] < 100, "wrong attempt must lower score"
                elif mid != "w6c" or True: assert rec["first"] == 100 or mid == "w1m1", (mid, rec)
                if mid == "w6c":
                    break
                pg.click("#btn-result-back"); pg.wait_for_selector("#screen-world.active")
            if wid < 6:
                assert pg.evaluate(f"NEXUS.state.isWorldCompleted({wid})"), wid
            if wid == 3:  # persistence check mid-game
                pg.reload(); pg.wait_for_selector("#screen-menu.active", timeout=20000)
                pg.evaluate("NEXUS.settings.set('reduceMotion', true)")
                pg.click("#btn-continue"); pg.wait_for_selector("#screen-map.active")
                assert pg.evaluate("NEXUS.state.isWorldCompleted(3)")
                assert pg.evaluate("NEXUS.state.isWorldUnlocked(4)")

        st = pg.evaluate("NEXUS.state.get()")
        assert st["inventory"]["components"] == 5, st["inventory"]
        assert "region-6" in st["achievements"]
        # final scan
        pg.click("#btn-result-next"); pg.wait_for_selector("#screen-assess.active")
        answers = pg.evaluate("NEXUS.assessment.ITEMS.post.map(q=>q.c)")
        for c in answers:
            pg.click(f"#assess-body .w-option[data-i='{c}']"); pg.wait_for_timeout(40)
        post = pg.evaluate("NEXUS.state.get().progress.assess.post.score")
        assert post == 100, post
        pg.click("#btn-assess-done"); pg.wait_for_selector("#screen-story.active")
        if shots: pg.screenshot(path=f"{OUT}/{name}-epilogue.png")
        for _ in range(12):
            if pg.evaluate("NEXUS.ui.currentScreen()") != "story": break
            pg.click("#btn-story-next"); pg.wait_for_timeout(60)
        pg.wait_for_selector("#screen-map.active"); pg.wait_for_timeout(1200)
        if shots: pg.screenshot(path=f"{OUT}/{name}-report.png")
        st = pg.evaluate("NEXUS.state.get()")
        assert "growth" in st["achievements"]
        assert st["progress"]["justification"] and len(st["progress"]["justification"]["text"].split()) >= 40
        csv = pg.evaluate("NEXUS.assessment.exportCsv()")
        assert "final" in csv and "scan-post" in csv and "justification" in csv, csv[:200]
        assert len(st["progress"]["log"]) == 33
        lvl = pg.evaluate("NEXUS.player.levelInfo(NEXUS.state.get().player.xp).level")
        pg.evaluate("NEXUS.ui.closeAllModals()")
        for action in ["profile", "codex", "inventory", "companion", "help", "settings"]:
            pg.click(f".dock-btn[data-action={action}]"); pg.wait_for_timeout(300)
            if shots: pg.screenshot(path=f"{OUT}/{name}-panel-{action}.png")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
        # codex search
        pg.click(".dock-btn[data-action=codex]"); pg.wait_for_timeout(200)
        pg.fill(".codex-search", "replica"); pg.wait_for_timeout(100)
        n = pg.locator(".codex-entry").count()
        assert 1 <= n < 55, n
        pg.keyboard.press("Escape")
        pg.click(".dock-btn[data-action=menu]"); pg.wait_for_timeout(300)
        assert "Guardian" in pg.inner_text("#continue-info")
        assert "legendary" in pg.get_attribute(".menu-spirit", "src")
        if shots: pg.screenshot(path=f"{OUT}/{name}-menu-guardian.png")
        pg.click("#btn-menu-coursemap"); pg.wait_for_timeout(300)
        rows = pg.locator(".modal tbody tr").count()
        assert rows == 33, rows
        if shots: pg.screenshot(path=f"{OUT}/{name}-coursemap.png")
        print(f"{name} OK  pre={pre}% post={post}% level={lvl} xp={st['player']['xp']} crystals={st['player']['crystals']} learned={len(st['progress']['learned'])}")
        b.close()


t = time.time()
try:
    run("desktop", {"width": 1440, "height": 900})
    run("mobile", {"width": 390, "height": 844}, mobile=True)
finally:
    print("\n".join(errors) if errors else "no console errors")
    print("time", round(time.time() - t), "s")
