// 觀賞模式沿用實戰的秤、鏈與碰撞。另建目標與音效佇列，永不借用玩家血量或獎勵。
import {reelCue} from './score.js';
import {Boss} from './boss.js';
import {smooth} from './util.js';
import * as T from 'three';
const score=[[.7,'intro'],[5.6,'scp'],[7.7,'chn'],[10.65,2],[13.9,'wgt'],[17,'stm'],[19.6,3],[22.85,'chg'],[29.7,'dead']];
const shots=[
 [0,'大秤房',[-.55,23,12,6,1],[.18,15,3,2.7,2]],
 [2.55,'司秤獸・鐵頷',[.9,14,2,4.35,2],[.26,15,3,3.2,2]],
 [5.6,'頷剷',[-.83,12,1.15,2.1,3],[.18,13,3,2.6,3]],
 [7.7,'秤鏈迴旋',[.42,18,6,2,0],[1.48,20,13,1,0]],
 [10.65,'麥粉遮秤',[-1.32,17,5,4,1],[-.48,18,2,4.2,1]],
 [13.9,'落砝碼',[1.05,20,12,3,5],[.37,19,4,2,5]],
 [17,'裂磚重踏',[-1,13,1.6,4,2],[-.38,17,9,1.4,2]],
 [19.6,'重斗擺盪',[.78,19,5,5,1],[.15,17,2,4.1,2]],
 [22.85,'引向輕側',[.4,16,3,2.6,3],[-.48,17,6,2.8,3]],
 [25.1,'',[.55,16,5,2.5,2],[.28,14,2.5,2,2]],
 [26.55,'鏈緊，攻頸扣',[-1.46,16,3,2.3,2],[-1.1,12,1.5,1.55,3]],
 [29.7,'歸零',[-1.14,14,2,2.4,1],[0,22,9,3.8,0]],
 [35]
];
export function track(g,b,t,v){
  const i=shots.findIndex(s=>s[0]>t)-1,[start,name,a,z]=shots[i],end=shots[i+1][0];
  const c=g.camera,calm=!g.ui.set.shake||g.ui.set.brief,k=smooth(start,end,t);
  const at=j=>a[j]+(z[j]-a[j])*(calm&&t<29.7?.5:k);
  const angle=at(0),d=at(1)*Math.min(1.48,Math.max(1,.8/c.aspect));
  const yaw=t<22.85?0:b.yaw,reset=smooth(32,35,t);
  const x=(b.p.x+Math.sin(yaw)*at(4))*(1-reset),y=at(2),p=(b.p.z+Math.cos(yaw)*at(4))*(1-reset);
  const j=calm?0:Math.max(0,...[4.46,6.6,12.87,18.08,21.84,25.2,31.9].map(u=>t<u?0:Math.exp(-8*(t-u))));
  c.position.set(x+Math.sin(angle)*d,y+.15*j*Math.sin(t*76),p+Math.cos(angle)*d);
  const clamp=Math.min(1,24/Math.hypot(c.position.x,c.position.z));
  c.position.x*=clamp;c.position.z*=clamp;
  const reach=Math.hypot(c.position.x-x,c.position.z-p);
  const fov=Math.min(83,Math.atan(Math.max(.404,.31/Math.max(.38,c.aspect))*Math.max(1,d/Math.max(1,reach)))*360/Math.PI);if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix();}
  c.lookAt(x,at(3),p);
  if(!v)return;
  if(v.name!==name){v.label.textContent=name;v.name=name;}
  v.label.style.opacity=Math.max(0,Math.min(1,(t-start)*4,(Math.min(start+2.5,end)-t)*3));
  v.line.style.transform='scaleX('+t/35+')';
}
function stage(g,H){
  const noop=()=>{},queue=[];
  const player={p:new T.Vector3(0,0,5),v:new T.Vector3(),r:.4,hurt:noop};
  const room=Object.assign(Object.create(g),{mode:'reel',p:player,ally:{on:false},did:noop,stop:noop,shake:noop,
    after:(t,f)=>queue.push({t,f}),onBossDown:noop,ui:{set:g.ui.set,toast:noop,num:noop,barBreak:noop}});
  H.gate.position.y=0;H.chainM.visible=true;H.rig.bl.rotation.x=H.rig.br.rotation.x=0;
  const b=new Boss(room,H);
  let index=0;
  return {b,step(dt,t){
    if(index<score.length&&t>=score[index][0]){
      const action=score[index++][1];
      if(typeof action==='number'){
        b.phase=action;b.hp=b.per*(action===2?4:2);b.set('shift');
        if(action===3)b.swT=.02;
      }else{
        if(action==='scp'){b.sg=1;b.combo=0;}
        if(action==='wgt'){b.n=0;player.p.set(0,0,-3);}
        if(action==='chg'){player.p.set(16*b.light,0,17);b.flipT=12;}
        if(action==='dead'){b.alive=false;b.hp=0;H.beam.L=H.beam.R=0;g.snd.play('roar',b.p);}
        b.set(action);
      }
    }
    for(let i=queue.length-1;i>=0;i--)if((queue[i].t-=dt)<=0)queue.splice(i,1)[0].f();
    b.update(dt);if(t>32)H.gate.position.y=7.4*smooth(32,35,t);
  }};
}
export function watch(g){
  if(g.mode!=='title'||g.reel)return;
  const screen=document.querySelector('.ss'),el=document.createElement('div');
  screen.hidden=true;el.className='ironjaw';
  el.innerHTML='<div><small>FLOOR 052　 /　 HANGING GRANARIES</small><strong></strong></div><nav><button>暫停</button><button>重播</button><button>返回</button><button title="點畫面恢復介面">淨畫面</button></nav><i></i>';
  document.body.append(el);
  const [pause,replay,exit,clean]=el.querySelectorAll('button');
  clean.onclick=()=>{el.classList.add('clean');el.focus();};
  el.tabIndex=-1;
  el.onclick=e=>{if(e.target===el&&el.classList.contains('clean'))el.classList.remove('clean');};
  const v=g.reel={t:0,i:0,label:el.querySelector('strong'),line:el.querySelector('i'),paused:false};
  const H=g.halls.king,visible=g.p.h.root.visible,ally=g.ally.h.root.visible;
  const begin=()=>{
    g.snd.score?.stop(.04);g.snd.score?.load();v.stage?.b.dispose();g.fx.clear();g.room('king');g.mode='reel';
    g.p.h.root.visible=g.ally.h.root.visible=false;
    v.stage=stage(g,H);v.paused=false;v.t=0;v.name=null;pause.disabled=false;pause.textContent='暫停';
    g.W.sunP.set(...H.sun.p);g.W.sunT.set(0,0,0);g.r.toneMappingExposure=g.W.expo;
    track(g,v.stage.b,0,v);
  };
  function key(e){
    if(['Escape','Enter',' '].includes(e.key))e.stopPropagation();
    if(e.key==='Escape')exit.click();
  }
  window.addEventListener('keydown',key,true);
  pause.onclick=()=>{v.paused=!v.paused;if(v.paused)g.snd.score?.stop(.04);pause.textContent=v.paused?'繼續':'暫停';};
  replay.onclick=begin;
  exit.onclick=()=>{
    window.removeEventListener('keydown',key,true);
    g.snd.score?.stop();v.stage.b.dispose();g.reel=null;g.mode='title';g.leave();g.I.clear();
    g.p.h.root.visible=visible;g.ally.h.root.visible=ally;g.titleCam(0);
    screen.hidden=false;el.remove();document.querySelector('.ss-go')?.focus();
  };
  v.tick=dt=>{
    if(v.paused)return;
    v.t=Math.min(34.999,v.t+dt);g.time+=dt;
    const b=v.stage.b;v.stage.step(dt,v.t);g.fx.update(dt);track(g,b,v.t,v);
    g.W.update(dt,g.camera,b.p,true);g.snd.ear={x:b.p.x,z:b.p.z,yaw:b.yaw};g.snd.update(dt,reelCue(v.t)[0],.14,'king',v.t);
    if(v.t>=34.999){g.snd.score?.stop(.4);el.classList.remove('clean');v.paused=true;pause.disabled=true;pause.textContent='完';v.label.textContent='九批冬糧，重新過秤';v.label.style.opacity=1;}
  };
  begin();pause.focus();
}
