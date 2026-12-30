// Shared Canvas 2D scene. All dimensions and hit areas use logical screen pixels.
function sunGame(c,host){
 const PI=Math.PI,{sin,cos,min,max,abs}=Math,ink='#132d51',milk='#fff8e4',gold='#ffcf35',red='#ff5434',blue='#155fd5'
 const clamp=x=>max(0,min(1,x)),ease=x=>.5-.5*cos(PI*clamp(x)),mix=(a,b,p)=>a+(b-a)*p
 let w=0,h=0,d=1,t=0,start=-20,miss=-20,stage=0,turn=0,playing=false,quiet=false,en=host.en,paused=false,box=[],last=0
 let order=[['吞'],['吹','吃','吞','吐'],['吞','吹','吐','吃'],['吃','吐','吞','吹']],keys=['吞','吐','吹','吞'],read={吃:['chī','Eat'],吞:['tūn','Swallow'],吐:['tǔ','Spit out'],吹:['chuī','Blow']}
 function lang(a,b){return en?b:a}
 function place(x,y,scale,angle,draw,sy=scale){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,sy);draw();c.restore()}
 function alpha(a,draw){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);draw();c.restore()}
 function paint(f,l,b=3){if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=b;c.stroke()}}
 const paths={}
 function path(s,f,l,b){
  const a=paths[s]||(paths[s]=s.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g).map(k=>isNaN(k)?k:+k))
  c.beginPath()
  for(let i=0;i<a.length;)switch(a[i++]){
   case'M':c.moveTo(a[i++],a[i++]);break
   case'L':c.lineTo(a[i++],a[i++]);break
   case'Q':c.quadraticCurveTo(a[i++],a[i++],a[i++],a[i++]);break
   case'C':c.bezierCurveTo(a[i++],a[i++],a[i++],a[i++],a[i++],a[i++]);break
   case'Z':c.closePath()
  }paint(f,l,b)
 }
 function oval(x,y,a,b,f,l,k){c.save();c.translate(x,y);c.scale(1,b/a);c.beginPath();c.arc(0,0,a,0,2*PI);c.restore();paint(f,l,k)}
 function line(x,y,u,v,f,b){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,b)}
 function rect(x,y,W,H,r,f,l,k){
  c.beginPath();c.moveTo(x+r,y);c.lineTo(x+W-r,y);c.quadraticCurveTo(x+W,y,x+W,y+r);c.lineTo(x+W,y+H-r);c.quadraticCurveTo(x+W,y+H,x+W-r,y+H);c.lineTo(x+r,y+H);c.quadraticCurveTo(x,y+H,x,y+H-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);paint(f,l,k)
 }
 function label(v,x,y,size,col=ink,stroke=null,b=0,fit=Infinity){
  c.font='900 '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
  if(c.measureText(v).width>fit)c.font='bold '+size*fit/c.measureText(v).width+'px sans-serif'
  c.textBaseline='middle';c.textAlign='center'
  if(stroke){c.lineWidth=b;c.strokeStyle=stroke;c.strokeText(v,x,y)}
  c.fillStyle=col;c.fillText(v,x,y)
 }
 function star(x,y,a,f,rot=0){place(x,y,a,rot,()=>path('M0 -1 Q0.2 -0.15 0.83 0 Q0.15 0.13 0 1 Q-0.2 0.14 -0.83 0 Q-0.17 -0.13 0 -1Z',f))}
 function cloud(x,y,s,col,storm=false){
  place(x,y,s,0,()=>{
   path('M-82 17 Q-103 16 -92 -3 Q-82 -20 -63 -13 C-64 -41 -31 -60 -9 -36 C16 -86 73 -50 65 -15 Q91 -24 98 4 Q100 17 81 17Z',col,storm?ink:null,4)
   if(storm){
    path('M-32 -22 L-17 -16 M32 -22 L17 -16 M-6 3 Q0 -3 6 3',null,ink,4)
    for(let i of [-1,1])oval(22*i,-10,3,5,ink)
    for(let i=0;i<6;i++){let y=(t*122+i*27)%76;alpha(1-y/76,()=>line(i*28-71,24+y,i*28-77,36+y,blue,4))}
   }
  })
 }
 function sun(x,y,s,scared){
  if(s<.001)return
  place(x,y,s,.09*sin(t*2),()=>{
   for(let i=0;i<14;i++)place(0,0,1,i*PI/7+t*.16,()=>path('M-6 -67 Q0 -101 6 -67 Z','#ffa52c','#f58120',3))
   oval(0,0,58,58,gold,ink,4)
   path('M-54 6 Q-23 78 53 9 Q39 58 -5 55 Q-47 51 -54 6','#ffad20')
   path('M-39 -26 Q-30 -40 -15 -43',null,'#fff797',7)
   for(let a of [-1,1]){
    oval(a*33,15,10,6,'#ff8760')
    oval(21*a,-3,scared?9:4,scared?13:8,scared?'white':ink,ink,2)
    if(scared)oval(21*a-2,0,4,7,ink)
   }
   if(scared)oval(0,17,8,10,ink)
   else {
    path('M-10 10 Q0 29 10 10',null,ink,4)
    if(turn%2)path('M-48 -12 L48 -12 L41 5 Q24 25 9 5 L5 -4 L-5 -4 L-9 5 Q-24 25 -41 5Z',ink)
   }
  })
 }
 function fish(x,y,s,r){
  place(x,y,s,r,()=>{
   path('M-15 1 L-35 -14 Q-42 0 -35 16Z',gold,ink,3)
   oval(0,0,24,17,'#ff8542',ink,3)
   path('M-7 -14 Q-19 0 -7 14',null,milk,6)
   oval(11,-3,4,5,ink);path('M18 7 L23 5',null,ink,2)
  })
 }
 function cat(open,puff,wind,happy){
  // Scarf, ears, whiskers, cap and jaw move separately.
  place(-50,42,1,.12*sin(7*t),()=>path('M0 0 Q-58 4 -78 -32 L-77 -10 L-106 -20 Q-74 29 0 20Z',red,ink,4))
  oval(0,75,68,51,'#ffab2f',ink,4);oval(0,85,45,36,milk)
  path('M-59 43 Q0 27 61 43 L57 62 Q0 76 -60 58Z',red,ink,4)
  place(0,1,1+puff*.16,-.08+.06*sin(2*t)-open*.24,()=>{
   path('M-95 -9 L-105 -93 Q-107 -113 -91 -105 L-40 -74 Q0 -88 40 -74 L89 -103 Q105 -112 103 -93 L95 -10 C122 88 -126 88 -95 -9Z','#ffb535',ink,5)
   path('M-90 -44 L-93 -87 L-58 -64 M89 -43 L91 -86 L59 -63','#ff7d5d')
   path('M-94 -17 L-74 -10 L-94 -6 M95 -19 L74 -11 L94 -7 M-18 -74 L-12 -45 L-2 -75 M11 -75 L16 -50 L24 -75','#de6824')
   path('M-85 17 Q-62 -2 -42 6 Q0 -25 42 6 Q62 -2 85 17 C60 65 -59 69 -85 17',milk)
   for(let a of [-1,1]){
    oval(a*64,8,14,8,'#ff855a')
    line(81*a,5,115*a,-2,ink,3);line(81*a,16,112*a,23,ink,3)
    place(42*a,-14,1,0,()=>{
     if(open>.35||happy||t%4<.12||wind)path('M-10 1 Q-1 -15 10 0',null,ink,5)
     else {oval(0,0,10,14,ink);oval(3,-6,3.8,4,'white')}
    })
   }
   path('M-5 -3 Q0 -6 5 -3 Q0 6 -5 -3',ink,ink,3)
   if(open>.02){
    let mw=19+52*open,mh=12+47*open
    oval(0,18,mw,mh,'#451832',ink,5)
    oval(0,18+mh*.53,mw*.56,mh*.36,'#ff6479')
    place(0,18-mh,.55+.6*open,0,()=>path('M-28 3 L-19 18 L-11 1 M11 1 L19 18 L28 3',milk,ink,2))
   }else if(wind)oval(16,16,9,9,'#581f37',ink,4)
   else if(puff)path('M-13 17 L13 17',null,ink,5)
   else path('M-21 9 Q-13 19 0 8 Q11 19 21 9 Q14 38 0 36 Q-14 37 -21 9Z','#ff6479',ink,4)
   place(-19,-79,.89,-.14+.05*sin(3*t),()=>{
    path('M-54 6 C-119 -44 -20 -59 2 -56 C75 -60 110 -19 54 6Z',milk,ink,5)
    path('M-56 0 Q0 -19 57 0 L56 13 Q0 2 -55 13Z',blue,ink,4)
    path('M-49 10 Q0 1 59 11 Q42 30 -35 17Z',ink,ink,3)
    oval(0,-40,5,5,null,ink,3);path('M0 -35 L0 -17 M-12 -27 Q0 -7 12 -27 M-6 -32 L6 -32',null,ink,3)
   })
  },1+open*.18)
 }
 function boat(x,y,s,open,puff,wind,happy){
  place(x,y,s,.035*sin(t*2.6)+open*.08,()=>{
   cat(open,puff,wind,happy)
   path('M-176 47 L-36 72 L179 29 L105 128 L-108 126Z','#f34334',ink,5)
   path('M-176 47 L45 82 L-108 126Z','#ff6841',ink,4)
   path('M-35 73 L179 29 L105 128Z','#ff5736',ink,4)
   path('M-35 73 L105 128 L-106 125Z','#d62932',ink,4)
   path('M-149 58 L-66 71 M80 57 L147 43',null,'#ffa256',5)
   for(let a of [-1,1]){
    oval(57*a,61-a*3,24,16,milk,ink,4)
    for(let k of [-1,1])line(57*a+k*6,69-a*3,57*a+k*6,75-a*3,ink,2)
   }
  })
 }

 function wave(y,a,span,speed,f,l){
  c.beginPath();c.moveTo(-2,h+5)
  for(let x=-2;x<w+12;x+=8)c.lineTo(x,y+a*sin(x/span+t*speed)+.46*a*cos(x/span*1.9-t*speed))
  c.lineTo(w+6,h+5);paint(f,l,4)
 }
 function scene(){
  box=[]
  c.save();c.scale(d,d);c.lineJoin='round';c.lineCap='round'
  const u=t-start,progress=stage===0?0:stage===1?ease(u):stage===4?1-ease(u):1,wide=w/h>=1.04,S=wide?min(w/1000,h/690):min(w/455,h/(965+185*progress)),R=wide?min(w/1100,h/720):min(w/410,h/780),small=w<370
  const bad=t-miss,err=bad<1.9,night=stage===1?ease((u-.6)*3.6):stage===2?1-ease(u*2):0
  const gulp=stage===1?ease(u*1.24):stage===2?1-ease(u*1.36):0
  const puff=stage===1?ease((u-.66)*6):stage===2?1-ease(u*4):0,wind=stage===3&&u<1
  const open=sin(PI*gulp)**.65,bcx=wide?w*.707:w*.465,bcy=(wide?h*.58:(h*(.536-.059*progress)))+S*5*sin(t*2.6)
  let x=bcx-S*(wind?28*sin(u*PI):0),y=bcy+S*(open*9+puff*8),sx=bcx+114*S,sy=bcy-189*S
  const sky=c.createLinearGradient(0,0,0,h*.78)
  sky.addColorStop(0,'#77dafa');sky.addColorStop(.64,'#c8f5fc');sky.addColorStop(1,'#fff6cc')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  alpha(night,()=>{
   c.fillStyle='#102657';c.fillRect(0,0,w,h)
   for(let i=0;i<64;i++)if(wide?i*47.236%100>48:i*23.62%72>25)star((i*47.236%100)*w/100,(i*23.62%72)*h/100,2+2*(1+sin(t*3+i)),i%3?'#fff':'#ffdc65')
  })
  alpha(1-.88*night,()=>{
   for(let i=0;i<7;i++){
    let z=(i*.329+t*.007)%1.36-.19
    cloud(z*w,h*[.29,.69,.41,.58,.16,.63,.48][i],S*[1,1.7,.83,.7,.72,1.8,.9][i],'rgba(255,255,255,.73)')
   }
   for(let i=0;i<3;i++)place(bcx+S*(-206+i*44),bcy-S*(176+sin(i*4)*24)+6*sin(t+i),S*(.76-i*.13),-.25+i*.2,()=>path('M-20 -6 Q-6 -10 0 3 Q5 -9 20 -6',null,'#397797',4))
  })
  if(stage>=3)alpha(ease(u-.2),()=>{
   for(let i=0;i<5;i++){c.beginPath();c.arc(bcx,bcy+S*124,S*(242-14*i),PI,2*PI);paint(null,['#ff7969','#ffb44d','#ffe773','#45dcac','#7197ff'][i],15*S)}
  })
  const seaY=bcy+S*85
  wave(seaY,5*S,47*S,1.5,'#47d9f2','white')
  wave(seaY+24*S,8*S,53*S,-1.6,'#20b9e8','#8ffbff')
  wave(seaY+69*S,13*S,59*S,1.2,'#109adf','#39cdef')
  for(let i=0;i<42;i++){
   let mx=((i*43.62+t*2)%110-5)*w/100,my=mix(seaY,h,(i*37.72%100)/100)
   line(mx,my,mx+S*(6+i%4*6),my,'#ffffff5c',3*S)
  }
  alpha(night*.73,()=>{c.fillStyle='#071b57';c.fillRect(0,seaY-12*S,w,h-seaY+12*S)})
  oval(bcx,seaY+49*S,143*S,17*S,'#0046ad55')
  if(puff>0)for(let j=0;j<4;j++)alpha(.11*puff,()=>oval(x,y,(155+26*j)*S,(155+26*j)*S,'#ffdc4c'))
  boat(x,y,S,open,puff,wind,stage===4)
  for(let a of [-1,1]){
   for(let i=0;i<5;i++)oval(x+a*(98+19*i)*S,y+(121+sin(t*5+i)*3)*S,(16+i%3*3)*S,(7+i%3*4)*S,'#ecffff')
   for(let i=1;i<5;i++){
    const j=(t*1.2+i*.25)%1
    oval(x+a*(114+j*73)*S,y+(118-131*j*(1-j))*S,(1-j)*S*6,(1-j)*S*8,'#fff')
   }
  }
  if(gulp<1){
   let px=mix(sx,x,gulp*gulp)+sin(PI*gulp)*50*S,py=mix(sy,y+12*S,gulp*gulp)+sin(t*3)*5*S
   sun(px,py,S*(1-.64*gulp)*(1-ease((gulp-.92)*12.5)),gulp>0||stage===2)
   if(stage===0)box.push({id:'sun',name:lang('太阳','Sun'),x:px-69*S,y:py-69*S,w:138*S,h:138*S})
   if(stage===2||wind){
    let a=wind?1-ease(u):ease((u-.58)*2.8)
    if(a>0)cloud(sx+w*(1-a),sy+25*S,1.13*S,'#8298bb',true)
   }
  }
  if(wind)for(let i=0;i<3;i++){
   const j=(u*2+i/3)%1
   line(x+S*(27+68*j),y+S*(-15-i*10-118*j),x+S*(53+63*j),y+S*(-47-i*10-118*j),'white',5*S)
  }
  const fx=bcx-147*S,fy=seaY+S*(stage>=3?-25:64)
  const bite=stage===4?sin(PI*clamp(u*1.8)):0
  fish(fx+(stage===4?25*S:0),fy+S*bite*82-(stage>=3?8*sin(t*4):87*max(0,sin(3*t))**3)*S,S*(stage>=3?1.36:.84),-.42+bite*1.55)
  if(stage===4&&u>.55){
   for(let i=0;i<10;i++){
    let a=((u-.55)*.32+i*.1)%1,bx=fx+S*(22+(i*87%329)*a),by=fy-S*(20+a*330),size=S*(12+9*(i%3))
    alpha(min((u-.55)*4,1-a**6),()=>{
     if(i%2===0)sun(bx,by,size/83,false)
     else{oval(bx,by,size,size,'#ffffff57','white',2);oval(bx-size*.45,by-size*.45,size*.17,size*.17,'white')}
    })
   }
  }
  if(err){
   const word=keys[stage],vertical=word==='吞',a=ease(bad*1.6)
   const parts=vertical?'天口':word==='吹'?'口欠':'口土'
   place(bcx,bcy-24*S,S,0,()=>{
    rect(-123,-103,246,203,31,milk,ink,5)
    if(a<1){
     for(let i=0;i<2;i++){
      let shift=(2*i-1)*(76-43*a)
      label(parts[i],vertical?0:shift,vertical?shift:0,68,i?red:blue)
     }
    }else{
     label(word,0,-17,114,ink)
     label(read[word][0],0,64,31,blue)
     if(word==='吐')sun(58+34*sin(bad*6),-51-30*sin(bad*6),.29,false)
     if(word==='吹')cloud(46+(bad-.6)*60,-52,.31,'#84bbdf')
    }
   })
  }
  if(playing&&stage!==4){
   let ch=keys[stage-1]
   alpha(1-ease((u-.57)*2),()=>place(bcx-113*S,bcy-107*S,S*(1+.18*sin(u*5)),-.17,()=>label(ch,0,0,83,red,milk,12)))
  }
  const cx=wide?w*.254:w*.5,cy=wide?(stage>0&&stage<4?h*.30:h*.395):(85*R+max(0,h-780*R)*.10+31+(host.top||0)),Y=wide?h*.673:h*.843
  const main=night>.55?milk:ink
  const title=lang(['一口吞掉太阳！','天黑了！','乌云来啦！','小鱼也会！','好多小太阳！'][stage],['Gulp the sun!','Lights out!','Storm ahead!','Your turn!','Tiny suns!'][stage])
  const ask=lang(['点一下「吞」','把太阳 ＿ 出来！','把乌云 ＿ 走！','小鱼也 ＿ 了一口水。','小鱼吐出了一串小太阳！'][stage],['Tap 吞 to see what happens.','Spit the sun back out.','Blow the cloud away.','The fish swallows some water.','The fish spat out tiny suns!'][stage])
  const feedback=lang(['','口和土，吐出来。','口和欠，吹走它！','天在上，口在下。'][stage],'Look for '+keys[stage]+' · '+read[keys[stage]]?.[0])
  const first=stage===0,sz=wide?R*66:R*45
  if(first&&wide&&!en){
   place(cx,cy-8*R,1,-.045,()=>{
    label('一口吞掉',0,-53*R,78*R,ink,ink,2*R)
    line(-137*R,113*R,104*R,110*R,gold,12*R);label('太阳！',16*R,56*R,102*R,'#ed4929','#ed4929',2*R)
   })
  }else{
   place(cx,cy,1,-.038,()=>{
    label(title,0,0,sz,main,main,1.5*R,(wide?462:380)*R)
    line(-75*R,sz*.66,83*R,sz*.61,gold,6*R)
   })
  }
  let note=err?feedback:ask
  if(!first||en)label(note,cx,cy+(wide?73:54)*R,(wide?28:22)*R,main,null,0,R*(wide?444:370))
  let buttons=stage===4?['replay']:order[stage]
  if(!playing){
   const W=R*(first?218:stage===4?212:149),H=R*(first?96:stage===4?90:78),gap=R*16
   buttons.forEach((id,i)=>{
    let X=cx+(buttons.length===4?i%2-.5:0)*(W+gap),A=Y+(buttons.length===4?(Math.floor(i/2)-.5)*(H+gap):first?sin(t*4)*3*R:0)
    if(bad<.24)X+=R*5*sin(bad*32)
    const bg=first||stage===4||(bad<3&&id===keys[stage])?gold:milk
    rect(X-W/2,A-H/2+7*R,W,H,26*R,ink,ink,4*R)
    rect(X-W/2,A-H/2,W,H,26*R,bg,ink,4*R)
    line(X-W/2+25*R,A-H/2+9*R,X-W/2+46*R,A-H/2+9*R,'white',4*R)
    if(first){
     label('吞',X-42*R,A+2*R,64*R,ink,ink,1*R)
     label('tūn',X+43*R,A-14*R,23*R)
     label(lang('点一下','TAP'),X+43*R,A+15*R,20*R)
     place(X+86*R,A+33*R+5*R*sin(t*5),R,-.45,()=>{
      path('M-13 31 L-25 12 Q-30 -1 -19 2 L-10 10 L-10 -15 C-10 -25 3 -25 3 -15 L3 -2 Q11 -8 15 0 Q22 -3 25 5 Q36 4 31 23 L26 36 Q2 44 -13 31Z','white',ink,3.5)
     })
    }else if(id==='replay')label(lang('再玩一次','Play again'),X,A+2*R,29*R)
    else{
     label(id,X,A+2*R,50*R,ink,ink,1*R)

    }
    box.push({id,name:id==='replay'?lang('再玩一次','Play again'):id+' '+read[id][0],x:X-W/2,y:A-H/2,w:W,h:H+7*R})
   })
  }
  if(host.header)host.header(c,w,h,en,box,label,rect)
  host.sync?.(box,title+' '+note,en,quiet,stage,playing)
  c.restore()
 }
 function action(id){
  if(id==='listen'){quiet=false;host.sound(stage);return}
  if(id==='lang'){en=!en;return}
  if(id==='sound'){quiet=!quiet;if(quiet)host.mute?.();else host.sound(stage);return}
  if(playing||paused||t-miss<.2)return
  if(id==='sun')id='吞'
  if(stage===4&&id==='replay'){
   host.mute?.();stage=0;turn++;order.slice(1).forEach(a=>a.reverse());miss=-10;return
  }
  if(!order[stage]?.includes(id))return
  if(!quiet)host.sound(id!==keys[stage]?stage+4:stage===0?0:stage+1)
  if(id!==keys[stage]){miss=t;return}
  stage++;playing=true;start=t;miss=-10
 }
 function frame(now){
  if(!paused){
   t+=min(.08,max(0,(now-last)*.001))
   if(playing&&t-start>[0,1.65,1.28,1.1,.98][stage]){playing=false;if(stage===1&&!quiet)host.sound(1)}
   scene()
  }
  last=now
 }
 return {frame,action,resize(W,H,D){w=W;h=H;d=D},pause(v){paused=v},tap(x,y){const hit=box.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);if(hit)action(hit.id)}}
}
