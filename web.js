'use strict'
const $=id=>document.getElementById(id),surface=document.querySelector('canvas')
let en=false,quiet=false,state=''
const voice=new Audio()
voice.preload='auto'
voice.src='voice/0.mp3'
function mute(){voice.pause();voice.currentTime=0}
function sound(i){
 voice.src='voice/'+i+'.mp3'
 voice.play().catch(()=>{})
}
function sync(box,title,english,muted,n,moving){
 const next=[title,english,muted,n,moving].join('|')
 if(state===next)return
 const keyboard=$('hits').contains(document.activeElement)
 state=next;en=english;quiet=muted
 document.body.classList.toggle('dark',n===1)
 document.documentElement.lang=en?'en':'zh-CN'
 $('brand').textContent=en?'LeYi':'乐意识字'
 $('hint').textContent=title
 $('listenLabel').textContent=en?'Listen':'听一遍';$('listen').setAttribute('aria-label',$('listenLabel').textContent)
 $('lang').textContent=en?'中文':'EN'
 $('sound').setAttribute('aria-label',quiet?(en?'Unmute':'打开声音'):(en?'Mute':'关闭声音'))
 $('wave').setAttribute('d',quiet?'M17 9L23 15M17 15L23 9':'M16 8Q20 12 16 16M19 5Q25 12 19 19')
 if(quiet)mute()
 $('hits').replaceChildren(...box.map(q=>{
  const b=document.createElement('button')
  b.dataset.id=q.id;b.setAttribute('aria-label',q.name)
  Object.assign(b.style,{left:q.x+'px',top:q.y+'px',width:q.w+'px',height:q.h+'px'})
  b.onclick=()=>game.action(q.id)
  return b
 }))
 if(keyboard||(!moving&&n>0&&document.activeElement===document.body))$('hits').lastChild?.focus({preventScroll:true})
}
const game=sunGame(surface.getContext('2d'),{sync,sound,mute,en:new URLSearchParams(location.search).get('lang')==='en'})
function resize(){
 const d=Math.min(2,devicePixelRatio||1)
 surface.width=Math.round(innerWidth*d);surface.height=Math.round(innerHeight*d)
 game.resize(innerWidth,innerHeight,d);state=''
}
resize();addEventListener('resize',resize)
function anim(t){game.frame(t);requestAnimationFrame(anim)}requestAnimationFrame(anim)
$('sound').onclick=()=>game.action('sound')
$('lang').onclick=()=>game.action('lang')

$('listen').onclick=()=>game.action('listen')
document.addEventListener('visibilitychange',()=>{game.pause(document.hidden);if(document.hidden)mute()})
