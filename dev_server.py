# Only for testing on your computer. Vercel does not need this file.
from http.server import HTTPServer, SimpleHTTPRequestHandler
from api.ask import handler


class DevHandler(handler, SimpleHTTPRequestHandler):
    # Normal files (like ask.html) are served from this folder.
    # Form submissions (POST) go to your function in api/ask.py.
    do_GET = SimpleHTTPRequestHandler.do_GET


print("Open http://localhost:8000/ask.html  (Ctrl+C to stop)")
HTTPServer(("127.0.0.1", 8000), DevHandler).serve_forever()
