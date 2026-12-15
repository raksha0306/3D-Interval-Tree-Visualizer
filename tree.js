export const sample=[[16,21],[8,9],[25,30],[5,8],[15,23],[17,19],[26,36]]
export function build(items){
 let root
 for(const pair of items){
  const node={pair,key:String(pair),max:pair[1]}
  if(!root){root=node;continue}
  let p=root
  while(p){
   p.max=Math.max(p.max,node.max)
   const dir=(pair[0]-p.pair[0]||pair[1]-p.pair[1])<0?'left':'right'
   if(!p[dir]){p[dir]=node;break}
   p=p[dir]
  }
 }
 return root
}
export function trace(items,[a,b],mode){
 const frames=[], colors={}, hits=[]
 const step=(n,msg)=>frames.push({items,colors:{...colors},active:n?.key,msg})
 const label=n=>'['+n.pair.join(', ')+']'
 function skip(n,msg){
  if(!n)return
  function mark(p){if(p){colors[p.key]=3;mark(p.left);mark(p.right)}}
  mark(n);step(null,'Skip '+label(n)+' and its subtree. '+msg)
 }
 function search(n){
  if(!n)return
  if(n.max<a)return skip(n,'Max '+n.max+' is below '+a+'.')
  const [l,h]=n.pair
  step(n,'Check '+label(n)+' against ['+a+', '+b+'].')
  if(l<=b&&h>=a){colors[n.key]=2;hits.push(n.key);step(null,label(n)+' overlaps the search interval.')}
  search(n.left)
  if(l>b)skip(n.right,'All starts exceed '+b+'.')
  else search(n.right)
 }
 const buildRoot=build(items)
 let n=buildRoot
 if(!mode){search(n);step(null,hits.length+' overlapping interval'+(hits.length===1?'':'s')+' found.')}
 else{
  while(n){
   const d=a-n.pair[0]||b-n.pair[1]
   step(n,d?'At '+label(n)+', move '+(d<0?'left.':'right.'):'Found '+label(n)+'.')
   if(!d)break
   n=d<0?n.left:n.right
  }
  if(mode===1&&n||mode===2&&!n)step(null,n?'Interval already exists.':'Exact interval not found.')
  else{
   if(mode===1){items=[...items,[a,b]];colors[[a,b]]=2}
   else {
    function remove(p,target){
     if(p===target){
      if(!p.left)return p.right
      if(!p.right)return p.left
      let successor=p.right
      while(successor.left)successor=successor.left
      p.pair=successor.pair
      p.right=remove(p.right,successor)
     }else if(p){
      p.left=remove(p.left,target)
      p.right=remove(p.right,target)
     }
     return p
    }
    items=[]
    function save(p){if(p){items.push(p.pair);save(p.left);save(p.right)}}
    save(remove(buildRoot,n))
   }
   step(null,(mode===1?'Inserted ':'Deleted ')+'['+a+', '+b+']. Subtree maximums updated.')
  }
 }
 return frames
}

