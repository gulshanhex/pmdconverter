"""Verify installed loopback tools and capture actual user interface screenshots.

Run after npm run bundle:web -- path/to/current/site/dist.
Requires Pillow and Playwright (Chromium). Uses disposable browser contexts,
synthetic bundled sample documents, no external web requests and no user drafts.
"""
from io import BytesIO
from pathlib import Path
import json
import math
import os
import re
import subprocess

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[2]
DEST=ROOT/"docs/screenshots"
STUDIO="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
ROUTES={"pdf":"/pdf-to-pagemaker-7-pmd-converter/","image":"/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/","word":"/word-doc-and-docx-to-pagemaker-7-pmd-converter/"}
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
MAGIC=b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"
manifest={}


def focus(page, selector, margin=90):
    page.locator(selector).first.evaluate("(e,m)=>scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-m))",margin)
    page.wait_for_timeout(250)


def annotated(page, name, markers):
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(350)
    im=Image.open(BytesIO(page.screenshot(animations="disabled",caret="hide"))).convert("RGB")
    w,h=im.size
    draw=ImageDraw.Draw(im)
    rad=13 if w<600 else 17
    font=ImageFont.truetype(FONT,14 if w<600 else 18)
    boxes=[]
    for selector,label in markers:
        loc=page.locator(selector).first
        expect(loc).to_be_visible()
        b=loc.bounding_box()
        x=max(2,b["x"]);y=max(2,b["y"]);r=min(w-2,b["x"]+b["width"]);bottom=min(h-2,b["y"]+b["height"])
        assert r-x>12 and bottom-y>12,(name,selector,b)
        boxes.append((x,y,r,bottom,label))
    controls=page.evaluate("""()=>[...document.querySelectorAll('button,input,select,textarea,a,summary')].map(e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]}).filter(b=>b[2]-b[0]>6&&b[3]-b[1]>6&&b[0]>=0&&b[1]>=0&&b[2]<=innerWidth&&b[3]<=innerHeight)""")
    used=[]
    color="#632bc4"
    for n,(x,y,r,bottom,label) in enumerate(boxes,1):
        cx,cy=(x+r)/2,(y+bottom)/2
        candidates=[(x-rad-13,cy,x,cy),(r+rad+13,cy,r,cy),(cx,y-rad-13,cx,y),(cx,bottom+rad+13,cx,bottom),
                    (x-rad-13,y-rad-13,x,y),(r+rad+13,y-rad-13,r,y)]
        def score(c):
            bx,by,tx,ty=c
            if not(rad+3<bx<w-rad-3 and rad+3<by<h-rad-3):return 1e8
            if any(abs(bx-u)<rad*2+4 and abs(by-v)<rad*2+4 for u,v in used):return 1e8
            overlap=sum(1 for ax,ay,ar,ab,_ in boxes if ax-rad<bx<ar+rad and ay-rad<by<ab+rad)
            obscured=sum(1 for ax,ay,ar,ab in controls if ax-rad<bx<ar+rad and ay-rad<by<ab+rad)
            return overlap*100+obscured*45+math.hypot(tx-bx,ty-by)
        bx,by,tx,ty=min(candidates,key=score)
        if score((bx,by,tx,ty))>=1e8:
            bx=max(rad+3,min(w-rad-3,cx));by=max(rad+3,min(h-rad-3,y-rad-4))
        used.append((bx,by))
        draw.rounded_rectangle((x-1,y-1,r+1,bottom+1),radius=5,outline="white",width=5)
        draw.rounded_rectangle((x-1,y-1,r+1,bottom+1),radius=5,outline=color,width=3)
        a=math.atan2(ty-by,tx-bx)
        draw.line((bx,by,tx,ty),fill="white",width=6)
        draw.line((bx,by,tx,ty),fill=color,width=3)
        draw.polygon([(tx,ty),(tx-11*math.cos(a-.55),ty-11*math.sin(a-.55)),(tx-11*math.cos(a+.55),ty-11*math.sin(a+.55))],fill=color)
        draw.ellipse((bx-rad,by-rad,bx+rad,by+rad),fill=color,outline="white",width=2)
        draw.text((bx,by),str(n),font=font,fill="white",anchor="mm")
    # Existing GitHub screenshot paths stay stable. Quantize only PNG pixel
    # storage to lower file size while preserving the actual screenshot.
    im.save(DEST/name,optimize=True)
    manifest[name]=[label for *_,label in boxes]
    print(name,im.size,flush=True)


def new_context(browser,base,mobile=False):
    c=browser.new_context(viewport={"width":390 if mobile else 1440,"height":844 if mobile else 960},is_mobile=mobile,has_touch=mobile,accept_downloads=True,device_scale_factor=1)
    c.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    errors=[]
    c.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
    q=c.new_page();q.set_default_timeout(30000);q.on("pageerror",lambda err:errors.append(str(err)))
    return c,q,errors


def check_saved(page):
    expect(page.locator("#studio-save-state")).to_have_text("Saved on this device",timeout=25000)


proc=subprocess.Popen(["node","cli/pmd-converter.mjs","web","--port","0","--no-open"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1)
try:
    while True:
        line=proc.stdout.readline()
        m=re.search(r"http://127\.0\.0\.1:\d+/",line)
        if m:
            base=m.group(0)
            break
        if not line:
            raise RuntimeError("installed server failed to start")
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path=os.environ.get("PMD_TEST_CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        c,q,errors=new_context(b,base)
        q.goto(base);expect(q.locator(".toolkit-card")).to_have_count(6)
        assert q.locator('meta[name="pmd-runtime"]').get_attribute("content")=="installed"
        focus(q,".toolkit-grid")
        annotated(q,"local-web.png",[(f'.toolkit-card[data-tool="{k}"] .toolkit-action',label) for k,label in [
            ("pdf","PDF to PMD"),("image","Image to PMD"),("word","Word to PMD"),("studio","Create new Design Studio layout"),("templates","Browse native blank PMD presets"),("editorial","Browse editable Editorial layouts")]])
        q.locator('.toolkit-card[data-tool="editorial"]').click()
        expect(q.locator("#studio-design-purpose")).to_have_value("Editorial")
        expect(q.locator(".studio-design-card").first).to_be_visible()
        assert not errors,errors
        c.close()
        for kind,name in [("pdf","site-home.png"),("image","image-tool.png"),("word","word-tool.png")]:
            c,q,errors=new_context(b,base)
            q.goto(base.rstrip("/")+ROUTES[kind])
            if kind=="pdf":q.locator("#pdf-target-preset").select_option("a4-portrait")
            q.locator("[data-try-sample]").click()
            prefix="img-" if kind=="image" else ""
            expect(q.locator("#"+prefix+"status-text")).to_contain_text("Ready:",timeout=90000)
            if kind=="image":q.locator("#img-page-preset").select_option("a4-portrait")
            focus(q,"#"+prefix+"workbench")
            markers=[("#img-page-preset","Target sheet"),("#img-placement-mode","Image placement"),("#img-preview-paper","Rendered artwork preview")] if kind=="image" else [("#page-thumbs","Select pages"),("#preview-paper","Inspect rendered page"),("#placement-mode","Choose placement")]
            # Desktop settings may sit lower in the workbench; keep all actual controls in frame.
            focus(q,"#img-page-preset" if kind=="image" else "#"+prefix+"workbench",120 if kind=="image" else 85)
            annotated(q,name,markers)
            q.locator("#"+prefix+"convert-btn").click()
            q.wait_for_function("(id)=>document.querySelector('#'+id+' a[download]')!==null",arg=prefix+"results-list",timeout=90000)
            with q.expect_download(timeout=60000) as dl:q.locator("#"+prefix+"results-list a[download]").first.click()
            assert Path(dl.value.path()).read_bytes()[:8]==MAGIC
            assert not errors,(kind,errors)
            print(kind,"offline installed sample PMD download verified",flush=True)
            c.close()
        for mobile in (False,True):
            c,q,errors=new_context(b,base,mobile)
            q.goto(base.rstrip("/")+STUDIO+"?template=a4-portrait")
            q.locator("#studio-new-title").fill("Sample layout")
            q.locator("#studio-create button[type=submit]").click()
            q.locator("#studio-add-text").click()
            q.locator("#studio-inline-text").fill("PMD Converter")
            q.locator("#studio-inline-text").press("Escape")
            check_saved(q)
            if mobile:
                focus(q,".studio-toolbar")
                annotated(q,"studio-mobile.png",[('[data-studio-panel="canvas"]',"Canvas"),('[data-studio-panel="layers"]',"Pages & layers"),('[data-studio-panel="properties"]',"Properties"),("#studio-quick-actions","Quick actions"),("#studio-export","Export PMD")])
                q.locator('[data-studio-panel="layers"]').click()
                q.locator(".studio-layer-button").first.click()
                q.locator("#studio-quick-actions").click()
                expect(q.locator("#studio-quick-menu")).to_be_visible()
                annotated(q,"studio-phone-quick-actions.png",[("#studio-quick-menu .studio-quick-close","Close contextual menu"),("#studio-quick-menu","Available actions for current selection")])
            else:
                q.locator("#studio-font").select_option("Noto Sans Devanagari")
                q.locator("#studio-font-size").fill("32")
                q.locator("#studio-font-size").press("Tab")
                check_saved(q);focus(q,".studio-toolbar")
                annotated(q,"studio-desktop.png",[("#studio-add-text","Insert text"),("#studio-quick-actions","Quick actions"),("#studio-layer-panel","Pages and layers"),("#studio-font","Selected text font"),("#studio-export","Export PMD")])
                q.locator(".studio-layer-button").first.click(button="right")
                expect(q.locator("#studio-quick-menu")).to_be_visible()
                annotated(q,"studio-quick-actions.png",[("#studio-quick-menu .studio-quick-close","Close contextual menu"),("#studio-quick-menu","Available actions for selected layer")])
            q.locator("#studio-quick-menu .studio-quick-close").click()
            q.locator("#studio-export").click()
            expect(q.locator("#studio-preview-heading")).to_have_text("Export PageMaker 7 PMD")
            with q.expect_download(timeout=60000) as dl:q.locator("#studio-confirm-export").click()
            assert Path(dl.value.path()).read_bytes()[:8]==MAGIC
            assert not errors,(mobile,errors)
            print("mobile" if mobile else "desktop","offline installed Studio PMD download verified",flush=True)
            c.close()
        b.close()
    (DEST/"local-ui-markers.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n")
finally:
    proc.terminate()
    try:proc.wait(timeout=5)
    except subprocess.TimeoutExpired:proc.kill()
