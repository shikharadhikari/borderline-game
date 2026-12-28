# Renders the tab icon, home-screen icon and link preview picture. Usage: python3 assets.py
from playwright.sync_api import sync_playwright
INK='#1c1b33'
icon=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#ffd166"/><g stroke="{INK}" stroke-width="3" stroke-linejoin="round"><circle cx="32" cy="34" r="24" fill="#38bdf8"/><path d="M17 20q9-10 21-9-1 8-9 8t-12 1zM41 52q4-8 13-9-5 8-13 9z" fill="#4ade80"/></g><g fill="{INK}"><circle cx="25" cy="34" r="3.5"/><circle cx="40" cy="34" r="3.5"/></g><path d="M25 43q7 7 15 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/></svg>'
open('assets/icon.svg','w').write(icon)
og=f'''<style>{open('fonts.css').read()}body{{margin:0;width:1200px;height:630px;background:#17133a;color:#fff8e7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;font:800 36px Nunito}}
svg{{width:220px}}h1{{margin:0;font:400 150px/1 'Lilita One';color:#ffd166;-webkit-text-stroke:16px #07051c;paint-order:stroke fill}}p{{margin:0}}</style>{icon}<h1>Borderline</h1><p>20 quick geography games. Play solo or with friends.</p>'''
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':630})
    pg.set_content(og); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300); pg.screenshot(path='assets/og.png')
    pg.set_viewport_size({'width':180,'height':180}); pg.set_content('<style>body{margin:0}svg{width:180px;height:180px;display:block}</style>'+icon.replace('rx="14"','rx="0"')); pg.screenshot(path='assets/apple-touch-icon.png')
    b.close()
