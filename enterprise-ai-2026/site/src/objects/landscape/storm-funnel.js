import * as THREE from 'three';

// Seeded smoke and dust occupy a turbulent 3D volume. There is no cone surface.
export function createStormFunnel(){
  const group=new THREE.Group();group.name='Turbulent particle storm funnel';group.position.set(5.5,-1.3,-.15);
  const uniforms={uTime:{value:0},uStrength:{value:0},uPixel:{value:1}};
  const resources=[];
  function particles(count,dust=false){
    const seeds=new Float32Array(count*3);
    let seed=dust?409:197;
    for(let i=0;i<seeds.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;seeds[i]=seed/4294967296;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(seeds,3));
    const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`uniform float uTime,uStrength,uPixel;varying float vAlpha,vSeed,vShade;
        void main(){vec3 s=position;float dust=${dust?'1.':'0.'};
        float h=fract(s.y+uTime*(.085+s.z*.035));
        // Three coherent corkscrews carry most of the mass. A smaller loose
        // population peels away into wisps, making the rotation legible.
        float band=floor(s.x*3.),within=fract(s.x*3.)-.5;
        float loose=step(.80,s.z),speed=3.15+band*.16;
        float a=band*2.094+uTime*speed+h*14.+within*.54+sin(h*9.-uTime*1.9)*.34;
        a=mix(a,s.x*6.283+uTime*(2.1+s.z)+h*12.,loose);
        float radius=(.10+pow(h,1.45)*1.20)*(.79+s.z*.27);
        radius*=1.+sin(a*2.+h*8.-uTime*2.2)*.11;
        radius=mix(radius,radius*(.45+s.y*.78),loose);
        float lean=sin(h*3.7-uTime*.74)*.17*h;
        vec3 p=vec3(cos(a)*radius+lean,h*3.2,sin(a)*radius*.78);
        p.x+=sin(s.z*31.+uTime*1.4+h*8.)*.045;
        float reveal=smoothstep(1.-uStrength-.1,1.-uStrength+.11,h);
        float edge=smoothstep(0.,.035,h)*(1.-smoothstep(.93,1.,h));
        float size=(13.+s.z*16.+h*12.)*uPixel;
        vAlpha=(.13+s.z*.16)*edge*reveal*uStrength*(1.-loose*.36);
        if(dust>.5){
          float r=.24+sqrt(s.y)*1.12;float angle=s.x*6.283+uTime*(2.9+s.z*1.2);
          p=vec3(cos(angle)*r,.075+sin(s.z*3.141)*(.17+s.y*.23),sin(angle)*r*.66);
          p.x+=sin(uTime*.7)*.07;size=(10.+s.z*23.)*uPixel;
          vAlpha=smoothstep(.52,.95,uStrength)*(.16+s.z*.22);
        }
        vSeed=s.x;vShade=.19+.43*(cos(a)*.5+.5)+s.z*.13;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=size;
      }`,
      fragmentShader:`varying float vAlpha,vSeed,vShade;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
        void main(){vec2 p=gl_PointCoord-.5;float r=length(p);
          float rough=noise(p*7.+vSeed*37.)*.64+noise(p*15.-vSeed*21.)*.36;
          float soft=exp(-r*r*9.)*(1.-smoothstep(.31+rough*.10,.50,r));
          vec3 c=mix(${dust?'vec3(.20,.18,.14)':'vec3(.065,.105,.14)'},${dust?'vec3(.49,.40,.29)':'vec3(.36,.42,.47)'},vShade);
          gl_FragColor=vec4(c,soft*(.43+rough*.65)*vAlpha);
        }`});
    const points=new THREE.Points(geometry,material);points.name=dust?'Turbulent ground contact dust':'Layered spiralling smoke particles';
    points.frustumCulled=false;group.add(points);resources.push(geometry,material);return points;
  }
  particles(1800);particles(300,true);
  let state;
  return {group,get state(){return state;},update(strength,time,reduced=false){
    const value=THREE.MathUtils.clamp(Number.isFinite(strength)?strength:0,0,1);
    const clock=reduced?0:Number.isFinite(time)?time:0;
    uniforms.uStrength.value=value;uniforms.uTime.value=clock;
    uniforms.uPixel.value=Math.max(.5,Math.min(2,(typeof innerHeight==='number'?innerHeight:1080)/1080));
    group.visible=value>.005;
    state={strength:value,visible:group.visible,base:group.position.toArray(),topY:1.9,
      visibleLowerY:1.9-value*3.2,phase:clock*3.15,helicalBands:3,topRadius:1.3,dust:value>.52,smokeParticles:1800,dustParticles:300,surfaceMeshes:0,reduced};
  },dispose(){resources.forEach(r=>r.dispose());group.removeFromParent();}};
}
