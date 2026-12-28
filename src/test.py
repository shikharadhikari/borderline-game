# Plays every game to the end in a real browser and reports errors.
from playwright.sync_api import sync_playwright
import os,sys
url='file://'+os.path.abspath('../dist/index.html'); out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    pg=b.new_page(viewport={'width':900,'height':900}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.clock.install(); pg.goto(url)
    pg.screenshot(path=out+'/home.png',full_page=True)
    def play():
        for n in range(300):
            if pg.locator('#home').count(): return True
            if pg.locator('#next').count(): pg.click('#next',force=True); continue
            if pg.locator('#ready').count(): pg.click('#ready'); continue
            if pg.locator('text=Show me the flag').count(): pg.click('text=Show me the flag'); pg.clock.run_for(1500); continue
            if pg.locator('button:has-text("Lock it in")').count(): pg.click('button:has-text("Lock it in")'); continue
            if pg.locator('.options button:enabled').count(): pg.locator('.options button').first.click(); pg.clock.run_for(2500); continue
            if pg.locator('text=Lock in pin').count():
                box=pg.locator('#body canvas').bounding_box(); pg.mouse.click(box['x']+box['width']*.6,box['y']+box['height']*.4); pg.click('text=Lock in pin'); continue
            if pg.locator('text=Give up').count(): pg.click('text=Give up'); continue
            if pg.locator('#answer').count():
                ph=pg.get_attribute('#answer','placeholder'); pg.fill('#answer','London' if 'city' in ph else 'Nepal'); pg.press('#answer','Enter'); continue
            break
        return False
    for m in ['under','twist','pin','quiz','secret','near','run','hl','daily','zoom','flash','thief','impostor','way','tug','shadow','missing','size','odd','emoji']:
        pg.goto(url); pg.click(f'[data-m="{m}"]')
        if m!='daily': pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.fill('#players','A, B' if m=='under' else 'A')
        if m=='quiz': pg.screenshot(path=out+'/title.png',full_page=True)
        pg.click('#go')
        if m in ('zoom','thief','shadow','missing','emoji','way'): pg.screenshot(path=out+f'/n_{m}.png')
        if m=='under': pg.click('#ready'); pg.screenshot(path=out+'/under.png',full_page=True)
        if m=='quiz': pg.locator('.options button').first.click(); pg.screenshot(path=out+'/quiz.png',full_page=True); pg.clock.run_for(2500)
        print(m,play())
    # auto-advance with no taps
    pg.goto(url); pg.click('[data-m="under"]'); pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.fill('#players','A'); pg.click('#go'); pg.fill('#answer','Nepal'); pg.press('#answer','Enter')
    pg.screenshot(path=out+'/reveal.png',full_page=True); pg.clock.run_for(4500); print('auto next',pg.get_attribute('.dots','aria-label'))
    pg.goto(url); pg.click('#friends'); pg.click('#make'); code=pg.inner_text('.code'); pg.goto(url+'#p-'+code); print('join',code,pg.inner_text('.title h2'))
    for h in ['how','scores','options','about']: pg.goto(url+'#'+h); print(h,pg.inner_text('h2'))
    print(pg.evaluate("()=>{let n=0;for(let s=0;s<200;s++){const R=rng('t'+s);for(const m in MODES){if(MODES[m].gen)MODES[m].gen(R);else MODES[m].make(R);n++}}return n}"))
    m=b.new_page(viewport={'width':390,'height':800},color_scheme='dark'); m.on('pageerror',lambda e:errs.append(str(e))); m.goto(url)
    m.screenshot(path=out+'/mhome.png'); print('overflow home',m.evaluate('document.documentElement.scrollWidth-innerWidth'))
    m.click('[data-m="under"]'); m.click('#go'); m.fill('#answer','Nepal'); m.press('#answer','Enter'); m.wait_for_timeout(1200); m.screenshot(path=out+'/mreveal.png'); print('overflow reveal',m.evaluate('document.documentElement.scrollWidth-innerWidth'))
    print('errors',errs[:5]); b.close()
