import test from 'node:test';
import assert from 'node:assert/strict';
import {create_retainDecoded,create_warmUrlToCache,create_runPostTask} from '../src/features/journey/runtime/modules/image-cache.js';
const makeScope=()=>{const ac=new AbortController();const s={signal:ac.signal,decodedCache:new Map(),MAX_DECODE_CACHE:2};s.retainDecoded=create_retainDecoded(s);return {s,ac}};
test('LRU eviction and replacement close owned bitmaps exactly once',()=>{const {s}=makeScope();let closed=0;const entry=()=>({bitmap:{close(){closed++}}});s.retainDecoded('a',entry());s.retainDecoded('a',entry());assert.equal(closed,1);s.retainDecoded('b',entry());s.retainDecoded('c',entry());assert.equal(closed,2);assert.deepEqual([...s.decodedCache.keys()],['b','c']);});
test('aborted cache refuses new entries and closes offered bitmap',()=>{const {s,ac}=makeScope();let closed=0;ac.abort();s.retainDecoded('a',{bitmap:{close(){closed++}}});assert.equal(s.decodedCache.size,0);assert.equal(closed,1);});
test('late bitmap cannot attach to a replacement record or survive abort',async()=>{const {s,ac}=makeScope();let finish,closed=0;const oldImage=globalThis.Image,oldBitmap=globalThis.createImageBitmap;
 globalThis.Image=class {naturalWidth=1};globalThis.createImageBitmap=()=>new Promise(r=>finish=r);s.decodeImage=()=>Promise.resolve();
 try{const warm=create_warmUrlToCache(s),p=warm('a');await Promise.resolve();assert.equal(typeof finish,'function');const replacement={bitmap:null,promise:Promise.resolve()};s.retainDecoded('a',replacement);finish({close(){closed++}});await p;assert.equal(replacement.bitmap,null);assert.equal(closed,1);ac.abort();await warm('b');assert(!s.decodedCache.has('b'));}
 finally{if(oldImage===undefined)delete globalThis.Image;else globalThis.Image=oldImage;if(oldBitmap===undefined)delete globalThis.createImageBitmap;else globalThis.createImageBitmap=oldBitmap;}
});
test('decode resolving after abort never creates a bitmap',async()=>{const {s,ac}=makeScope();let decode,created=0;const oldImage=globalThis.Image,oldBitmap=globalThis.createImageBitmap;
 globalThis.Image=class {naturalWidth=1};globalThis.createImageBitmap=()=>{created++;return Promise.resolve({close(){}})};s.decodeImage=()=>new Promise(r=>decode=r);
 try{const p=create_warmUrlToCache(s)('a');ac.abort();s.decodedCache.clear();decode();await p;assert.equal(created,0);assert.equal(s.decodedCache.size,0);}
 finally{if(oldImage===undefined)delete globalThis.Image;else globalThis.Image=oldImage;if(oldBitmap===undefined)delete globalThis.createImageBitmap;else globalThis.createImageBitmap=oldBitmap;}
});
test('fallback idle callback cancelled on lifetime abort',async()=>{const {s,ac}=makeScope();const old=globalThis.window;let cancelled=0,ran=0;globalThis.window={requestIdleCallback(){return 77},cancelIdleCallback(id){assert.equal(id,77);cancelled++}};
 try{const p=create_runPostTask(s)(()=>ran++);ac.abort();await p;assert.equal(cancelled,1);assert.equal(ran,0);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
