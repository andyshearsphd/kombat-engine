"""Shared by every check: serving a game, opening pages at phone size, and keeping score."""
import contextlib, functools, http.server, json, os, threading
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
PHONE = {'width': 844, 'height': 390}
ARGS = ['--autoplay-policy=no-user-gesture-required']


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        with contextlib.suppress(ConnectionError): super().handle()


@contextlib.contextmanager
def serve(root):
    """Serves a folder on a free port and gives back its address."""
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try: yield f'http://127.0.0.1:{srv.server_port}/'
    finally: srv.shutdown()


class Score:
    """Counts what passed; failures and notes are printed as they come."""
    def __init__(self, game): self.game, self.passed, self.failed, self.notes = game, 0, [], []
    def ok(self, name, cond, extra=''):
        if cond: self.passed += 1
        else: self.failed.append(name); print(f'   FAIL {name}' + (f'  [{extra}]' if extra not in ('', None) else ''), flush=True)
        return bool(cond)
    def note(self, text): self.notes.append(text); print(f'   note: {text}', flush=True)


async def page(browser, init='', errors=None, **ctx):
    """A phone-sized page in its own context. Errors the game catches and plays through land in errors too."""
    c = await browser.new_context(viewport=PHONE, **ctx); pg = await c.new_page()
    if errors is not None: pg.on('pageerror', lambda e: errors.append(str(e)))
    if init: await pg.add_init_script(init)
    return pg
