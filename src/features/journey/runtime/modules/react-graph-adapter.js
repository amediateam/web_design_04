// React owns structural graph nodes. The original runtime retains image layers, geometry, motion and tracing.
export function renderReactGraph(s){
 s.imageBindings.length=0;s.nodeEls.clear();
 s.canvas.style.width=`${s.view.width}px`;s.canvas.style.height=`${s.view.height}px`;
 const newNodeIDs=s.freshlyExpandedBranch?new Set(s.freshlyExpandedBranch.nodes.map(n=>n.id)):null;
 const newEdges=s.freshlyExpandedBranch?new Set(s.freshlyExpandedBranch.edges):null;
 s.options.shell.graph.render({data:s.data,view:s.view,expanded:s.expanded,platformFor:node=>s.platformFor(s.data.screens[node.screen]),onToggle:(branch,show)=>s.toggleBranch(branch,show)});
 const wrappers=[...s.canvas.querySelectorAll('.journey-node')];
 const paths=[...s.canvas.querySelectorAll('.connection')];
 let staggerIndex=0;
 for(let i=0;i<s.view.nodes.length;i++){
  const node=s.view.nodes[i],wrapper=wrappers[i];
  if(!wrapper||wrapper.dataset.node!==node.id)throw Error('Graph ownership mismatch '+node.id);
  if(node.kind==='screen'){
   const screen=s.data.screens[node.screen],variant=s.variantFor(screen),priority=node.x<1400&&node.y<900?'high':'low';
   const binding={node,screen,button:null,layers:{light:null,dark:null},failed:false};
   const image=s.createLayerImage(binding,s.theme,{priority,standby:false});
   const button=wrapper.querySelector('.screen-button');
   button.append(image);
   button.addEventListener('click',()=>{
    if(binding.failed||button.hasAttribute('data-failed')){
     binding.layers[s.theme]=null;
     const retried=s.createLayerImage(binding,s.theme,{priority:'high',standby:false});
     s.restoreBindingLayers(binding);retried.src=s.variantFor(screen).src;
    }else s.openScreen(node,button);
   });
   s.setLqip(button,variant);binding.button=button;s.imageBindings.push(binding);
  }
  s.nodeEls.set(node.id,wrapper);
  if(newNodeIDs?.has(node.id)&&!s.reducedMotion.matches)wrapper.animate([{opacity:0,transform:'translate3d(0, 12px, 0) scale(0.97)'},{opacity:1,transform:'translate3d(0, 0, 0) scale(1)'}],{duration:320,delay:Math.min(staggerIndex++*36,220),easing:s.SPRING_SNAPPY,fill:'backwards'});
 }
 s.branchRegionRects.clear();
 for(const branch of s.data.branches.filter(b=>s.expanded.has(b.id))){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const node of branch.nodes){const el=s.nodeEls.get(node.id),w=el?.offsetWidth||node.width||160,h=el?.offsetHeight||200;minX=Math.min(minX,node.x);minY=Math.min(minY,node.y);maxX=Math.max(maxX,node.x+w);maxY=Math.max(maxY,node.y+h);}
  if(!Number.isFinite(minX))continue;
  const padX=28,padTop=64,padBottom=28,rx=minX-padX,ry=minY-padTop,rw=(maxX-minX)+padX*2,rh=(maxY-minY)+padTop+padBottom;
  s.branchRegionRects.set(branch.id,{x:rx,y:ry,width:rw,height:rh});
  const region=[...s.canvas.querySelectorAll('.branch-region')].find(el=>el.dataset.branch===branch.id);
  if(!region)throw Error('Missing React branch '+branch.id);
  region.setAttribute('style',`left:${rx}px;top:${ry}px;width:${rw}px;height:${rh}px;`);
  if(s.freshlyExpandedBranch===branch&&!s.reducedMotion.matches)region.animate([{opacity:0,transform:'scale(0.985)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:s.SPRING_SNAPPY});
 }
 if(newEdges&&!s.reducedMotion.matches)for(let i=0;i<s.view.edges.length;i++)if(newEdges.has(s.view.edges[i])){
  const pathEl=paths[i],len=pathEl.getTotalLength?.()||0;
  if(len>0)pathEl.animate([{strokeDasharray:`${len}`,strokeDashoffset:`${len}`,opacity:0.35},{strokeDasharray:`${len}`,strokeDashoffset:'0',opacity:1}],{duration:360,easing:s.EASE_OUT});
 }
 s.commitCamera(true);
 if(s.initialLoadSettled)s.scheduleOppositeThemeWarmup(220);
 s.announcement.textContent=`${s.data.title}, complete user journey, ${s.view.nodes.filter(n=>n.kind==='screen').length} screen states`;
}
