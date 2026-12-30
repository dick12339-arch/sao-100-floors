import {tally} from './tally.js';
// 大秤房：以鉛條嵌出麥穗、日輪和兩只秤盤，窗扇與地面用同一組光色。
import * as T from 'three';
import {mat4} from './build.js';
import {rng,TAU} from './util.js';
function glass(){
  const canvas=document.createElement('canvas'),r=rng(5216);
  canvas.width=384;canvas.height=1024;
  const c=canvas.getContext('2d');
  c.translate(192,0);c.lineJoin='round';
  function plate(pts,col,edge='#291f2a',w=4){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();
    c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke();
  }
  function ring(x,y,h,col){
    c.beginPath();c.arc(x,y,h,0,TAU);c.fillStyle=col;c.fill();
    c.lineWidth=6;c.strokeStyle='#553322';c.stroke();
  }
  c.beginPath();c.moveTo(-183,1022);c.lineTo(-183,254);c.quadraticCurveTo(-174,100,0,5);
  c.quadraticCurveTo(174,100,183,254);c.lineTo(183,1022);c.closePath();
  c.save();c.clip();
  const colors=['#28617b','#264362','#267f93','#489e9c','#35507a'];
  for(let j=0;j<24;j++)for(let i=-4;i<4;i++){
    const x=i*62+(j%2)*31,y=j*48;
    plate([[x-31,y],[x,y-48],[x+31,y],[x,y+48]],colors[Math.floor(r()*5)]);
  }
  for(const s of [-1,1]){
    plate([[s*174,115],[s*140,230],[s*140,1000],[s*174,1000]],'#cf7631');
    for(let j=0;j<15;j++)ring(s*157,260+j*51,9,'#ffe49a');
  }
  ring(0,256,140,'#e39d38');ring(0,256,128,'#713626');
  c.save();c.translate(0,256);
  for(let j=0;j<16;j++){
    c.rotate(TAU/16);
    plate([[-25,61],[0,j%2?92:127],[25,61],[0,28]],j%2?'#ffbd3d':'#fff5a8');
  }
  ring(0,0,48,'#fffcd7');c.restore();
  for(let i=0;i<7;i++)for(const s of [-1,1]){
    const y=508+i*44;
    plate([[0,y],[s*32,y-62],[s*99,y-103],[s*73,y-46],[0,y+14]],i%2?'#f49326':'#ffe589');
  }
  plate([[-6,460],[6,460],[7,964],[-7,964]],'#ffe9ae');
  plate([[-125,792],[0,766],[125,792],[0,804]],'#ffcb65');
  for(const s of [-1,1]){
    const x=s*89;
    plate([[x,794],[x-43,900],[x+43,900]],'#1c3452','#ffce66',5);
    plate([[x-48,898],[x+48,898],[x+26,932],[x-26,932]],'#ffce66');
  }
  for(let i=0;i<5500;i++){c.fillStyle=i%3?'#00041522':'#fff8c833';c.fillRect(r()*384-192,r()*1024,4,6);}
  c.restore();c.lineWidth=12;c.strokeStyle='#f9b654';c.stroke();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function dial(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;
  const c=canvas.getContext('2d');c.translate(768,768);
  function line(pts,col,w=2){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  const gold='#ffdb82',pale='#ffefc3';
  for(const r of [94,298,319,526,548,718]){
    c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=3;c.strokeStyle=gold;c.stroke();
  }
  for(let i=0;i<240;i++){
    c.rotate(TAU/240);
    c.fillStyle=i%5?gold:pale;c.fillRect(-1,551,i%5?2:4,i%5?9:22);
    if(i%5)continue;
    line([[0,101],[0,285]],'#f6c77088');
    line([[-19,295],[0,250],[19,295]],gold);
    line([[-33,524],[0,469],[33,524]],gold);
    line([[-34,547],[0,592],[34,547]],pale);
    if(i%20)continue;
    line([[0,350],[0,470]],pale,4);
    for(let j=0;j<5;j++)for(const s of [-1,1]){
      const h=363+j*19;line([[0,h],[s*24,h-32],[s*20,h-12],[0,h+6]],gold,4);
    }
  }
  const map=new T.CanvasTexture(canvas);map.anisotropy=4;return map;
}
export function assay(H,k,low){
  const windowMat=new T.MeshBasicMaterial({map:glass(),alphaTest:.45,side:T.DoubleSide});
  const windows=new T.InstancedMesh(new T.PlaneGeometry(4.6,12.25),windowMat,18);
  let slot=0;
  for(let i=0;i<20;i++){
    const a=i*TAU/20,x=Math.sin(a),z=Math.cos(a);
    if(i%10===0)continue;
    windows.setMatrixAt(slot++,mat4(x*25.82,10.48,z*25.82,0,a+Math.PI));
    k.at(mat4(x*25.92,0,z*25.92,0,a),()=>{
      for(const s of [-1,1]){
        k.box('iron',.34,12,.55,mat4(2.43*s,6.33,0),'#343644');
        k.box('brass',.08,12,.08,mat4(2.37*s,6.4,-.32),'#dba858');
        for(const y of [.52,3.98,11.9]){
          k.box('brass',.64,.22,.76,mat4(2.43*s,y,0),'#b68344');
        }
        let last=[s*2.43,12.25,-.13];
        for(let j=1;j<=7;j++){
          const t=j/7,next=[s*2.43*(1-t*t),12.25+t*4.75,-.13];
          k.beam('iron',last,next,.34,.42,'#343645');
          k.beam('brass',[last[0],last[1],-.37],[next[0],next[1],-.37],.092,.1,'#e1ab60');last=next;
        }
      }
      for(const y of [.25,3.7,4.09])k.box('brass',7.95,.14,.61,mat4(0,y,.06),'#be874c');
      for(let j=-2;j<=2;j++){
        k.box('iron',1.36,2.9,.23,mat4(j*1.49,2,.11),'#343743');
        k.box('brass',.69,.69,.09,mat4(j*1.49,2,-.062,0,0,.785),'#c99250');
        k.box('iron',.55,.55,.09,mat4(j*1.49,2,-.12,0,0,.785),'#343743');
      }
    });
  }
  H.g.add(windows);
  const mat=new T.MeshBasicMaterial({map:dial(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const plate=new T.Mesh(new T.PlaneGeometry(54,54).rotateX(-Math.PI/2),mat);
  plate.position.y=.048;H.g.add(plate);
  // 以實際衝擊點為中心，穀粒與鐵屑以一次繪製散開。
  const n=low?660:1450,r=rng(526),geo=new T.BufferGeometry();
  const xyz=new Float32Array(n*3);for(let i=0;i<xyz.length;i++)xyz[i]=r();
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));
  const u={clock:{value:0},age:{value:9},source:{value:new T.Vector3()},heat:{value:0},px:{value:540},caught:{value:0}};
  const sparks=new T.Points(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock,age,heat,px;uniform float caught;uniform vec3 source;varying float alpha;
      void main(){
        vec3 a=position;float angle=a.x*6.28318;vec3 pos;
        if(a.y<.52){
          float t=min(age,2.); float radius=(.45+a.z*8.)*(1.+caught*.48)*(1.-exp(-2.4*t));
          pos=source+vec3(cos(angle)*radius,(2.+18.*a.y+caught*4.)*t-6.7*t*t,sin(angle)*radius);
          alpha=(1.-smoothstep(.3,1.45,age))*smoothstep(-.1,.2,pos.y)*1.4;
        }else{
          float t=clock*(.33+a.x*.35);
          pos=vec3(22.*cos(angle)*a.z+sin(t),mod(a.y*35.-t,15.),22.*sin(angle)*a.z+cos(t));
          alpha=(.35+.24*sin(t*5.))*(.64+heat*.66);
        }
        vec4 v=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(px*(a.y<.52?.107:.043)/max(2.,-v.z),1.,15.);
      }`,
    fragmentShader:`varying float alpha;uniform float heat,caught;
      void main(){vec2 q=gl_PointCoord-.5;float l=length(q);
        gl_FragColor=vec4(mix(vec3(1.6,.89,.28),vec3(2.3,.41,.07),heat)+vec3(.35,.68,1.2)*caught*step(.8,alpha),alpha*(1.-smoothstep(.08,.49,l)));}
    `}));
  sparks.frustumCulled=false;H.g.add(sparks);
  H.tally=tally(H.g,low);
  H.resetAssay=()=>{H.tally.reset();u.age.value=9;u.heat.value=0;};
  H.assay=(b,dt)=>{
    const phase=b.phase,hot=phase===3,shift=b.st==='shift'?Math.sin(Math.min(1,b.t/2.4)*Math.PI):0;
    const live=b.G.mode==='play';
    u.clock.value+=dt;u.age.value+=dt;u.px.value=b.G.r.domElement.height;
    u.heat.value+=((hot?1:0)-u.heat.value)*(1-Math.exp(-dt*3));
    const heat=u.heat.value;
    if(b.st==='sleep'){u.age.value=9;u.heat.value=0;}
    const slam=b.st==='stm'&&b.once.h||b.st==='intro'&&b.once.st||b.st==='shift'&&b.once.sl||
      b.st==='pin'||b.st==='dead'&&b.t>2.18;
    if(slam&&b.hit('assay')){
      u.caught.value=+(b.st==='pin');u.source.value.copy(b.st==='dead'?b.p:b.jaw);u.source.value.y=.12;u.age.value=0;
    }
    H.tally.step(b,u);
    const pulse=shift+.65*Math.exp(-u.age.value*4);
    windowMat.color.setRGB(1.82+heat*1.25+pulse,1.41-.55*heat+pulse*.7,1.43-heat*.91+pulse*.25);
    mat.opacity=(live?.32:.64)+.24*pulse;
    if(b.st==="dead"&&b.t>=2.9)return;
    b.G.W.sun.intensity=2.25+1.7*pulse;
    b.G.W.hemi.intensity=1.68-.34*heat+.28*pulse;
    b.G.W.sun.color.setRGB(1,.79-.31*heat,.51-.31*heat);
  };
}
