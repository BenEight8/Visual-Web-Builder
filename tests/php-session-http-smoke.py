"""Real PHP + VWB HTTP regression without requiring browser network access.
Models browser cookie replay; does not claim to verify Chromium CHIPS acceptance.
Optional argument: path to the project's real functions.php (read only).
"""
import http.client,json,re,subprocess,sys,urllib.parse
from pathlib import Path
fixture=Path(__file__).with_name('php-session-browser-server.js')
server=subprocess.Popen(['node',str(fixture),*(sys.argv[1:] or ['-'])],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    a,b=json.loads(server.stdout.readline())
    def request(base,path='/',method='GET',data=None,cookies='',origin=None,site='same-origin'):
        h={'Sec-Fetch-Site':site}
        if cookies:h['Cookie']=cookies
        if method=='POST':h.update({'Origin':origin or base,'Content-Type':'application/x-www-form-urlencoded'})
        c=http.client.HTTPConnection('127.0.0.1',urllib.parse.urlsplit(base).port,timeout=10)
        c.request(method,path,body=urllib.parse.urlencode(data) if data is not None else None,headers=h)
        r=c.getresponse(); result=(r.status,r.read().decode(),[v for k,v in r.getheaders() if k.lower()=='set-cookie'],r.getheader('Location'));c.close();return result
    def csrf(html):return re.search(r'name="csrf" value="([0-9a-f]{64})"',html)[1]
    def cookie(res):
        fields=res[2];assert len(fields)==1,fields
        v=fields[0];assert re.search(r'^__Secure-vwb-[0-9a-f]{32}-PHPSESSID=[A-Za-z0-9_-]+;',v)
        for attr in ['httponly','secure','samesite=none','partitioned','path=/']:assert attr in v.lower(),attr
        return v.split(';')[0]
    s=request(a,'/index.php',site='cross-site');assert s[0]==200;token=csrf(s[1]);ca=cookie(s)
    t=request(b,'/index.php',site='cross-site');cb=cookie(t);assert ca.split('=')[0]!=cb.split('=')[0]
    assert request(a,'/login.php','POST',{'csrf':token})[0]==403
    assert request(a,'/login.php','POST',{'csrf':'wrong'},ca)[0]==403
    assert request(a,'/login.php','POST',{'csrf':token},ca,origin='https://invalid.example',site='cross-site')[0]==403
    assert request(a,'/login.php','POST',{'csrf':token},ca,site='cross-site')[0]==403
    # Cookie from the other preview, unprefixed cookie, and corrupted ciphertext are ignored.
    for wrong in [cb,'PHPSESSID=unrelated',ca.split('=')[0]+'=invalid']:
        assert request(a,'/login.php','POST',{'csrf':token},wrong)[0]==403
    logged=request(a,'/login.php','POST',{'csrf':token},ca+'; '+cb);assert logged[0]==303 and logged[3]=='/index.php';rotated=cookie(logged);assert rotated!=ca
    state=request(a,'/index.php',cookies=rotated+'; '+cb,site='cross-site');assert '>Connecté</h1>' in state[1];assert csrf(state[1])!=token
    assert '>Déconnecté</h1>' in request(b,'/index.php',cookies=rotated+'; '+cb)[1]
    upstream=json.loads(request(a,'/echo.php',cookies=rotated+'; '+cb+'; PHPSESSID=other')[1]);assert set(upstream)=={'PHPSESSID'};assert upstream['PHPSESSID'] not in rotated
    cookies=request(a,'/cookies.php',cookies=rotated)[2];assert len(cookies)==3
    assert any('path_only=' in v and 'path=/sub' in v.lower() for v in cookies)
    assert any('expires=' in v and 'expires=' in v.split(';',1)[1].lower() for v in cookies)
    for v in cookies:assert 'partitioned' in v.lower() and 'httponly' in v.lower()
    deletion=request(a,'/delete.php',cookies=rotated)[2];assert len(deletion)==1 and 'max-age=0' in deletion[0].lower()
    logout=request(a,'/logout.php','POST',{'csrf':csrf(state[1])},rotated);assert logout[0]==303;out=cookie(logout);assert out!=rotated
    assert '>Déconnecté</h1>' in request(a,'/index.php',cookies=out)[1]
    print('PASS real PHP CSRF, HTTP gateway, cookie attributes, opaque values, origin protection, preview isolation, login and logout with rotation, refresh, multi-cookie, path/expiry/deletion headers')
finally:
    server.stdin.close();server.wait(timeout=15)
