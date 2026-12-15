import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {verifyUpstream} from './verify-upstream.mjs';
const base='https://ui-journey.bymona.dev';
const digest=b=>createHash('sha256').update(b).digest('hex');
const capture='recovery-capture';
const expected={
 '/':'2fccffd2e925aacd74acf9f08292c66b34dfd68541fccda33f5c2487e0fdb83d',
 '/journey.js':'c606ba8f35a87eaed2e85159246aca0209e18c2fd4e148cf23ed5b3582b03cd9',
 '/journey-data.js':'7e1fc023bf4bbeb3d528c012240f86b077bfbef74f67dea4cde6a7ead460840c',
 '/journey.css':'f10d17f7a3aa46b1024c8e8cbb9f37ae4f6a530cace7e23f676ad34a33db6956'
};
const inv=JSON.parse(await readFile(capture+'/inventory.json','utf8'));
const analysis=JSON.parse(await readFile(capture+'/v2/analysis.json','utf8'));
async function put(path,body){await mkdir(dirname(path),{recursive:true});await writeFile(path,body);}
const json=(path,obj)=>put(path,JSON.stringify(obj,null,2)+'\n');
async function source(path){
 const rec=inv.records.find(r=>new URL(r.url).pathname===path&&r.status===200);
 assert.equal(rec?.sha256,expected[path],'production drift: '+path);
 const b=await readFile(capture+'/'+rec.sha256);
 assert.equal(digest(b),expected[path]);return b.toString('utf8');
}
const [html,js,dataSource,css]=await Promise.all(Object.keys(expected).map(source));
const upstream=await verifyUpstream();assert.equal(upstream.builtJs,js);assert.equal(upstream.builtCss,css);
const srcPath=capture+'/v2/source.js';await put(srcPath,upstream.js);
const program=ts.createProgram([srcPath],{allowJs:true,noEmit:true,skipLibCheck:true});
const ast=program.getSourceFile(srcPath);assert(ast);assert.equal(ast.parseDiagnostics.length,0);
const checker=program.getTypeChecker();
let mount;
function find(n){if(ts.isFunctionDeclaration(n)&&n.name?.text==='mountJourney')mount=n;ts.forEachChild(n,find);}
find(ast);assert(mount?.body);
const top=mount.parent.statements;
assert.equal(top.length,2,'unexpected outer closure structure');
assert.equal(top[0],mount);
assert.match(top[1].getText(ast),/^mountJourney\(document\.getElementById\('journey'\), window\.JOURNEY, \{ standalone: true \}\);$/);
const extracted=[];
const groups=[
 {path:'src/features/journey/runtime/spring.js',names:['stepSpring']},
 {path:'src/features/journey/runtime/search.js',names:['fuzzyScore']},
 {path:'src/features/journey/runtime/connectors.js',names:['connectorPath']}
];
const comments='// Recovered from hash-matched readable upstream 522a5a8; MIT (BIAsia). See LICENSE.upstream.\n';
const direct=mount.body.statements;
for(const group of groups){
 const nodes=group.names.map(name=>direct.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name));
 assert(nodes.every(Boolean),'missing extraction target '+group.path);
 for(const n of nodes){
  const illegal=new Set();
  function inspect(x){
   if(ts.isIdentifier(x)){
    const sym=checker.getSymbolAtLocation(x);
    for(const decl of sym?.declarations??[]){
     if(decl.getSourceFile()!==ast)continue;
     if(decl.pos>=n.pos&&decl.end<=n.end)continue;
     if(nodes.some(d=>decl.pos>=d.pos&&decl.end<=d.end))continue;
     illegal.add(x.text);
    }
   }
   ts.forEachChild(x,inspect);
  }
  inspect(n);assert.equal(illegal.size,0,'closure capture: '+[...illegal]);
 }
 await put(group.path,comments+nodes.map(n=>'export '+n.getText(ast)).join('\n\n')+'\n');
 for(const n of nodes)extracted.push({name:n.name.text,path:group.path,start:n.getStart(ast),end:n.end,line:ast.getLineAndCharacterOfPosition(n.getStart(ast)).line+1});
}
const start=mount.getStart(ast);
let runtime=mount.getText(ast);
for(const n of [...extracted].sort((a,b)=>b.start-a.start))runtime=runtime.slice(0,n.start-start)+runtime.slice(n.end-start);
const imports=groups.map(g=>'import { '+g.names.join(', ')+' } from "./'+g.path.split('/').at(-1)+'";').join('\n');
await put('src/features/journey/runtime/mount-journey.js',comments+imports+'\nexport '+runtime+'\n');
const dataAst=ts.createSourceFile('data.js',dataSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
assert.equal(dataAst.statements.length,1);
const assignment=dataAst.statements[0].expression;
assert(ts.isBinaryExpression(assignment));assert.equal(assignment.left.getText(dataAst),'window.JOURNEY');
const data=JSON.parse(assignment.right.getText(dataAst));assert.equal(data.schemaVersion,2);
const nodes=[...data.graph.nodes,...data.branches.flatMap(b=>b.nodes)];
const ids=new Set(nodes.map(n=>n.id));assert.equal(ids.size,nodes.length);
for(const n of nodes)if(n.screen)assert(data.screens[n.screen],'unknown screen '+n.screen);
for(const e of [...data.graph.edges,...data.branches.flatMap(b=>b.edges)])assert(ids.has(e.from)&&ids.has(e.to),'dangling edge');
await json('src/data/journey.json',data);
await put('public/journey.css',css);
const media=[...new Set(analysis.media)].map(s=>new URL(s,base+'/'));
assert.equal(media.length,47);
const records=[];
for(let i=0;i<media.length;i+=6)await Promise.all(media.slice(i,i+6).map(async u=>{
 assert.equal(u.origin,base);assert.match(u.pathname,/^\/(?:assets\/[a-zA-Z0-9._-]+\.webp|mona-sans\.woff2)$/);
 const version=u.searchParams.get('v');assert.match(version,/^[0-9a-f]{10,12}$/);
 const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200,u.href);
 const bytes=Buffer.from(await r.arrayBuffer());assert(bytes.length>0&&bytes.length<20_000_000);
 const sha=digest(bytes);assert(sha.startsWith(version),'media digest mismatch: '+u.href);
 await put('public'+u.pathname,bytes);
 records.push({url:u.href,path:'public'+u.pathname,sha256:sha,bytes:bytes.length,status:r.status});
}));
records.sort((a,b)=>a.path.localeCompare(b.path));
await json('recovery/v2/media-registry.json',records);
await json('recovery/v2/module-registry.json',analysis.modules.map(m=>({...m,destination:extracted.find(x=>x.name===m.name)?.path??'src/features/journey/runtime/mount-journey.js',sourceLine:extracted.find(x=>x.name===m.name)?.line??null,status:extracted.some(x=>x.name===m.name)?'EXTRACTED':'PRESERVED_IN_RUNTIME'})));
await json('recovery/v2/dependency-graph.json',{definition:'Direct identifier call sites resolved by name; candidate edges, not scope-proven call graph.',edges:analysis.edges});
await json('recovery/v2/data-schema.json',analysis.dataSchema);
await json('recovery/v2/state-candidates.json',analysis.state);
await json('recovery/v2/event-registry.json',analysis.events);
assert.match(js,/params\.get\('node'\)/);assert.match(js,/params\.get\('detail'\)/);
await json('recovery/v2/route-registry.json',{path:'/',query:[{key:'node',purpose:'locate graph node'},{key:'detail',purpose:'open screen detail'}],nodeIds:[...ids],aliases:data.nodeAliases,history:analysis.history.filter(x=>x.owner!=='bootstrap'),status:'STATIC_EVIDENCE',unobservedPaths:'HOLD'});
await json('recovery/v2/evidence-matrix.json',{sourceHashes:expected,upstream:{repo:'https://github.com/BIAsia/ui-journey-review',license:'MIT',tree:'aa58923a4bae5a8582c52e6152a18124e535760a',productionCommit:'522a5a8006d6dcfe9707a9bf5523d845c16cbc79',jsCssDigestMatch:true},checks:[{id:'E01',status:'PASS',check:'four production hashes matched'},{id:'E02',status:'PASS',check:'data parsed without eval and node/edge references validated'},{id:'E03',status:'PASS',check:'three functions extracted; no original-scope symbol captures'},{id:'E04',status:'PASS',check:'47 media version prefixes matched SHA-256'},{id:'E05',status:'HOLD',check:'full pixel parity and React-native rendering'},{id:'E06',status:'PASS',check:'upstream JS/CSS reproduce production SHA-256; data source build revision not independently rebuilt'}]});
await json('recovery/v2/summary.json',{modules:analysis.modules.length,callSites:analysis.edges.length,stateCandidates:analysis.state.length,eventSites:analysis.events.length,screens:Object.keys(data.screens).length,nodes:nodes.length,edges:data.graph.edges.length+data.branches.reduce((s,b)=>s+b.edges.length,0),branches:data.branches.length,media:records.length,extracted:extracted.map(({name,path,line})=>({name,path,line})),bytes:records.reduce((n,r)=>n+r.bytes,0)});
console.log('SNAPSHOT',await readFile('recovery/v2/summary.json','utf8'));
