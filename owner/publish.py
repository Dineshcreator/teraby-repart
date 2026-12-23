"""Local dashboard publisher. Run only on your own PC from a trusted copy."""
import base64, json, mimetypes, secrets, subprocess, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = '127.0.0.1:8764'
ORIGIN = 'http://' + HOST
REPO = 'Dineshcreator/teraby-repart'
API = 'repos/' + REPO
KEY = secrets.token_urlsafe(32)
FILES = set('admin.html admin.js admin.css index.html theme.css app.js site.js catalog.js config.js studio.js gear.webp part0.webp part1.webp part2.webp part3.webp'.split())

def github(path, payload=None):
    args = ['gh', 'api', '--hostname', 'github.com', path]
    body = None
    if payload is not None:
        args += ['--method','PUT','--input','-']
        body = json.dumps(payload).encode()
    proc = subprocess.run(args, input=body, capture_output=True, timeout=45, check=True)
    return json.loads(proc.stdout)

def current():
    obj = github(API+'/contents/catalog.json?ref=main')
    sha = obj['sha']
    if obj.get('encoding') != 'base64':
        obj = github(API+'/git/blobs/'+sha)
    return sha,base64.b64decode(obj['content'])

def publish(data):
    content = data['data']
    if not isinstance(content.get('items'),list) or not isinstance(content.get('site'),dict):
        raise ValueError()
    for item in content['items']:
        if item.get('delivery')=='paid' and not item.get('url','').startswith('https://payhip.com/b/'):
            raise ValueError()
    body=base64.b64encode(json.dumps(content,ensure_ascii=False,indent=2).encode()).decode()
    result=github(API+'/contents/catalog.json',{'message':'Publish Teraby website settings and catalogue','sha':data['sha'],'content':body,'branch':'main'})
    return result['commit']['sha']

class Handler(BaseHTTPRequestHandler):
    def reply(self,status,data=b'',kind='text/plain'):
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host')!=HOST:
            return self.reply(403)
        path=self.path.split('?')[0][1:] or 'index.html'
        if path=='catalog.json':
            try:
                sha,raw=current()
                self.send_response(200)
                self.send_header('Content-Type','application/json')
                self.send_header('Cache-Control','no-store')
                self.send_header('X-Revision',sha)
                self.end_headers()
                self.wfile.write(raw)
            except Exception:
                self.reply(502)
        elif path in FILES:
            raw=(ROOT/path).read_bytes()
            if path=='admin.html':
                raw=raw.replace(b'</head>',b'<meta name="owner-key" content="'+KEY.encode()+b'"></head>')
            self.reply(200,raw,'application/javascript' if path.endswith('.js') else mimetypes.guess_type(path)[0] or 'application/octet-stream')
        else:
            self.reply(404)
    def do_POST(self):
        if self.path!='/publish' or self.headers.get('Host')!=HOST or self.headers.get('Origin')!=ORIGIN or self.headers.get('X-Owner')!=KEY or self.headers.get('Content-Type')!='application/json':
            return self.reply(403)
        try:
            n=int(self.headers['Content-Length'])
            if n<1 or n>8000000:
                return self.reply(413)
            sha=publish(json.loads(self.rfile.read(n)))
            self.reply(200,sha.encode())
        except Exception:
            self.reply(409)

if __name__=='__main__':
    if github('user')['login'].lower()!='dineshcreator':
        raise SystemExit('Sign in to GitHub CLI as Dineshcreator first.')
    server=ThreadingHTTPServer(('127.0.0.1',8764),Handler)
    print('Owner dashboard at '+ORIGIN+'/admin.html . Press Ctrl+C when done.')
    webbrowser.open(ORIGIN+'/admin.html')
    server.serve_forever()
