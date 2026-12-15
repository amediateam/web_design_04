import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const dir='recovery-capture';
const inv=JSON.parse(await readFile(dir+'/inventory.json','utf8'));
const report=[];
for(const rec of inv.records){
 if(!rec.sha256||!['html','css','js'].includes(rec.kind))continue;
 const body=await readFile(dir+'/'+rec.sha256,'utf8');
 if(rec.kind==='html'){
  report.push({file:rec.url,html:body.slice(0,5000)});
 }else if(rec.kind==='css'){
  report.push({file:rec.url,variables:[...new Set([...body.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]))],selectors:[...new Set([...body.matchAll(/(?:^|\})\s*([^{}]+)\{/g)].map(m=>m[1].trim()))].slice(0,180)});
 }else{
  const ast=ts.createSourceFile('bundle.js',body,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const funcs=[],vars=[],imports=[],calls=new Set(),events=new Set(),selectors=new Set(),routes=new Set(),globals=new Set();
  const pos=n=>ast.getLineAndCharacterOfPosition(n.getStart(ast)).line+1;
  function visit(n){
   if(ts.isFunctionDeclaration(n)&&n.name)funcs.push({name:n.name.text,line:pos(n),params:n.parameters.map(x=>x.name.getText(ast)),lines:ast.getLineAndCharacterOfPosition(n.end).line-pos(n)+2});
   if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)){
    const p=n.parent?.parent?.parent;
    if(p===ast || ts.isArrowFunction(n.initializer??{}) || ts.isFunctionExpression(n.initializer??{})){
     vars.push({name:n.name.text,line:pos(n),kind:n.initializer?ts.SyntaxKind[n.initializer.kind]:null,keys:n.initializer&&ts.isObjectLiteralExpression(n.initializer)?n.initializer.properties.slice(0,30).map(x=>x.name?.getText(ast)):undefined});
    }
   }
   if(ts.isImportDeclaration(n))imports.push(n.moduleSpecifier.getText(ast));
   if(ts.isCallExpression(n)){
    const name=n.expression.getText(ast);calls.add(name.slice(0,100));
    const arg=n.arguments[0];
    if(arg&&ts.isStringLiteralLike(arg)){
     if(/addEventListener$/.test(name))events.add(arg.text);
     if(/querySelector(?:All)?$|getElementById$/.test(name))selectors.add(arg.text);
    }
   }
   if(ts.isStringLiteralLike(n)&&/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_./-]+)*$/.test(n.text))routes.add(n.text);
   if(ts.isPropertyAccessExpression(n)&&n.expression.getText(ast)==='window')globals.add(n.name.text);
   ts.forEachChild(n,visit);
  }
  visit(ast);
  report.push({file:rec.url,lines:body.split('\n').length,functions:funcs,variables:vars.slice(0,200),imports,events:[...events],selectors:[...selectors],routeCandidates:[...routes].slice(0,100),windowGlobals:[...globals],calls:[...calls].slice(0,150)});
 }
}
console.log('STRUCTURE_START');
for(const row of report)console.log(JSON.stringify(row));
console.log('STRUCTURE_END');
