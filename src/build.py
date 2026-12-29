r=lambda f:open(f).read()
html='''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Plotline — студия сценариев</title>
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0b0b0c">
<style>
'''+r('style.css')+r('glass.css')+'''</style></head><body>
<div class="shell"><aside></aside><main></main></div><nav class="mob"></nav><dialog></dialog><div id="toast" role="status"></div><div id="print"></div>
<script>
'''+''.join(r(f) for f in ['icons.js','core.js','drive.js','rock.js','look.js','views.js','dialogs.js','actions.js'])+'''</script></body></html>
'''
open('../index.html','w').write(html)
