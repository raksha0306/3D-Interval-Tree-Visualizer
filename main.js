import '@fontsource-variable/inter'
import './style.css'
import {createIcons,Box,BookOpen,RotateCcw,Orbit,Scan,Maximize,SkipBack,SkipForward,SlidersHorizontal,ChartNoAxesGantt,Play,Pause,Search,Plus,Trash2} from 'lucide'
import {trace,sample} from './tree'
import {setup,draw} from './view'
const $=id=>document.getElementById(id)
const icons=()=>createIcons({icons:{Box,BookOpen,RotateCcw,Orbit,Scan,Maximize,SkipBack,SkipForward,SlidersHorizontal,ChartNoAxesGantt,Play,Pause,Search,Plus,Trash2}})
let frames,index,mode,timer
const tabs=[...document.querySelectorAll('.tabs button')]
function select([a,b]){$('low').value=a;$('high').value=b}
function operation(i){
 mode=i;tabs.forEach((el,j)=>el.classList.toggle('on',i===j))
 $('run').innerHTML='<i data-lucide="'+['search','plus','trash-2'][i]+'"></i>'+['Find overlaps','Insert interval','Delete interval'][i]
 icons()
}
tabs.forEach((el,i)=>el.onclick=()=>operation(i))
function show(i){
 index=Math.min(frames.length-1,Math.max(0,i))
 const f=frames[index]
 draw(f)
 $('seek').max=frames.length-1;$('seek').value=index
 $('count').textContent=index+' / '+(frames.length-1)
 $('status').textContent=f.msg
 $('rows').replaceChildren()
 $('total').textContent=f.items.length
 const vals=f.items.flat(),lo=Math.floor(Math.min(0,...vals)/4)*4,hi=Math.ceil(Math.max(4,...vals)/4/5)*20
 $('axis').innerHTML=Array.from({length:5},(_,i)=>'<span>'+(lo+(hi-lo)*i/4)+'</span>').join('')
 for(const pair of [...f.items].sort(([a],[b])=>a-b)){
  const row=document.createElement('button'),[a,b]=pair
  row.className='row';row.onclick=()=>select(pair)
  const color=['#997aff','#ffbd63','#42e1b2','#61687f'][f.active===String(pair)?1:f.colors[pair]||0]
  row.innerHTML='<span>['+pair.join(', ')+']</span><div><i style="background:'+color+';left:'+100*(a-lo)/(hi-lo)+'%;width:'+100*(b-a)/(hi-lo)+'%"></i></div>'
  $('rows').append(row)
 }
}
function playing(on){
 clearInterval(timer);timer=null
 if(on)timer=setInterval(()=>{show(index+1);if(index===frames.length-1)playing(false)},950/parseFloat($('speed').value))
 $('play').title=on?'Pause':'Play animation'
 $('play').innerHTML='<i data-lucide="'+(on?'pause':'play')+'"></i>';icons()
}
function run(){
 const items=frames[index].items,a=$('low').valueAsNumber,b=$('high').valueAsNumber
 playing(false)
 if(!document.querySelector('form').reportValidity())return
 if(a>b){$('status').textContent='Low must be less than or equal to High.';return}
 frames=[{items,colors:{},msg:['Search for overlaps','Insert interval','Delete interval'][mode]+' ['+a+', '+b+']'},...trace(items,[a,b],mode)]
 show(1);playing(frames.length>2)
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();run()}
$('play').onclick=()=>{if(frames.length===1||(!index&&!timer))return run();if(index===frames.length-1)show(0);playing(!timer)}
$('speed').onchange=()=>{if(timer)playing(true)}
$('seek').oninput=e=>{playing(false);show(+e.target.value)}
$('next').onclick=()=>{playing(false);show(index+1)}
$('prev').onclick=()=>{playing(false);show(index-1)}
$('guide').onclick=()=>{playing(false);document.querySelector('dialog').showModal()}
$('close').onclick=()=>document.querySelector('dialog').close()
$('expand').onclick=()=>document.querySelector('.stage').classList.toggle('large')
onkeydownHandler()
function onkeydownHandler(){document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.stage').classList.remove('large')})}
function reset(){
 playing(false);operation(0);select([14,18]);$('home').click()
 frames=[{items:sample,colors:{},msg:'Enter an interval to find all overlapping nodes in the tree.'},...trace(sample,[14,18],0)]
 show(0)
}
$('reset').onclick=reset
setup(select);reset()
document.fonts.ready.then(()=>draw(frames[index]))

