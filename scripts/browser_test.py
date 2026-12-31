from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading,os,sys
class H(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir(Path(__file__).resolve().parents[1] / "dist")
srv=ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 t=b.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('response',lambda r:errors.append(r.url) if r.status==404 and '404.html' not in r.url else None);t.set_default_timeout(3200)
 def go(path):
  t.goto(url+path);t.evaluate('document.fonts.ready')
 def click(sel):t.locator(sel).first.click()
 for w in [1440,390,320,768,1024,1080]:
  t.set_viewport_size({'width':w,'height':860})
  for f in sorted(Path('.').rglob('*.html')):
   path='/'+f.as_posix().replace('index.html','')
   go(path)
   if t.evaluate("document.body.scrollWidth")>w+1:print('overflow',w,path,t.evaluate('document.body.scrollWidth'),flush=True)
   assert t.evaluate("document.querySelector('header').scrollWidth")<=w+1,(w,path)
  print('width',w,len(errors),errors[:2],flush=True)
  go('/')
  for j in range(6):
   click('.areas [data-area="'+str(j)+'"]')
   assert t.locator('.network text[fill="#65ffee"]').text_content()==t.locator('.areas [aria-pressed=true]').text_content()
  for j,n in enumerate([9,3,2,2,2]):
   click('[data-filter="'+str(j)+'"]');assert t.locator('.entry:visible').count()==n
  if w<1070:click('.burger')
  click('nav a[href="/business/"]')
  for i in range(5):click('[data-step="'+str(i)+'"]')
  for slug in ['iso-20022','cls','offshore-krw']:
   go('/cases/'+slug+'/')
   for i in [1,2,0]:
    click('[data-sim="'+str(i)+'"]');assert t.locator('.warn').count()==int(i!=0)
  go('/solutions/stellar-cyber/');click('.end .action');assert t.input_value('#topic')=='Open XDR'
  click('form button');assert t.locator('form :invalid').count()>0
  for key,val in dict(company='Example',person='QA',email='test@example.com',message='Test').items():t.fill('#'+key,val)
  t.check('#agree')
  t.route('**/thanks/',lambda r:r.fulfill(status=503))
  click('form button');t.wait_for_selector('#error:not(:empty)');assert t.input_value('#message')=='Test'
  t.unroute('**/thanks/')
  t.route('**/thanks/',lambda r:r.fulfill(status=200,body='OK') if r.request.method=='POST' else r.continue_())
  click('form button');t.wait_for_url('**/thanks/');t.unroute('**/thanks/')
 print('errors',errors[:4]);assert not errors