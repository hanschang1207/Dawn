from pathlib import Path
from base64 import b64encode
s=Path('index.html').read_text(encoding='utf-8').replace('<script src="battle.js"></script>','<script>'+Path('battle.js').read_text(encoding='utf-8')+'</script>')
for f in Path('.').glob('*.png'):
 s=s.replace('src="'+f.name+'"','src="data:image/png;base64,'+b64encode(f.read_bytes()).decode()+'"')
Path('../Dawn-v0.7.3-Shrine.html').write_text(s,encoding='utf-8')
