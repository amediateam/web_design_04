import ts from 'typescript';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
const stage=process.argv[2]||'full';
assert(['camera','full'].includes(stage));
const base='recovery/v3/baseline-mount.js',runtime='src/features/journey/runtime';
const src=await readFile(base,'utf8');
const program=ts.createProgram([base],{allowJs:true,noEmit:true,skipLibCheck:true,target:ts.ScriptTarget.ESNext});
const ast=program.getSourceFile(base),checker=program.getTypeChecker();
assert(ast);assert.equal(ast.parseDiagnostics.length,0);
const mount=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='mountJourney');
assert(mount?.body);
const statements=mount.body.statements;
const functions=statements.filter(n=>ts.isFunctionDeclaration(n)&&n.name);
const groups={
 'camera-engine':['syncViewportMetrics','cameraBounds','commitCamera','stopMotion','scheduleFrame','onFrame','stepMotion','isOutOfBounds','settleBoundsIfNeeded','startInertia','flyTo','springPanBy','zoomAroundSpring','zoomAroundImmediate','scheduleWheelSettle','targetScaleForStep','fitMetrics','fitCanvas','focusBounds'],
 'spring-physics':['rubberBand','unrubberBand','applyRubber','invertRubber'],
 'theme-engine':['createLayerImage','markBindingFailed','restoreBindingLayers','switchBindingToTheme','themeSwitch','applyTheme','skipActiveThemeTransition','animateThemeIcon','setTheme'],
 'loader-engine':['finishInitialLoader','trackInitialLoad'],
 'detail-wheel':['maxWheelIndex','renderWheel','stopWheelMotion','scheduleWheelFrame','syncDetailToWheelIndex','springWheelTo','stepWheel','scrubWheelBy'],
 'detail-motion':['clearFlipGhost','animateDetailOpen','animateDetailClose'],
 'minimap':['updateMinimapVisibility','drawMinimap','panToMinimapPoint'],
 'command-palette':['paletteEntries','renderPalette','updatePaletteSelection','openPalette','closePalette','executePaletteItem'],
 'image-cache':['isNodeInViewport','distanceToViewportCenter','retainDecoded','warmUrlToCache','warmBindingStandby','prefetchDetailNeighbors','runPostTask','cancelWarmup','scheduleOppositeThemeWarmup','startOppositeThemeWarmup','escalateOppositeThemeWarmup'],
 'branch-engine':['rebuildView','toggleBranch','branchButton'],
 'detail-viewer':['openScreen','closeDetail','finishDetail','showDetail','switchDetail','cancelDetailPan','resetDetailZoom','zoomDetail'],
 'graph-renderer':['render','setTracedNode'],
 'navigation':['settleHistory','resolveNode','locateNode','applyLocation'],
 'gesture-engine':['recordSample','computeReleaseVelocity','releasePointer','cancelGesture','beginSingleDrag','beginPinch','normalizeWheelDelta','zoomTarget'],
 'lifecycle':['destroy']
};
const byName=new Map(functions.map(n=>[n.name.text,n]));
const groupOf=new Map();
for(const [g,names] of Object.entries(groups))for(const name of names){assert(byName.has(name),'missing function '+name);assert(!groupOf.has(name),'duplicate '+name);groupOf.set(name,g);}
const selected=Object.entries(groups).filter(([g])=>stage==='full'||['camera-engine','spring-physics'].includes(g));
const chosen=new Set(selected.flatMap(([,ns])=>ns));
const line=n=>ast.getLineAndCharacterOfPosition(n.getStart(ast)).line+1;
const symbolOf=n=>ts.isShorthandPropertyAssignment(n.parent)&&n.parent.name===n?checker.getShorthandAssignmentValueSymbol(n.parent):checker.getSymbolAtLocation(n);
function bindingDecl(d){
 return ts.isVariableDeclaration(d)||ts.isBindingElement(d)||ts.isParameter(d)||ts.isFunctionDeclaration(d)||ts.isImportSpecifier(d)||ts.isImportClause(d)||ts.isNamespaceImport(d);
}
function isReference(n){
 const p=n.parent;
 if((ts.isPropertyAccessExpression(p)&&p.name===n)||(ts.isPropertyAssignment(p)&&p.name===n)||(ts.isBindingElement(p)&&(p.name===n||p.propertyName===n))||(ts.isVariableDeclaration(p)&&p.name===n)||(ts.isParameter(p)&&p.name===n)||(ts.isFunctionDeclaration(p)&&p.name===n)||(ts.isFunctionExpression(p)&&p.name===n)||ts.isLabelledStatement(p)&&p.label===n)return false;
 return true;
}
function writeAccess(n){
 let x=n,p=x.parent;
 while(p&&(ts.isParenthesizedExpression(p)||ts.isShorthandPropertyAssignment(p)||ts.isPropertyAssignment(p)||ts.isArrayLiteralExpression(p)||ts.isObjectLiteralExpression(p))){x=p;p=p.parent;}
 if(p&&(ts.isPrefixUnaryExpression(p)||ts.isPostfixUnaryExpression(p))&&[ts.SyntaxKind.PlusPlusToken,ts.SyntaxKind.MinusMinusToken].includes(p.operator))return true;
 if(p&&ts.isBinaryExpression(p)&&p.left===x&&p.operatorToken.kind>=ts.SyntaxKind.FirstAssignment&&p.operatorToken.kind<=ts.SyntaxKind.LastAssignment)return true;
 if(p&&(ts.isForOfStatement(p)||ts.isForInStatement(p))&&p.initializer===x)return true;
 return false;
}
const bindings=new Map(),rows=[],edges=[],state=[],lifecycle=[];
const ownerOf=n=>{
 for(let p=n.parent;p&&p!==mount;p=p.parent){
  if(ts.isFunctionDeclaration(p)||ts.isFunctionExpression(p)||ts.isArrowFunction(p)){
   const name=p.name?.getText(ast)||(ts.isVariableDeclaration(p.parent)?p.parent.name.getText(ast):null);
   if(name)return {name,line:line(p)};
   return {name:'anonymous',line:line(p)};
  }
 }
 return {name:'mountJourney',line:line(mount)};
};
function bindingKind(d){
 if(ts.isFunctionDeclaration(d))return 'function';
 if(ts.isParameter(d))return 'parameter';
 if(ts.isImportSpecifier(d)||ts.isImportClause(d)||ts.isNamespaceImport(d))return 'import';
 let x=d;while(x&&!ts.isVariableDeclarationList(x))x=x.parent;
 return x?(x.flags&ts.NodeFlags.Const?'const':x.flags&ts.NodeFlags.Let?'let':'var'):'unknown';
}
function getCapture(n,fn){
 if(!ts.isIdentifier(n)||!isReference(n))return null;
 const sym=symbolOf(n);
 const d=sym?.declarations?.find(d=>d.getSourceFile()===ast&&bindingDecl(d)&&!(d.pos>=fn.pos&&d.end<=fn.end));
 if(!d)return null;
 const name=n.text,kind=bindingKind(d);
 // Only bindings visible in the mount lexical scope or imported at file level.
 const anchor=d.name??d;
 const owner=ownerOf(anchor);
 assert(owner.name==='mountJourney'||kind==='import','unexpected nested capture '+name+' @ '+line(n));
 const writable=kind==='let'||kind==='var'||kind==='parameter'||kind==='function';
 const write=writeAccess(n);
 assert(!write||writable,'write to read-only capture '+name);
 const prev=bindings.get(name);
 if(prev)assert.equal(prev.line,line(d),'shadowed binding '+name);
 else bindings.set(name,{name,kind,line:line(d),writable,readers:new Set(),writers:new Set()});
 return {name,kind,write,line:line(n)};
}
const modules=new Map(), replacements=[];
for(const [group,names] of selected){
 const bodies=[];
 for(const name of names){
  const fn=byName.get(name),edits=[],refs=[];
  const start=fn.getStart(ast);
  function visit(n){
   const cap=getCapture(n,fn);
   if(cap){
    refs.push(cap);
    const entry=bindings.get(cap.name);entry.readers.add(group);if(cap.write)entry.writers.add(group);
    const p=n.parent;
    let val='__journeyScope.'+cap.name;
    if(ts.isShorthandPropertyAssignment(p)&&p.name===n)val=cap.name+': '+val;
    else if((ts.isCallExpression(p)&&p.expression===n)||(ts.isTaggedTemplateExpression(p)&&p.tag===n))val='(0, '+val+')';
    edits.push({start:n.getStart(ast)-start,end:n.end-start,val});
   }
   ts.forEachChild(n,visit);
  }
  visit(fn);
  assert(!fn.getText(ast).includes('__journeyScope'),'reserved scope identifier');
  let code=fn.getText(ast);
  for(const e of edits.sort((a,b)=>b.start-a.start))code=code.slice(0,e.start)+e.val+code.slice(e.end);
  // Reversal validates that extraction changed only the captured identifier spans.
  let reverse=code;
  let delta=0;const inverses=[];
  for(const e of [...edits].sort((a,b)=>a.start-b.start)){inverses.push({start:e.start+delta,end:e.start+delta+e.val.length,old:fn.getText(ast).slice(e.start,e.end)});delta+=e.val.length-(e.end-e.start);}
  for(const e of inverses.reverse())reverse=reverse.slice(0,e.start)+e.old+reverse.slice(e.end);
  assert.equal(reverse,fn.getText(ast),'reversal failed '+name);
  bodies.push('export function create_'+name+'(__journeyScope) {\n  return '+code+';\n}');
  replacements.push({start:fn.getStart(ast),end:fn.end,val:'// '+name+' moved to modules/'+group+'.js'});
  rows.push({name,group,sourceLine:line(fn),destination:runtime+'/modules/'+group+'.js',status:'EXTRACTED',captureSites:refs.length,captures:[...new Set(refs.map(r=>r.name))],bindingWrites:[...new Set(refs.filter(r=>r.write).map(r=>r.name))],sourceSHA256:createHash('sha256').update(fn.getText(ast)).digest('hex')});
 }
 modules.set(group,bodies.join('\n\n'));
}
for(const fn of functions)if(!chosen.has(fn.name.text))rows.push({name:fn.name.text,group:groupOf.get(fn.name.text)??'mount',sourceLine:line(fn),destination:runtime+'/mount-journey.js',status:'PRESERVED'});
function scan(n){
 if(ts.isCallExpression(n)){
  if(ts.isIdentifier(n.expression)){
   const d=symbolOf(n.expression)?.declarations?.find(x=>x.getSourceFile()===ast);
   if(d)edges.push({from:ownerOf(n),to:n.expression.text,targetLine:line(d),line:line(n),targetKind:ts.SyntaxKind[d.kind]});
  }
  const callee=n.expression.getText(ast);
  if(/(?:addEventListener|removeEventListener|requestAnimationFrame|cancelAnimationFrame|setTimeout|clearTimeout|\.observe|\.disconnect|\.abort|\.close|\.remove)$/.test(callee))lifecycle.push({owner:ownerOf(n),line:line(n),call:callee,argument:n.arguments[0]?.getText(ast).slice(0,130),options:n.arguments[2]?.getText(ast).slice(0,200)});
 }
 if(ts.isVariableDeclaration(n)&&ownerOf(n).name==='mountJourney'){
  const list=n.parent;const name=n.name.getText(ast);
  state.push({name,line:line(n),kind:bindingKind(n),initializer:n.initializer?.getText(ast).slice(0,180)??null,storage:'mount lexical scope'});
 }
 ts.forEachChild(n,scan);
}
scan(mount);
const used=new Set(rows.flatMap(r=>r.captures??[]));
const bindingRows=[...bindings.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(r=>({...r,readers:[...r.readers],writers:[...r.writers],owner:'mount lexical scope',note:'writers track direct binding assignment; object mutations retain original identity'}));
const bridge='  // One per mount; lazy accessors preserve TDZ and mutable binding identity.\n  const __journeyScope = {\n'+bindingRows.map(r=>'    get '+r.name+'() { return '+r.name+'; }'+(r.writable&&r.kind!=='function'&&!chosen.has(r.name)?',\n    set '+r.name+'(value) { '+r.name+' = value; }':'')).join(',\n')+'\n  };\n'+[...chosen].map(name=>'  const '+name+' = create_'+name+'(__journeyScope);').join('\n')+'\n';
const imports=selected.map(([g,names])=>'import { '+names.map(n=>'create_'+n).join(', ')+' } from "./modules/'+g+'.js";').join('\n')+'\n';
replacements.push({start:mount.body.getStart(ast)+1,end:mount.body.getStart(ast)+1,val:'\n'+bridge});
replacements.push({start:0,end:0,val:imports});
let output=src;
for(const e of replacements.sort((a,b)=>b.start-a.start))output=output.slice(0,e.start)+e.val+output.slice(e.end);
const outAst=ts.createSourceFile('mount.js',output,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);assert.equal(outAst.parseDiagnostics.length,0);
async function put(p,s){await mkdir(dirname(p),{recursive:true});await writeFile(p,s);}
const json=(p,o)=>put(p,JSON.stringify(o,null,2)+'\n');
await rm(runtime+'/modules',{recursive:true,force:true});
for(const [g,body] of modules){
 const code='// Derived from BIAsia MIT upstream 522a5a8; see LICENSE.upstream. Generated by scripts/modularize-runtime.mjs.\n'+body+'\n';
 assert.equal(ts.createSourceFile(g+'.js',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS).parseDiagnostics.length,0);
 await put(runtime+'/modules/'+g+'.js',code);
}
await put(runtime+'/mount-journey.js',output);
await json('recovery/v3/module-migration-registry.json',rows);
await json('recovery/v3/scope-dependency-graph.json',{definition:'TypeScript checker resolved identifier call sites, including local callbacks; member calls not included. Target line identifies binding, not runtime dispatch.',edges});
await json('recovery/v3/state-ownership-map.json',{storage:'single original mount closure; no duplicated state',bindings:bindingRows,declaredCandidates:state});
await json('recovery/v3/lifecycle-registry.json',{sites:lifecycle,note:'Static call-site registry; not proof of leak-free behavior.'});
const summary={stage,modules:modules.size,extracted:chosen.size,directFunctions:functions.length,retained:functions.length-chosen.size,bindings:bindingRows.length,scopeResolvedCallSites:edges.length,stateDeclarations:state.length,lifecycleSites:lifecycle.length,baselineBytes:Buffer.byteLength(src),mountBytes:Buffer.byteLength(output),reversibleIdentifierEdits:rows.reduce((s,r)=>s+(r.captureSites??0),0)};
await json('recovery/v3/summary.json',summary);
console.log('V3_MODULARIZATION',JSON.stringify(summary));
