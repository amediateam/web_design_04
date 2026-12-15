import {readFile} from 'node:fs/promises';
// HeapProfiler JSON format: traverse strong edges only; no remote object handles.
// Find marker objects via the unique property edge on the instrumented host, not constructor names.
export async function inspectHeap(file){
 const h=JSON.parse(await readFile(file,'utf8')),meta=h.snapshot.meta,nf=meta.node_fields,ef=meta.edge_fields,ns=nf.length,es=ef.length;
 const nodes=h.nodes,edges=h.edges,strings=h.strings,n=nodes.length/ns;
 const typeI=nf.indexOf('type'),nameI=nf.indexOf('name'),sizeI=nf.indexOf('self_size'),countI=nf.indexOf('edge_count'),detI=nf.indexOf('detachedness');
 const eType=ef.indexOf('type'),eName=ef.indexOf('name_or_index'),eTo=ef.indexOf('to_node');
 const nodeTypes=meta.node_types[typeI],edgeTypes=meta.edge_types[eType],weak=edgeTypes.indexOf('weak');
 const starts=new Uint32Array(n+1),targets=new Set(),owners=new Set();let pos=0,detached=0;
 for(let i=0;i<n;i++){
  starts[i]=pos;const at=i*ns;
  if(detI>=0&&nodes[at+detI]===2)detached++;
  for(let j=0;j<nodes[at+countI];j++,pos+=es){
   if(edgeTypes[edges[pos+eType]]==='property'&&strings[edges[pos+eName]]==='__journeyV6Marker'){owners.add(i);targets.add(edges[pos+eTo]/ns);}
  }
 }
 starts[n]=pos;
 const prev=new Int32Array(n);prev.fill(-2);prev[0]=-1;const via=new Uint32Array(n),queue=new Uint32Array(n);let head=0,tail=1;queue[0]=0;
 while(head<tail){const i=queue[head++];for(let p=starts[i];p<starts[i+1];p+=es){if(edges[p+eType]===weak)continue;const to=edges[p+eTo]/ns;if(prev[to]!==-2)continue;prev[to]=i;via[to]=p;queue[tail++]=to;}}
 const desc=i=>({name:strings[nodes[i*ns+nameI]],type:nodeTypes[nodes[i*ns+typeI]],selfSize:nodes[i*ns+sizeI],detachedness:detI>=0?nodes[i*ns+detI]:null});
 const paths=[...owners].map(i=>{const parts=[];let cur=i;while(cur>=0&&parts.length<80){const p=via[cur],et=edgeTypes[edges[p+eType]];parts.push({...desc(cur),edge:cur===0?null:['element','hidden'].includes(et)?String(edges[p+eName]):strings[edges[p+eName]],edgeType:cur===0?null:et});cur=prev[cur];if(cur===-2)break;}return {reachable:prev[i]!==-2,rootReached:cur===-1,path:parts.reverse()};});
 return {nodes:n,edges:edges.length/es,detachedNodes:detached,markerOwners:owners.size,markerObjects:targets.size,strongReachableOwners:paths.filter(x=>x.reachable).length,paths:paths.slice(0,20),method:'strong-edge BFS from synthetic root; weak edges excluded; not dominator analysis'};
}
