import {Vector3, PerspectiveCamera} from 'three'
import {build} from './tree'
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const camera=new PerspectiveCamera(40,1,1,5000)
let yaw=0,pitch=.13,zoom=1,drag,points=[],frame,started=0,raf
const palette=['#a38aff','#ffc16b','#51edbd','#606982']
export function draw(f){frame=f;started=performance.now();cancelAnimationFrame(raf);render()}
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio
 canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
 const nodes=[]
 let depth=0,rank=0
 function layout(n,level=0){
  if(!n)return
  depth=Math.max(depth,level)
  layout(n.left,level+1)
  n.rank=rank++;n.level=level;nodes.push(n)
  layout(n.right,level+1)
 }
 layout(build(frame.items))
 const unit=Math.min(w/Math.max(3.6,rank+1),h/(depth*1.2+1.8),126)*zoom
 camera.position.z=1100;camera.updateMatrixWorld()
 function project(x,y,z){
  const p=new Vector3(x,y,z).applyAxisAngle(new Vector3(0,1,0),yaw).applyAxisAngle(new Vector3(1,0,0),pitch)
  const s=1100/(1100-p.z)
  return [w/2+p.x*s,h/2-p.y*s,s]
 }
 const t=Math.min(1,(performance.now()-started)/420),pop=Math.sin(t*Math.PI)
 for(const n of nodes){
  n.x=(n.rank-(rank-1)/2)*unit
  n.y=(depth/2-n.level)*1.2*unit
  n.z=(n.level-depth/2)*unit*.56+(frame.active===n.key?pop*55:0)
  n.p=project(n.x,n.y,n.z)
 }
 for(let y=10;y<h;y+=23)for(let x=10;x<w;x+=23){c.fillStyle='#9b9ecc24';c.fillRect(x,y,1.4,1.4)}
 for(const n of nodes)for(const child of [n.left,n.right])if(child){
  const [x,y]=n.p,[X,Y]=child.p
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=frame.colors[child.key]===3?'#44495e':'#8274cd';c.lineWidth=2;c.stroke()
 }
 points=[]
 for(const n of nodes.sort((a,b)=>a.p[2]-b.p[2])){
  const [x,y,s]=n.p,k=frame.active===n.key?1:frame.colors[n.key]||0,color=palette[k]
  const u=unit*s*(k===1?1+pop*.09:1)
  points.push({x,y,u,pair:n.pair})
  c.save();c.translate(x,y);c.scale(u/100,u/100)
  c.transform(Math.cos(yaw),-.12*Math.sin(yaw),0,Math.cos(pitch),0,0)
  function face(dx,dy,fill,line){
   c.beginPath();c.roundRect(-58+dx,-33+dy,116,66,15);c.fillStyle=fill;c.fill();c.strokeStyle=line;c.lineWidth=1.6;c.stroke()
  }
  c.shadowColor=color+'70';c.shadowBlur=22*d
  face(-Math.sin(yaw)*13,8,'#121320',color+'80');c.shadowBlur=0
  for(let i=7;i>0;i--)face(-Math.sin(yaw)*i*1.6,i,['#463186','#855321','#176254','#272e40'][k],'transparent')
  const g=c.createLinearGradient(0,-33,0,33)
  g.addColorStop(0,['#54419b','#754b26','#196454','#262c40'][k]);g.addColorStop(1,['#2b2357','#392414','#0e362f','#151a28'][k])
  face(0,0,g,color);c.textAlign='center';c.fillStyle=k===3?'#8a91a6':'white';c.font='650 20px "Inter Variable",sans-serif'
  c.fillText('['+n.pair.join(', ')+']',0,-4,104)
  c.font='550 14px "Inter Variable",sans-serif';c.fillStyle=['#cec2ff','#ffcf89','#7af6d3','#8990a2'][k];c.fillText('max: '+n.max,0,19)
  c.restore()
 }
 if(t<1)raf=requestAnimationFrame(render)
}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){yaw=Math.max(-1,Math.min(1,drag[2]+(e.clientX-drag[0])*.006));pitch=Math.max(-.45,Math.min(.65,drag[3]+(e.clientY-drag[1])*.005));refresh()}}
canvas.onpointercancel=()=>drag=null
export function setup(select){
 canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
 const p=points.slice().reverse().find(p=>Math.abs(e.offsetX-p.x)<p.u*.58&&Math.abs(e.offsetY-p.y)<p.u*.36)
 if(p)select(p.pair)
 }drag=null}
 new ResizeObserver(refresh).observe(canvas)
}
function refresh(){if(frame){cancelAnimationFrame(raf);render()}}
function scale(v){zoom=Math.min(3,Math.max(.45,zoom*v));refresh()}
canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.9:1.1)}
document.querySelector('#plus').onclick=()=>scale(1.15)
document.querySelector('#minus').onclick=()=>scale(1/1.15)
document.querySelector('#home').onclick=()=>{yaw=0;pitch=.13;zoom=1;refresh()}
