"""Optional integration test. Run from repository root with a Playwright Chromium."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1000,'height':760})
    page.set_default_timeout(90000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:print(m.text[:150]) if m.type=='error' else None)
    page.goto(os.getenv('APP_URL',Path('dist/index.html').resolve().as_uri()))
    page.wait_for_function('!!window.MyTasteSpace')
    page.wait_for_selector('#pins button')
    page.wait_for_timeout(1800)
    page.screenshot(path='dist/start.png')
    print('room ready')
    def pin_positions():
        return page.locator('#pins button').evaluate_all('bs=>bs.map(b=>[b.offsetLeft,b.offsetTop])')
    before = pin_positions()
    page.keyboard.down('w')
    page.wait_for_timeout(450)
    page.keyboard.up('w')
    assert pin_positions() != before, 'W must move the camera from the entrance'
    page.click('#home')
    page.wait_for_timeout(1200)
    pad = page.locator('#pad').bounding_box()
    page.mouse.move(pad['x']+pad['width']/2, pad['y']+12)
    page.mouse.down()
    page.wait_for_timeout(450)
    page.mouse.up()
    assert pin_positions() != before, 'Joystick must move from the entrance'
    page.click('#home')
    page.wait_for_timeout(1200)
    pins = page.locator('#pins button')
    assert pins.count() == 4
    for i, title in enumerate(['书架','唱片机','放映机','旅行手账']):
        pins.nth(i).click()
        assert page.locator('h2').text_content().startswith(title)
        assert page.locator('dialog').evaluate('d=>d.offsetWidth===innerWidth && d.offsetHeight===innerHeight')
        assert page.evaluate("document.activeElement.id === 'close'")
        if i in (0, 2):
            media = page.frame_locator('.media-view')
            if i == 0:
                covers = media.locator('.vitsoe-book-wrapper')
                covers.nth(1).click()
                media.locator('.reading').wait_for()
                media.get_by_role('button', name='归位').click()
                media.locator('.reading').wait_for(state='detached')
            else:
                posters = media.locator('.gallery-thumbs button')
                posters.nth(1).click()
                media.locator('.gallery-top .swiper-slide:nth-child(2).swiper-slide-active').wait_for()
                assert media.locator('.details h1').inner_text() == posters.nth(1).get_attribute('aria-label')
        page.keyboard.press('Escape')
        page.wait_for_selector('dialog', state='hidden')
    assert page.inner_text('#progress') == '已点亮 0 / 4'
    page.evaluate("""async()=>{
        const store=MyTasteSpace.store
        await store.create({module:'books',title:'沿河散步',note:'灯火落进水面，晚风翻过一页。',date:'2025-03-01',tags:['自然']})
        await store.create({module:'travel',title:'京都',note:'沿着鸭川走到日落。',tags:['黄昏','河岸'],location:{lat:35.01,lon:135.77},date:'2025-04-02'})
        await store.create({module:'movies',title:'窗外的小城',note:'喜欢片尾的长镜头。',image:window.sampleArt[7],date:'2025-06-11'})
        const audio=await (await fetch(document.querySelector('audio').src)).blob()
        await store.create({module:'music',title:'Bossa Antigua',note:'Kevin MacLeod',audio,date:'2025-07-16',tags:['咖啡','午后']})
    }""")
    page.reload()
    page.wait_for_function("document.querySelectorAll('#pins .lit').length===4")
    assert page.evaluate('async()=>(await MyTasteSpace.store.list()).length')==4
    page.click('#annual')
    page.locator('section select').select_option('2025')
    page.get_by_text('生成九图',exact=True).click()
    page.wait_for_selector('canvas.grid',timeout=180000)
    with page.expect_download() as dl:
        page.get_by_text('下载 PNG',exact=True).click()
    dl.value.save_as('dist/annual.png')
    print('grid exported')
    for key in ['projector','room','books','music','movies','travel']:
        with page.expect_download(timeout=90000) as shot:
            page.evaluate("""async key=>{
                const b=await MyTasteSpace.capture(key)
                const a=document.createElement('a')
                a.download=key+'.png';a.href=URL.createObjectURL(b);a.click()
            }""",key)
        shot.value.save_as('dist/'+key+'.png')
        assert Path('dist/'+key+'.png').stat().st_size>5000
    assert page.evaluate("async()=>(await MyTasteSpace.capture('room')).type")=='image/png'
    page.click('#close')
    page.set_viewport_size({'width':390,'height':820})
    page.screenshot(path='dist/mobile.png')
    assert page.evaluate('document.querySelector("header").scrollWidth<=innerWidth')
    assert page.locator('#pins button:visible').count() == 4
    assert not errors,errors
    print('PASS')
