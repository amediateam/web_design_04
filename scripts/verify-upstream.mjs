import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
// Faithful implementation of the MIT upstream build.py minifier, commit 522a5a8.
// The original readable JS/CSS are kept unchanged under recovery/upstream.
export function minifyJs(s){
 let out='',i=0,prev='',regexPrev='(,=:[!&|?{};+-*/%^~<>';
 while(i<s.length){
  let ch=s[i],n=s[i+1]||'';
  if(ch==='"'||ch==="'"||ch===String.fromCharCode(96)){
   const q=ch;out+=ch;i++;
   while(i<s.length){const c=s[i];out+=c;if(c==='\\'&&i+1<s.length){i++;out+=s[i];}else if(c===q){i++;break;}i++;}
   prev=q;continue;
  }
  if(ch==='/'&&n==='/'){i+=2;while(i<s.length&&s[i]!=='\n')i++;continue;}
  if(ch==='/'&&n==='*'){i+=2;while(i+1<s.length&&!(s[i]==='*'&&s[i+1]==='/'))i++;i+=2;continue;}
  if(ch==='/'&&(!prev||regexPrev.includes(prev))){
   out+=ch;i++;let cls=false;
   while(i<s.length){const c=s[i];out+=c;if(c==='\\'&&i+1<s.length){i++;out+=s[i];}else if(c==='[')cls=true;else if(c===']')cls=false;else if(c==='/'&&!cls){i++;break;}else if(c==='\n'){i++;break;}i++;}
   prev='/';continue;
  }
  out+=ch;if(!/\s/.test(ch))prev=ch;i++;
 }
 return out.split(/\r\n|[\n\r\u000b\u000c\u0085\u2028\u2029]/).map(l=>l.trim()).filter(Boolean).join('\n')+'\n';
}
export const minifyCss=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).join('\n')+'\n';
const hash=s=>createHash('sha256').update(s).digest('hex');
export async function verifyUpstream(){
 const js=await readFile('recovery/upstream/journey.js','utf8');
 const css=await readFile('recovery/upstream/journey.css','utf8');
 assert.equal(hash(js),'6589333f2bb907bea3bb82839da8af9b8ebbf163e009f391d73b4af8c3b768d3');
 assert.equal(hash(css),'d08494ee66c3941cb037a585e8b29d5b189cca62d6b0981459c1cb0e348f9b23');
 const builtJs=minifyJs(js);
 const builtCss=minifyCss(css.replace('url("mona-sans.woff2")','url("mona-sans.woff2?v=62e40f6e14e5")'));
 assert.equal(hash(builtJs),'c606ba8f35a87eaed2e85159246aca0209e18c2fd4e148cf23ed5b3582b03cd9');
 assert.equal(hash(builtCss),'f10d17f7a3aa46b1024c8e8cbb9f37ae4f6a530cace7e23f676ad34a33db6956');
 console.log('UPSTREAM_MATCH',JSON.stringify({commit:'522a5a8006d6dcfe9707a9bf5523d845c16cbc79',js:hash(builtJs),css:hash(builtCss)}));
 return {js,css,builtJs,builtCss};
}
