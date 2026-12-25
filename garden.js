import * as THREE from './vendor/three.module.min.js';

// Ruffled petal geometry adapted from Halil Çolak's Luminous Peonies.
// The reference is retained in source/luminous_peonies.py; animation is original.
const canvas = document.querySelector('#flowers');
const motion = document.querySelector('#motion-button');
const replay = document.querySelector('#replay-bloom');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
let seed = 23;
const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };

function startGarden() {
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x160f17, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 60);
  camera.position.set(0, -.1, 13.3);
  camera.lookAt(0, -.25, 0);
  scene.add(new THREE.AmbientLight(0xe9b8c7, 1.5));
  const key = new THREE.DirectionalLight(0xffe2c7, 2.6);
  key.position.set(-4, 6, 8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xd984af, 1.4);
  fill.position.set(4, 0, 4);
  scene.add(fill);
  const bouquet = new THREE.Group();
  scene.add(bouquet);
  const globalTime = {value:0};
  const petalVertex = `
    attribute vec3 closedPosition;
    uniform float uOpen;
    uniform float uTime;
    uniform float uPhase;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    void main(){
      vUv=uv;
      vec3 p=mix(closedPosition,position,uOpen);
      p.z+=sin(uTime*1.1+uv.x*4.0+uPhase)*.025*uv.x*uOpen;
      vNormal=normalize(normalMatrix*normal);
      vec4 mv=modelViewMatrix*vec4(p,1.0);
      vPosition=mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`;
  const petalFragment = `
    uniform float uLayer;
    uniform float uPhase;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    void main(){
      float s=vUv.x; float v=vUv.y*2.0-1.0;
      vec3 n=normalize(vNormal); if(!gl_FrontFacing)n=-n;
      vec3 light=normalize(vec3(-.5,.7,1.0));
      float diffuse=.38+.62*abs(dot(n,light));
      float rim=pow(1.0-abs(dot(n,normalize(-vPosition))),3.0);
      float warmth=(1.0-uLayer)*.6;
      vec3 deep=vec3(.37,.075,.19);
      vec3 pink=mix(vec3(.87,.36,.51),vec3(.96,.53,.50),warmth);
      vec3 pale=mix(vec3(1.0,.76,.80),vec3(1.0,.81,.69),warmth);
      vec3 color=mix(deep,pink,smoothstep(.02,.65,s));
      color=mix(color,pale,smoothstep(.52,1.0,s)*(.30+.48*diffuse));
      float vein=pow(abs(sin(v*25.0+sin(s*5.0+uPhase)*1.3)),22.0);
      color*=diffuse*(.88+.12*vein);
      color+=vec3(1.0,.59,.69)*(rim*.19+smoothstep(.95,1.0,abs(v))*.08*s);
      gl_FragColor=vec4(color,1.0);
    }`;
  const petals = [], flowers = [], stems = [], leaves = [], ribbons = [], drifters = [];
  const layers = [[1,7,64,108],[.86,7,52,92],[.7,8,40,74],[.54,8,30,54],[.38,7,21,32],[.22,6,13,8],[.08,4,6,-18]];

  function makePetal(size, layer, low, high, around, phase) {
    const rows=36, columns=30, positions=[], closed=[], uvs=[], indices=[];
    const waves=Array.from({length:5},()=>random()*Math.PI*2);
    const drift=(random()-.5)*.18;
    const out=Array(columns+1).fill(.05*size), rise=Array(columns+1).fill(0);
    const length=size*(.46+.54*layer);
    const cos=Math.cos(around), sin=Math.sin(around);
    for(let i=0;i<=rows;i++){
      const s=i/rows;
      for(let j=0;j<=columns;j++){
        const v=j/columns*2-1;
        const ripple=Math.sin(4.6*v+waves[0])+.6*Math.sin(10.5*v+waves[1])+.35*Math.sin(19*v+waves[2]);
        const bend=(low+(high-low)*Math.pow(s,1.3))*Math.PI/180+.1*Math.sin(5*s+waves[3])*s;
        const step=length/rows*(1+.085*ripple*s*s*s);
        if(i>0){out[j]+=Math.sin(bend)*step;rise[j]+=Math.cos(bend)*step;}
        const tip=Math.sqrt(Math.max(0,1-Math.pow((s-.6)/.4,2)));
        const base=.22+.78*Math.pow(Math.sin(Math.PI/2*clamp(s/.6)),1.1);
        const half=.47*length*(1.15-.15*layer)*(s>.6?tip:base);
        const edge=Math.max(Math.pow(Math.abs(v),2.4),.8*Math.pow(s,5));
        const lift=half*.16*v*v*(1.6-layer)+size*.04*(.7+.5*layer)*ripple*edge*s+.012*size*Math.sin(7*v+3*s+waves[4])*s;
        const x=out[j]-lift*Math.cos(bend), y=half*v, z=rise[j]+lift*Math.sin(bend);
        const rx=x*cos-y*sin, ry=x*sin+y*cos;
        positions.push(rx,ry,z+drift*s);
        closed.push(rx*.17,ry*.17,.12*size+length*s*.95+drift*s);
        uvs.push(s,j/columns);
        if(i<rows&&j<columns){const a=i*(columns+1)+j,b=a+columns+1;indices.push(a,b,a+1,a+1,b,b+1);}
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('closedPosition',new THREE.Float32BufferAttribute(closed,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const uniforms={uOpen:{value:0},uTime:globalTime,uPhase:{value:phase},uLayer:{value:layer}};
    const material=new THREE.ShaderMaterial({uniforms,vertexShader:petalVertex,fragmentShader:petalFragment,side:THREE.DoubleSide});
    return {mesh:new THREE.Mesh(geometry,material),uniforms};
  }

  function makeFlower(position,size,delay,tilt) {
    const head=new THREE.Group();
    head.position.set(...position);
    head.rotation.set(tilt[0],tilt[1],tilt[2]);
    bouquet.add(head);
    for(let ring=0;ring<layers.length;ring++){
      const [layer,count,low,high]=layers[ring];
      for(let n=0;n<count;n++){
        const angle=Math.PI*2*(n+.5*(ring%2))/count+.5*ring+(random()-.5)*.18;
        const petal=makePetal(size*(.94+random()*.14),layer,low+(random()-.5)*11,high+(random()-.5)*11,angle,random()*6.28);
        head.add(petal.mesh);
        petals.push({...petal,delay:delay+ring*.19+n*.025,flower:flowers.length});
      }
    }
    // Soft bloom is local to each head; the page itself stays a deep, quiet plum.
    const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=96;
    const gctx=glowCanvas.getContext('2d'),g=gctx.createRadialGradient(48,48,1,48,48,48);
    g.addColorStop(0,'rgba(232,103,148,.19)');g.addColorStop(.5,'rgba(171,54,111,.065)');g.addColorStop(1,'rgba(100,25,60,0)');
    gctx.fillStyle=g;gctx.fillRect(0,0,96,96);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    halo.scale.set(size*4.1,size*4.1,1);halo.position.z=-.5;head.add(halo);
    flowers.push({head,delay,tilt,halo});

    const end=new THREE.Vector3(position[0],position[1]-.12,position[2]-.16);
    const curve=new THREE.CubicBezierCurve3(new THREE.Vector3(-.25,-5,.1),new THREE.Vector3(-.45+position[0]*.15,-3.5,-.3),new THREE.Vector3(position[0]*.7,position[1]-1.3,-.25),end);
    const geometry=new THREE.TubeGeometry(curve,96,.019,7,false);
    const stem=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x657659,roughness:.63,metalness:.12,emissive:0x242e19,emissiveIntensity:.4}));
    bouquet.add(stem);stems.push({mesh:stem,curve,delay:delay*.2,count:geometry.index.count});
    const light=new THREE.Mesh(new THREE.SphereGeometry(.033,8,6),new THREE.MeshBasicMaterial({color:0xeedcc2}));
    bouquet.add(light);stems[stems.length-1].light=light;

    for(let k=0;k<7;k++){
      const verts=[],progress=[];
      const phase=random()*6.28,angle=k/7*Math.PI*2;
      for(let i=0;i<110;i++){
        const t=i/109;
        const turn=angle+t*(2.5+random()*.003);
        const r=size*(.67+t*.93);
        verts.push(Math.cos(turn)*r,Math.sin(turn)*r*.74,Math.sin(t*6+phase)*.24-.3);
        progress.push(t);
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('aProgress',new THREE.Float32BufferAttribute(progress,1));
      const uniforms={uTime:globalTime,uPhase:{value:phase},uAlpha:{value:0}};
      const mat=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute float aProgress;varying float vP;uniform float uTime;uniform float uPhase;void main(){vP=aProgress;vec3 p=position;p.y+=sin(aProgress*8.0+uTime*.75+uPhase)*.055;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,fragmentShader:`varying float vP;uniform float uTime;uniform float uPhase;uniform float uAlpha;void main(){float flow=pow(.5+.5*sin(vP*18.0-uTime*1.4+uPhase),5.0);float fade=sin(vP*3.14159);gl_FragColor=vec4(.90,.51,.70,fade*(.045+.28*flow)*uAlpha);}`});
      const line=new THREE.Line(geo,mat);head.add(line);ribbons.push({line,uniforms,delay:delay+1.8});
    }
  }
  makeFlower([.3,1.7,-.1],1.55,1.1,[-.34,.12,.3]);
  makeFlower([-1.7,-.05,.4],1.18,1.9,[.2,-.32,-.45]);
  makeFlower([1.65,-1,.55],1.32,2.65,[-.2,.25,.27]);

  function makeLeaf(x,y,z,length,angle,delay) {
    const positions=[],uvs=[],indices=[],rows=22,columns=6;
    for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
      const t=i/rows,v=j/columns*2-1;
      const width=Math.pow(Math.sin(Math.PI*t),.85)*length*.21;
      positions.push(t*length,width*v,Math.sin(t*Math.PI)*length*.13+v*v*length*.08);
      uvs.push(t,j/columns);
      if(i<rows&&j<columns){const a=i*(columns+1)+j,b=a+columns+1;indices.push(a,b,a+1,a+1,b,b+1);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec2 vUv;varying vec3 vN;void main(){float v=abs(vUv.y*2.0-1.0);float rib=exp(-v*45.0)+pow(abs(sin(vUv.x*38.0-v*5.0)),22.0)*.27;float lit=.42+.58*abs(dot(normalize(vN),normalize(vec3(-.4,.7,1.0))));vec3 c=mix(vec3(.13,.21,.15),vec3(.46,.56,.35),lit*.7);c+=vec3(.20,.23,.11)*(rib+smoothstep(.94,1.0,v)*.4);gl_FragColor=vec4(c,1.0);}`});
    const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.rotation.z=angle;mesh.rotation.y=-.25;bouquet.add(mesh);leaves.push({mesh,angle,delay});
  }
  makeLeaf(-.28,-3.65,.15,1.8,2.65,.7);
  makeLeaf(-.12,-3.25,.1,1.65,.48,1.0);
  makeLeaf(-.6,-2.4,-.02,1.35,2.3,1.3);
  makeLeaf(.77,-2.16,.1,1.25,.8,1.5);
  makeLeaf(-1.22,-1.45,.2,.9,2.47,1.7);

  // A separate GPU particle field keeps the drifting lights inexpensive.
  const points=[],phases=[],sizes=[];
  for(let i=0;i<170;i++){points.push((random()-.5)*9,(random()-.5)*10,(random()-.5)*5);phases.push(random()*6.28);sizes.push(1+random()*3);}
  const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));particleGeo.setAttribute('aPhase',new THREE.Float32BufferAttribute(phases,1));particleGeo.setAttribute('aSize',new THREE.Float32BufferAttribute(sizes,1));
  const particleMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:globalTime},vertexShader:`attribute float aPhase;attribute float aSize;uniform float uTime;varying float vA;void main(){vec3 p=position;p.y=mod(p.y+uTime*.14+5.0,10.0)-5.0;p.x+=sin(uTime*.3+aPhase)*.20;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=aSize*(14.0/-mv.z);vA=.12+.55*pow(.5+.5*sin(uTime*1.1+aPhase),3.0);}`,fragmentShader:`varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.0;gl_FragColor=vec4(1.0,.77,.73,exp(-r*r*5.0)*vA);}`});
  scene.add(new THREE.Points(particleGeo,particleMat));

  for(let i=0;i<8;i++){
    const petal=makePetal(.18+random()*.12,.8,55,100,0,random()*6.28);
    petal.uniforms.uOpen.value=1;petal.mesh.rotation.set(random()*3,random()*3,random()*6);
    scene.add(petal.mesh);drifters.push({...petal,x:(random()-.5)*7,phase:random()*10,speed:.15+random()*.16});
  }

  let paused=reduced.matches;
  let elapsed=paused?11:0;
  let previous=0,frame=0,lastRender=0,inView=true;
  const pointer={x:0,y:0},target={x:0,y:0};
  function render(){
    globalTime.value=elapsed;
    target.x+=(pointer.x-target.x)*.045;target.y+=(pointer.y-target.y)*.045;
    bouquet.rotation.y=paused?0:target.x*.13+Math.sin(elapsed*.24)*.035;
    bouquet.rotation.x=paused?0:target.y*.07;
    for(const p of petals){
      let opening=smooth((elapsed-p.delay)/2.5);
      // After the first bloom, each flower softly closes and unfolds again.
      if(elapsed>15){const phase=(elapsed-15-p.flower*2.6)%27;if(phase>11&&phase<18)opening=1-smooth((phase-11)/2.2)+smooth((phase-14)/3.3);}
      p.uniforms.uOpen.value=clamp(opening)*(paused?1:.972+.028*Math.sin(elapsed*.8+p.uniforms.uPhase.value));
    }
    flowers.forEach((f,i)=>{
      const t=paused?0:elapsed;
      f.head.rotation.set(f.tilt[0]+Math.sin(t*.6+i)*.09,f.tilt[1]+Math.sin(t*.43+i*1.3)*.12,f.tilt[2]+Math.sin(t*.52+i*2)*.07);
      f.halo.material.opacity=smooth((elapsed-f.delay)/3)*.8;
      f.head.visible=elapsed>f.delay*.65;
    });
    stems.forEach((s,i)=>{
      s.mesh.geometry.setDrawRange(0,Math.floor(smooth((elapsed-s.delay)/1.7)*s.count/42)*42);
      s.light.position.copy(s.curve.getPoint((elapsed*.19+i*.3)%1));s.light.visible=elapsed>s.delay;
    });
    leaves.forEach((leaf,i)=>{leaf.mesh.scale.setScalar(Math.max(.001,smooth((elapsed-leaf.delay)/1.5)));leaf.mesh.rotation.z=leaf.angle+(paused?0:Math.sin(elapsed*.75+i)*.07);});
    ribbons.forEach(r=>{r.uniforms.uAlpha.value=smooth((elapsed-r.delay)/2);r.line.geometry.setDrawRange(0,Math.floor(smooth((elapsed-r.delay)/2)*110));});
    drifters.forEach((p,i)=>{
      p.mesh.visible=elapsed>5;
      p.mesh.position.set(p.x+Math.sin(elapsed*.37+p.phase)*.7,4.6-((elapsed*p.speed+p.phase)%10),.6+Math.sin(p.phase));
      p.mesh.rotation.x=elapsed*.45+i;p.mesh.rotation.z=elapsed*.25+i;
    });
    renderer.render(scene,camera);
    canvas.dataset.bloom=elapsed.toFixed(2);
  }
  function tick(now){
    frame=0;
    if(paused||document.hidden||!inView)return;
    if(previous)elapsed+=Math.min((now-previous)/1000,.1);
    previous=now;
    if(now-lastRender>32){render();lastRender=now;}
    frame=requestAnimationFrame(tick);
  }
  function requestTick(){if(!frame&&!paused&&!document.hidden&&inView){previous=0;frame=requestAnimationFrame(tick);}}
  function sync(){
    if(frame)cancelAnimationFrame(frame);frame=0;previous=0;
    motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'Play flower animation':'Pause flower animation');
    render();requestTick();
  }
  function resize(){
    const {width,height}=canvas.getBoundingClientRect();
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.position.z=matchMedia('(max-width:700px)').matches?15.2:(camera.aspect<.8?15.5:13.3);
    camera.updateProjectionMatrix();render();
  }
  document.querySelector('#artwork').addEventListener('pointermove',e=>{
    if(reduced.matches)return;
    const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=(e.clientY-r.top)/r.height*2-1;
  });
  document.querySelector('#artwork').addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0;});
  motion.addEventListener('click',()=>{paused=!paused;sync();});
  replay.addEventListener('click',()=>{elapsed=0;paused=false;sync();});
  reduced.addEventListener('change',e=>{paused=e.matches;if(paused)elapsed=Math.max(11,elapsed);sync();});
  document.addEventListener('visibilitychange',()=>{previous=0;requestTick();});
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;previous=0;requestTick();},{rootMargin:'80px'}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;document.body.classList.remove('webgl-ready');motion.hidden=true;replay.hidden=true;});
  document.body.classList.add('webgl-ready');motion.hidden=false;replay.hidden=false;
  resize();sync();
}

try { startGarden(); } catch(error) {
  document.body.classList.remove('webgl-ready');
  console.warn('Showing the still flower fallback:',error.message);
}
