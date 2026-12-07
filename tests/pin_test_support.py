"""Offline PIN UI fixture. No production PIN is stored in the tests."""
import hashlib
import os

def test_pin():
    value = os.environ.get('VWB_TEST_DEVELOPER_PIN', '')
    if len(value) != 4 or not value.isascii() or not value.isdigit():
        raise SystemExit('Set VWB_TEST_DEVELOPER_PIN locally to run the PIN tests.')
    return value

def install_test_crypto(page):
    # about:blank fixtures are not secure contexts. Only the test fixture bridges
    # PBKDF2 to Python, using the actual algorithm, not a bypass of verification.
    if page.evaluate('() => !!crypto.subtle'):
        return
    page.expose_function('vwbTestPbkdf2', lambda key, salt, iterations: list(hashlib.pbkdf2_hmac('sha256', bytes(key), bytes(salt), iterations, dklen=32)))
    page.evaluate('''() => Object.defineProperty(crypto,'subtle',{value:{
        importKey:async (format, key, algorithm, extractable, usages)=>{
            if(format!=='raw'||algorithm!=='PBKDF2'||extractable||usages[0]!=='deriveBits')throw Error('Unexpected importKey');return Array.from(key);
        },deriveBits:async (params,key,length)=>{
            if(params.name!=='PBKDF2'||params.hash!=='SHA-256'||length!==256)throw Error('Unexpected deriveBits');return Uint8Array.from(await window.vwbTestPbkdf2(key,Array.from(params.salt),params.iterations)).buffer;
        }}})''')
