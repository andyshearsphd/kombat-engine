#!/usr/bin/env python3
"""A quick run of a game in WebKit, the browser family of iPhone Safari: title, a win and its saved climb, one bad frame, a
fight, and every special of two fighters. Needs WebKitGTK (apt: gir1.2-webkit2-4.1 python3-gi xvfb); run.py skips it if missing.
Run by run.py under xvfb with the system Python: webkit.py <address of the served game>"""
import json, sys
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import GLib, Gtk, WebKit2

JS = r"""
window.__errs=[]; window.addEventListener('error',e=>window.__errs.push(e.message)); window.MK_SPEED=3;
(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)), out=x=>webkit.messageHandlers.out.postMessage(JSON.stringify(x));
 try { for(let i=0;i<100&&!(window.LAB&&MK.screen==='play');i++) await wait(100); await wait(500); const o={version:MK.version};
  let hurt=0, played=0; for(const me of LAB.ME.slice(0,2)){ LAB.pick.me=me.id; LAB.match(); for(const it of LAB.items().filter(i=>['SPECIALS','FINISHERS','WIN'].includes(i.group)&&!i.you)){ LAB.play(it); for(let i=0;i<600&&MK.lab.busy;i++) await wait(50); played++; if(MK.lab.busy){ o.stuck=me.id+': '+it.name; break; } } }
  o.played=played; const h=MK.p2.def, keep=h.head; let once=true; h.head=function(...x){ if(once){once=false; throw new Error('one bad frame');} return keep.apply(this,x); }; const t0=MK.game.time; await wait(1500); o.ranOn=MK.game.time-t0; o.caught=MK.errors.n; o.last=MK.errors.last; out(o); } catch(e) { out({failed:String(e)}); } })();
"""
result = {}
ucm = WebKit2.UserContentManager(); ucm.register_script_message_handler('out')
def got(_, r): result.update(json.loads(r.get_js_value().to_string())); Gtk.main_quit()
ucm.connect('script-message-received::out', got)
ucm.add_script(WebKit2.UserScript.new(JS, WebKit2.UserContentInjectedFrames.TOP_FRAME, WebKit2.UserScriptInjectionTime.START, None, None))
view = WebKit2.WebView.new_with_user_content_manager(ucm); view.get_settings().set_media_playback_requires_user_gesture(False)
win = Gtk.Window(); win.set_default_size(844, 390); win.add(view); win.show_all(); view.load_uri(sys.argv[1] + '?lab=1')
GLib.timeout_add(110000, Gtk.main_quit); Gtk.main(); print(json.dumps(result or {'failed': 'nothing came back in 110 seconds'}))
