# Builds dist/index.html (host anywhere) and dist/page.html (same page without the document skeleton).
import re,os
r=lambda f:open(f).read()
head='''<title>Borderline</title>
<meta name="claude:search" content="Borderline is a geography quiz game with Don't Bust, Pin Drop, Who's Hiding, Border Hop and flag rounds. Players type answers, pick options or click a world map, alone or with a party code. Bright cartoon arcade styling with light and dark themes.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>\n'''+r('fonts.css')+r('style.css')+'</style>\n'
body='''<div id="wrap"><header><a class="logo" href="#home">Borderline</a><button id="friends"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><circle cx="8" cy="7" r="4"/><circle cx="17" cy="8" r="3"/><path d="M1 21c0-9 14-9 14 0zM16 21c0-3-1-5-2-6 4-3 9 0 9 6z"/></svg> Play with friends</button><button id="theme" aria-label="Switch light or dark theme">◐</button></header><main id="app"></main><footer><a href="#how">How to play</a><a href="#scores">Best scores</a><a href="#options">Options</a><a href="#about">About and privacy</a></footer></div>
'''
js='<script>\nconst DATA='+r('data.json').replace('</','<\\/')+';\nconst FLAGS="'+r('flags.txt')+'";\nconst COLORS='+r('colors.json')+';\n'+r('app.js')+r('art.js')+r('questions.js')+r('modes.js')+r('game.js')+'</script>\n'
os.makedirs('../dist',exist_ok=True)
open('../dist/page.html','w').write(head+body+js)
import base64,shutil
TITLE='Borderline: geography games'
DESC='Twenty quick geography games: flags, capitals, maps and brain twisters. Play solo or send friends a party code.'
icon='data:image/svg+xml;base64,'+base64.b64encode(open('assets/icon.svg','rb').read()).decode()
extra=f'''<meta name="description" content="{DESC}">
<meta name="theme-color" content="#ffd166">
<link rel="icon" type="image/svg+xml" href="{icon}">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<!-- YOUR SETTINGS. report: your email address or a form link; a "Report a wrong answer" button then appears. -->
<script>window.SITE={{report:''}}</script>
<style>body{{margin:0}}</style>
'''
doc_head=head.replace('<title>Borderline</title>',f'<title>{TITLE}</title>')
open('../dist/index.html','w').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+extra+doc_head+'</head>\n<body>\n'+body+js+'</body>\n</html>\n')
for f in ['og.png','apple-touch-icon.png']: shutil.copy('assets/'+f,'../dist/'+f)
