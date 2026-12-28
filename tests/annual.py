"""Run after npm run build with Playwright and optional CHROME_BIN."""
import os
from pathlib import Path
from struct import unpack
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 920})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(120000)
    page.goto(Path('dist/index.html').resolve().as_uri())
    page.wait_for_function('!!window.MyTasteSpace')
    page.click('#annual')

    def click(name):
        page.get_by_role('button', name=name, exact=True).click()

    def ready():
        page.wait_for_selector('.recap-actions .solid:enabled:text("下载 PNG")')

    def download(name, file, side):
        ready()
        with page.expect_download() as result:
            click(name)
        path = Path('dist', file+'.png')
        result.value.save_as(path)
        data = path.read_bytes()
        assert data[:8] == b'\x89PNG\r\n\x1a\n'
        assert unpack('>II', data[16:24]) == (side, side)
        print(file, len(data))

    ready()
    click('看示例')
    for i, (style, palette) in enumerate(zip(['年度颁奖礼','纸上档案','幻灯转盘','光影拼贴','粉笔烟花','时光叠卡','活页手帐'],
                                              ['美拉德','莫兰迪','马卡龙','莫兰迪','马卡龙','美拉德','莫兰迪'])):
        click(style)
        click(palette)
        download('下载 PNG', 'layout'+str(i), 3600)
        if not i:
            page.screenshot(path='dist/editor.png')
    click('选择阅读')
    download('下载阅读 · 1200 px', 'reading', 1200)
    page.locator('.recap-list button[aria-pressed=true]').first.click()
    assert page.locator('.recap-list button[aria-pressed=true]').count() == 5
    page.locator('.recap-item').nth(2).get_by_text('设为主图').click()
    assert page.locator('.recap-item').nth(2).inner_text().startswith('1 ')
    click('本机 AI 配图')
    page.wait_for_selector('.recap-controls > small:text("已")')
    click('回到收藏')
    page.evaluate("""async()=>window.testEntry=await MyTasteSpace.store.create({
        module:'books', title:'联动测试', note:'插入测试', image:sampleArt[1]})""")
    page.get_by_text('联动测试', exact=False).first.wait_for()
    ready()
    page.evaluate('MyTasteSpace.store.remove(testEntry.id)')
    page.get_by_text('本年度暂无此类收藏').wait_for()
    ready()
    page.set_viewport_size({'width':390,'height':820})
    assert page.locator('dialog').evaluate('el=>el.scrollWidth<=el.clientWidth')
    assert not errors, errors
    print('PASS')
    browser.close()
