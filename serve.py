"""Local preview: python serve.py [port]  ->  http://localhost:8000 (always serves the latest files)"""
import sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
print(f'http://localhost:{port}', flush=True); ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
