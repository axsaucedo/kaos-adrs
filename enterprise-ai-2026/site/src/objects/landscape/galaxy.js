import * as THREE from 'three';

// The same stars drift out of the sky into a galaxy; no swap or scale-to-zero.
export function createGalaxy(){
  const group=new THREE.Group();group.name='From constellations to a spiral galaxy';group.renderOrder=210;
  const count=6800,positions=new Float32Array(count*3),targets=new Float32Array(count*3),seeds=new Float32Array(count);
  const rand=i=>{const x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x);};
  for(let i=0;i<count;i++){
    const j=i*3,r=Math.pow(rand(i+1),i%9===0?2.4:.7)*3.9,arm=i%4,angle=arm*Math.PI/2+r*1.7+(rand(i+6)-.5)*.48;
    positions[j]=(rand(i+12)*2-1)*10;positions[j+1]=(rand(i+20)*2-1)*5.65;positions[j+2]=8;
    targets[j]=Math.cos(angle)*r;targets[j+1]=Math.sin(angle)*r;targets[j+2]=(rand(i+50)-.5)*(.15+.25*(1-r/4));seeds[i]=rand(i+90);
  }
  const uniforms={uTime:{value:0},uSpace:{value:0},uGather:{value:0},uPixel:{value:1}};
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('target',new THREE.BufferAttribute(targets,3));geometry.setAttribute('seed',new THREE.BufferAttribute(seeds,1));
  const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 target;attribute float seed;uniform float uTime,uSpace,uGather,uPixel;varying float vSeed,vAlpha;
    void main(){float a=uTime*.027;vec2 spun=mat2(cos(a),-sin(a),sin(a),cos(a))*target.xy;
    vec3 goal=vec3(4.25+spun.x*.90,spun.y*1.04,8.);
    float background=step(.84,fract(seed*47.13));
    float gather=smoothstep(seed*.14,.86+seed*.14,uGather)*(1.-background);
    vec3 p=mix(position,goal,gather);p.xy+=vec2(sin(uTime*.06+seed*51.),cos(uTime*.05+seed*73.))*.025*(1.-gather);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=(1.6+pow(seed,7.)*24.)*uPixel;vSeed=seed;vAlpha=uSpace*(.78+.18*sin(uTime*.4+seed*38.))*(1.-background*uGather*.65);}`,
    fragmentShader:`varying float vSeed,vAlpha;void main(){float r=length(gl_PointCoord-.5)*2.;float core=exp(-r*r*18.);float halo=exp(-r*r*4.)*.24;float hue=fract(vSeed*13.71);vec3 c=hue<.20?vec3(1.,.64,.35):hue<.65?vec3(.55,.80,1.):vec3(.96,.98,1.);gl_FragColor=vec4(c,(core+halo)*vAlpha*(1.-smoothstep(.75,1.,r)));}`});
  const stars=new THREE.Points(geometry,material);stars.frustumCulled=false;stars.renderOrder=212;group.add(stars);
  const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(24,14),new THREE.MeshBasicMaterial({color:'#060c12',transparent:true,opacity:0,depthWrite:false,depthTest:false,toneMapped:false}));backdrop.position.z=7.8;backdrop.renderOrder=210;group.add(backdrop);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float uGather,uSpace;void main(){float r=length(vUv-.5)*2.;float a=exp(-r*r*12.)*.22+exp(-r*r*180.)*.75;gl_FragColor=vec4(.78,.87,1.,a*uGather*uSpace);}' }));glow.position.set(4.25,0,8.1);glow.renderOrder=211;group.add(glow);
  const path=[[-8,2.8],[-6.9,3.5],[-5.6,2.9],[-4.8,3.8],[-3.8,3.1],[-5.6,2.9],[-5.8,1.7],[-6.9,1.1],[-7.6,1.7],[-5.8,1.7]];
  const lines=new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(([x,y])=>new THREE.Vector3(x,y,8))),new THREE.LineBasicMaterial({color:'#789bbd',transparent:true,opacity:0,depthWrite:false,depthTest:false}));lines.renderOrder=211;group.add(lines);
  let entry=null,wasActive=false,state={};
  return {group,get state(){return state;},update(p,time,reduced=false){
    const active=p.galaxy>.001;
    if(active&&!wasActive)entry=time;
    if(!active)entry=null;
    wasActive=active;
    const held=active?THREE.MathUtils.smoothstep(Math.max(0,time-entry),0,8):0;
    const gather=reduced?p.galaxy:held*p.galaxy;
    uniforms.uTime.value=time;uniforms.uSpace.value=p.space||0;uniforms.uGather.value=gather;uniforms.uPixel.value=Math.max(.5,Math.min(2,(typeof innerHeight==='number'?innerHeight:1080)/1080));
    backdrop.material.opacity=p.space||0;lines.material.opacity=(p.space||0)*.15*(1-gather);group.visible=(p.space||0)>.001;
    state={stars:count,space:p.space,gather,rotation:time*.027};
  },dispose(){group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}};
}
