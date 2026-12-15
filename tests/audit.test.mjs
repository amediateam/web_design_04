import test from 'node:test';
import assert from 'node:assert/strict';
import { discover,isMap,origin } from '../scripts/audit-production.mjs';
test('rejects HTML fallback and recognizes v3 maps',()=>{assert.equal(isMap('<html>'),false);assert.equal(isMap('{"version":3,"sources":[]}'),true);});
test('discovers same origin entry and lazy import',()=>{assert.deepEqual(discover('<script src="/assets/a.js"></script>',origin+'/','html'),[origin+'/assets/a.js']);assert.deepEqual(discover('import("./lazy.js")',origin+'/assets/a.js','js'),[origin+'/assets/lazy.js']);});
test('does not follow other origins',()=>{assert.deepEqual(discover('<script src="https://other.test/a.js"></script>',origin+'/','html'),[]);});
