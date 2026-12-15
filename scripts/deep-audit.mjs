import { readFile, mkdir, writeFile } from 'node:fs/promises';
import ts from 'typescript';
import { createHash } from 'node:crypto';
const capture='recovery-capture';
const inv=JSON.parse(await readFile(capture+'/inventory.json','utf8'));
const source=async path=>{
 const r=inv.records.find(r=>new URL(r.url).pathname===path&&r.status===200);
 if(!r?.sha256)throw Error('missing '+path);
 const b=await readFile(capture+'/'+r.sha256,'utf8');
 if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('digest mismatch '+path);
 return b;
};
const js=await source('/journey.js'), data=await source('/journey-data.js'), css=await source('/journey.css'), html=await source('/');
const ast=ts.createSourceFile('journey.js',js,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const dAst=ts.createSourceFile('data.js',data,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const line=(a,n)=>a.getLineAndCharacterOfPosition(n.getStart(a)).line+1;
const rows=[],calls=[],state=[],events=[],refs=[],history=[],network=[];
let mount;
function walk(n,owner='bootstrap'){
 if(ts.isFunctionDeclaration(n)&&n.name){owner=n.name.text;if(owner==='mountJourney')mount=n;rows.push({name:owner,kind:'function',line:line(ast,n),end:ast.getLineAndCharacterOfPosition(n.end).line+1,parameters:n.parameters.map(p=>p.name.getText(ast))});}
 if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)){
  const isFn=n.initializer&&(ts.isArrowFunction(n.initializer)||ts.isFunctionExpression(n.initializer));
  if(isFn){owner=n.name.text;rows.push({name:owner,kind:'closure',line:line(ast,n),end:ast.getLineAndCharacterOfPosition(n.end).line+1});}
  else if(owner==='mountJourney')state.push({name:n.name.text,line:line(ast,n),init:n.initializer?.getText(ast).slice(0,180)??null});
 }
 if(ts.isCallExpression(n)){
  const callee=n.expression.getText(ast);
  if(/^[A-Za-z_$][\w$]*$/.test(callee))calls.push({from:owner,to:callee,line:line(ast,n)});
  if(/addEventListener$/.test(callee))events.push({owner,line:line(ast,n),target:callee.replace(/\.addEventListener$/,''),event:n.arguments[0]?.getText(ast),options:n.arguments[2]?.getText(ast).slice(0,180)});
  if(/(?:history\.|location\.|URLSearchParams)/.test(callee))history.push({owner,line:line(ast,n),code:n.getText(ast).slice(0,350)});
  if(/(?:^|\.)(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)$/.test(callee))network.push({owner,line:line(ast,n),code:n.getText(ast).slice(0,180)});
 }
 if(ts.isStringLiteralLike(n)&&/\.(?:webp|png|jpg|jpeg|svg|woff2?|avif|gif|mp4)(?:\?|$)/i.test(n.text))refs.push(n.text);
 ts.forEachChild(n,x=>walk(x,owner));
}
walk(ast);
if(!mount)throw Error('mountJourney missing');
let dataValue;
for(const s of dAst.statements)if(ts.isExpressionStatement(s)&&ts.isBinaryExpression(s.expression)&&s.expression.left.getText(dAst)==='window.JOURNEY') {
 const literal=s.expression.right.getText(dAst);
 try{dataValue=JSON.parse(literal)}catch{ console.log('DATA_NON_JSON',literal.slice(0,250)); }
}
function schema(v,depth=0){
 if(v===null)return 'null';
 if(depth>5)return typeof v;
 if(Array.isArray(v)){
  const variants=new Map();
  for(const item of v){const shape=schema(item,depth+1);variants.set(JSON.stringify(shape),shape);}
  return {type:'array',length:v.length,variants:[...variants.values()].slice(0,12)};
 }
 if(typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,schema(x,depth+1)]));
 return typeof v;
}
const names=new Set(rows.map(x=>x.name));
const edges=calls.filter(x=>names.has(x.to));
const media=[...new Set([...refs,...[...data.matchAll(/["']((?:assets\/|\/assets\/)[^"'<> ]+\.(?:webp|png|jpe?g|svg|avif|gif|mp4)(?:\?[^"']*)?)["']/gi)].map(x=>x[1]),...[...css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)].map(x=>x[1]).filter(x=>!x.startsWith('data:'))])];
const out={modules:rows,edges,state,events,history,network,media,dataSchema:dataValue?schema(dataValue):null,sourceHashes:inv.records.filter(x=>x.sha256).map(x=>({url:x.url,sha256:x.sha256}))};
await mkdir('recovery-capture/v2',{recursive:true});
await writeFile('recovery-capture/v2/analysis.json',JSON.stringify(out,null,2));
console.log('V2_SUMMARY',JSON.stringify({functions:rows.filter(x=>x.kind==='function').length,closures:rows.filter(x=>x.kind==='closure').length,edges:edges.length,state:state.length,events:events.length,history:history.length,network:network.length,media:media.length,parseDiagnostics:ast.parseDiagnostics.length,dataParsed:!!dataValue}));
console.log('V2_BOOTSTRAP_HEAD',JSON.stringify(js.split('\n').slice(0,40)));
console.log('V2_BOOTSTRAP_TAIL',JSON.stringify(js.split('\n').slice(-47)));
console.log('V2_DATA_KEYS',JSON.stringify(dataValue?Object.keys(dataValue):null));
console.log('V2_DATA_SCHEMA',JSON.stringify(out.dataSchema).slice(0,26000));
console.log('V2_DATA_SAMPLE',JSON.stringify(dataValue?Object.fromEntries(Object.entries(dataValue).map(([k,v])=>[k,Array.isArray(v)?v.slice(0,1):typeof v==='object'&&v!==null?Object.fromEntries(Object.entries(v).map(([a,b])=>[a,Array.isArray(b)?b.slice(0,1):b])):v])):null).slice(0,14000));
console.log('V2_HISTORY',JSON.stringify(history));
console.log('V2_NETWORK',JSON.stringify(network));
console.log('V2_STATE',JSON.stringify(state).slice(0,18000));
console.log('V2_MEDIA',JSON.stringify(media).slice(0,14000));
console.log('V2_VERSIONS',JSON.stringify(Object.fromEntries(await Promise.all(['next','react','react-dom','typescript','@types/node','@types/react','@types/react-dom'].map(async p=>[p,JSON.parse(await readFile('node_modules/'+p+'/package.json','utf8')).version])))));
