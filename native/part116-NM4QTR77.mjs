import{a as Q,b as ie,g as re}from"./part116-EEWFKVWK.mjs";import{a as T,d as oe,e as J}from"./part116-O5Q3FSHE.mjs";import*as v from"three";import*as F from"three";var se=`
 vec3 abPlane118=normalize(cross(dFdx(abP),dFdy(abP)));
 float abPolish118=smoothstep(.64,.93,abN.y);
`;var le=`
 vec2 abPanel118=abP.xz/vec2(.625,.625);
 float abGrid118=max(abSeam(abPanel118.x,.0042),abSeam(abPanel118.y,.0042));
 float abJoin118=abSeam((abP.x+abP.z)/1.25,.0025);
 if(abPlane118.y<-.94)outgoingLight*=1.-.18*abGrid118;
 else if(abs(abPlane118.y)<.05)outgoingLight*=1.-.115*abJoin118;
`;var fe=`
 if(abP.y>15.18&&normal.y<-.85){
  float roofX118=abs(abP.x);
  float mullion118=abs(fract((roofX118-.38)/1.82+.5)-.5)*1.82;
  float edge118=smoothstep(.11,.34,mullion118);
  float join118=abSeam((abP.z-.48)/3.42,.0028);
  float haze118=.5+.5*cos(abP.z*.34-abP.x*.16);
  vec3 sky118=mix(vec3(.79,.864,.915),vec3(.96,.98,1.),haze118);
  sky118=mix(sky118,vec3(.037,.053,.085),abNight);
  vec3 side118=mix(vec3(.544,.548,.531),vec3(.17,.152,.126),abNight);
  outgoingLight=(roofX118<8.?sky118*(.77+.23*edge118):side118)*(1.-.25*join118);
 }
`;var ce=`
 // Preserve the authored contact bake while lifting the graphite pile
 // towards the neutral grey of the daylit seating island.
 vec3 fibre118=sqrt(max(vec3(0.),outgoingLight));
 outgoingLight=(outgoingLight*1.12+fibre118*vec3(.572,.562,.528))*
  (.98+.165*abGrain(abP.xz,189.)+.07*abGrain(abP.xz,56.));
`;var ue=`
 // Project the horizontal reveals onto the slat fronts. Their unprojected
 // y derivative is zero, which would keep flickering at subpixel scales.
 float lift118=(abP.z+6.9488)*(abP.y-cameraPosition.y)/max(.008,cameraPosition.z-abP.z);
 float row118=(abP.y+lift118-.053)/.0806;
 float span118=max(.0001,fwidth(row118));
 float fine118=1.-smoothstep(.16,.52,span118);
 // Integrate the 18 mm gaps over the projected pixel, converging to their
 // 22.4% share of the 183 courses when an entire slat fits within a pixel.
 vec2 ends118=row118+vec2(-.5,.5)*span118;
 vec2 cover118=.224*floor(ends118)+clamp(fract(ends118)-.388,0.,.224);
 float gap118=mix((cover118.y-cover118.x)/span118,.224,smoothstep(.56,1.,span118));
 float top118=smoothstep(.21,.40,fract(row118+.5)-.5)*fine118;
 float age118=abHash(vec2(floor(row118+.5),.7))-.5;
 float grain118=sin(9.*abP.x+row118*8.+sin(abP.x*2.7+row118));
 if(abP.z< -6.93&&abP.z> -7.03&&abs(abP.x)<8.106){
  float front118=smoothstep(.6,.96,normal.z)*step(-6.96,abP.z);
  vec3 wood118=outgoingLight*vec3(1.12,1.255,1.37)+vec3(.052,.041,.026);
  wood118*=1.+(.072*age118+.022*grain118)*fine118;
  wood118+=vec3(.085,.066,.036)*top118;
  vec3 lit118=mix(outgoingLight,wood118,front118);
  // At a distance the real 18 mm reveals occupy only a fraction of
  // a pixel. Reduce their contrast to avoid travelling dark bands.
  vec3 average118=vec3(.363,.20,.092)*(1.-.37*gap118+.072*age118);
  lit118=mix(average118,lit118,fine118);
  float beam118=abs(fract((abs(abP.x+.065*(15.2-abP.y))-.38)/1.82+.5)-.5);
  float spill118=smoothstep(7.18,14.32,abP.y)*(.59+.41*smoothstep(.06,.35,beam118));
  outgoingLight=lit118+vec3(.215,.241,.234)*spill118*(1.-abNight);
 }
`;var me=`
 vec3 signP118=(modelMatrix*vec4(transformed,1.)).xyz;
 if(abs(signP118.x)<.25&&abs(signP118.z-7.011)<.004&&normal.z>.9){
  vMapUv.x=.1*(2.*floor(vMapUv.x*10.)+1.)-vMapUv.x;
 }
`;var pe=`
 if(abs(abP.x)<7.4&&abs(abP.z)<5.&&abP.y<1.26){
  // A soft skylight on curved fabric, with the existing baked creases intact.
  float loft118=clamp(.48+.49*normal.y+.17*normal.z,.0,1.);
  outgoingLight+=diffuseColor.rgb*vec3(.25,.26,.30)*loft118;
 }
`;var de=[[.17,.705,.51,.645],[.705,.705,.635,.495],[0,.25,.36,.44],[.375,.33,.465,.36],[.375,0,.465,.315],[.855,.08,.485,.61]];var Pe=de.map(([e,a,s,n])=>`  dist118=min(dist118,length(max(abs(p118-vec2(${(e+s/2).toFixed(4)},${(a+n/2).toFixed(4)}))-vec2(${(s/2).toFixed(4)},${(n/2).toFixed(4)}),vec2(0.))));`).join("\n");var be=`
 if(abs(abP.z-11.321)<.006&&abP.x>13.25&&abP.x<21.){
  bool upper118=abP.y>5.;
  bool pair118=abP.x<15.98;
  float pitch118=upper118?1.03:1.588;
  float start118=upper118?(pair118?14.42:16.86):15.196;
  float col118=clamp(floor((abP.x-start118)/pitch118+.5),0.,upper118?(pair118?1.:3.):2.);
  vec2 delta118=abP.xy-vec2(start118+pitch118*col118,upper118?6.615:1.918)+vec2(.015,.038);
  vec2 half118=upper118?vec2(.50,.60):vec2(.773,1.041);
  float dist118=length(max(abs(delta118)-half118,vec2(0.)));
  outgoingLight*=.69+.31*smoothstep(.0,.086,dist118);
 }
 if(abs(abP.x+8.17)<.004&&abP.z> -23.76&&abP.z< -20.49&&abP.y>.94&&abP.y<2.7){
  vec2 p118=abP.zy+vec2(23.623,-1.15);
  if(p118.x>1.49)p118=vec2(2.98-p118.x,p118.y-.06);
  float dist118=1.;
${Pe}
  outgoingLight*=.68+.32*smoothstep(0.,.048,dist118);
 }
`;var Z=1024;var ee=768;var we=["#12293b","#eb5927","#e8ad28","#ede1c2","#098eaa","#123b62"];var X=2*Math.PI;function he(e){return()=>{e=Math.imul(e,1664525)+1013904223>>>0;return e/4294967296}}function R(e,a,s,n){e.strokeStyle=a;e.lineWidth=s;e.beginPath();e.moveTo(n[0],n[1]);for(let f=2;f<n.length;f+=2)e.lineTo(n[f],n[f+1]);e.stroke()}function K(e,a,s,n,f){e.beginPath();e.arc(a,s,n,0,X);e.fillStyle=f;e.fill()}function ge(e,a,s,n,f,l,c,r){for(const i of[c,r]){e.fillStyle=i;e.beginPath();for(let m=0;m<f;m++)e.rect(a()*s,a()*n,.6+a()*1.7,1+a()**5*l);e.fill()}}function Se(e,a){const s=he(371+23*a);const[n,f,l,c,r,i]=we;const m=a>=4,t=m?f:l;e.fillStyle=t;e.fillRect(0,0,256,312);function o(b,p,g,x,h){e.fillStyle=h;e.fillRect(b,p,g,x);for(let w=0;w<34;w++){e.globalAlpha=.3+.66*s();e.fillRect(b+s()*g,p-12*s(),1+s()*6,x+22*s())}e.globalAlpha=1}e.save();e.translate(126,158);e.rotate([-.16,.09,-.05,.16,-.09,.09][a]);e.translate(-126,-158);o([-15,154,-9,29,164,51][a],-23,62,185,m?n:f);o([192,-8,110,171,-25,213][a],153,89,183,m?c:i);o([39,118,184,51,176,88][a],235,58,92,m?l:r);K(e,[81,149,113,182,83,162][a],[118,180,93,119,145,118][a],64,m?l:c);const u=[157,28,148,28,156,30][a],d=[210,193,199,182,180,161][a];e.lineWidth=27;e.strokeStyle=n;e.beginPath();e.arc(u,d,106,Math.PI*.87,Math.PI*2.09);e.stroke();R(e,n,16,[u-101,d-8,u-101,355]);R(e,n,13,[u+105,d-6,u+105,235,u+122,246,u+125,335]);for(let b=0;b<8;b++){const p=d+14+b*9;R(e,b===3?n:c,1.5+s()*3,[u-78-s()*32,p,u+30+s()*52,p-1-s()*3])}K(e,u-11,d-19,21,m?r:f);K(e,u-15,d-22,9,n);e.restore();ge(e,s,256,312,205,23,"#fff6d72b","#270f141c")}function ne(e,a,s,n,f){e.save();e.translate(a,s);e.scale(f,f);for(let l=0;l<n;l++){const c=16-l*1.65,r=-l*11;e.fillStyle="#c2beae";e.fillRect(-c*.64,r-10,c*1.28,10);e.fillStyle="#555549";e.fillRect(0,r-10,c*.64,10);for(let i=-c*.5;i<c*.5;i+=5)e.fillRect(i,r-8,2,6);R(e,"#383832",2,[-c-3,r-13,-c,r-10,0,r-11,c,r-10,c+3,r-13]);R(e,"#4e4f46",3,[-c+1,r-11,0,r-16,c-1,r-11])}R(e,"#31322b",1,[0,-n*11,0,-n*11-12]);e.restore()}function ze(e,a){const s=he(1703+a*938),n="#333630",f="#e1dece";const l=a%3===0,c=a%3===1,r=a===4||a===9;const i=e.createLinearGradient(0,0,0,128);i.addColorStop(0,"#abaeaa");i.addColorStop(.46,f);i.addColorStop(.6,"#999b92");i.addColorStop(1,"#d1cdbd");e.fillStyle=i;e.fillRect(0,0,128,128);if(a%2)e.transform(-1,0,0,1,128,0);K(e,32+s()*57,18+s()*17,8,"#eee9d7");for(let t=0;t<6;t++){const o=s()*138,u=48+s()*8;K(e,o,u,6+s()*11,"#84867c")}if(a%3===2||a===7)ne(e,38+s()*40,67,5,.78+.2*s());for(let t=-5;t<132;){const o=10+s()*26,u=41+s()*21;e.fillStyle=s()>.5?"#dad5c4":"#aaa99f";e.fillRect(t,u,o,78-u);e.fillStyle="#676960";e.fillRect(t+.72*o,u,.28*o,78-u);for(let d=t+3;d<t+o-1;d+=5)e.fillRect(d,u+5,2.8,6+s()*6);R(e,n,2,[t-2,u-2,t+3,u,t+o-2,u,t+o+2,u-3]);R(e,"#50534d",3.4,[t,u,t+4,u-5,t+o-5,u-5,t+o,u]);t+=o}R(e,n,3,[0,77,44,75,72,76,128,74]);if(l){e.beginPath();e.ellipse(63,84,47,24,0,Math.PI,2*Math.PI);e.lineWidth=9;e.strokeStyle="#777367";e.stroke();for(let t=0;t<14;t++){const o=Math.PI+t*Math.PI/13;R(e,n,.92,[63+44*Math.cos(o),84+20*Math.sin(o),63+52*Math.cos(o),84+33*Math.sin(o)])}e.beginPath();e.ellipse(63,84,52,30,0,Math.PI,2*Math.PI);e.stroke();if(a===3||a===6)ne(e,63,53,a===3?1:2,1.25)}else{const t=c?44:82,o=c?95:89;R(e,n,4,[t-28,o-4,t-23,o,t+19,o,t+24,o-4]);e.fillStyle="#5d594e";e.fillRect(t-16,o-8,17,6);R(e,n,1.4,[t-18,o-8,t+3,o-8,t+7,o-2]);R(e,n,1.3,[t+14,o,t+12,o-45,t+11,o+2]);if(c)R(e,n,1.1,[t+12,o-44,t-9,o-11,t+13,o-13])}for(let t=0;t<68;t++){e.fillStyle=s()>.5?"#eeead883":"#44453d80";e.fillRect(s()*128,77+s()*52,1+s()*18,.3+s()*.9)}const m=l?10:116;R(e,"#565347",12,[m+(l?-20:20),111,m+3,107,m+(l?11:-11),107]);R(e,n,3,[m+7,107,m-1,65,m+5,41,m-3,12]);for(let t=0;t<8;t++){const o=m+s()*53-27,u=12+s()*33;R(e,n,.9,[m+2,u+15,o,u]);e.fillStyle="#393d35af";e.beginPath();for(let d=0;d<11;d++){const b=o+s()*13-6,p=u+s()*12-6,g=1+s()*3.2;e.moveTo(b+g,p);e.arc(b,p,g,0,X)}e.fill()}for(let t=0;t<14;t++){const o=s()*40-4;R(e,"#33382ecc",.4+s(),[o,128,o+12*s(),106+s()*16])}if(r){e.beginPath();e.arc(64,67,68,0,X);e.lineWidth=39;e.strokeStyle="#69685f";e.stroke();e.beginPath();e.arc(64,67,48,0,X);e.lineWidth=4;e.strokeStyle=n;e.stroke();for(let t=8;t<127;t+=14)R(e,"#a19f8d",.8,[t,0,t-1,11])}ge(e,s,128,128,96,2.5,"#fffbe442","#191e1d38")}function ke(e){const a=[],s=[],n=[];function f(r,i,m,t,o){e.save();e.translate(r,i);e.beginPath();e.rect(0,0,m,t);e.clip();o();e.restore();return[r+4,i+4,r+m-4,i+t-4]}for(let r=0;r<6;r++)a.push(f(r%3*256,Math.floor(r/3)*312,256,312,()=>Se(e,r)));for(let r=0;r<12;r++)s.push(f(768+r%2*128,Math.floor(r/2)*128,128,128,()=>ze(e,r)));const l=["Canal studies","Crosscurrents","Triptych"];for(const[r,i]of l.entries()){n.push(f(r*192,624,192,144,()=>{e.fillStyle=r===2?"#bc9a60":"#efeee7";e.fillRect(0,0,192,144);e.fillStyle="#253039";e.fillRect(19,24,36,3);e.font="bold 18px sans-serif";e.fillText(i,18,65,158);e.font="12px sans-serif";e.fillText(["INK ON PAPER","ACRYLIC ON LINEN","THREE PANELS"][r],19,92,156);e.fillText(["I – XII","I – VI","I – III"][r],19,116)}))}const c=f(576,624,128,144,()=>{const r=e.createLinearGradient(0,0,0,144);for(const[i,m]of[[0,"#976849"],[.14,"#f5b971"],[.3,"#fff3cd"],[.6,"#fffae4"],[.88,"#ffc892"],[1,"#a66b3e"]])r.addColorStop(i,m);e.fillStyle=r;e.fillRect(0,0,128,144)});e.fillStyle="#fff";e.fillRect(704,624,64,144);return{prints:a,studies:s,labels:n,led:c,white:[736,696,736,696]}}var Le=[[4,5.644,7.621],[6,-3.156,-1.818],[9,-4.144,-2.181],[10,-3.197,-1.936],[12,7.056,7.769],[14,4.319,5.656],[15,1.103,3.004],[16,-5.379,-4.333],[20,6.556,7.951],[21,-5.213,-3.903],[22,3.797,5.729],[25,5.502,7.458],[26,2.881,4.702],[27,-5.877,-4.045],[28,-4.335,-3.371],[32,-2.54,-.654],[33,-5.697,-4.878],[34,1.148,2.714],[36,-7.018,-4.996],[36,4.796,6.62],[38,-2.089,-.327],[41,5.026,6.825],[42,-3.256,-1.428],[43,-.734,1.101],[46,-.814,.093],[47,1.273,2.371],[48,4.116,5.172],[51,-5.183,-4.03],[56,-4.025,-2.15],[56,2.787,3.993],[57,-6.071,-4.585],[61,1.438,2.555],[63,-3.223,-1.53],[67,-4.387,-3.218],[68,1.564,3.146],[69,-2.503,-1.215],[72,4.336,5.927],[76,4.707,6.665],[78,-2.073,-.255],[79,-5.187,-3.797],[81,-3.064,-1.189],[85,-3.837,-2.191],[87,5.077,6.369],[90,4.029,6.083],[91,-.311,1.446],[94,5.757,7.519],[97,5.314,7.014],[99,-.413,.853],[103,.409,2.334],[104,-4.875,-3.123],[104,3.552,5.321],[108,6.724,7.982],[113,-1.534,.3],[114,-5.27,-3.995],[115,.725,2.282],[116,-3.882,-2.311],[118,2.529,4.412],[121,1.059,2.719],[124,-3.135,-2.044],[127,.17,2.241],[129,5.935,7.786],[132,5.784,7.552]];function Me(e){const a=[],s=[],n=[],f=[],l=[],c=new F.Color;function r(u,d,b,p,g,x=e.white,h=0){const w=l.length;a.push(...u,...d,...b,...p);c.setHex(g);for(let S=0;S<4;S++){n.push(c.r,c.g,c.b);l.push(h)}const N=x[0]/Z,W=1-x[1]/ee,C=x[2]/Z,k=1-x[3]/ee;s.push(N,k,C,k,C,W,N,W);f.push(w,w+1,w+2,w+2,w+3,w)}function i(u,d,b,p,g){const x=(k,S,y)=>[u+p*k-g*y,d+S,b+g*k+p*y];const h=(k,S,y,z,A)=>[x(k,S,A),x(k+y,S,A),x(k+y,S+z,A),x(k,S+z,A)];function w(k,S,y){for(let z=0;z<4;z++){const A=(z+1)%4;r(k[z],k[A],S[A],S[z],y[z])}}const N=[1579291,3158840,4737097,2368550];function W(k,S,y,z,A){const B=h(k,S,y,z,.039);const L=h(k+.018,S+.018,y-.036,z-.036,.036);const G=h(k+y*.154,S+z*.16,y*.692,z*.68,.036);const I=h(k+y*.154+.004,S+z*.16+.004,y*.692-.008,z*.68-.008,.034);w(h(k,S,y,z,0),B,N);w(B,L,[1382171,2500651,2500650,1382171]);w(L,G,[14802900,15197662,15329504,14934489]);w(G,I,N);r(...I,16777215,A,1)}function C(k,S,y,z,A,B=.047){const L=h(k,S,y,z,B);w(h(k,S,y,z,0),L,[5850937,9663065,12953478,8740933]);r(...L,16777215,A,2)}return{frame:W,canvas:C}}const m=i(-8.17,1.175,-23.61,0,1);for(const[u,[d,b,p,g]]of de.entries()){m.frame(d,b,p,g,e.studies[u]);m.frame(2.98-d-p,b+.06,p,g,e.studies[u+6])}m.canvas(.06,.042,.234,.168,e.labels[0],.008);const t=i(20.45,6.015,11.321,-1,0);for(let u=0;u<6;u++)t.canvas(u*1.03+(u>=4?.38:0),0,1,1.2,e.prints[u]);t.canvas(-.32,.03,.255,.183,e.labels[1],.008);i(19.53,1.379,11.321,-1,0).canvas(0,0,.263,.19,e.labels[2],.008);for(const[u,d,b]of Le){const p=.053+u*.0806,g=-6.955;r([d+.023,p-.029,g],[b-.023,p-.029,g],[b-.023,p+.029,g],[d+.023,p+.029,g],16777215,e.led,3)}const o=new F.BufferGeometry;o.setAttribute("position",new F.Float32BufferAttribute(a,3));o.setAttribute("uv",new F.Float32BufferAttribute(s,2));o.setAttribute("color",new F.Float32BufferAttribute(n,3));o.setAttribute("surface118",new F.Uint8BufferAttribute(l,1));o.setIndex(f);o.computeBoundingBox();o.computeBoundingSphere();return o}var Te=`
 if(abFinish118<2.5){
  vec3 view118=normalize(cameraPosition-abWorld118);
  if(abFinish118>.5&&abFinish118<1.5){
   // Small streaks from gallery strip lights in the framed glazing.
   float graze118=1.-clamp(abs(view118.x),0.,1.);
   float glint118=1.-smoothstep(.015,.09,abs(view118.y+.08*view118.z-.175));
   outgoingLight+=vec3(.086,.092,.101)*(graze118*graze118+.46*glint118);
  }
  outgoingLight*=mix(vec3(.92,.921,.927),vec3(.65,.602,.54),abNight);
 }else{
  // A distant 58 mm diffuser can occupy less than a pixel. Keep its
  // warm core independent of mip bleed from adjacent atlas entries.
  outgoingLight=max(outgoingLight,vec3(1.,.895,.661));
 }
`;function Ce(){return[{id:"canal-studies",k:0,x:-11.88,y:22.95,yaw:Math.atan2(-3.71,-.81),pitch:-.055,zh:"水乡小品",en:"Canal studies"},{id:"crosscurrents",k:1,x:17.21,y:-7.85,yaw:Math.PI,pitch:-.009,zh:"桥影组画",en:"Crosscurrents"}]}function ve(e,a,s){if(!globalThis.document)return;let n=false,f=false;e.traverse(d=>{if(d.isMesh&&d.material.name==="Backing")n=true;if(d.isMesh&&d.material.name==="Lit.Wall")f=true});if(!n||!f)return;const l=document.createElement("canvas");l.width=Z;l.height=ee;const c=l.getContext("2d",{alpha:false});if(!c)return;const r=Me(ke(c));const i=new F.CanvasTexture(l);i.name="AB · Crosscurrents and Canal studies";i.colorSpace=F.SRGBColorSpace;i.anisotropy=4;const m=new F.MeshBasicMaterial({map:i,vertexColors:true,toneMapped:false});m.name="AB · Gallery and recessed lighting";m.customProgramCacheKey=()=>"ab-art118";m.onBeforeCompile=d=>{d.uniforms.abNight=a;const b="varying float abFinish118; varying vec3 abWorld118;\n";d.vertexShader=b+"attribute float surface118;\n"+d.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n abWorld118=(modelMatrix*vec4(transformed,1.)).xyz;abFinish118=surface118;");d.fragmentShader=b+"uniform float abNight;\n"+d.fragmentShader.replace("#include <opaque_fragment>",Te+"\n#include <opaque_fragment>")};const t=new F.Mesh(r,m);t.name="AB · Gallery and recessed lighting";t.matrixAutoUpdate=false;e.add(t);const o=Ce();if(s)s.exhibitViews=o;let u=false;return()=>{if(u)return;if(s?.exhibitViews===o)delete s.exhibitViews;u=true;t.removeFromParent();r.dispose();m.dispose();i.dispose();l.width=l.height=1}}var Re=`
varying vec3 abP;
varying vec3 abN;
uniform float abNight;
float abHash(vec2 p){
 vec3 x=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));x+=dot(x,x.yzx+33.33);
 return fract((x.x+x.y)*x.z);
}
float abGrain(vec2 uv,float freq){
 vec2 p=uv*freq;
 float d=max(length(dFdx(p)),length(dFdy(p)));
 return (abHash(floor(p))-.5)*(1.-smoothstep(.54,2.75,d));
}
float abSeam(float q,float wid){
 float delta=length(vec2(dFdx(q),dFdy(q)))+.0001;
 return (1.-smoothstep(wid,wid+delta,abs(fract(q+.5)-.5)))*min(1.,wid*2./delta);
}
`;var xe={Stripe:`
 vec2 st=abP.xz/.54;
 vec2 cell=floor(st);
 float phase=abHash(cell);
 float l=fract(st.x+phase)*10.5;
 float stripe=abHash(vec2(floor(l),phase));
 float val=(stripe-.43)*.956+phase*.29-.105;
 val*=1.-smoothstep(.85,2.8,length(fwidth(st))*7.);
 outgoingLight*=vec3(.695,.725,.763)*(.837+val+.14*abGrain(abP.xz,267.)-.08*(abSeam(st.x,.004)+abSeam(st.y,.004)));
 // The third-floor carpet shares a slab with the exposed gallery soffit.
 if(abN.y<-.98&&abs(abP.y-10.04)<.005&&abP.x>8.1&&abP.z< -7.54)
  outgoingLight=vec3(.331,.321,.306)+outgoingLight*.35;
 `,Check:`
 vec2 c=abP.xz/.947;
 float ck=mod(floor(c.x)+floor(c.y),2.);
 outgoingLight*=vec3(.805,.829,.867)*(.846+.28*ck+.13*abGrain(abP.xz,91.));
 `,Panel:`
 vec2 uv=abP.xz/vec2(.632,.638);
 if(abs(abN.y)>.9)outgoingLight*=1.-.27*max(abSeam(uv.x,.0043),abSeam(uv.y,.0043));
 `,Slab:le,Terrazzo:`
 vec2 st=abP.xz;
 vec3 ray=normalize(abP-cameraPosition);
 float seam=max(abSeam(st.x/1.6,.00098),abSeam(st.y/1.6,.00098));
 float n=abGrain(st,338.)+.42*abGrain(st,87.);
 if(abPlane118.y>.89){
  outgoingLight*=mix(.95,.84,abPolish118)+.12*n-.387*seam;
  vec3 fres=reflect(ray,abPlane118);
  vec2 hit=st+fres.xz*min(22.,3.54/max(.098,fres.y));
  vec2 delta=abs(fract(hit/vec2(4.01,3.93)+.5)-.5)*vec2(3.99,3.93);
  float spec=exp(-dot(delta*vec2(1.1,3.7),delta*vec2(1.1,3.7)));
  outgoingLight+=vec3(1.,.96,.87)*spec*mix(.06,.182,abPolish118)*(1.-smoothstep(.09,.46,length(fwidth(hit))));
  if(abP.y>9.9&&abs(abP.x)<1.326&&abP.z< -11.17){
   vec2 tile=abs(fract(hit/vec2(2.73,5.498)+.5)-.5)*vec2(2.73,5.498);
   float glow=1.-smoothstep(.09,.258,length(tile*vec2(.32,1.1)));
   outgoingLight+=vec3(.37,.385,.432)*glow;
  }
  outgoingLight+=vec3(.035,.043,.057)*pow(1.-clamp(dot(-ray,abPlane118),0.,1.),3.);
 }
 `,Wall:`
 outgoingLight*=.91+abGrain(abP.xy+abP.zy,174.)*.036;
 float dark=1.-smoothstep(1.22,1.8,abs(abP.x));
 if(abP.y>10.24&&abP.z< -11.24&&abP.z> -45.7)outgoingLight*=1.-.4*dark;
 `+be,Rug:ce,Walnut:`
 outgoingLight*=.88+.14*abGrain(vec2(abP.x+abP.z,abP.y*12.),16.);
 `};var Ae=`
 // A layered, distant campus silhouette behind the façade responds to the viewing angle and the game clock.
 vec3 ray=normalize(abP-cameraPosition);
 float sx=abs(abN.x)>.7?abP.z+ray.z*16.:abP.x+ray.x*16.;
 float sy=abP.y+ray.y*16.;
 float h=5.+abHash(vec2(floor(sx/7.),2.))*8.5;
 vec3 sky=mix(vec3(.52,.634,.69),vec3(.014,.027,.052),abNight);
 vec3 facade=mix(vec3(.215,.26,.26),vec3(.009,.019,.027),abNight);
 vec2 uv=vec2(sx/1.93,sy/2.96);
 vec2 p=fract(uv);
 float mask=step(.157,p.x)*step(.13,p.y)*step(p.x,.935)*step(p.y,.812);
 float t=abHash(floor(uv));
 float w=mask*step(.74,t);
 vec3 shade=mix(facade,sky,smoothstep(h-.12,h+.05,sy));
 shade=mix(shade,mix(vec3(.066,.146,.179),vec3(.515,.385,.215),w*abNight),mask*(1.-smoothstep(h-1.,h,sy))*.62);
 shade=mix(shade,mix(vec3(.092,.143,.134),vec3(.011,.024,.029),abNight),1.-smoothstep(-1.,1.9,sy));
 vec3 ref=reflect(ray,abN);
 vec2 q=vec2(dot(ref.xz,vec2(1.2,.86)),ref.y);
 float strip=pow(max(0.,cos((q.y+abP.y*.07)*28.)),51.)*.029;
 outgoingLight=shade*.716+vec3(.025,.03,.035)+strip+pow(1.-abs(dot(ray,abN)),3.)*vec3(.115,.115,.099);
`;var Fe=`
 vec3 normal=normalize(abN);
 vec3 a=normalize(vec3(-.35,.838,.34)),b=normalize(vec3(.761,.61,-.43));
 vec3 ray=normalize(abP-cameraPosition);
 float att=.527+.455*max(0.,dot(normal,a))+.289*max(0.,dot(normal,b))+.124*normal.y;
 float back=1.-smoothstep(0.,1.18,7.-abs(abP.z));
 if(abP.z< -6.8&&abP.z> -7.32&&abs(abP.x)<8.2){
  float d=min(abs(abP.y-5.-.48*(abP.x-8.1)),abs(abP.y-4.95+.5*(abP.x-8.1)));
  att*=.67+.31*smoothstep(.0,2.75,d);
 }
 outgoingLight*=att*(1.+.053*abGrain(vec2(abP.x+abP.z,abP.y),355.));
`;function je(e,a,s,n){const f=new v.PerspectiveCamera,l=new v.Vector3,c=new v.Vector3,r=new v.Vector3;const i=new v.Plane,m=new v.Vector4,t=new v.Vector4;const o=new v.Matrix4,u=[];const d={value:0},b={value:0},p={value:new v.Matrix4},g={value:null};const x={abReflection:g,abSurface:d,abAmount:b,abProject:p};let h=null,w=-1,N=-1,W=null,C=true,k=-1,S=0,y=false;const z=()=>a.prefs.quality==="low"||a.prefs.quality==="mobile"||window.matchMedia("(pointer: coarse)").matches&&a.prefs.quality!=="high";function A(){h?.dispose();h=null;g.value=null;b.value=0;C=true}function B(L,G,I){if(S>44||a.prefs.quality==="high"){S=a.prefs.quality==="high"?0:Math.max(0,S-(I>0&&I<.027?.18:0))}if(!s.visible||!L.isPerspectiveCamera||z()||S>44){b.value=0;C=true;return}const j=a.ab.here();if(!j||j.k>2||j.k===0&&j.x<-8.06&&j.y>7.53){C=true;b.value=0;return}const H=[0,T.H,T.K][j.k];const O=a.prefs.quality==="high";const U=O?704:432,P=Math.max(104,Math.round(U/L.aspect));if(L.position.y-H<.08){b.value=0;C=true;return}if(j.k===2&&(j.y>15&&Math.abs(j.x)>2.2||j.y<-16.9&&j.x<6)||j.k===1&&(j.y>12.12||j.y<-12.5&&j.x<6.72)){b.value=0;C=true;return}if(!O&&I>0){S=Math.max(0,S+(I>.033?1:-.35));if(S>44)S=60}if(!h){h=new v.WebGLRenderTarget(U,P,{minFilter:v.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:true});h.texture.generateMipmaps=true;h.texture.name="AB stone reflection";g.value=h.texture}if(h.width!==U||h.height!==P){h.setSize(U,P);C=true}if(H!==k||n.value!==N||W!==a.ab.field.eventOn||y!==!!a.starry93)C=true;y=!!a.starry93;b.value=O?1:.865;if(!C&&G-w<1/(O?29:18))return;L.updateMatrixWorld();if(!C&&o.equals(L.matrixWorld)&&L.fov===f.fov)return;k=H;d.value=H;N=n.value;W=a.ab.field.eventOn;f.fov=L.fov;f.aspect=L.aspect;f.near=.035;f.far=140;f.position.copy(L.position);f.position.y=2*H-L.position.y;L.getWorldDirection(l);l.y=-l.y;c.set(0,1,0).applyQuaternion(L.quaternion);c.y=-c.y;f.up.copy(c);f.lookAt(r.copy(f.position).add(l));f.updateMatrixWorld();f.updateProjectionMatrix();p.value.multiplyMatrices(f.projectionMatrix,f.matrixWorldInverse);i.normal.set(0,1,0);i.constant=-H-.002;i.applyMatrix4(f.matrixWorldInverse);m.set(i.normal.x,i.normal.y,i.normal.z,i.constant);const M=f.projectionMatrix.elements;t.set((Math.sign(m.x)+M[8])/M[0],(Math.sign(m.y)+M[9])/M[5],-1,(1+M[10])/M[14]);const _=m.dot(t);if(!(_>.001)){b.value=0;C=true;return}m.multiplyScalar(2/_);M[2]=m.x;M[6]=m.y;M[10]=m.z+1;M[14]=m.w;f.projectionMatrixInverse.copy(f.projectionMatrix).invert();const E=e.getRenderTarget();try{for(const q of u)q.visible=false;e.setRenderTarget(h);e.render(s,f);o.copy(L.matrixWorld);C=false;w=G}finally{e.setRenderTarget(E);for(const q of u)q.visible=true}}return{uniforms:x,reflect:B,dispose:A,lowPower:z,exclude:L=>u.push(L)}}var Ne=`
uniform sampler2D abReflection;
uniform float abSurface;
uniform float abAmount;
uniform mat4 abProject;
`;var Ge=`
 if(abPlane118.y>.94&&abAmount>0.&&abs(abP.y-abSurface)<.026){
  vec4 clip=abProject*vec4(abP,1.);
  vec2 tc=clip.xy/max(.001,clip.w)*.5+.5;
  vec2 border=min(tc,vec2(1.)-tc);
  float fade=smoothstep(.0,.115,min(border.x,border.y));
  vec3 toEye=normalize(cameraPosition-abP);
  float facing=max(.0,toEye.y);
  float graze=pow(1.-facing,3.);
  float v=abGrain(abP.xz,296.);
  vec3 stoneImage=textureLod(abReflection,tc+vec2(v*.003),1.35+.78*facing).rgb;
  outgoingLight=mix(outgoingLight,stoneImage,min(.317,.104+.278*graze)*abAmount*fade*mix(.52,1.,abPolish118));
 }
`;function Ie(e,a,s,n,f,l){const c=e.material,r=c.name,i=r.replace(/^Event\./,"");const m=!!c.map,t=r.startsWith("Lit."),o=t?r.slice(4):i;const u=r==="Lit.Terrazzo"||r==="Lit.Slab";if(u||i==="Glass")n.exclude(e);const d=T.palette[i];const b={vertexColors:!!e.geometry.attributes.color,color:d?new v.Color(...d[0]):c.color.clone(),side:v.FrontSide,toneMapped:false};let p="",g;if(t){b.map=c.map;b.map.anisotropy=4;b.color=new v.Color(.865,.865,.874);p=(u?se:"")+(xe[o]||"")+"\noutgoingLight*=mix(vec3(1.),vec3(.737,.696,.638),abNight);"}else if(i==="Glass"){g=new v.MeshPhongMaterial({color:10206913,transparent:true,opacity:.088,depthWrite:false,shininess:92,specular:9214873,side:v.DoubleSide});g.forceSinglePass=true;e.renderOrder=5}else if(i==="Frit"||i==="CobaltGlass"){b.transparent=true;b.opacity=i==="Frit"?.49:.56;b.depthWrite=false;b.side=v.FrontSide;e.renderOrder=i==="Frit"?7:6;p=i==="Frit"?`
   vec2 p=vec2(abs(abN.x)>.55?abP.z:abP.x,abP.y);
   vec2 f=p/vec2(.0172,.0149);f.x+=.5*mod(floor(f.y),2.);
   float r=length(fract(f)-.5);
   float delta=length(fwidth(p/.017));
   float dots=mix(1.-smoothstep(.21,.272+min(.097,delta*.45),r),.227,smoothstep(.225,1.17,delta));
   float xy=abs(abN.z);
   bool square=abP.y>5.2&&abP.y<8.1&&abs(abP.z-11.419)<.04;
   bool etch=abP.y<3.32&&abs(abP.x-8.35)<.08;
   vec2 m=p*vec2(2.31,2.31);
   m.x+=mod(floor(m.y),2.)*.5;
   float pattern=max(abSeam(m.x,.046),abSeam(m.y,.046));
   diffuseColor.a=etch?.56:square?.36+.294*pattern:.39+.306*dots;
   outgoingLight=etch?vec3(.793,.812,.8):square?mix(vec3(.193,.315,.274),vec3(.677,.719,.661),pattern):vec3(.638,.646,.63)*(.97-.66*dots);
   outgoingLight*=1.-abNight*.142;
  `:`
   vec3 r=reflect(normalize(abP-cameraPosition),normalize(abN));
   float band=pow(max(0.,cos(21.*r.y)),37.);
   outgoingLight=vec3(.012,.041,.282)+vec3(.076,.13,.23)*band+vec3(.032,.062,.129)*abs(r.y);
  `}else if(m){b.map=c.map;b.map.anisotropy=8;b.color=new v.Color(...i==="Banners"?[.785,.763,.754]:[.911,.911,.911])}else if(i==="Glow"||i==="GoldLight"){b.color.setHex(i==="Glow"?16775142:16764529)}else if(i==="Vista"){p=Ae;if(s)p+=`
   // Environment capture taken at each of the original campus thresholds.
   // Blend two heights to keep views stable along the stairs and through the lift lobbies.
   float side=abP.x>0.?1.:-1.;
   float right=side*ray.z,front=side*ray.x;
   float at=side*(abP.z-(side<0.?1.2:2.6));
   if(abs(abN.z)>.72){right=ray.x;front=abs(ray.z);at=abP.x-20.03;}
   float a=atan(right+clamp(at*.024,-.277,.277),max(.006,front));
   float vert=atan(ray.y,max(length(ray.xz),.004));
   float u=clamp(.5+a/3.351032,.008,.992);
   float upper=smoothstep(2.58,5.93,cameraPosition.y);
   float loc=clamp((cameraPosition.y-mix(1.777,8.48,upper))*.033,-.11,.11);
   float v=clamp(.5-(vert+loc)/1.850049,.007,.993);
   vec2 t0=(vec2(u+(side>0.?1.:0.),v))*vec2(.5,.25);
   vec3 day=mix(texture2D(abSky,t0).rgb,texture2D(abSky,t0+vec2(0.,.25)).rgb,upper);
   vec3 dusk=mix(texture2D(abSky,t0+vec2(0.,.5)).rgb,texture2D(abSky,t0+vec2(0.,.75)).rgb,upper);
   vec3 campus=mix(day*vec3(.78,.843,.87),dusk*.65,abNight);
   float grazing=pow(1.-clamp(abs(dot(ray,abN)),0.,1.),3.);
   float rim=smoothstep(1.28,1.608,abs(a))*.58+smoothstep(.824,1.15,abs(vert))*.59;
   outgoingLight=mix(campus,outgoingLight,min(.83,.124+.23*grazing+rim));
   outgoingLight+=vec3(.014,.022,.022)+vec3(strip*.68+grazing*.061);
  `;if(f)p+=`
    if(starry93>.5){
      vec3 blue=skyPaint93(ray);
      outgoingLight=mix(outgoingLight*vec3(.66,.89,1.19),blue*blue,.12+.73*smoothstep(.022,.27,ray.y));
    }
  `}else{p=Fe;if(["Oak","Amber","Honey","Cognac","Walnut"].includes(i))p+=`
   float ripple=sin(dot(abP,vec3(2.,73.,1.))+sin(abP.x*2.4));
   outgoingLight*=.951+.085*abGrain(vec2(abP.x+abP.z,abP.y*22.),16.)+.033*ripple;
  `;if(["Oak","Amber","Honey","Backing"].includes(i))p+=ue;if(i==="Shadow")p+=fe;if(["Steel","Alloy","Bronze","Gold","Copper"].includes(i))p+=`
   vec3 v=reflect(ray,normal);
   float spec=pow(max(0.,dot(v,a)),39.)+.34*pow(max(0.,dot(v,b)),19.);
   outgoingLight*=.58+.28*abs(v.y)+.19*pow(1.-abs(dot(ray,normal)),3.);
   outgoingLight+=vec3(.574,.56,.51)*spec;
  `;if(["Navy","Ocean","Saffron","Ink","Lime","Moss","Pine","Sage","Linen"].includes(i))p+=`
   outgoingLight*=.966+.14*abGrain(abP.xz+abP.yy,226.);
   outgoingLight+=vec3(.058)*pow(1.-max(0.,dot(-ray,normal)),4.);
  `+pe;if(i==="Tread")p+=`
   // The second flight climbs in the opposite direction. A fine brass
   // inlay and two dark grip grooves trace the actual leading edges.
   float reverseFlight=step(4.35,-abP.z);
   float startX=abP.x<2.51?-3.08:3.41;
   float stepCoord=(abP.x-startX)*(16./4.69);
   float nose=mix(stepCoord,-stepCoord,reverseFlight);
   float widthFade=1.-smoothstep(.78,.93,abs(-abP.z-mix(3.1,5.6,reverseFlight)));
   float weight=smoothstep(.85,.99,normal.y)*widthFade*
     (1.-step(1.611,abP.x)*step(abP.x,3.409));
   float brass=abSeam(nose-.085,.028);
   float grip=max(abSeam(nose-.17,.013),abSeam(nose-.215,.013));
   outgoingLight*=1.-.56*weight*grip;
   outgoingLight=mix(outgoingLight,vec3(.44,.31,.15)*(.76+.19*normal.y),weight*brass*.84);
  `;if(i==="Mosaic")p+=`
   vec2 uv=vec2(abP.x+abP.z,abP.y)/.0324;
   float v=abHash(floor(uv));
   v=mix(v,.655,smoothstep(.53,1.2,length(fwidth(uv))));
   float tile=mix(.116,1.048,smoothstep(.029,.714,v));
   float seam=max(abSeam(uv.x,.026),abSeam(uv.y,.026));
   outgoingLight=vec3(.73,.652,.536)*mix(tile,.744,seam);
  `;if(i==="Stripe")p+=xe.Stripe;if(i==="Tread")p+="outgoingLight*=.834+.048*abGrain(abP.xz,264.);";p+="outgoingLight*=mix(vec3(1.),vec3(.82,.786,.73),abNight);"}g=g||new v.MeshBasicMaterial(b);g.name=r;e.material=g;if(m&&i==="Graphics"){g.customProgramCacheKey=()=>"ab-floor-signs118";g.onBeforeCompile=x=>{x.vertexShader=x.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n"+me)}}else if(p){const x=[t,u,i==="Vista"&&!!s,p].join("|");g.customProgramCacheKey=()=>x;g.onBeforeCompile=h=>{h.uniforms.abNight=a;if(f&&i==="Vista"){Object.assign(h.uniforms,f);h.fragmentShader=l+h.fragmentShader}if(u){Object.assign(h.uniforms,n.uniforms);h.fragmentShader=Ne+h.fragmentShader}if(i==="Vista"&&s){h.uniforms.abSky={value:s};h.fragmentShader="uniform sampler2D abSky;\n"+h.fragmentShader}h.vertexShader="varying vec3 abP; varying vec3 abN;\n"+h.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n abP=(modelMatrix*vec4(transformed,1.)).xyz; abN=normalize(mat3(modelMatrix)*normal);");if(t)h.fragmentShader=h.fragmentShader.replace("#include <map_fragment>",`
    float lod=log2(max(1.,max(length(dFdy(vMapUv)*4096.),length(dFdx(vMapUv)*4096.))));
    diffuseColor*=textureLod(map,vMapUv,clamp(lod,.95,3.00));`);h.fragmentShader=Re+h.fragmentShader.replace("#include <opaque_fragment>",p+(u?Ge:"")+"\n#include <opaque_fragment>")}}c.dispose()}function Be(){const e=T.obstructions.concat(...oe);for(const[a,s]of[[0,T.Y1],[1,T.Y2]]){for(let n=0;n<48;n++){const f=T.start+n*(T.A-T.start)/48;const l=J(f,a+3);const c=T.start+(n+1)*(T.A-T.start)/48,r=J(c,a+3);const i=Math.min(l,r),m=Math.max(l,r);e.push([f,s-1.058,i-.58,c,s+1.058,m+.172]);for(const t of[-1,1]){const o=s+t*1.035;e.push([f,o-.023,i,c,o+.023,m+1.126])}}}for(const a of T.blocks[0].slice(0,51)){if(a.length===3)e.push([a[0]-a[2],a[1]-a[2],0,a[0]+a[2],a[1]+a[2],.885]);else if(a[0]>-7.4&&a[2]<7.4&&a[1]>-5&&a[3]<1.5)e.push([a[0],a[1],0,a[2],a[3],.913])}e.push([-17.4,-2.72,0,-17.334,.32,14.9],[27.917,-4.14,0,28,-1.06,9.8],[-13.15,T.Y,T.H,-12.95,7.52,T.H+1.09],[-13.15,T.Y,T.K,-12.95,7.52,T.K+1.09],[13,-7.2,T.H,13.13,4.15,T.H+1.09]);return e}function We(e){const a=new Map,s=[],n=5.31+.21;const f=l=>Math.floor(l/4);for(const l of e){for(let c=f(l[0]-n);c<=f(l[3]+n);c++)for(let r=f(l[1]-n);r<=f(l[4]+n);r++)for(let i=f(l[2]-n);i<=f(l[5]+n);i++){const m=c+128*r+16384*i;let t=a.get(m);if(!t){t=[];a.set(m,t)}t.push(l)}}return(l,c,r,i,m)=>{const t=f(l.x)+128*f(-l.z)+16384*f(l.y);return ye(m>5.31?e:a.get(t)||s,l,c,r,i,m)}}function ye(e,a,s,n,f,l){const c=l;const r=[a.x,-a.z,a.y],i=[s*Math.cos(f),-n*Math.cos(f),Math.sin(f)];for(let m=0;m<e.length;m++){const t=e[m];if(t[0]>r[0]+l+.21||t[3]<r[0]-l-.21||t[1]>r[1]+l+.21||t[4]<r[1]-l-.21||t[2]>r[2]+l+.21||t[5]<r[2]-l-.21)continue;let o=0,u=l;for(let d=0;d<3;d++){const b=r[d],p=i[d];if(Math.abs(p)<1e-6){if(b<t[d]-.102||b>t[d+3]+.102){u=-1;break}continue}const g=(t[d]-.102-b)/p,x=(t[d+3]+.102-b)/p;o=Math.max(o,Math.min(g,x));u=Math.min(u,Math.max(g,x));if(u<o)break}if(o<=u&&u>.06)l=o}return l<c?Math.max(.018,l-.082):c}function te(e,a){const s=new Set,n=new Set,f=new Set,l=new Set;if(a)s.add(a);if(e){e.visible=false;e.removeFromParent();e.traverse(c=>{if(c.geometry)l.add(c.geometry);if(c.material)for(const r of[c.material].flat())f.add(r)})}for(const c of l)c.dispose();for(const c of f){for(const r of Object.values(c))if(r?.isTexture)s.add(r);c.dispose()}for(const c of s){n.add(c.image);c.dispose()}if(!v.Cache.enabled)for(const c of n)c?.close?.()}async function qe(e){if(!globalThis.createImageBitmap||!e?.image)return e;try{e.image=await createImageBitmap(e.image,{premultiplyAlpha:"none",colorSpaceConversion:"none"});e.needsUpdate=true}catch{}return e}async function He(e,a,s,n,f,l){if(!e.initTexture)return;const c=new Map;a.traverse(t=>{const o=t.material?.map;if(o)c.set(o.source,o)});if(s)c.set(s.source,s);let r=performance.now(),i=0;const m=async()=>{const t=f();if(++i<(t?4:2)&&performance.now()-r<(t?6:1.4))return;if(!n())return;await new Promise(o=>{const u=globalThis.requestAnimationFrame&&!globalThis.document?.hidden;const d=u?requestAnimationFrame(b):setTimeout(b,16);function b(){l?.removeEventListener("abort",p);o()}function p(){if(u)cancelAnimationFrame(d);else clearTimeout(d);b()}l?.addEventListener("abort",p,{once:true})});i=0;r=performance.now()};for(const t of c.values()){if(!n())break;await m();if(!n())break;await t.image?.decode?.().catch(()=>{});await ie(e,t,m,n)}}function _e(e,a,s,n){const f=new Set,l=[];s.traverse(g=>{if(!g.isMesh||g.isInstancedMesh||!g.geometry.index||g.geometry.index.count<3)return;const x=g.material;if(!x||Array.isArray(x))return;const h=[x.type,x.side,x.transparent,x.toneMapped,x.vertexColors,!!x.map,x.customProgramCacheKey()].join("/");if(!f.has(h)){f.add(h);l.push(g)}});const c=new v.Matrix4().makeScale(1e-6,1e-6,1e-6).setPosition(0,0,2);let r=null,i=null,m=null,t=0,o=0,u=0;function d(){if(!m)return;i.removeFromParent();m.geometry.setDrawRange(t,o);m=null}function b(){d();l.length=0;r?.dispose();r=null;i=null}function p(g){if(!l.length||!g.isPerspectiveCamera||a.getRenderTarget()||performance.now()<u)return;u=performance.now()+18;const x=l.pop(),h=x.geometry,w=x.material;i??=new v.Mesh(h,w);i.geometry=h;i.material=w;i.frustumCulled=i.matrixAutoUpdate=i.matrixWorldAutoUpdate=false;i.matrixWorld.multiplyMatrices(g.matrixWorld,c);t=h.drawRange.start;o=h.drawRange.count;m=x;h.setDrawRange(t,Math.min(3,o));try{if(!n.lowPower()&&w.name!=="Glass"&&w.name!=="Lit.Terrazzo"&&w.name!=="Lit.Slab"){r??=new v.WebGLRenderTarget(4,4);try{a.setRenderTarget(r);a.render(i,g)}finally{a.setRenderTarget(null)}}e.add(i)}catch(N){b();console.warn("Indoor pipeline preparation stopped",N)}}return{step:p,dispose:b,finish(){d();if(!l.length&&i)b()}}}async function Xe(e,a,s,n,f,l,c,r,i,m,t=()=>false){if(m?.aborted)return null;let o,u,d,b,p=false,g=false,x,h,w=null;const N=()=>!p&&!n.getContext?.()?.isContextLost?.();const W=new Promise(y=>x=y);const C=y=>m?Promise.race([y,W]):y;function k(){if(p)return;p=true;m?.removeEventListener("abort",k);clearTimeout(h);x(null);if(g)l.ready=false;w?.dispose();w=null;b?.();d?.dispose();te(o,u)}function S(y){if(!m||v.REVISION!=="180"||!n.compile||!n.properties?.get)return C(n.compileAsync(o,f,y));const z=n.compile(o,f,y);return C(new Promise((A,B)=>{function L(){h=void 0;if(p)return A();try{for(const G of z){const I=n.properties.get(G).currentProgram;if(!I||I.isReady())z.delete(G)}if(z.size)h=setTimeout(L,10);else A()}catch(G){B(G)}}L()}))}m?.addEventListener("abort",k,{once:true});try{let H=function(P){if(P===G)return;G=P;for(const M of y)M.visible=P},O=function(P){if(!l.active()||!o.visible)return null;for(const M of P.intersectObjects(L,false)){if(!M.object.visible)continue;const{x:_,z:E,y:q}=M.point,V=M.object.material.name;if(!M.face)continue;if(M.face.normal.y<.5&&V!=="Tread")return null;if(!["Lit.Terrazzo","Lit.Slab","Lit.Rug","Lit.Stripe","Lit.Check","Tread","Stripe","Lit.Wall","Stone","Graphite","Floor"].includes(V))return null;let Y=null,ae=.229;for(let $=0;$<5;$++){const D=l.field.point(_,-E,$);if(!D||Math.abs(D.z-q)>=ae)continue;ae=Math.abs(D.z-q);Y=D}if(!Y)return null;return{scene:"academic-building",...l.xy(_,-E),abLevel:Y.k}}return null};const y=[],z={value:0},A=We(Be());const B=new URL("academic.glb",new URL("ab/appearance.mjs",import.meta.url).href);await C(Promise.all([a.loadAsync(B.href).then(P=>{if(p)te(P.scene,null);else o=P.scene}),new v.TextureLoader().loadAsync(new URL("grounds.jpg",new URL("ab/appearance.mjs",import.meta.url).href).href).then(qe).catch(()=>null).then(P=>{if(p)te(null,P);else u=P})]));if(p)return null;if(u){u.colorSpace=v.SRGBColorSpace;u.flipY=false;u.anisotropy=2}o.name="AB · Academic Building";d=je(n,s,o,z);const L=[];o.traverse(P=>{if(!P.isMesh)return;Ie(P,z,u,d,r,i);if(P.material.name.startsWith("Event."))y.push(P);if(!["Glass","Frit","CobaltGlass"].includes(P.material.name))L.push(P)});b=ve(o,z,l);o.visible=false;e.add(o);re(o);let G=true;const I=[.1-1.12,-2.17-1.12,0,.1+1.12,-2.17+1.12,6.1];const j=[I];const U=He(n,o,u,N,t,m).catch(P=>{if(N())console.warn("Using regular indoor texture upload",P)});if(n.extensions.has("KHR_parallel_shader_compile")){await S(e);if(p)return null;if(N())Q(n,o);if(c&&!d.lowPower()){const P=n.getRenderTarget();let M;try{n.setRenderTarget(c);M=S()}finally{n.setRenderTarget(P)}await M;if(p)return null;if(N())Q(n,o)}}await C(U);if(p)return null;if(c&&N()&&l.active?.()===false&&/Windows/i.test(globalThis.navigator?.userAgent||"")&&n.extensions.has("KHR_parallel_shader_compile"))w=_e(e,n,o,d);g=l.ready=true;return{root:o,pick:O,reflect:d.reflect,prepare:P=>w?.step(P),finish:()=>w?.finish(),dispose:k,update(P,M){if(p)return;if(P&&w){w.dispose();w=null}o.visible=!!P;z.value=M==="night"?1:M==="gold"?.37:0;H(l.field.eventOn)},boom(P,M,_,E,q){const V=A(P,M,_,E,q);return G?Math.min(V,ye(j,P,M,_,E,q)):V}}}catch(y){k();throw y}}export{We as makeBoom107,Xe as mount};
