import {art} from './public-assets.mjs';
// The optional visual layer has no portals, spawns or network state.
export async function shoreline(T,loader,world,model,data,outdoor,skySource=''){
  if(!data.shore||!globalThis.DecompressionStream)return ()=>{};
  const extra=await art('pack/shore.bin');
  if(!extra.ok)throw Error('Shore layer missing');
  const packed=await extra.arrayBuffer();
  if(crypto.subtle){
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',packed)),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==data.assets['shore.bin'].sha256)throw Error('Shore layer checksum');
  }
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes=await new Response(stream).arrayBuffer();
  if(bytes.byteLength!==data.shore.raw)throw Error('Short exterior layer');
  const {scene}=await loader.parseAsync(bytes,'');
  const retire=[];
  model.traverse(o=>{
    if(data.shore.replace.includes(o.userData.name||o.name.replaceAll('_',' ')))retire.push(o);
  });
  if(retire.length!==data.shore.replace.length)throw Error('Pavilion name mismatch');
  const zones=[];
  let pool=null;
  const jet=`uniform vec4 era28,cap28,touch33;
    varying vec3 jetPos;
    // Pool nozzles share a phase, but each jet has its own fall time. Expand
// the fine outer droplets into a spray and keep the inner stream narrow.
vec3 fountain33(vec3 p){
    vec2 id=vec2(floor((p.x-369.53)/1.2+.5),step(-.32,p.z));
    vec2 root=vec2(369.53,-.98)+id*vec2(1.2,1.3);
    float theta=id.x*1.42+id.y*2.91;
    float t=era28.x;
    float pulse=exp(-.76*max(0.,touch33.z))*max(0.,touch33.w);
    vec2 radial=p.xz-root;
    float r=length(radial);
    float h=max(0.,p.y-.21);
    float show79=cap28.w*step(.01,era28.w);
    float lift=mix(2.68+.7*sin(theta+1.12*t)+.259*sin(3.57*t+theta),
                   1.49+.21*sin(theta+1.8*t),show79)+pulse*4.2;
    float mist=smoothstep(.063,.124,r);
    float f=.79+.16*sin(t*5.+theta+h*15.);
    p.xz=root+radial*mix(.62,1.49+f*.53+1.28*pulse,mist);
    p.xz+=h*h*vec2(.525+.194*sin(theta+t),.214*cos(theta+t*.78));
    p.y=.21+h*lift*(1.-.42*mist)+mist*.076*f;
    return p;
}
vec4 spray33(vec3 p){
    float a=sin(p.y*34.-era28.x*16.+p.z*107.);
    float b=sin(168.*p.z+p.y*55.+era28.x*9.+p.x*53.);
    float gleam=smoothstep(.53,.95,a*b);
    vec3 c=mix(mix(vec3(.346,.706,.84),vec3(.194,.49,.812),cap28.w),vec3(.993,.992,1.),.39+.183*a+.191*b+.32*gleam);
    // 3664 shows still water. O17 shows low white fans after sunset.
    float triggered=step(.5,touch33.w)*(1.-smoothstep(4.,6.,touch33.z));
    float show79=cap28.w*step(.01,era28.w);
    vec3 foam79=vec3(.871,.934,.963)+.19*gleam;
    c=mix(c,foam79,.922*show79);
    return vec4(c,(.41+.13*a+.11*b+.29*gleam)*max(show79,triggered));
}

  `;
  scene.traverse(o=>{
    if(!o.isMesh)return;
    if(o.name.startsWith('Lotus_')||o.name.startsWith('Marigold')){o.visible=false;return;}
    if(o.name==='Pool'||o.name==='Fountain'||o.name==='Spray'){
      const {x,z,sx,sz}=data.sportsPool;
      const water=o.name==='Pool';
      o.scale.set(water?sx:1,1,water?sz:1);
      o.position.set(x-371.95*o.scale.x,0,z+.32*o.scale.z);
      if(water)pool=o;
    }
    if(o.name==='Zinc'||o.name==='Seams'||o.name==='Canopy')o.material=new T.ShaderMaterial({
      uniforms:outdoor,vertexColors:true,side:T.DoubleSide,toneMapped:false,
      vertexShader:`varying vec3 stain,beam33,face33;
        void main(){
          stain=color.rgb;beam33=(modelMatrix*vec4(position,1.)).xyz;
          face33=mat3(modelMatrix)*normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(beam33,1.);
        }`,
      fragmentShader:`varying vec3 stain,beam33,face33;
        uniform vec4 sun28,rim28,cap28,cloud28;
        // 5075 and 5085. Distinguish the neutral folded metal from the pale
// ceramic ribs at their branch. The lights follow the return and the feet of the forks.
vec3 frame33(vec3 raw,vec3 n,vec3 p){
    vec3 sun=normalize(sun28.xyz);
    float lit=max(.0,dot(n,sun));
    bool rib=raw.r>.727 && raw.g>.644 && raw.b<raw.g*.913;
    float cap=smoothstep(6.982,7.117,abs(p.z+15.78));
    float foot=smoothstep(.491,1.244,p.y);
    float edge=abs(fract((p.x+200.09)/5.786)-.5)*2.;
    float y=4.648+1.227*edge*edge;
    float valley=smoothstep(.094,.952,edge);
    vec3 c;
    if(rib){
        float flank=.827+.173*abs(n.z);
        float soffit=1.-.313*smoothstep(y-.881,y-.207,p.y);
        c=vec3(.869,.906,.922)*(.827+.416*lit)*flank*soffit*(.733+.267*foot);
    }else{
        float hem=smoothstep(.017,.529,raw.g)*smoothstep(.177,.336,abs(n.y));
        vec3 zinc=mix(vec3(.222,.251,.268),vec3(.324,.334,.339),hem);
        c=zinc*(.724+.285*lit+.075*valley);
        if(p.y>y+.248){
            float seam=smoothstep(.29,.422,raw.g);
            c=mix(vec3(.171,.185,.193),vec3(.271,.284,.294),seam);
            c*=.662+.37*lit+.214*valley;
        }
        // O29. The standing seams face the sky. The shadow is confined
        // to the rolled lower hem, away from the silver wave above.
        if(p.y>4.16){
            float zinc79=smoothstep(-.126,.193,p.y-y);
            float joint79=abs(fract((p.x+200.09)*3.11)-.5);
            vec3 silver79=vec3(.554,.576,.584)*(.83+.199*lit+.132*valley);
            c=mix(c,silver79*(.88+.12*smoothstep(.012,.057,joint79)),cap*zinc79);
        }
        if(p.y<2.)c=vec3(.258,.296,.304);
    }
    if(!rib && p.y>4.5){
        float rim=smoothstep(.12,.63,abs(n.y));
        c=mix(c,c*vec3(.998,1.083,1.141)+vec3(.046,.067,.081),rim);
    }
    vec3 night=c*vec3(.317,.382,.474)+vec3(.061,.041,.026)*(1.-cap);
    // O30. Light on the ceramic, strongest near the sockets, falls off
    // before the cold upper skin. Keep the sunlit material unchanged.
    float socket=exp(-1.47*abs(p.y-.73));
    float reveal=1.-smoothstep(.05,.36,abs(p.y-y+.084));
    if(rib)night+=vec3(.72,.441,.19)*(.69+.65*socket+.21*abs(n.z)+.19*reveal);
    else {
        float lip79=1.-smoothstep(.031,.152,abs(p.y-y-.021));
        night+=vec3(1.,.637,.233)*cap*(reveal*.613+lip79*.782);
    }
    vec3 out33=mix(c,night,cap28.w);
    return out33*(1.-.127*cloud28.x)*(.986+.014*sin(dot(p,vec3(22.37,9.18,18.1))));
}

        void main(){gl_FragColor=vec4(frame33(stain,normalize(face33),beam33),1.);}`
    });
    if(o.name==='PavilionGlass')o.material=new T.ShaderMaterial({
      uniforms:outdoor,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,
      vertexShader:`varying vec3 panel33,facing33;
        void main(){
          panel33=(modelMatrix*vec4(position,1.)).xyz;
          facing33=mat3(modelMatrix)*normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(panel33,1.);
        }`,
      fragmentShader:`varying vec3 panel33,facing33;
        uniform vec4 eye28,rim28,cap28,sun28,cloud28;
        // Four clear end lights (037/5056) turn the corner separately from the
// three arched door bays. The dark coating still admits a view across.
vec4 pavilion33(vec3 p, vec3 normal33){
    vec3 v=normalize(p-eye28.xyz);
    vec3 n=normalize(normal33);
    vec3 ray=reflect(v,n);
    float grazing=pow(1.-clamp(abs(dot(v,n)),0.,1.),4.);
    float night=cap28.w;
    float ripple=sin(dot(p.xz,vec2(1.13,.79))+.84*sin(p.x*.21-p.z*.53));
    float sky=smoothstep(-.04,.19,ray.y+.007*ripple);
    vec3 horizon=mix(rim28.rgb,cap28.rgb,smoothstep(.015,.71,ray.y));
    vec3 pool=mix(vec3(.087,.102,.106),rim28.rgb,.052+.014*ripple);
    pool=mix(pool,vec3(.032,.064,.089),night);
    vec3 film=mix(pool,horizon*vec3(.444,.465,.478),sky);
    float spec=clamp(dot(ray,normalize(sun28.xyz)),0.,1.);
    float sun=(.22*pow(spec,31.)+.69*pow(spec,206.))*(1.-night)*(1.-cloud28.x);
    // Reflected stone bays and trees stop at the actual opposite bank.
    float t=abs(ray.x)>.01?((ray.x<.0?-244.91:-148.03)-p.x)/ray.x:999.;
    float dst=abs(ray.z)>.01?((ray.z<.0?-89.:53.91)-p.z)/ray.z:999.;
    vec3 hit=p+min(t,dst)*ray;
    float u=t<dst?hit.z:hit.x;
    float shadow=smoothstep(.0,1.84,hit.y)*(1.-smoothstep(14.49,16.03,hit.y));
    float mull=abs(fract((u+1.47)/4.512)-.5);
    float band=abs(fract((hit.y-.435)/3.716)-.5);
    float frame=max(smoothstep(.31,.382,mull),smoothstep(.404,.453,band));
    vec3 facade=mix(vec3(.093,.144,.167),vec3(.458,.461,.434),frame);
    facade=mix(facade,vec3(.061,.083,.054),1.-smoothstep(2.4,4.725,hit.y+.497*sin(u*1.31)));
    film=mix(film,facade,shadow*.321*(1.-night));
    float eave=smoothstep(3.36,5.33,p.y+max(ray.y,0.)*.783);
    film=mix(film,vec3(.059,.079,.087),.603*eave);
    film+=vec3(1.,.888,.738)*sun;
    // Across the pavilion the front and far panes both contribute. Keep
    // the straight-through view clear while retaining glints at a low angle.
    float alpha=.21+.049*sky+.052*cloud28.y+.478*grazing+.241*sun+.085*eave;
    // F1048 to F1086. The outdoor coating suppresses the far shore
    // through both leaves of glass. Keep the inside and doors readable.
    float outside92=smoothstep(12.,19.,length(eye28.xz+vec2(200.09,15.78)));
    float coat92=outside92*(1.-night);
    alpha+=(.293+.062*shadow)*coat92*(1.-.47*grazing);
    vec3 tint92=mix(vec3(.036,.074,.067),vec3(.082,.136,.153),sky);
    film=mix(film,tint92,.558*coat92*(1.-sun));
    // Bounce from the three arches and rails, without the former glowing
    // vertical stripes across the tables or a second rail on the end lights.
    if(night>.001){
        float bay=.5+.5*cos((p.x+200.09)*1.086);
        float rail=min(abs(p.y-2.877),abs(p.y-3.709));
        if(abs(n.x)>.91){
            bay=.5;
            rail=abs(p.y-3.717);
        }
        float upper=smoothstep(1.28,2.877,p.y);
        float spill=.292+.164*bay+.146*upper+.481*exp(-rail*4.4);
        // Lit reveals are below the lintel. Leave the pane itself dark
        // enough to see the far side of the room and the furniture.
        float threshold79=1.-smoothstep(.075,.235,abs(p.y-.667));
        spill+=.522*threshold79;
        film=mix(film,vec3(1.,.758,.488)*spill,night*(.89-.63*grazing));
        if(abs(n.z)>.9){
            float cell79=abs(fract((p.x+200.09)/5.786+.5)-.5)*5.786;
            float stile79=min(abs(cell79-.89),abs(cell79-1.716));
            float seal79=min(rail,stile79);
            float rim79=1.-smoothstep(.011,.083,seal79);
            rim79*=1.-smoothstep(2.14,2.4,cell79+.53*max(0.,p.y-2.88));
            film+=night*rim79*vec3(.782,.617,.404);
            alpha+=night*.225*rim79;
        }
        alpha+=night*(.037+.064*upper);
    }
    // One lower blind, seen from outside the east end. This is part
    // of the pane, so no second opaque sheet can obscure the light.
    if(n.x>.91 && p.z< -15.888 && p.z> -18.655){
        float shade=smoothstep(1.059,1.079,p.y)*(1.-smoothstep(3.137,3.17,p.y));
        film=mix(film,vec3(.442,.451,.439)*(.632+.023*cos(p.z*79.)),.672*shade);
        alpha+=.295*shade;
    }
    return vec4(film,clamp(alpha,.17,.93));
}

        ${skySource}
        void main(){
          gl_FragColor=pavilion33(panel33,facing33);
          ${skySource?`
            if(starry93>.5){
              vec3 ray=reflect(normalize(panel33-cameraPosition),normalize(facing33));
              gl_FragColor.rgb=mix(gl_FragColor.rgb,skyPaint93(ray),.11+.59*smoothstep(-.14,.24,ray.y));
              gl_FragColor.rgb+=vec3(.31,.134,.017)*(1.-smoothstep(.6,4.7,panel33.y));
              gl_FragColor.a=min(.92,gl_FragColor.a+.224);
            }
          `:''}
        }`
    });
    if(o.name==='Spray')o.material=new T.ShaderMaterial({
      uniforms:outdoor,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,
      vertexShader:jet+`void main(){
        jetPos=fountain33(position);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(jetPos,1.);
      }`,
      fragmentShader:jet+`void main(){gl_FragColor=spray33(jetPos);}`
    });
    o.geometry.computeBoundingSphere();
    o.updateMatrixWorld();
    const {center,radius}=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    const limit=/^(Canopy|PavilionGlass|Zinc|NorthCourt|SouthCourt)$/.test(o.name)?1000:/^(Lotus|Marigold|Seams)/.test(o.name)?58:135;
    zones.push({o,center,radius,limit});
  });
  // Remove retired meshes before the source culler takes its snapshot.
  for(const o of retire)o.removeFromParent();
  scene.name='Waterfront';
  world.add(scene);
  const update=(point,visible,eco,winter)=>{
    scene.visible=visible;
    if(!visible)return;
    for(const {o,center,radius,limit} of zones){
      // O17 in the evening, 3664 during the day. Wind is zero for
      // quiet/eco modes. The interactive pulse remains independent.
      if(o.name==='Spray' && (outdoor.touch33.value.w<.5 || outdoor.touch33.value.z>=6)
         && (outdoor.cap28.value.w<.5 || outdoor.era28.value.w<.01 || eco)){
        o.visible=false;
        continue;
      }
      o.visible=!(winter&&o.name.startsWith('Marigold'))&&point.distanceToSquared(center)<(radius+limit*(eco?.64:1))**2;
    }
  };
  update.legacyDome=zones.filter(({o})=>o.name==='Observatory'||o.name==='Meridian').map(({o})=>o);
  update.pool=pool;
  update.finish41=zones.filter(({o})=>data.shore.finish41[o.name]).map(({o})=>[o,data.shore.finish41[o.name]]);
  return update;
}
