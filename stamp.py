"""Run before publishing: python room-src/stamp.py
Gives every script and stylesheet a version number taken from its contents, so a browser can never mix old and new files."""
import re, glob, hashlib, json
files = sorted(glob.glob('js/*.js') + glob.glob('css/*.css'))
read = lambda f: open(f, encoding='utf8').read()
html = {f: re.sub(r'\?v=\w+', '', re.sub(r'  <script type="importmap">.*?</script>\n', '', read(f), flags=re.S)) for f in ('index.html', 'os.html')}
v = hashlib.sha1(''.join([read(f) for f in files] + list(html.values())).encode()).hexdigest()[:8]
imap = json.dumps({'imports': {'./' + f.replace('\\', '/'): f"./{f.replace(chr(92), '/')}?v={v}" for f in files if f.endswith('.js')}})
for f, s in html.items():
    s = re.sub(r'((?:href|src)="(?:css|js)/[\w.-]+)"', rf'\1?v={v}"', s)
    s = s.replace('</head>', f'  <script type="importmap">{imap}</script>\n</head>', 1)
    open(f, 'w', encoding='utf8', newline='\n').write(s)
print('version', v)
