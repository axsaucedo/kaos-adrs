import * as THREE from 'three';
import { createStormFunnel } from './storm-funnel.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A handful of persistent GPU fields: no particle allocations while scrolling.
export function createWeather() {
  const group = new THREE.Group();
  group.name = 'Seasonal atmosphere';
  const resources = [];
  const uniforms = Object.fromEntries(['Time','Rain','Snow','Night','Cloud','Storm','Autumn','Aurora','Shade','Wind','Frost'].map(k=>['u'+k,{value:0}]));
  uniforms.uPixel={value:1};uniforms.uSkyWidth={value:24};
  const shared = `uniform float uTime,uRain,uSnow,uNight,uCloud,uStorm,uAutumn,uAurora,uShade,uWind,uFrost,uPixel,uSkyWidth;`;
  const noise = `float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){return noise(p)*.55+noise(p*2.03)*.27+noise(p*4.01)*.13;}`;
  function layer(name,z,fragment){
    const geometry=new THREE.PlaneGeometry(24,14);
    const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;${shared}${noise}\n${fragment}`});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.position.z=z;group.add(mesh);resources.push(geometry,material);return mesh;
  }
  const clouds=layer('Five layered storm banks with independent wind',-.4,`
    void main(){float bank=0.,edgeLight=0.;
    float clearing=1.-smoothstep(0.,.42,uCloud);
    for(int i=0;i<5;i++){
      float k=float(i),direction=i<2?-1.:1.;
      float center=(k-2.)*3.8+sin(uTime*(.014+k*.004)+k)*1.4+direction*clearing*10.;
      float wind=(.13+k*.055)*(1.+uWind*5.);
      vec2 q=vec2((p.x-center-uTime*wind)*.32,p.y*.61+k*13.7);
      float n=fbm(q)+noise(q*7.1)*.045;
      float ridge=3.4-k*.44+sin((p.x-center)*.31+k)*.15;
      float altitude=exp(-pow(abs((p.y-ridge)*(.77+k*.065)),2.));
      float envelope=exp(-pow(abs((p.x-center)/(6.4+k*.32)),4.));
      float density=smoothstep(.22,.60,n)*altitude*envelope;
      bank+=density*(.85+k*.08);
      edgeLight+=max(0.,n-(noise(q+vec2(.05,.17))*.76+.12))*density;
    }
    vec3 c=mix(vec3(.83,.81,.80),vec3(.20,.26,.34),uStorm*.76+uCloud*.16);
    c=mix(c,c*.48,uShade);
    c+=vec3(.16,.14,.11)*min(1.,edgeLight*4.);
    gl_FragColor=vec4(c,min(.94,bank)*uCloud*.95);}`);
  const aurora=layer('Wide flowing auroral ribbons with continuous folds',-.6,`
    void main(){float x=p.x,energy=0.;vec3 color=vec3(0.);
      for(int i=0;i<2;i++){
        float k=float(i);
        float curve=1.9+k*.85+sin(x*.28+uTime*.22+k*1.6)*.57+sin(x*.61-uTime*.13+k)*.20;
        float y=p.y-curve;
        float fold=.60+.40*noise(vec2(x*.38-uTime*.14,k*7.+uTime*.075));
        float width=.36+noise(vec2(x*.22+uTime*.08,k*5.))* .31;
        float edge=exp(-abs(y)/(.075+width*.08));
        float veil=exp(-max(y,0.)/(.7+width))*smoothstep(-.15,.16,y);
        float broad=exp(-pow(abs(y)/width,2.))*.23;
        float a=(edge*.34+veil*.40+broad)*fold*(1.-k*.20);
        vec3 c=mix(vec3(.14,.98,.52),vec3(.13,.76,.85),smoothstep(.05,1.35,y));
        c=mix(c,vec3(.47,.45,.72),smoothstep(1.4,2.7,y)*.20);
        color+=c*a;energy+=a;
      }
      float sky=smoothstep(.05,.7,p.y),edge=1.-smoothstep(10.,12.,abs(p.x));
      gl_FragColor=vec4(color/max(.001,energy),min(.78,energy)*uAurora*sky*edge);
    }`);
  const lightning=layer('Single animated neon lightning stroke to ground',-.12,`
    float segment(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
    void main(){
      float cycle=floor(uTime/10.7),age=mod(uTime,10.7)-2.4;
      float pulse=smoothstep(0.,.04,age)*(1.-smoothstep(.14,.43,age));
      float strength=pulse*smoothstep(.25,.65,uStorm);
      if(strength<.001){gl_FragColor=vec4(0.);return;}
      float x=3.2+hash(vec2(cycle,8.))*4.6;
      vec2 previous=vec2(x,4.4);float distanceToStroke=100.;
      for(int i=1;i<=9;i++){
        float k=float(i),jitter=(hash(vec2(k+cycle*13.,2.))-.5)*.65;
        vec2 next=vec2(x+jitter-k*.052,4.4-k*.64);
        distanceToStroke=min(distanceToStroke,segment(p,previous,next));previous=next;
      }
      float core=1.-smoothstep(.012,.025,distanceToStroke);
      float glow=exp(-distanceToStroke*12.)*.23;
      float atmosphere=exp(-dot((p-vec2(x,1.7))*vec2(.45,.25),(p-vec2(x,1.7))*vec2(.45,.25)))*.045;
      gl_FragColor=vec4(vec3(.67,.86,1.),clamp((core*.9+glow+atmosphere)*strength,0.,.97));
    }`);
  const funnel=createStormFunnel();group.add(funnel.group);

  // Three distant windborne silhouettes, each one merged draw call. Their small
  // scale and muted finish keep the weather story behind the slide content.
  const debrisMaterial=new THREE.MeshStandardMaterial({color:'#64717d',roughness:.85,
    emissive:'#34414d',emissiveIntensity:.12,transparent:true,opacity:0,depthWrite:false});
  resources.push(debrisMaterial);
  function silhouette(name,parts){
    const geometries=parts.map(([geometry,position,rotation=[0,0,0],scale=[1,1,1]])=>{
      geometry.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...position),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),new THREE.Vector3(...scale)));
      const result=geometry.index?geometry.toNonIndexed():geometry.clone();geometry.dispose();return result;
    });
    const geometry=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());
    const mesh=new THREE.Mesh(geometry,debrisMaterial);mesh.name=name;group.add(mesh);resources.push(geometry);return mesh;
  }
  const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
  const roof=new THREE.Shape();roof.moveTo(-.36,0);roof.lineTo(0,.28);roof.lineTo(.36,0);roof.closePath();
  const roofGeometry=new THREE.ExtrudeGeometry(roof,{depth:.44,bevelEnabled:false});roofGeometry.translate(0,0,-.22);
  const house=silhouette('Distant windborne house',[
    [box(.55,.43,.40),[0,0,0]],[roofGeometry,[0,.215,0]],[box(.075,.23,.085),[.18,.32,-.055]],
  ]);
  const cowParts=[
    [new THREE.SphereGeometry(1,12,8),[0,0,0],[0,0,0],[.34,.16,.14]],
    [box(.18,.23,.16),[.29,.07,0],[0,0,-.25]],
    [new THREE.SphereGeometry(1,10,6),[.41,.14,0],[0,0,0],[.14,.09,.1]],
  ];
  for(const x of [-.23,.21])for(const z of [-.09,.09])cowParts.push([box(.05,.25,.045),[x,-.21,z],[0,0,x<0?-.15:.18]]);
  for(const z of [-.095,.095]){
    cowParts.push([new THREE.ConeGeometry(.029,.12,7),[.36,.25,z],[0,0,-.2]]);
    cowParts.push([box(.10,.025,.055),[.29,.18,z*1.6]]);
  }
  cowParts.push([new THREE.CylinderGeometry(.012,.018,.3,7),[-.38,.02,0],[0,0,-.45]]);
  const cow=silhouette('Distant windborne cow',cowParts);
  const computer=silhouette('Distant windborne laptop',[
    [box(.65,.035,.42),[0,0,0]],[box(.65,.40,.027),[0,.19,-.22],[-.22,0,0]],
  ]);
  const flying=[house,cow,computer];
  // Rounded deciduous crowns form low woodland silhouettes at the outer
  // ridgeline. Short trunks sit inside the canopy mass, avoiding stick icons.
  const woodland=new THREE.Group();woodland.position.y=-1.7;woodland.name='Distant autumn woodland canopy banks';group.add(woodland);
  woodland.position.z=.48;
  const canopyGeometry=new THREE.SphereGeometry(1,12,8),trunkGeometry=new THREE.CylinderGeometry(.022,.035,1,7);
  const canopyMaterial=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false});
  const trunkMaterial=new THREE.MeshBasicMaterial({color:'#603a30',transparent:true,opacity:0,depthWrite:false});
  resources.push(canopyGeometry,trunkGeometry,canopyMaterial,trunkMaterial);
  const treeCount=28,canopies=new THREE.InstancedMesh(canopyGeometry,canopyMaterial,treeCount*5);
  const trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,treeCount);
  canopies.name='Lobed copper and russet tree crowns';trunks.name='Recessed woodland trunks';woodland.add(trunks,canopies);
  const treePose=new THREE.Object3D(),treeColor=new THREE.Color();
  const foliage=['#8c3f30','#a44b32','#bd6540','#92452f','#b55a34'];
  for(let tree=0;tree<treeCount;tree++){
    const right=tree>=8,index=right?tree-8:tree;
    const x=right?6.55+index*.26:-11.65+index*.38;
    const base=-1.64-Math.sin(index*.31+1)*.10;
    const height=.32+(.5+.5*Math.sin(tree*17.3))*.36;
    treePose.position.set(x,base+height*.28,0);treePose.rotation.set(0,0,.035*Math.sin(tree));
    treePose.scale.set(1,height*.60,1);treePose.updateMatrix();trunks.setMatrixAt(tree,treePose.matrix);
    for(let lobe=0;lobe<5;lobe++){
      const angle=lobe/5*Math.PI*2,spread=height*.20;
      treePose.position.set(x+Math.cos(angle)*spread,base+height*.66+Math.sin(angle)*height*.16,Math.sin(tree+lobe)*.045);
      treePose.scale.set(height*(.25+lobe*.011),height*(.32-lobe*.012),height*.22);
      treePose.rotation.set(0,tree*.27,Math.sin(lobe)*.09);treePose.updateMatrix();canopies.setMatrixAt(tree*5+lobe,treePose.matrix);
      treeColor.set(foliage[(tree+lobe)%foliage.length]);canopies.setColorAt(tree*5+lobe,treeColor);
    }
  }
  function field(count,kind){
    const seeds=new Float32Array(count*3);
    for(let i=0;i<count;i++){seeds[i*3]=Math.sin(i*73.7+2)*43758.5453;seeds[i*3+1]=Math.sin(i*19.3+7)*15273.13;seeds[i*3+2]=i/count;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(seeds,3));
    const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`${shared}varying float vAlpha,vSeed;void main(){vec3 s=fract(position);vec3 p;float k=${kind.toFixed(1)};
      if(k<.5){float fall=fract(s.y-uTime*(.29+s.z*.1)*(1.+uWind*.35));p=vec3(s.x*27.-13.5-fall*(1.4+uWind*4.),fall*14.-7.,6.);vAlpha=uRain;}
      else if(k<1.5){p=vec3(mod(s.x*27.+uTime*(.10+uWind*3.4),27.)-13.5+sin(uTime*.33+s.z*20.)*.5,fract(s.y-uTime*(.018+s.z*.014+uSnow*.016))*14.-7.,6.);vAlpha=uSnow;}
      else if(k<2.5){p=vec3((s.x-.5)*uSkyWidth,(s.y-.5)*13.,-1.5);vAlpha=pow(uNight,.55)*(.88+.12*sin(uTime*.36+s.z*50.));}
      else {p=vec3(mod(s.x*27.+uTime*(.32+uWind*1.5),27.)-13.5+sin(uTime*.4+s.z*12.)*.7,fract(s.y-uTime*(.024+s.z*.02))*14.-7.,6.);vAlpha=uAutumn*.74;}
      vAlpha*=k>1.5&&k<2.5?.72+.28*s.z:.4+.6*s.z;vSeed=s.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=(k<.5?26.:k<1.5?4.5:k<2.5?1.6+pow(s.z,5.)*7.4:9.)*uPixel;}`,
      fragmentShader:`${shared}varying float vAlpha,vSeed;void main(){vec2 p=gl_PointCoord-.5;float k=${kind.toFixed(1)};float a;vec3 c=vec3(.86,.92,1.);
      if(k<.5){a=(1.-smoothstep(.029,.084,abs(p.x+p.y*(.19+uWind*.30))))*(1.-smoothstep(.37,.5,abs(p.y)));c=vec3(.76,.85,.93);}
      else if(k<2.5){a=1.-smoothstep(.09,.5,length(p));if(k>1.5){float r=length(p)*2.;a=(exp(-r*r*15.)+exp(-r*r*3.5)*.28)*(1.-smoothstep(.8,1.,r));c=vSeed<.20?vec3(1.,.80,.53):vSeed>.72?vec3(.61,.80,1.):vec3(.97,.98,1.);}}
      else{float t=uTime*.6+vSeed*15.;p=mat2(cos(t),-sin(t),sin(t),cos(t))*p;a=1.-smoothstep(.30,.37,length(p*vec2(1.,1.8)));float vein=abs(p.x)*1.7+abs(p.y)*.7;a*=1.-smoothstep(.42,.62,vein);c=mix(vec3(.74,.10,.055),vec3(.95,.38,.11),vSeed);}
      gl_FragColor=vec4(c,a*vAlpha*.85*(k<.5?1.-uShade*.68:1.));}`});
    const points=new THREE.Points(geometry,material);points.frustumCulled=false;group.add(points);resources.push(geometry,material);return points;
  }
  const rain=field(950,0),snow=field(370,1),stars=field(5200,2),leaves=field(70,3);
  // Stars span the full backdrop, including below every possible ridgeline.
  // Only the opaque terrain depth buffer defines their visible lower edge.
  // Transparent render order is explicit because GPU-generated positions do
  // not inform Three's object-center sorting. Keep depth testing against ridges.
  stars.name='Bright sky-only Milky Way stars';stars.renderOrder=30;
  stars.material.blending=THREE.AdditiveBlending;stars.material.depthTest=true;
  const milkyWay=layer('Subtle sky-only Milky Way haze',-1.48,`
    void main(){float center=2.05+(p.x+11.5)*.09;
      float d=abs(p.y-center),cloud=fbm(vec2(p.x*.34,p.y*.7));
      float band=exp(-d*d/1.9)*(.25+cloud*.75);
      gl_FragColor=vec4(.55,.67,.88,band*pow(uNight,.7)*.085);
    }`);
  milkyWay.renderOrder=29;milkyWay.material.blending=THREE.AdditiveBlending;milkyWay.material.depthTest=true;
  let diagnostics;
  return {group,get state(){return diagnostics;},update(state,time){
    const clock=Number.isFinite(time)?time:0;
    const aspect=typeof innerWidth==='number'&&typeof innerHeight==='number'&&innerHeight>0?innerWidth/innerHeight:16/9;
    uniforms.uSkyWidth.value=Math.max(24,10*aspect+2);
    uniforms.uTime.value=clock;uniforms.uPixel.value=Math.min(2,(typeof innerHeight==='number'?innerHeight:1080)/1080);
    for(const key of ['rain','snow','night','cloud','storm','autumn','aurora','shade','wind','frost']) uniforms['u'+key[0].toUpperCase()+key.slice(1)].value=THREE.MathUtils.clamp(state[key]||0,0,1);
    const autumn=uniforms.uAutumn.value;woodland.visible=autumn>.005;
    canopyMaterial.opacity=autumn*.76;trunkMaterial.opacity=autumn*.65;
    woodland.rotation.z=Math.sin(clock*.27)*.0014;
    milkyWay.visible=uniforms.uNight.value>.005;
    const cloud=uniforms.uCloud.value;clouds.visible=cloud>.005;
    for(const [object,value] of [[rain,state.rain],[snow,state.snow],[stars,state.night],[leaves,state.autumn],[aurora,state.aurora],[lightning,state.storm]])object.visible=value>.005;
    const clearing=1-THREE.MathUtils.smoothstep(cloud,0,.42);
    const storm=uniforms.uStorm.value,wind=uniforms.uWind.value,vortex=THREE.MathUtils.clamp(state.vortex||0,0,1);
    funnel.update(vortex,clock,!!state.reducedMotion);
    const flight=THREE.MathUtils.smoothstep(vortex,.45,.85);
    debrisMaterial.opacity=flight*.73;
    flying.forEach((object,i)=>{
      const x=(((clock*(.75+i*.10+wind*.45)+i*9.5+6)%31)+31)%31-15.5;
      object.position.set(x,.05+i*.30+Math.sin(clock*.41+i*1.7)*.46,.15+i*.08);
      object.rotation.set(Math.sin(clock*.24+i)*.32,clock*(.18+i*.035)+i,Math.sin(clock*.39+i)*.58);
      object.scale.setScalar(i===1?.74:.79);object.visible=flight>.005;
    });
    const age=((clock%10.7)+10.7)%10.7-2.4;
    const pulse=THREE.MathUtils.smoothstep(age,0,.04)*(1-THREE.MathUtils.smoothstep(age,.14,.43));
    lightning.visible=storm>.25&&pulse>.001;
    diagnostics={cloud,cloudsVisible:clouds.visible,opacityMultiplier:cloud*.95,clearing,
      bankCenters:[0,1,2,3,4].map(k=>(k-2)*3.8+Math.sin(clock*(.014+k*.004)+k)*1.4+(k<2?-1:1)*clearing*10),
      windOffsets:[.13,.185,.24,.295,.35].map(speed=>clock*speed*(1+wind*5)),
      rainCount:950,rainStreakPixels:26*uniforms.uPixel.value,vortex,funnel:funnel.state,wind,starCount:5200,starDepth:-1.5,starVerticalRange:[-6.5,6.5],starHorizontalRange:[-uniforms.uSkyWidth.value/2,uniforms.uSkyWidth.value/2],starLowerEdgeMask:'terrain-depth-only',starOpacity:Math.pow(uniforms.uNight.value,.55),starRenderOrder:30,autumnTrees:woodland.visible?treeCount:0,aurora:uniforms.uAurora.value,auroraDrift:clock*.28,
      lightning:pulse*THREE.MathUtils.smoothstep(storm,.25,.65),
      flying:flying.map(o=>({name:o.name,visible:o.visible,position:o.position.toArray(),rotation:o.rotation.toArray().slice(0,3)}))};
  },dispose(){funnel.dispose();resources.forEach(r=>r.dispose());group.removeFromParent();}};
}
