import {surfaceSource93} from './starry93.mjs';
import {waterCuts,boundary} from './waterways.mjs';
import {poolCut,sluiceDrop} from './ib-pools.mjs';
import {shadows92} from './daylight.mjs';
import {entryShader} from './compile86.mjs';
import {depthSurface} from './depth105.mjs';
import {reflectBindings} from './warm105.mjs';
import {arrivalPrograms,palettePrograms,pavingPrograms} from './palette105.mjs';
import {art} from './public-assets.mjs';
import * as T from 'three';

// Built from the same source as the Godot material. Both clients use campus
// metres, unencoded data fields and display-referred sRGB finish colours.
const shared=`// Texture-free campus material field. All variation is evaluated from world
// or local metres, so Web and Godot share the same result without bitmap art.
float hash56(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
}
uniform sampler2D field92;
float noise56(vec2 p){
    vec2 f=fract(p);
    return textureLod(field92,(floor(p)+f*f*(3.-2.*f)+.5)/512.,0.).r;
}
float fbm56(vec2 p){
    float v=0.,a=.53;
    mat2 turn=mat2(vec2(1.67,1.21),vec2(-1.21,1.67));
    // Keep the same four iterations on every target. On Metal, a dynamic
    // bound avoids expanding every invocation in the large surface program.
    #ifdef DKU_DETAIL_OCTAVES
    for(int i=0;i<DKU_DETAIL_OCTAVES;i++){
    #else
    for(int i=0;i<4;i++){
    #endif
        v+=a*noise56(p);
        p=turn*p+vec2(7.13,3.71);
        a*=.47;
    }
    return v/.995;
}
vec3 field56(vec2 p){
    return vec3(fbm56(p),fbm56(p+vec2(19.17,-7.31)),fbm56(p+vec2(-11.41,23.53)));
}
vec4 proceduralTexture56(vec2 p){
    return vec4(field56(p),1.);
}
vec4 proceduralFetch56(ivec2 p){
    return proceduralTexture56(vec2(p)*.0069444444);
}

// Estuary field, stored north to south. One pixel represents 1/3 metre.
// R roofs, G trees, B water coverage with a shallow shelf at the bank.
vec3 bank28(vec2 xz,float lod){
    return textureLod(relief57,xz*vec2(3./2560.,3./1920.)+.5,lod).rgb;
}
vec3 mist28(vec3 c,float d){
    float humidity=cloud28.w;
    float highFog=humidity*humidity;
    // Keep crisp roof lines at a distance on clear days. Actual fog still rolls in.
    float air32=mix(.54,1.,smoothstep(.39,.85,humidity));
    float veil=1.-exp(-max(0.,d-3.)*(.0003+.0037*humidity+.020*highFog)*air32);
    vec3 haze=mix(rim28.xyz,vec3(.83,.882,.896),.51*humidity*(1.-cap28.w));
    veil=max(veil,.075*smoothstep(70.,254.,d));
    haze=mix(haze,vec3(.571,.724,.853),.57*(1.-cap28.w)*(1.-rim28.w));
    float dawn=(1.-smoothstep(.24,.58,sun28.y))*(1.-cap28.w)*(1.-humidity);
    haze=mix(haze,vec3(.861,.752,.601),dawn*.53);
    return mix(c,haze,veil);
}
float segment28(vec2 p,vec2 a,vec2 b,float w){
    vec2 v=b-a;
    float q=clamp(dot(p-a,v)/max(.00001,dot(v,v)),.0,1.);
    return 1.-smoothstep(w*.48,w+.047,length(p-a-v*q));
}
// A segmented projection of the silhouette follows the avatar, including
// split feet, turns and the vertical displacement of a jump.
float runner28(vec3 pos,vec3 sun){
    vec2 p=pos.xz-campus_eye26.xz;
    if(dot(p,p)>50.)return 0.;
    vec2 slope=-sun.xz/max(.405,sun.y);
    p-=slope*max(.0,campus_eye26.y-.94-pos.y);
    vec2 stepDir=vec2(sin(walk28.y),cos(walk28.y));
    vec2 shoulder=stepDir.yx*vec2(1.,-1.);
    vec2 stride=stepDir*sin(walk28.x*6.2831853)*walk28.z;
    vec2 leg=.105*shoulder+.24*stride;
    vec2 hand=.293*shoulder-.187*stride;
    float h=segment28(p,slope*1.52,slope*1.64,.157);
    h=max(h,segment28(p,slope*.79,slope*1.32,.211));
    for(int i=0;i<2;i++){
        float sign28=float(i)*2.-1.;
        h=max(h,segment28(p,leg*sign28,slope*.83+.076*sign28*shoulder,.104));
        h=max(h,segment28(p,slope*.92+sign28*hand,slope*1.31+sign28*.187*shoulder,.085));
    }
    return h/(1.+.62*walk28.w);
}
// Compact equirectangular proxies. RGB is the visible material without
// direct light, alpha encodes distance. The weather supplies the open sky.
uniform highp sampler2DArray surrounding92;
uniform vec3 anchors92[18];
uniform float parallax92;
vec2 lookup92(vec3 r){
    return vec2(.5+.1591549431*atan(r.x+.000001,-r.z),
                .5-.3183098862*asin(clamp(r.y,-1.,1.)));
}
vec3 localReflection92(vec3 p,vec3 r,int index,float rough,vec3 sky){
    if(parallax92<.01 || index<0 || r.y>.964)return sky;
    if(index==13){
        // Parallax-correct the arcade and red bay using the depth left by
        // each individual piece of glass and stone. No colour is attached
        // to the receiving building. The returns disappear at grazing angles.
        if(r.z>=-.229)return sky;
        vec3 center=anchors92[13];
        vec2 unit=vec2(1./180.,-1./34.);
        vec2 dir=r.xy/r.z;
        vec2 uv=.5+(p.xy+dir*(center.z-p.z)-center.xy)*unit;
        if(any(lessThan(uv,vec2(.003)))||any(greaterThan(uv,vec2(.997))))return sky;
        vec4 first=textureLod(surrounding92,vec3(uv,13.),.25);
        if(first.a<.01)return sky;
        float delta=-54.-first.a*(255./7.)-center.z;
        vec2 uv2=clamp(uv+unit*dir*delta,vec2(.002),vec2(.998));
        vec4 second=textureLod(surrounding92,vec3(uv2,13.),rough);
        vec2 margin=min(uv,1.-uv);
        float fade=smoothstep(.01,.051,min(margin.x,margin.y))*
            smoothstep(.0,.245,second.a)*smoothstep(.24,.56,-r.z);
        vec3 sunlit=second.rgb*(1.356+.425*max(0.,sun28.z)-.311*cloud28.x);
        return mix(sky,sunlit,fade*.932);
    }
    vec3 offset=p-anchors92[index];
    float radius=length(offset);
    float z0=index<3?33.:(index==5?12.:54.);
    float projected=dot(offset,r);
    vec3 first=normalize(r*max(1.,z0-projected)+offset);
    vec4 m=textureLod(surrounding92,vec3(lookup92(first),float(index)),rough);
    if(m.a<.003)return sky;
    float depth=18.*m.a/max(.02,1.-m.a);
    // Solve the intersection with the radial depth shell. Avoid a parallax
    // jump to the back of a façade at a grazing angle.
    float remain=depth*depth-radius*radius+projected*projected;
    if(remain>0. && depth>radius*.8){
        float span=sqrt(remain)-projected;
        if(span>1.){
            vec3 refined=normalize(offset+r*span);
            vec4 b=textureLod(surrounding92,vec3(lookup92(refined),float(index)),rough);
            m=mix(m,b,.81*(1.-smoothstep(.17,.37,abs(m.a-b.a))));
        }
    }
    float strength=smoothstep(.002,.092,m.a);
    vec3 col=m.rgb;
    float plant=smoothstep(.012,.067,col.g-col.r)*smoothstep(.017,.112,col.g-col.b);
    if(era28.y==2.)col=mix(col,col*vec3(1.647,.883,.619),plant*.87);
    if(era28.y==3.)col=mix(col,vec3(dot(col,vec3(.36,.57,.07)))*vec3(1.07,.927,.776),plant*.68);
    col*=mix(vec3(1.),vec3(1.086,.948,.756),max(rim28.w,1.-smoothstep(.232,.542,sun28.y))*(1.-cloud28.x));
    col=mix(col,rim28.rgb,min(.51,.143*cloud28.x+.007*depth*cloud28.w+.058*smoothstep(45.,112.,depth)));
    return mix(sky,col,strength*.93);
}

// DKU_SURROUND_END
// End of weather and stride helpers
float shade28(vec3 pos,vec3 light){
    // Sample a widening cone along the sun vector. No shadow render pass.
    float occ=0.;
    float green=0.;
    for(int j=0;j<probeCounts28.x;j++){
        float k=float(j);
        float t=.52+.542*k+.109*k*k+.020*k*k*k;
        vec2 ht=bank28(pos.xz+light.xz*t,min(3.8,t*.134)).rg*32.;
        float height=pos.y+t*light.y;
        occ=max(occ,smoothstep(.04,.7+t*.125,ht.r-height));
        green=max(green,smoothstep(.06,.61+t*.082,ht.g-height)*smoothstep(.42,2.4,t));
        if(t>7.6 && (height>32. || occ>.99))break;
    }
    if(green>.015){
        float ref=proceduralTexture56(pos.xz*.056+vec2(.0017,.0009)*era28.x*min(era28.w,1.)).g;
        green*=mix(.44,.98,smoothstep(.269,.791,ref));
        green*=era28.y==3.?.43:.92;
    }
    return max(occ,green);
}
float ripple28(vec2 p){
    vec2 cell=floor(p);
    vec2 j=fract((cell.xy*13.45+cell.yx*37.431)*vec2(.2367,.4585));
    float age=fract(era28.x*1.237+dot(j,vec2(2.19,1.1)));
    float r=length(fract(p)-(.28+.44*j));
    float front=r-.275*age;
    return (1.-age)*(1.-smoothstep(.009,.036,abs(front))-.56*(1.-smoothstep(.0,.021,abs(front+.045))));
}
// Approximate the skyline behind the camera from mapped heights, with
// a softer reflection for distant objects and a simpler eco fallback.
vec3 mirror28(vec3 pos,vec3 ray,vec3 sun,float wave){
    vec3 ref=mix(rim28.rgb,cap28.rgb,smoothstep(.0,.66,ray.y));
    float grey=cloud28.x;
    ref=mix(ref,vec3(.707,.776,.807)*(1.-cap28.w*.66),grey*.69);
    float shine=clamp(dot(sun,ray),0.,1.);
    if(era28.z==0. && ray.y<.79){
        // Refine the first intersection with the height field at full
        // resolution. Snapping the hit to a coarse march step made each
        // window turn into an oversized stripe when walking by the lake.
        float last45=0.;
        for(int j=0;j<probeCounts28.y;j++){
            float k=float(j);
            float t=1.07+k*.652+k*k*.29;
            vec3 v=pos+ray*t;
            vec2 ht=bank28(v.xz,min(2.35,t*.033)).rg*32.;
            if(max(ht.r,ht.g)>v.y+.07){
                for(int j45=0;j45<4;j45++){
                    float mid45=(t+last45)*.5;
                    vec3 m45=pos+ray*mid45;
                    vec2 u45=bank28(m45.xz,.24).rg*32.;
                    if(max(u45.r,u45.g)>m45.y+.07)t=mid45;
                    else last45=mid45;
                }
                v=pos+ray*t;
                ht=bank28(v.xz,.21).rg*32.;
                float night45=cap28.w;
                float cell45=(v.x+v.z)/2.52;
                float y45=(v.y-.31)*.254;
                float bay45=abs(fract(cell45)-.5);
                float rand45=fract(sin(floor(cell45)*31.556+floor(y45)*77.3)*177.3);
                float pane45=(1.-smoothstep(.324,.414,bay45))*smoothstep(.086,.166,fract(y45));
                float jamb45=smoothstep(.127,.193,bay45);
                vec3 stone45=mix(vec3(.475,.518,.505),vec3(.798,.798,.744),smoothstep(1.,14.,v.y));
                vec3 glass45=mix(vec3(.224,.306,.321),vec3(.368,.466,.537),rand45);
                glass45*=.85+.15*jamb45;
                vec3 glow45=vec3(.961,.698,.376)*smoothstep(.53,.83,rand45);
                vec3 building=mix(stone45,glass45,pane45);
                building*=.75+.25*smoothstep(.1,3.4,v.y);
                building=mix(building,vec3(.136,.209,.258)+glow45*pane45,night45);
                vec3 trees=era28.y==2.?vec3(.45,.331,.156):vec3(.157,.267,.186);
                trees*=1.-.56*night45;
                vec3 item=ht.r>v.y?building:trees+wave*.061;
                ref=mix(ref,item,.921-.0048*t);
                shine*=.32;
                break;
            }
            last45=t;
            if(v.y>32.)break;
        }
    }
    // Dynamic resolution should never erase the entire skyline. On a slow
    // device use five coarse probes and the same analytical bridge / eaves.
    if(era28.z>0. && ray.y<.79){
        for(int sample45=0;sample45<probeCounts28.z;sample45++){
            float k45=float(sample45);
            float reach45=2.75+k45*(2.85+2.4*k45);
            vec3 hit45=pos+ray*reach45;
            vec2 h45=bank28(hit45.xz,1.43).rg*32.;
            if(max(h45.x,h45.y)>hit45.y+.08){
                vec3 tree45=era28.y==2.?vec3(.412,.306,.157):vec3(.166,.301,.228);
                float strip45=.5+.5*cos(2.76*(hit45.x+hit45.z));
                vec3 stone45=mix(vec3(.339,.411,.445),vec3(.693,.694,.62),strip45);
                vec3 item45=h45.x>hit45.y?stone45:tree45;
                ref=mix(ref,item45*(1.-.645*cap28.w)+wave*.052,.812-.0049*reach45);
                shine*=.4;
                break;
            }
        }
    }
    float glint=.29*pow(shine,29.)+1.35*pow(shine,426.);
    return ref+mix(vec3(1.,.777,.416),vec3(.729,.877,1.),cap28.w)*glint*(1.-.89*grey);
}
// Keep a pair inside each occupied eddy. The mask fades towards both the
// shoreline and deep water. These marks sit under the existing reflection.
vec3 carp31(vec3 water,vec2 q,float t,float coverage){
    vec2 cell=floor(q*.16);
    float key=fract(dot(fract(cell*vec2(.1031,.1837)),vec2(19.17,7.42)));
    if(key<.38)return water;
    vec2 local=(fract(q*.16)-.5)*6.25;
    float radius=length(local);
    if(radius>2.3 || radius<.36)return water;
    for(int i=0;i<2;i++){
        float index=float(i);
        float theta=6.283*key+t*(.245+.085*key)-index*.61;
        vec2 normal=vec2(cos(theta),sin(theta));
        vec2 tangent=vec2(-normal.y,normal.x);
        float ring=1.68-.51*index+.094*sin(theta*3.);
        vec2 f=vec2(dot(local,tangent),dot(local,normal)-ring);
        if(abs(f.x)>.48 || abs(f.y)>.26)continue;
        f.y+=.063*sin(7.*t+f.x*8.)*(1.-smoothstep(-.4,.03,f.x));
        float body=1.-smoothstep(.77,1.07,length(f*vec2(3.7,10.2)));
        float tail=(1.-smoothstep(.06,.115,abs(f.x+.30)))*(1.-smoothstep(.02,.087,abs(f.y)+.52*(f.x+.30)));
        float patch31=smoothstep(.38,.62,.5+.5*sin(f.x*22.+f.y*13.+key*12.));
        vec3 scales=mix(vec3(.998,.302,.079),vec3(1.,.856,.559),patch31*(.47+.49*index));
        water=mix(water,scales,coverage*max(body,tail*.72));
    }
    return water;
}
// Intersect a reflected ray with the two visible faces of the pavilion.
 // This resolves its scallops more finely than the height atlas, without
 // another camera pass, depth buffer or a full-screen reflection texture.
vec3 arcade32(vec3 ref,vec3 p,vec3 ray){
    vec2 q=p.xz-vec2(-200.09,-15.78);
    // The recessed loggia sees the pavilion from just over 70 m.
    // Keep the water's shorter ray budget for low-height samples.
    float horizon32=p.y>.42 && p.z>51. && p.z<57.?86.:61.;
    if(era28.z<0. || dot(q,q)>(horizon32>62.?8500.:4400.) || ray.y>.90)return ref;
    vec2 safe=vec2(ray.x<0.?-1.:1.,ray.z<0.?-1.:1.)*max(vec2(.0001),abs(ray.xz));
    // Reflected rays can meet the projecting eave before the glazing.
    vec2 eave44=vec2(11.657,7.362);
    vec2 shell44=(-sign(safe)*eave44-q)/safe;
    float near44=max(shell44.x,shell44.y);
    vec2 edge44=q+near44*ray.xz;
    float scallop44=abs(fract(edge44.x/5.786)-.5)*2.;
    float roof44=4.648+1.227*scallop44*scallop44;
    float high44=p.y+near44*ray.y;
    float night=cap28.w;
    float dusk44=rim28.w*(1.-night);
    // The broken north reed strip (O29) occludes only rays that meet
    // it below the bridge edge. Keep the far side and west approach open.
    if(q.y< -11.14 && ray.y>.001 && safe.y>.013){
        float at79=(-11.206-q.y)/safe.y;
        float along79=q.x+at79*ray.x;
        float h79=p.y+at79*ray.y;
        if(at79>0. && at79<near44 && along79> -9.49 && along79<10.61 && h79<1.32){
            float edge79=.745+.119*sin(2.53*along79)+.142*sin(along79*28.6);
            float seed79=.5+.5*sin(91.*along79+2.85*h79);
            float wet79=1.-smoothstep(edge79-.165,edge79+.143,h79);
            vec3 reed79=mix(vec3(.105,.166,.071),vec3(.313,.302,.153),seed79);
            if(wet79>.07)return mix(ref,reed79*(1.-night*.75),wet79*.756);
        }
    }
    vec3 trim=mix(vec3(.59,.614,.614),vec3(.494,.424,.361),dusk44);
    trim=mix(trim,vec3(.94,.659,.324),night);
    if(near44>.001 && near44<horizon32 && all(lessThan(abs(edge44),eave44+vec2(.012)))){
        bool short44=shell44.x>shell44.y;
        float low44=short44?5.04:roof44-.264;
        float top44=short44?6.248:roof44+.441;
        if(high44>low44 && high44<=top44){
            vec3 zinc44=vec3(.091,.111,.12)*(1.-.64*night);
            // Ray height on the folded hem, not a stripe on the water.
            if(!short44)zinc44+=night*vec3(1.37,.936,.435)*
                (1.-smoothstep(.054,.183,abs(high44-roof44-.044)));
            return mix(ref,mix(zinc44,trim,.16*(1.-smoothstep(.0,.107,high44-low44))),.94);
        }
    }
    // Project the white fork and cross-tie first. The recessed glass
    // meets a different plane and is divided into four panels at the ends.
    vec2 side=vec2(10.527,5.922);
    vec2 entry=(-sign(safe)*side-q)/safe;
    float t=max(entry.x,entry.y);
    if(t<.001 || t>horizon32)return ref;
    vec2 hit=q+ray.xz*t;
    bool end33=entry.x>entry.y;
    float frame=.0;
    if(!end33){
        float postT=(-sign(safe.y)*6.512-q.y)/safe.y;
        float crossX=q.x+postT*ray.x;
        float h=p.y+ray.y*postT;
        if(abs(crossX)<11.575 && h>.53 && h<5.852){
            float cell=abs(fract(crossX/5.786)-.5)*2.;
            float branch=pow(clamp((h-.79)/4.98,.0,1.),2.55);
            float rib=1.-smoothstep(.041,.086,abs(cell-branch));
            float fork=1.-smoothstep(.067,.14,abs(h-4.39-1.572*cell*cell));
            frame=max(rib,fork*(1.-smoothstep(.32,.402,cell)));
        }
    }
    if(any(greaterThan(abs(hit),side+vec2(.01))))return mix(ref,trim,.84*frame);
    float up=p.y+ray.y*t;
    float valley=abs(fract(hit.x/5.786)-.5)*2.;
    float y=end33?5.15:4.648+1.227*valley*valley;
    if(up>y)return mix(ref,trim,.84*frame);
    vec3 panes=mix(vec3(.084,.103,.116),vec3(.152,.189,.204),smoothstep(.64,4.7,up));
    if(end33){
        float bar=abs(fract(hit.y/2.961+.5)-.5)*2.961;
        frame=max(1.-smoothstep(.042,.126,bar),1.-smoothstep(.062,.144,abs(up-3.717)));
    }else{
        float centre=(1.-valley)*2.893;
        float stile=abs(fract(centre/.867+.5)-.5);
        float transom=min(abs(up-2.877),min(abs(up-3.709),abs(up-4.447)));
        float mull=max(1.-smoothstep(.018,.09,stile),1.-smoothstep(.028,.062,transom));
        panes*=1.-.225*mull;
        // O30. Use the same light levels in the reflected door grid.
        float opening79=smoothstep(.54,.62,up)*(1.-smoothstep(4.42,4.68,up));
        opening79*=1.-smoothstep(2.145,2.541,centre+.441*max(0.,up-2.845));
        panes+=night*vec3(.362,.247,.117)*mull*opening79;
    }
    panes+=vec3(.127,.069,.024)*dusk44;
    float u71=end33?hit.y:hit.x;
    float rail71=min(abs(up-2.877),abs(up-3.709));
    float spill71=.201+.096*cos(u71*1.086)+.285*exp(-rail71*4.4)+.39*exp(-abs(up-.67)*3.6);
    panes+=vec3(1.,.676,.327)*night*spill71*(.83+.17*cos(u71*7.241));
    trim+=vec3(.29,.194,.105)*night*exp(-abs(up-.73)*1.91);
    panes*=.39+.61*smoothstep(.271,.54,up);
    return mix(ref,mix(panes,trim,frame),.942-.0012*t);
}
// Intersect rays with the two timber rail planes and the shape of the
// arched deck. The handrails and posts use the same stations as creek45.
vec3 bridge45(vec3 c,vec2 pos45,vec3 ray45,float level45){
    vec2 offset45=pos45-vec2(-327.46,98.33);
    vec2 ex45=vec2(.981879,-.189502);
    vec2 ez45=vec2(.189502,.981879);
    vec2 p45=vec2(dot(offset45,ex45),dot(offset45,ez45));
    vec2 d45=vec2(dot(ray45.xz,ex45),dot(ray45.xz,ez45));
    vec3 timber45=vec3(.274,.156,.097)*(1.-.62*cap28.w);
    float dark45=1.-smoothstep(1.13,3.25,abs(p45.y));
    c*=1.-dark45*.457;
    if(p45.y*d45.y>=0. || abs(d45.y)<.003)return c;
    for(int i45=0;i45<2;i45++){
        float dist45=(sign(p45.y)*(float(i45)*2.-1.)*1.012-p45.y)/d45.y;
        float along45=abs(p45.x+dist45*d45.x);
        if(dist45<=.0 || along45>6.413)continue;
        float h45=dist45*ray45.y+level45;
        float x45=along45/6.32;
        float deck45=.148+1.078*max(0.,1.-x45*x45);
        float f45=h45-deck45;
        float jitter45=.009+.0036*dist45;
        float joist45=abs(fract(along45/1.58+.5)-.5)*1.58;
        float pillar45=(1.-smoothstep(.061,.077+jitter45,joist45))*
            (1.-smoothstep(1.136,1.193+jitter45,f45))*smoothstep(-.263,-.127,f45);
        float trim45=length(vec2(joist45,f45-1.219));
        pillar45=max(pillar45,1.-smoothstep(.077,.084+jitter45,trim45));
        float bar45=1.-smoothstep(.031,.049+jitter45,min(abs(f45-1.021),abs(f45-.543)));
        float fascia45=1.-smoothstep(.121,.151+jitter45,abs(f45+.144));
        float bearer45=step(4.613,along45)*(1.-smoothstep(.081,.107+jitter45,joist45))*
                       (1.-smoothstep(-.174,-.094,f45));
        float keep45=max(max(fascia45,pillar45),max(bar45,bearer45));
        // Narrow strip of reflected sky between the underside and the water.
        float opening=(1.-smoothstep(-.356,-.204,f45))*max(0.,1.-x45*x45);
        c+=vec3(.114,.145,.154)*opening*(1.-cap28.w);
        c=mix(c,timber45*(.49+.38*smoothstep(-.224,.067,f45)),keep45*.922);
    }
    return c;
}
// Transform a short patch of water into each bird's moving frame, matching
// fauna28, the instance transform and reduced motion. The other basins exit
// before any wave work. No screen-space buffer or additional drawing pass.
vec3 wake45(vec3 colour,vec2 q,float px,float t,float wobble){
    vec3 flock=vec3(-197.,10.,1.10);
    if(q.y>60.) flock=vec3(-160.,95.4,1.);
    else if(q.y< -46.)flock=vec3(-193.,-57.,1.79);
    else if(q.y< -18.)flock=vec3(-187.5,-37.,.2);
    else if(q.y<7.)flock=vec3(-190.,4.,2.84);
    bool roaming=flock.y== -37. && era28.w>=.01;
    float turn=t*.063;
    if(roaming)flock.xy+=vec2(6.383*cos(turn),2.438*sin(turn));
    if(abs(q.x-flock.x+.84)>3.1 || abs(q.y-flock.y-.32)>2.9)return colour;
    vec2 trace=vec2(0.);
    for(int i45=0;i45<3;i45++){
        vec2 root45=flock.xy+(i45==0?vec2(.0):(i45==1?vec2(-.816,.834):vec2(-1.687,-.253)));
        float sc45=i45==0?.781:(i45==1?.626:.594);
        float theta45=flock.z+(i45==0?.0:(i45==1?.217:-.147));
        float arc45=era28.w<.01?.0:t*.297+dot(root45,vec2(.583,.912))*.053;
        float angle45=roaming?atan(6.383*sin(turn),2.438*cos(turn)):arc45-theta45;
        vec2 ux45=vec2(cos(angle45),sin(angle45));
        vec2 rel45=(q-root45)/sc45;
        vec2 local45=vec2(dot(ux45,rel45),dot(vec2(-ux45.y,ux45.x),rel45));
        if(era28.w>=.01 && !roaming)local45.x-=.866;
        float across=abs(local45.x);
        float back=-local45.y;
        float rim45=length(local45*vec2(1.,.56));
        trace.x=max(trace.x,1.-smoothstep(.137,.307,rim45));
        float fan=clamp(back,.0,1.4);
        float phase45=across-.187-.251*fan-.064*fan*fan;
        float wave45=sin(phase45*58.+2.03*wobble-1.15*t);
        float trail45=1.-smoothstep(.0,.17,abs(phase45));
        trail45*=smoothstep(-.35,.08,back)*(1.-smoothstep(.23,1.29,back));
        float brow45=1.-smoothstep(.0,.029+px,abs(rim45-.196));
        trace.y+=trail45*wave45*.125+brow45*.078;
    }
    return colour*(1.-.62*trace.x)+vec3(.88,.97,.93)*trace.y*(1.-.79*cap28.w);
}
// Falloff from a raft perimeter in its local frame. The broken lower
// silhouette of the planting is intentionally much softer than the rim.
vec3 sedge45(vec3 water,vec2 q,vec3 ray,vec2 at,float angle,float k,float noise45){
    vec2 axis=vec2(cos(angle),-sin(angle));
    vec2 delta=q-at;
    vec2 d=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)))/k;
    vec2 edge=abs(d)-vec2(.891,1.591);
    float gap=length(max(vec2(0.),edge));
    float ao=1.-smoothstep(.012,.39,gap);
    float facing=dot(delta,ray.xz);
    float scale45=ray.y*gap;
    float blade=1.-smoothstep(.186,.489,scale45+.24*noise45);
    blade*=smoothstep(.0,.402,-facing)*(1.-smoothstep(.0,2.91,gap));
    vec3 reed=vec3(.263,.345,.132)+noise45*.141;
    float plank=1.-smoothstep(.054,.134,scale45);
    reed=mix(reed,vec3(.359,.226,.119),plank);
    return mix(water,reed*(1.-.69*cap28.w),.62*blade)*(1.-.392*ao);
}
vec3 water28(vec3 p,float depth,float px){
    float t=era28.x;
    vec2 q=p.xz;
    vec3 sun=normalize(sun28.xyz);
    vec3 eyeRay=normalize(p-eye28.xyz);
    if(eye28.w<.5)eyeRay=vec3(0.,-.94,-.34);
    float fade=1.-smoothstep(.037,.222,px);
    vec3 a=proceduralTexture56(q*vec2(.032,.097)+vec2(.011,-.012)*t).rgb-.5;
    vec3 b=proceduralTexture56(q.yx*vec2(.057,.018)+vec2(.008,.006)*t).rgb-.5;
    float swell=sin(3.6*q.y+1.41*q.x+5.9*a.r+1.31*t);
    float rain=0.;
    if(cloud28.y>.04 && era28.z==0. && fade>.025)rain=cloud28.y*fade*ripple28(q*1.85);
    vec2 grad=vec2(a.g+.51*b.b,b.g+.6*a.b+.17*swell+rain);
    // Short wind ripples ride on the broader, nearly still basin.
    // Reduce slopes at the horizon to keep the opposite eave continuous.
    float rip45=sin(q.y*17.22+q.x*2.91+b.b*7.41+t*2.114);
    float wind45=.428+.572*smoothstep(-.32,.21,a.r-b.r);
    float horizon45=smoothstep(.014,.22,abs(eyeRay.y));
    grad*=mix(.009,.021,horizon45)+.047*cloud28.y;
    grad+=vec2(.0016*rip45,.0035*rip45+rain*.042)*wind45*fade;
    if(q.x< -280. && q.y>8.){
        grad*=1.19;
        grad+=vec2(.006,.004)*sin(q.x*9.12+q.y*7.03+t*1.962+a.r*3.8)*fade;
    }
    float lee64=1.-smoothstep(17.,43.,length(q+vec2(200.09,15.78)));
    grad*=1.-.873*lee64*(1.-cloud28.y);
    float breeze69=smoothstep(.25,.79,.48+.51*sin(t*.161+.42*q.x+.097*q.y)+.36*b.g);
    float wind69=lee64*breeze69*min(1.,era28.w)*fade;
    float chop69=sin(q.y*32.7+q.x*5.8+t*2.14+8.2*a.b+2.14*sin(q.x*2.49+t*.53));
    grad+=vec2(.00043,.00278)*wind69*chop69;
    vec2 delta=q-touch33.xy;
    float ring=length(delta)-touch33.z*2.61;
    float touch=(1.-smoothstep(1.84,3.5,touch33.z))*exp(-abs(ring+.223)*3.3)*sin(ring*21.);
    grad+=delta/max(.006,length(delta))*touch*.088;
    grad.y+=.0032*(1.-.78*lee64)*sin(q.y*13.+q.x*2.53+sin(q.x*1.72+t*1.33)+t*2.5)*fade;
    bool covered69=q.x>125.16 && q.x<130.08 && q.y> -30.1 && q.y< -11.19;
    if(covered69)grad*=.039+.286*cloud28.y;
    vec3 ray=reflect(eyeRay,normalize(vec3(grad.x,1.,grad.y)));
    ray.y=abs(ray.y);
    float shelf=1.-smoothstep(.53,.947,depth);
    float fresnel=.29+.59*pow(1.-abs(eyeRay.y),2.68);
    vec3 base=mix(vec3(.086,.175,.158),vec3(.248,.308,.231),shelf)*(1.-.61*cap28.w);
    base+=vec3(.041,.061,.041)*(a.r+b.r);
    if(era28.z==0. && depthJade<25. && px<.084 && depth>.59 && depth<.99){
        float shoal=smoothstep(.59,.68,depth)*(1.-smoothstep(.85,.99,depth));
        shoal*=1.-smoothstep(15.,25.,depthJade);
        shoal*=(1.-smoothstep(.032,.084,px))*(1.-.71*cloud28.y)*(1.-.76*cap28.w);
        base=carp31(base,q+grad*.45,t,shoal*.83);
    }
    vec3 ref=mirror28(p,ray,sun,a.r+b.r);
    if(covered69){
        // 074. The nearest reflected ray hits the soffit, the short
        // limestone return or the glazed passage. Honour both open ends.
        float wall=(ray.x>.0?129.587-q.x:119.59-q.x)/(ray.x+1.e-6);
        float ceiling=(10.24-p.y)/max(.001,ray.y);
        vec3 hit=p+ray*min(wall,ceiling);
        float gap=abs(mod(hit.y+.368,.736)-.368);
        float seam=1.-smoothstep(.005,.017+px,gap);
        vec3 reflected=vec3(.615,.604,.568)*(1.-.37*seam);
        bool stone=ray.x>0. && hit.z< -18.14 && hit.z> -26.237;
        if(!stone){
            float post=abs(mod(hit.z+14.243,1.307)-.6535);
            reflected=mix(vec3(.134,.171,.184),vec3(.38,.42,.421),1.-smoothstep(.024,.064+px,post));
        }
        if(ceiling<wall){
            vec2 cell=abs(fract((hit.xz-vec2(119.43,-25.23))/vec2(1.046,1.37625)+.5)-.5);
            float panel=smoothstep(.003,.016+px,min(cell.x,cell.y));
            reflected=vec3(.516,.527,.513)*(.77+.23*panel);
        }
        if(hit.z> -25.34 && hit.z< -14.11)
            ref=mix(ref,reflected*(1.-.78*cap28.w),.841);
        base=vec3(.082,.101,.108)*(1.-.63*cap28.w);
        fresnel=.384+.482*fresnel;
    }
    // The painted horizon lacks the new V48 returns. Analytically meet
    // the three waterfront planes with the same perturbed reflection ray.
    if(q.x< -150. && q.x> -237. && q.y> -19.6 && q.y<84.57){
        float ds48=ray.x-.222*ray.z;
        float dw48=(-242.39+.222*q.y-q.x)/min(ds48,-.0001);
        float dn48=(54.18-q.y)/max(ray.z,.0001);
        float de48=(-186.17-q.x)/min(ray.x,-.0001);
        float z48=q.y+dw48*ray.z;
        float x48=q.x+dn48*ray.x;
        float e48=q.y+de48*ray.z;
        if(ds48>-.01 || z48< -19.75 || z48>54.18 || dw48<0.)dw48=999.;
        if(ray.z<.01 || x48< -230.41 || x48> -186.17 || dn48<0.)dn48=999.;
        if(ray.x>-.01 || e48<54.18 || e48>84.15 || de48<0.)de48=999.;
        float walk48=min(de48,min(dw48,dn48));
        float y48=ray.y*walk48;
        if(walk48<88. && y48<15.91){
            bool east48=de48==walk48;
            float u48=east48?e48:(dn48==walk48?x48:z48);
            float bay48=abs(fract((u48-11.8)/4.639)-.5);
            float stone48=smoothstep(.239,.397,bay48);
            float lip48=abs(fract((y48-4.701)/3.561+.5)-.5);
            float bar48=1.-smoothstep(.027,.062,lip48);
            if(y48<4.48)stone48*=.33;
            if((east48 && abs(e48-73.906)<6.291) ||
               (dw48==walk48 && abs(z48+15.12)<3.82)){
                stone48=.031;
                bar48*=.246;
            }
            vec3 light48=mix(vec3(.138,.189,.212),vec3(.427,.461,.443),smoothstep(3.,14.,y48));
            vec3 mirror48=mix(light48,vec3(.681,.661,.594),max(stone48,bar48));
            mirror48=mix(mirror48,vec3(.166,.195,.143),1.-smoothstep(1.13,1.55,y48));
            mirror48*=1.-.873*cap28.w;
            mirror48+=vec3(.238,.135,.053)*(1.-stone48)*cap28.w;
            float cutoff48=smoothstep(.17,.95,y48)*(1.-smoothstep(14.8,15.91,y48));
            ref=mix(ref,mirror48,.649*cutoff48*(1.-smoothstep(58.,88.,walk48)));
        }
        float edge48=min(abs(q.x+177.435),abs(q.y-46.615));
        if(q.y>47.6 && q.x> -177.435)base*=.744+.256*smoothstep(.1,1.63,edge48);
    }
    // Small capillary waves break up the reflection at grazing angles.
    if(q.x< -133. && abs(q.y+15.78)<70.){
        vec3 soft=reflect(eyeRay,normalize(vec3(grad.x*.319,1.,grad.y*.319)));
        soft.y=abs(soft.y);
        ref=arcade32(ref,p,soft);
        float shade=1.-smoothstep(8.,16.,length((q+vec2(200.09,15.78))*vec2(.65,1.)));
        base*=1.-.47*shade;
    }
    // Resolve reflections of low edges, which the roof-height field cannot
    // encode. Perspective projection uses the same metres as the mesh.
    if(q.x< -130. && q.x> -276. && q.y< -23. && q.y> -86.5){
        float vz45=(ray.z<0.?-1.:1.)*max(abs(ray.z),.0001);
        float z45=ray.z<0.?-79.85:-26.492;
        float delta45=(z45-q.y)/vz45;
        float hit45=q.x+delta45*ray.x;
        float h45=delta45*ray.y;
        bool finger45=ray.z<0. && ((hit45> -267.4 && hit45< -237.7)||(hit45> -183.05 && hit45< -152.15));
        bool edge45=ray.z>0. && hit45> -238. && hit45< -169.;
        if(delta45>0. && (finger45 || edge45)){
            float cover45=1.-smoothstep(.058,.17,h45);
            vec3 wood45=vec3(.14,.135,.104);
            if(edge45){
                float ramp=clamp(min((hit45+226.90)/12.2,(-173.7-hit45)/12.2),.0,1.);
                float above=h45-(.042+.492*ramp);
                float gap45=smoothstep(.176,.207,above)*(1.-smoothstep(.273,.36,above));
                float beam45=smoothstep(-.284,-.179,above)*(1.-smoothstep(.0,.074,above));
                cover45=max(beam45,gap45);
                wood45=mix(vec3(.117,.124,.123),vec3(.359,.371,.36),gap45);
            }
            ref=mix(ref,wood45*(1.-.65*cap28.w),.82*cover45);
        }
        float dist45=abs(q.x+211.45)-1.51;
        if(q.y< -26.48 && dist45>0.){
            float decay45=1.-smoothstep(.0,1.035,dist45);
            ref*=1.-.21*decay45;
            base*=1.-.54*decay45;
        }
    }
    // This little rill has a real wall on all four sides. Intersect the
    // reflected ray with its coping before falling back to distant sky.
    if(abs(q.x+314.)<12.45 && abs(q.y+68.37)<4.23 && abs(p.y-.433)<.02){
        vec2 u53=q+vec2(314.,68.37);
        vec2 run53=(vec2(12.40,4.20)-u53*sign(ray.xz))/max(vec2(.0001),abs(ray.xz));
        float hit53=min(run53.x,run53.y);
        float y53=hit53*ray.y;
        float ed53=min(12.40-abs(u53.x),4.20-abs(u53.y));
        float w53=sin(ed53*41.-t*2.3+2.51*a.r)*fade;
        // Shallow stone inlay: almost flush to the coping.
        vec3 wall53=mix(vec3(.167,.156,.123),vec3(.382,.379,.333),smoothstep(.0,.061,y53));
        ref=mix(wall53*(1.-.74*cap28.w),ref,smoothstep(.013,.058,y53));
        base=mix(vec3(.075,.071,.055),vec3(.162,.152,.115),.45+.13*w53)*(1.-.74*cap28.w);
        fresnel=.21+.34*fresnel;
    }
    float bridge67=(1.-smoothstep(2.24,3.476,abs(q.y+23.953)))*
                    (1.-smoothstep(37.9,40.12,abs(q.x+198.55)));
    bridge67=max(bridge67,(1.-smoothstep(1.26,2.174,abs(q.x+211.45)))*
                   (1.-smoothstep(6.57,7.47,abs(q.y+33.24))));
    base*=1.-.68*bridge67;
    ref*=1.-.091*lee64-.559*bridge67;
    float dusk44=rim28.w*(1.-cap28.w);
    base=mix(base,base*vec3(1.19,.912,.806)+vec3(.089,.037,.006),dusk44);
    ref=mix(ref,ref*vec3(1.14,.937,.776)+vec3(.036,.01,.0),dusk44);
    vec3 c=mix(base,ref,fresnel);
    float gray67=dot(c,vec3(.244,.672,.084));
    c=mix(c,vec3(gray67),.396*lee64);
    if(q.x< -225. && q.y> -17. && q.y<52.){
        float offset=q.x+242.39-.222*q.y;
        float shallow67=1.-smoothstep(8.51,11.11,offset);
        if(era28.y==3. && q.y> -11.8 && q.y<22.68){
            float margin=1.-smoothstep(11.34,12.76,offset+.112*sin(3.01*q.y));
            float fleck=noise56(q*vec2(14.,21.));
            vec3 silt=vec3(.147,.115,.084)*(.89+.348*a.r+.293*fleck)*(1.-.845*cap28.w);
            c=mix(c,silt,.663*margin);
        }
        c=mix(c,vec3(.209,.168,.113)*(.89+.45*a.r)*(1.-.77*cap28.w),.284*shallow67);
    }
    // Cold depth, softer reflected sky and blue-green shallows around the bank.
    c=mix(c,c*vec3(.801,.885,.834)+vec3(.009,.019,.01),.77*(1.-rim28.w)*(1.-cap28.w));
    if(q.x< -74. && q.x> -191. && q.y>92. && q.y<110.){
        float side33=min(abs(q.y-93.),abs(q.y-109.5));
        c*=.63+.37*smoothstep(.0,1.77,side33);
    }
    // 4967, 5008–5015. Water between the limestone spits is much
    // shallower than the pool. Distances use the same plane as fwWeir.
    if(q.x> -196. && q.x< -65. && q.y>91. && q.y<113.){
        float bank59=min(abs(q.y-93.),abs(q.y-109.5));
        float crest59=sin(q.x*5.2+q.y*17.+2.2*t+4.1*a.g);
        c=mix(c,vec3(.15,.18,.145)*(1.-.76*cap28.w),.26*horizon45);
        c*=.66+.34*smoothstep(.0,1.45,bank59);
        vec2 loc59=abs(q-vec2(-126.,98.2));
        if(loc59.x<6.22 && loc59.y<5.22){
            float sep59=abs(fract((q.x+126.)*.25)-.5)*4.;
            c=mix(c,vec3(.254,.245,.186)*(1.-.76*cap28.w),.25+.26*horizon45);
            c*=.56+.44*smoothstep(.19,.68,sep59);
            c+=vec3(.072,.068,.052)*smoothstep(.77,.97,crest59)*fade*(1.-cap28.w);
        }
    }
    float night=cap28.w;
    vec3 flash=mix(vec3(.868,.97,1.),vec3(1.,.733,.329),rim28.w);
    // Broken points of light sit on the wave normals rather than in screen space.
    // Broken glints on the moving surface. A regular sine product produced
    // a rectangular grid of white dots, especially across E03 and E11.
    float glintField=proceduralTexture56(q*.371+vec2(.011,-.017)*t).r;
    float sparks33=smoothstep(.672,.873,glintField+.12*a.b+.042*swell);
    float beam=pow(max(0.,dot(normalize(ray.xz+vec2(.0001)),normalize(sun.xz))),37.);
    c=mix(c,vec3(dot(c,vec3(.26,.65,.09))),.217*lee64);
    c+=flash*(1.-.42*lee64)*sparks33*(.016+beam*.138)*fade*(1.-.69*cloud28.x);
    if(q.x> -238. && q.x< -148. && q.y> -87. && q.y<112.){
        float value=dot(c,vec3(.26,.64,.10));
        float still=smoothstep(.05,.67,lee64);
        c=mix(c,vec3(value)*vec3(.958,.994,1.017),.45+.17*still);
        c*=.846+.114*still;
    }
    if(lee64>.001){
        // Short groups of backlit ripples and isolated leaves caught
        // behind a pier, with no screen-locked rows or repeated discs.
        float glints=smoothstep(.521,.941,chop69+a.r-.32*b.g);
        c+=flash*wind69*beam*(.078+.22*glints)*(1.-night);
        if(px<.076 && era28.z==0.){
            vec2 st=q*vec2(1.169,1.408);
            vec2 cell=floor(st);
            float id=hash56(cell);
            float lee=1.-smoothstep(.36,3.68,length(q+vec2(208.516,28.812)));
            float limit=(era28.y==2.?.115:.037)+.283*lee;
            if(id<limit){
                float angle=42.54*id+5.7*hash56(cell+1.77);
                vec2 tangent=vec2(cos(angle),sin(angle));
                vec2 uv=fract(st)-.21-.58*vec2(hash56(cell+.415),hash56(cell+.647));
                uv-=.041*vec2(sin(.245*t+angle),cos(.233*t+angle))*min(1.,era28.w);
                vec2 leaf=vec2(dot(uv,tangent),dot(uv,vec2(-tangent.y,tangent.x)));
                float taper=.025*max(.02,1.-abs(leaf.x)*14.);
                float leafMask=1.-smoothstep(.0,.008+px,abs(leaf.y)-taper+.41*px);
                leafMask*=1.-smoothstep(.041,.071+px,abs(leaf.x));
                vec3 amber=mix(vec3(.096,.071,.047),vec3(.416,.297,.157),hash56(cell-.74));
                c=mix(c,amber*(1.-.75*night),leafMask*fade);
            }
        }
    }
    c+=flash*.32*abs(touch);
    c+=flash*pow(beam,1.5)*(.016+.32*rim28.w)*(.36+max(.0,swell)*.64);
    if(era28.y==3.)c=mix(c,vec3(.648,.713,.756),(.158-.137*lee64)*(1.-night));
    if(abs(q.x-371.594)<4.55 && abs(q.y-6.119)<4.72){
        c=mix(c,vec3(.074,.295,.35),.29);
        float r=length(q-vec2(371.594,6.119));
        float foamy=.5+.5*sin(24.*r-5.21*t+a.g*4.);
        c+=flash*.141*foamy*exp(-abs(r-1.61)*.81);
        // The ten nozzles translate with the pool, without the coping
        // scale. Their source coordinates are local to the shore asset.
        if(night>.5){
            vec2 rel79=q-vec2(369.174,5.459);
            vec2 step79=vec2(1.2,1.3);
            vec2 nozzle79=rel79-step79*clamp(floor(rel79/step79+.5),vec2(0.),vec2(4.,1.));
            float rad79=length(nozzle79);
            float halo79=1.-smoothstep(.05,.56,rad79);
            float fan79=1.-smoothstep(.142,.307,rad79);
            float ripple79=sin(rad79*31.-6.7*t+2.49*a.g);
            c+=vec3(.654,.853,.888)*(.237*halo79+fan79*(.37+.09*ripple79)*step(.01,era28.w));
        }
    }
    c+=vec3(.278,.399,.431)*rain;
    c+=vec3(.035,.048,.027)*shelf*smoothstep(.57,.87,.5+a.g+.132*swell);
    c+=vec3(.069,.075,.063)*smoothstep(.935,1.,a.b+b.b+.333+.11*swell)*fade;
    vec3 crest36=vec3(.75,.87,.91)*(.26+.74*rim28.w);
    float glint36=pow(max(0.,dot(ray,sun)),72.);
    c+=crest36*(.22+.78*fade)*glint36*(1.-cloud28.x);
    c=mix(c,vec3(.052,.089,.075),.156*shelf);
    if(p.x< -280. && p.z>8.){
        // The narrow brook is shaded by both ranks of trees.
        float leaf45=.42+.21*sin(.61*p.x+.77*p.z+a.b*4.);
        c=mix(c,c*vec3(.71,.74,.568)+vec3(.053,.052,.024)*(1.-night),.91);
        vec2 channel=q-vec2(-327.46,98.33);
        float shore=abs(dot(channel,vec2(.981879,-.189502)));
        float shade=smoothstep(.68,4.17,shore+.86*(a.g+b.r-.84));
        float value=dot(c,vec3(.25,.64,.11));
        c=mix(c,vec3(value)*vec3(.937,.984,.978),.648);
        c*=.931+leaf45*.215-.313*shade;
        c+=vec3(.013,.024,.017)*shade*(1.-night);
        c=bridge45(c,q,ray,p.y);
        float flecks45=smoothstep(.57,.71,a.g*.81+b.r+.12*rip45);
        c+=flash*fade*flecks45*.114;
    }
    if(era28.y==1. && abs(q.x+224.)<7.8 && (abs(q.y+37.)<6. || abs(q.y+5.)<6.)){
        bool north45=q.y< -20.;
        float breakup45=a.g+.28*rip45+b.r;
        c=sedge45(c,q,ray,north45?vec2(-226.73,-36.42):vec2(-224.85,-4.98),
                  north45?.052:.118,north45?1.:.97,breakup45);
        c=sedge45(c,q,ray,north45?vec2(-223.74,-37.47):vec2(-221.73,-5.76),
                  north45?-.086:.023,north45?.761:.694,breakup45);
    }
    if(q.x> -202. && q.x< -156. && px<.094 && depthJade<46.)
        c=mix(c,wake45(c,q,px,t,a.g),1.-smoothstep(31.,46.,depthJade));
    return mist28(c*vec3(.948,.974,.98),depthJade);
}
vec3 damp28(vec3 c,vec3 p,float px,float wet){
    vec3 n=proceduralTexture56(p.xz*.114).rgb;
    float pool=wet*smoothstep(.42,.629,n.r+.193*(n.g-.5));
    c*=1.-wet*.18;
    if(pool>.005){
        vec3 v=normalize(p-eye28.xyz);
        float ripple=0.;
        if(px<.058 && cloud28.y>.03 && era28.z==0.)ripple=cloud28.y*ripple28(p.xz*2.4);
        vec3 ray=reflect(v,normalize(vec3(.027*(n.g-.5),1.,.063*(n.b-.5)+.046*ripple)));
        vec3 ref=mirror28(p,ray,normalize(sun28.xyz),n.r-.5);
        c=mix(c,ref,pool*(.18+.583*pow(1.-abs(v.y),2.7)));
        c+=vec3(.242,.315,.361)*pool*ripple;
    }
    return c;
}
float trim28(float q,float halfWidth){
    return 1.-smoothstep(halfWidth,halfWidth+.012,abs(q));
}
// Rectilinear lighting probes, captured looking OUT from the facade. The
// camera-relative ray intersects a virtual plane 32 m from each capture.
// The sky and the campus silhouette are continuous across adjacent panes.
// Reflections follow the signed plane normal. Offset the first ray sample
// past window recesses and filter the height field at increasing distances.
vec3 reflected46(vec3 p,vec3 ray,float weight){
    float night=cap28.w;
    float altitude=ray.y;
    float sky=smoothstep(-.06,.22,altitude+.0028*p.y);
    vec3 clear=mix(rim28.rgb,cap28.rgb,smoothstep(-.03,.68,altitude));
    vec3 ground=mix(vec3(.27,.34,.355),vec3(.43,.49,.49),smoothstep(-.31,-.01,altitude));
    ground=mix(ground,vec3(.082,.122,.178),night);
    if(weight>.01 && era28.z==0.){
        float cloud=proceduralTexture56(ray.xz*(.242/(.46+max(0.,altitude)))+
            vec2(.00051,.00027)*era28.x*min(era28.w,1.)).r;
        clear=mix(clear,vec3(.934,.934,.899),(.33+.34*cloud28.x)*weight*
                  smoothstep(.42,.78,cloud)*(1.-night));
    }
    vec3 reflected=mix(ground,clear,sky);
    if(weight>.01 && era28.z==0. && altitude<.93){
        float covered=0.;
        vec3 cover=vec3(.0);
        for(int j46=0;j46<probeCounts28.w;j46++){
            float j=float(j46);
            float d=3.7+j*(2.17+2.36*j);
            vec3 q=p+d*ray;
            vec3 map46=bank28(q.xz,.19+.26*j);
            float aa=.16+.018*d;
            float building=smoothstep(-aa,aa,map46.r*32.-max(.36,q.y));
            float canopy=smoothstep(-aa,aa,map46.g*32.-max(.43,q.y));
            float floor46=1.-smoothstep(-aa,aa,q.y);
            float seen=max(max(building,canopy),floor46)*(1.-covered);
            float water=smoothstep(.28,.79,map46.b);
            vec3 quay=mix(ground,mix(vec3(.153,.345,.375),clear,.31)*(1.-.57*night),water);
            float brightness=clamp(.55+.022*q.y+.19*ray.x+.12*ray.z,.36,1.);
            vec3 wall=mix(vec3(.178,.223,.258),vec3(.514,.573,.587),brightness);
            // Silhouette and storey response at the actual probe height.
            // Do not draw window grids on water, ground or the sky.
            float h=max(.52,map46.r*32.);
            float slab=abs(fract(q.y*max(1.,floor(h/4.+.5))/h)-.5);
            wall*=.63+.37*smoothstep(.254,.459,slab);
            // Use the existing probe coverage and the same seasonal
            // palette as the canal. A winter crown admits more sky.
            vec3 leaves=era28.y==2.?vec3(.455,.324,.143):
                        (era28.y==3.?vec3(.223,.229,.208):vec3(.128,.245,.183));
            vec3 tree=leaves*(.67+.58*clamp(q.y*.11,0.,1.));
            if(era28.y==3. && building<.5)tree=mix(tree,reflected,.37);
            vec3 form=mix(wall,tree,canopy)*(1.-.74*night);
            cover+=mix(form,quay,floor46)*seen;
            covered+=seen;
        }
        reflected=mix(reflected,cover+reflected*(1.-covered),weight*.88);
    }
    float sunDot=clamp(dot(ray,normalize(sun28.xyz)),0.,1.);
    reflected+=vec3(1.,.829,.597)*(.17*pow(sunDot,18.)+.65*pow(sunDot,244.))
              *(1.-night)*(1.-cloud28.x);
    return reflected;
}

// 4960/63, 4979/83, 5003 and 5028/36. Look through each bank in
// facade coordinates. The rear reveal, slab and opposite daylight opening
// sit at different depths. All pieces in the same plane share these rays,
// including the door leaves and blank sidelights in the survey batches.
vec3 reveal69(vec3 p,vec3 n,vec3 ray,vec3 view46,vec3 film,float px,float fidelity,
              float fresnel,bool lab,bool pool,bool entry,float sill,float head){
    float across=abs(n.x)>.71?p.z:p.x;
    vec2 tangent=abs(n.x)>.71?view46.zy:view46.xy;
    float incidence=max(.17,abs(dot(view46,n)));
    vec2 slope=tangent/incidence;
    vec2 pt=vec2(across,p.y);
    float adjacent=lab?1.92:2.81;
    vec2 nearWall=pt+slope*adjacent;
    vec2 rear=pt+slope*(lab?5.8:8.35);
    float aa=clamp(px*(1.4+.52*length(slope)),.009,.32);
    bool westDoor=entry && abs(p.x+110.5)<2.7 && abs(n.x)>.82;
    bool eastHall=entry && abs(p.x-167.20)<3.57 && abs(p.z+10.)<2.;
    float pitch=lab?7.96:(pool?8.31:(eastHall?4.225:5.48));
    float start=westDoor?21.84355:(eastHall?167.20:(lab?-137.1:(pool?32.19:-149.55)));
    bool ibLobby=entry && abs(p.x+149.55)<8. && p.z>110.;
    float offset=(westDoor || eastHall || ibLobby)?pitch*.5:0.;
    float jamb=abs(mod(nearWall.x-start+offset+pitch*.5,pitch)-pitch*.5);
    float column=1.-smoothstep(.208,.249+aa,jamb);
    float night=cap28.w;
    float daylight=1.-night;
    float ground=smoothstep(sill-.14,sill+.04,rear.y);
    float sky=ground*(1.-smoothstep(head-.49,head-.31,rear.y));
    float rail=abs(mod(rear.x-start+1.04,2.08)-1.04);
    float rearMull=1.-smoothstep(.023,.044+aa*1.3,rail);
    float band=1.-smoothstep(.031,.058+aa,abs(rear.y-(head-.75)));
    float edge=1.-smoothstep(.06,.19+aa,abs(nearWall.y-head+.34));
    // At eye height the line through the second row of glass is lighter.
    // It is occluded by the near supports, even when seen at an angle.
    vec3 core=mix(vec3(.06,.084,.095),vec3(.262,.326,.331),sky);
    // Keep rear glazing, columns and ceiling at independent depths.
    // The opening opposite the approach is brighter than the reveals.
    float recess=abs(mod(rear.x-start+pitch*.5,pitch)-pitch*.5);
    float opening=smoothstep(.43,.67+aa,recess)*sky;
    float bounce=smoothstep(sill+.13,sill+.57,rear.y);
    core=mix(core,vec3(.408,.481,.457)*(.57+.43*bounce),opening*.73);
    core*=1.-.78*max(band,rearMull)*fidelity;
    core=mix(core,vec3(.248,.252,.245),1.-ground);
    core=mix(core,vec3(.217,.251,.236)*(.74+.23*sign(nearWall.x-start)),column*fidelity*ground);
    // Follow a second, more distant opening behind the near returns.
    // No repetition of handles or door frames in the reflection.
    if(westDoor || eastHall || ibLobby){
        vec2 inner=pt+slope*4.85;
        float clearWidth=westDoor?3.41:(eastHall?3.12:4.83);
        float lateral=abs(inner.x-start);
        float wall=smoothstep(clearWidth-.07,clearWidth+.058+aa,lateral);
        float wallTop=smoothstep(head-.42,head-.32,inner.y);
        float plinth=1.-smoothstep(sill+.21,sill+.26+aa,inner.y);
        float stripe=abs(mod(inner.x-start+.68,1.36)-.68);
        float seam=1.-smoothstep(.016,.026+aa,stripe);
        float recessLight=.32+.54*smoothstep(sill+.01,head,inner.y);
        vec3 returnTint=mix(vec3(.134,.158,.17),vec3(.396,.359,.307),recessLight);
        core=mix(core,returnTint*(1.-.37*seam),wall*.73);
        core*=1.-.41*max(plinth,wallTop);
        core+=vec3(.146,.159,.146)*plinth*(1.-wall)*.75;
        core*=1.-.29*opening;
        core*=1.-.29*seam*(1.-wall)*ground;
        core=mix(core,vec3(.114,.138,.146),.56*column);
    }
    core*=1.-.43*edge;
    float overhead=(head-.16-p.y)/max(.015,slope.y);
    float depth=clamp(overhead,.0,8.32);
    float soffit=(1.-smoothstep(5.4,8.3,depth))*smoothstep(.002,.08,slope.y);
    float u=across+slope.x*depth;
    float groove=abs(mod(depth+.73,1.46)-.73);
    float joint=1.-smoothstep(.012,.058+aa,groove);
    float row=abs(mod(u-start+2.03,4.06)-2.03);
    float fixture=(1.-smoothstep(.036,.061+aa,row))*smoothstep(1.04,1.31,depth)
                   *(1.-smoothstep(3.96,4.16,depth))*min(1.,.047/aa);
    vec3 top=mix(vec3(.416,.402,.372),vec3(.159,.18,.191),depth*.098);
    core=mix(core,top*(1.-.28*joint),soffit);
    // Use the rear supports and the ceiling to occlude artificial light.
    // Even at eye level the glazing should not turn into one bright stripe.
    float bay=floor((rear.x-start+.5*pitch)/pitch);
    float occupied=smoothstep(-.36,.74,sin(2.399*bay+floor(head)*1.683));
    float insideLight=(.08+.71*occupied)*(.28+.63*sky+.14*ground);
    insideLight*=(1.-.63*column)*(1.-.74*max(band,rearMull)*fidelity);
    insideLight*=1.-.51*soffit;
    core=core*(1.-.745*night)+mix(vec3(.288,.351,.407),vec3(.587,.478,.347),
                    .45+.42*occupied)*night*(.062+.84*insideLight);
    core+=vec3(.648,.612,.535)*fixture*soffit*fidelity*(.71+.25*night);
    // Retain the actual opposite bank from reflected46. Under a deep
    // soffit, the reflected sky terminates on the lip above the viewer.
    float cover=max(.5,lab?3.39:(entry?1.28:2.05));
    float shade=smoothstep(head-.16,head+.02,p.y+cover*slope.y);
    float cloud=smoothstep(.016,.292,ray.y);
    float floorGlow=1.-smoothstep(-.52,-.06,ray.y);
    vec3 outside=mix(film,vec3(dot(film,vec3(.26,.62,.12))),.41);
    outside=mix(outside,vec3(.36,.372,.36)*daylight,floorGlow*.36);
    outside=mix(outside,vec3(.129,.143,.15)*(.43+.57*daylight),shade*.74);
    float landscape=smoothstep(-.09,-.014,ray.y)*(1.-smoothstep(.014,.096,ray.y));
    outside*=1.-.37*landscape*daylight;
    // Deep entries show the rear wall head-on. At grazing incidence
    // they pick up the avenue, without turning the whole lobby silver.
    float strength=mix((lab?.359:(entry?.216:.284))+.128*cloud,.842,fresnel);
    if(ibLobby || westDoor || eastHall){
        float lowSky=smoothstep(-.23,-.06,ray.y)*(1.-smoothstep(.05,.28,ray.y));
        strength=mix(strength,.548+.267*fresnel,lowSky*daylight);
        outside=mix(outside,film,lowSky*.42);
    }
    float transmission=1.-.27*shade;
    vec3 result=mix(core*transmission,outside,strength*(1.-.48*night));
    float stop=smoothstep(head-.117,head+.03,p.y)+1.-smoothstep(sill-.015,sill+.099,p.y);
    return result*(1.-.29*clamp(stop,0.,1.))*(lab?.887:1.);
}

// Values in address are authored once on each actual four-corner lite.
// The rear plane slides with the eye, the gaskets stay fixed to the cut.
// 3690–91 and 3717–19. These two large mirror banks face different
// buildings. Intersect the reflected ray with the facing elevations at
// their actual setbacks. This keeps the opposite roof in one place across
// the glass doors and upper lights. The height field supplies trees, sky
// and ground. No second render pass, texture capture or pasted photograph.
vec3 hallReturn69(vec3 p,vec3 ray,vec3 scene,float quality,float px){
    float night=cap28.w;
    float horizon=smoothstep(-.059,.264,ray.y);
    vec3 sky=mix(vec3(.831,.835,.842),vec3(.449,.599,.742),smoothstep(.04,.766,ray.y));
    vec3 light=mix(scene,sky*(1.-.863*night),horizon*.44);
    bool across=p.z< -44. && ray.z< -.156;
    bool avenue=p.z> -16. && ray.z>.183;
    if((across||avenue) && quality>.012){
        float d=((across?-71.33:25.76)-p.z)/ray.z;
        float x=p.x+d*ray.x;
        // 07F ends before the break in the lawn, 07D stands further back.
        if(avenue && (x>355.09||x<280.4)){
            d=((x>355.?40.01:34.29)-p.z)/ray.z;
            x=p.x+d*ray.x;
        }
        float y=p.y+ray.y*d;
        float edge=across?min(x-159.95,251.24-x):min(x-267.2,375.72-x);
        if(avenue)edge=min(edge,max(355.09-x,x-360.01));
        float roof=across?23.07:((x>280.4&&x<355.09)?15.202:17.58);
        float blur=clamp(.033+.00314*d+px*2.11,.084,1.72);
        float silhouette=smoothstep(-blur,blur,min(min(roof-y,y),edge));
        vec2 pitch=across?vec2(3.637,4.687):vec2(3.409,4.073);
        vec2 offset=across?vec2(160.14,4.304):vec2(282.069,4.039);
        vec2 cell=(vec2(x,y)-offset)/pitch;
        vec2 inset=abs(fract(cell)-.5)*pitch;
        vec2 halfPane=across?vec2(1.158,1.336):vec2(1.26,1.139);
        vec2 reveal=halfPane-inset;
        float pane=smoothstep(-blur,blur,min(reveal.x,reveal.y));
        float frame=1.-smoothstep(.044,blur+.112,abs(inset.x));
        float overhang=1.-smoothstep(0.,blur+.29,abs(reveal.y-.054));
        float shade=clamp(.78-.075*ray.x+.084*y/roof,.5,1.);
        vec3 wall=vec3(.407,.421,.437)*shade;
        if(across && y<4.29)pane=.94;
        wall=mix(wall,vec3(.112,.139,.159)+.062*frame+.093*y/roof,pane);
        wall-=.058*overhang;
        light=mix(light,wall*(1.-.678*night),silhouette*quality*.921);
    }
    return light;
}

// Ceramic screen on the reading rooms and community link. Dimensions
// are visual estimates. Integrate a periodic stripe over the footprint,
// then converge to its mean when the pitch spans less than two pixels.
float stripeArea72(float x,float fill){
    return floor(x)*fill+min(fract(x),fill);
}
float screen72(float y,float pitch,float fill,float px){
    float x=y/pitch;
    float w=max(.003,px/pitch);
    float resolved=(stripeArea72(x+.5*w,fill)-stripeArea72(x-.5*w,fill))/w;
    return mix(resolved,fill,smoothstep(.43,.87,w));
}

vec3 paneField72(vec3 dye,vec3 p,vec3 n,vec2 address,vec2 metres,float baked,float px){
    vec3 view46=normalize(p-eye28.xyz+vec3(.00001));
    vec3 ray=reflect(view46,n);
    float incidence=clamp(abs(dot(n,view46)),0.,1.);
    float fresnel=pow(1.-incidence,5.);
    float near46=(1.-smoothstep(.031,.153,px))*(1.-smoothstep(47.,86.,depthJade));
    float night=cap28.w;
    float gold=rim28.w;
    bool court50=p.x< -108.49 && p.x> -322. && p.z> -71. && p.z<85. && abs(n.y)<.18;
    // E04, G27 and 1229: the previous blanket exclusion removed even
    // the nearest opposite facade. Trace only the foreground windows,
    // reusing the same height field and arched silhouette as the water.
    bool shorePane=court50 && p.x< -183.36 && p.z> -56. && p.z<84.;
    float shoreDetail=shorePane?near46*(1.-smoothstep(24.,52.,depthJade)):0.;
    float traceWeight=court50?shoreDetail*.71:near46*.79;
    if(court50 && p.x> -114.)traceWeight=near46*.54;
    vec3 mirror=reflected46(p,ray,traceWeight);
    if(shoreDetail>.01 && era28.z==0. && p.y<8. && p.x> -252.){
        mirror=mix(mirror,arcade32(mirror,p,ray),shoreDetail);
    }
    float fidelity=(1.-smoothstep(.061,.269,px))*(1.-smoothstep(64.,131.,depthJade));
    // Keep the horizon in world space. A pane address contains an
    // arbitrary shade key, so it cannot define the elevation of the sky.
    float sky59=smoothstep(-.018,.36,ray.y);
    float veil59=.5+.5*sin(9.*ray.x+ray.z*6.+sin(ray.y*14.+ray.z*4.));
    vec3 overcast59=mix(vec3(.72,.77,.82),vec3(.44,.605,.736),sky59);
    overcast59+=vec3(.12,.107,.083)*veil59;
    mirror=mix(mirror,overcast59,sky59*(.176+.304*cloud28.x)*(1.-night));
    if(p.x< -236. && p.x> -289. && p.z> -24. && p.z<6. && abs(n.y)<.16){
        vec3 grey=vec3(dot(mirror,vec3(.25,.64,.11)));
        mirror=mix(mirror,grey*vec3(.94,.985,1.05),.61);
        mirror*=1.-.24*smoothstep(3.86,13.,p.y);
    }
    if(p.x>119.15 && p.x<130.274 && p.z< -13.1 && p.z> -27.8 && abs(n.y)<.161){
        bool door=abs(p.z+14.76)<1.068 && p.x<120. && p.y<3.216;
        bool link=p.y>10.53 && abs(n.z)>.84;
        float hi=link?14.82:(door?3.114:p.y<4.31?4.269:10.151);
        float floor=link?10.78:(hi<4.31?.102:4.27);
        vec3 glass=reveal69(p,n,ray,view46,mirror,px,fidelity,fresnel,false,false,door,floor,hi);
        if(link){
            float frit=screen72(p.y-10.78,.084,.205,px);
            glass=mix(glass,vec3(.721,.774,.778)*(1.-.76*night),.384*frit);
        }
        return mix(glass,vec3(.277,.363,.423)*(1.-.68*night),link?.153:.088);
    }
    // 071, 076–079 and 083. The metal spandrels and the low
    // vision lights share one flat reflection across the pane joints.
    bool northWest=p.x>40.77 && p.x<119.42 && p.z< -34.054 && p.z> -38.45;
    bool northEast=p.x>129.731 && p.x<201.918 && p.z< -42.644 && p.z> -47.774;
    if((northWest || northEast) && abs(n.z)>.86 && p.y<23.611){
        bool foyer=northWest?abs(p.x-60.)<3.33:abs(p.x-159.689)<2.825;
        bool bottom=p.y<4.069;
        bool door=foyer && bottom;
        float stepH=northWest?4.372:5.739;
        float first=northWest?4.61:4.389;
        float lo=bottom?.101:first+floor(max(0.,p.y-first)/stepH)*stepH;
        float hi=bottom?(door?3.142:4.063):lo+stepH;
        if(foyer && !bottom){lo=3.244;hi=northWest?18.032:22.645;}
        float grey=dot(mirror,vec3(.214,.684,.102));
        vec3 reflected=mix(mirror,grey*vec3(.959,.979,1.009),.52);
        // Catch the red returns and pale reveals across the path at
        // the reflected ray's elevation, never at a fixed pane height.
        float zwall=p.x<140.?-64.616:-71.453;
        vec2 opposite=p.xy+ray.xy*clamp(abs(zwall-p.z)/max(abs(ray.z),.075),.1,82.);
        float ox=opposite.x;
        bool wing=(ox>43.78 && ox<135.19) || (ox>153.411 && ox<213.9);
        if(wing && opposite.y>.18 && opposite.y<23.28){
            vec2 modl=vec2((ox-(ox<141.?45.72:157.31))/(ox<141.?3.455:3.189),
                           (opposite.y-6.64)/4.69);
            vec2 f=abs(fract(modl+.5)-.5);
            float fog=clamp(px*.167,.016,.175);
            float open=1.-smoothstep(.35-fog,.36+fog,max(f.x,f.y*1.29));
            float reveal=1.-smoothstep(.409-fog,.417+fog,max(f.x,f.y*1.29));
            vec3 dorm=mix(vec3(.452,.45,.422),vec3(.67,.692,.676),reveal);
            dorm=mix(dorm,vec3(.188,.226,.241),open);
            dorm*=1.-.31*(1.-smoothstep(.013,.04+fog,abs(f.x-.11)));
            if(abs(ox-89.)<4.183 || abs(ox-209.279)<3.741){
                dorm=mix(vec3(.201,.254,.276),vec3(.618,.114,.086),step(3.451,abs(ox-(ox<141.?89.:209.279))));
            }
            dorm=mix(vec3(.165,.187,.207),dorm,smoothstep(4.02,4.49,opposite.y));
            float sharpness=smoothstep(.289,.706,abs(ray.z))*(1.-.74*fog);
            reflected=mix(reflected,dorm,sharpness*(1.-night)*.842);
        }
        vec3 behind=reveal69(p,n,ray,view46,reflected,px,fidelity,fresnel,
                             false,false,door,lo,hi);
        float wash=(door?.263:(bottom?.429:.595))*(1.-.812*night);
        return mix(behind,reflected,wash);
    }
    // 068 and 072. The return and the long shaded facade share a
    // single horizontal reflection. The high glass is visible between fins.
    if(p.x>40.41 && p.x<119.46 && abs(n.z)>.88 && p.z> -13.53 &&
       p.z<(p.x<56.44?-7.18:-12.398)){
        bool door=abs(p.x-69.5994)<4.052 && p.y<3.51;
        bool low=p.y<4.25;
        float lo=low?(door?.072:.193):4.485+floor(max(0.,p.y-4.455)/4.594)*4.594;
        float head=low?(door?3.321:3.993):lo+3.335;
        float gray=dot(mirror,vec3(.237,.669,.094));
        vec3 sheen=mix(mirror,gray*vec3(.848,.928,.97),.539);
        vec3 clear=reveal69(p,n,ray,view46,sheen,px,fidelity,fresnel,false,false,door,lo,head);
        float shadow=low?1.-smoothstep(1.56,3.81,(head-p.y)/max(.006,ray.y)):.0;
        float bright=smoothstep(.035,.622,ray.y)*(1.-sky59*.41);
        vec3 pale=mix(sheen,vec3(.316,.398,.439),.64*bright);
        return mix(clear*(door?.991:.762),pale,(low?.224:.438)*(1.-.729*night))*(1.-.284*shadow);
    }
    // Community east, 072. Read the full height of the four vertical
    // lights as a single recessed volume. Keep ground reflections below
    // the transom and the upper reflection continuous between mullions.
    if(p.x>140.84 && p.x<201.98 && p.z> -10.83 && p.z< -8.29 && abs(n.z)>.91){
        bool lobby=abs(p.x-167.20)<3.57 && p.y<11.26;
        bool ground=p.y<3.579;
        bool wing=p.x>185.48 && p.y<11.;
        float top=lobby?(ground?3.433:10.952):(wing?(p.y<5.?3.953:10.802):
                  (ground?3.521:(p.y>15.46?20.63:14.924)));
        float bottom=lobby?(ground?.059:3.531):(wing?(p.y<5.?.729:5.93):
                     (ground?.168:(p.y>15.46?15.455:3.64)));
        float lum=dot(mirror,vec3(.252,.618,.13));
        vec3 film=mix(mirror,vec3(.931,.984,1.02)*lum,.516);
        vec3 inside=reveal69(p,n,ray,view46,film,px,fidelity,fresnel,false,false,
                               lobby,bottom,top);
        float sky=smoothstep(.04,.712,ray.y);
        // The low winter light and the opposite elevation form a
        // long cool reflection. The sunshades visibly darken the head.
        vec3 skyTone=mix(vec3(.271,.344,.367),vec3(.419,.552,.64),sky);
        float roof=(top-p.y)/max(.01,ray.y);
        float shade=(1.-smoothstep(2.921,4.859,roof))*smoothstep(.001,.046,ray.y);
        film=mix(film,skyTone,.728*smoothstep(.014,.22,ray.y));
        float v=abs(mod(p.x+1.19,2.51)-1.255);
        float rib=(1.-smoothstep(.016,.056+px,v))*smoothstep(.36,1.39,v+1.03);
        inside*=1.-.132*rib*fidelity;
        float weight=(lobby?.298:.343)+.104*sky;
        vec3 glass=mix(inside*(ground?.814:.792),film,weight*(1.-night*.874));
        return glass*(1.-.278*shade)*(1.-night*(.087+.114*sky));
    }
    // 4042–4067, 5070. The white box marks the joint between a
    // recessed hotel bay and the wide, flush conference-room glazing.
    // Use one plane through all six lights. Only the solid opening and
    // the two deep balcony decks shade the reflected sky.
    if(shorePane && abs(n.y)<.14 && p.y<16.43){
        vec2 quay=p.xz-vec2(-245.74664,-15.12);
        float u=dot(quay,vec2(-.222,-1.))*.97623;
        float depth=dot(quay,vec2(1.,-.222))*.97623;
        bool lake=u> -70.27 && u<38.58 && depth> -1.06 && depth<1.74 && abs(n.x)>.836;
        bool gallery=p.x> -229.92 && p.x< -186.36 && p.z>52.88 && p.z<56.79 && abs(n.z)>.837;
        bool east=p.x> -186.78 && p.x< -183.36 && p.z>56.68 && p.z<83.72 && abs(n.x)>.76;
        if(lake || gallery || east){
            bool lobby=lake && abs(u)<3.61;
            bool hall=lake && u>4.16;
            bool doorway=lobby && p.y<3.98;
            bool deep=gallery && p.y>4.72;
            float head=gallery?(p.y<4.72?4.66:(p.y<10.?9.91:15.171)):
                (lobby?(doorway?3.815:14.467):(hall?(p.y<4.58?4.341:15.72):
                (east?(p.y<4.14?3.926:14.21):(p.y<4.61?4.594:(p.y<8.34?8.279:(p.y<11.84?11.831:15.171))))));
            float sill=gallery?(p.y<4.72?.421:(p.y<10.?5.08:10.119)):
                (lobby?(doorway?.562:3.981):(hall?(p.y<4.58?.207:4.611):
                (east?.086:max(.148,head-3.79))));
            float silver=dot(mirror,vec3(.244,.614,.142));
            vec3 film=mix(mirror,silver*vec3(.932,.984,1.048),lobby?.734:.432);
            // A second, offset row of dark framing behind the doors is
            // visible when looking through them from either side.
            vec3 clear=reveal69(p,n,ray,view46,film,px,fidelity,fresnel,false,
                                gallery,doorway,sill,head);
            // 4051 and 4066. Reflect the actual opposite wall on
            // the two real axes. Keep the pavilion reflection nearest.
            if(fidelity>.02 && era28.z==0. && !deep && !lobby && !hall && !east && ray.y<.42){
                float axis=gallery?ray.z:ray.x;
                float t=gallery?(-125.76-p.z)/min(-.012,axis):(-109.91-p.x)/max(.012,axis);
                vec3 hit=p+t*ray;
                float along=gallery?hit.x:hit.z;
                float ok=gallery?step(-292.,along)*step(along,-155.):step(-20.16,along)*step(along,71.);
                float height=gallery?12.:21.5;
                float seen=smoothstep(.3,1.,hit.y)*(1.-smoothstep(height-.26,height+.04,hit.y))*ok;
                float gap=abs(mod(along+2.02,4.04)-2.02);
                float transom=abs(mod(hit.y+.21,4.05)-.23);
                float beam=1.-smoothstep(.212,.427,transom);
                float leg=1.-smoothstep(.378,.68,gap);
                vec3 other=mix(vec3(.063,.095,.111),vec3(.498,.514,.485),max(beam,leg));
                float mask=seen*near46*(1.-night);
                clear=mix(clear,other,(gallery?.23:.492)*mask);
                if(gallery)clear=mix(clear,mirror,.489*shoreDetail);
            }
            if(doorway || (gallery && !deep)){
                float along=gallery?p.x+211.701:u;
                float theta=gallery?view46.x:dot(view46.xz,vec2(-.222,-1.))*.97623;
                float rear=along+theta*1.833/max(.18,incidence);
                float upright=abs(mod(rear+.56,1.132)-.566);
                float rail=abs(p.y+view46.y*1.833/max(.18,incidence)-3.173);
                float trim=1.-smoothstep(.021,.034+1.37*px,min(upright,rail));
                clear*=1.-.44*trim*fidelity;
                return clear*vec3(.728,.759,.773);
            }
            if(lobby || hall || east){
                float sky=smoothstep(.03,.276,ray.y);
                vec3 reflected=mix(film,vec3(.392,.433,.492)*(.97-.833*night),.286*sky);
                float glass=hall?.793:(lobby?.756:.541);
                reflected=mix(reflected,reflected*vec3(.792,.941,1.123),sky*.742);
                clear=mix(clear,reflected,glass*(.479+.521*sky)*(1.-night*.523));
                if(lobby && p.y>8.98 && p.y<9.34)clear*=.713;
            }else if(!deep){
                clear=mix(clear,film*vec3(.74,.85,.94),.232*sky59);
                float shade=1.-smoothstep(.003,.105,abs(p.y-head+.06));
                clear*=vec3(.761,.805,.881)*(1.-.321*shade);
            }else clear*=.677;
            return clear;
        }
    }
    // 021–024 and 034. A single shadowed window line connects the
    // vertical blade banks. Preserve the dark vertical return at the low
    // wing of AD and the exposed, unshaded sky above the library podium.
    bool lib69=p.x>38. && p.x<126. && p.z>27.7 && p.z<79. && p.y<18.;
    bool ad69=p.x>206. && p.x<211.55 && p.z>25.5 && p.z<85.;
    bool utility69=p.x>24. && p.x<29. && p.z> -206. && p.z< -162. && p.y<7.;
    bool lower69=p.z>27.98 && p.z<28.396 && p.y<8.87 && abs(n.z)>.9;
    if(abs(n.y)<.15 && ((lib69 && !lower69) || ad69 || utility69)){
        bool axis=abs(n.z)<.5;
        float u=axis?p.z:p.x;
        float sill=ad69?.26:(utility69?.176:.087);
        // The two upper floors have real transoms at 12.756 / 13.630.
        // Only the glass behind these rails gets the book-page frit.
        bool upper=lib69 && p.x>56.99 && p.y>9.532 && p.y<17.78;
        float story=ad69?4.08:4.394;
        float top=utility69?3.99:sill+(floor((p.y-sill)/story)+1.)*story;
        if(upper)top=p.y<13.63?12.756:17.033;
        float face=axis?view46.z:view46.x;
        vec2 back=vec2(u,p.y)+vec2(face,view46.y)*(ad69?2.93:2.317)/max(.22,incidence);
        float pitch=ad69?4.553:5.982;
        float edge=abs(mod(back.x+pitch*.5,pitch)-pitch*.5);
        float leg=1.-smoothstep(.137,.167+px,edge);
        float lights=1.-smoothstep(.024,.056+px,abs(back.y-top+.527));
        float side=smoothstep(top-.51,top-.33,back.y);
        float heads=smoothstep(top-.346,top-.016,p.y);
        float column=1.-smoothstep(.065,.116+px,abs(back.y-top));
        vec3 inside=mix(vec3(.081,.108,.113),vec3(.297,.301,.28),leg);
        inside=mix(inside,vec3(.263,.261,.247),side);
        inside*=(1.-.69*night)*(1.-column*.31);
        inside+=vec3(.784,.736,.619)*lights*smoothstep(.419,.65,edge)*fidelity*(.61+.36*night);
        vec3 silver=mix(mirror,vec3(dot(mirror,vec3(.26,.61,.13))),.39);
        float reflectance=mix((ad69?.387:(utility69?.307:.46))+.174*sky59,.886,fresnel);
        float bay=floor((back.x+pitch*.5)/pitch);
        float occupied=smoothstep(-.57,.53,sin(bay*2.41+top*1.31));
        inside+=night*vec3(.484,.347,.211)*(.11+.71*occupied)*(.37+.63*side)*(1.-leg);
        if(lib69 && !upper){
            float slit=smoothstep(.26,.87,edge)*(1.-side);
            inside+=vec3(.214,.267,.242)*slit*(1.-night)*smoothstep(.08,1.08,top-back.y);
            reflectance*=.87;
        }
        vec3 result=mix(inside,silver*vec3(.865,.954,1.019),reflectance*(1.-.54*night));
        if(upper){
            float spandrel=step(17.032,p.y);
            // Keep the intermediate band as glazing. A slim actual
            // transom already exists at 13.193 m (public67.library).
            float middle=step(12.755,p.y)*(1.-step(13.63,p.y));
            float frit=screen72(p.y-9.541,.089,.235+.092*max(middle,spandrel),px);
            vec2 viewBack=vec2(u,p.y)+vec2(face,view46.y)*(1.52/max(.16,incidence));
            float end=abs(mod(viewBack.x+2.99,5.98)-2.99);
            float run=1.-smoothstep(.029,.054+px,abs(viewBack.y-top+.362));
            float bars=1.-smoothstep(.091,.132+px,end);
            float bright=smoothstep(.49,.83,end)*(1.-smoothstep(2.49,2.69,end));
            result*=1.-.28*bars*fidelity;
            result+=vec3(.637,.579,.481)*bright*run*fidelity*(.56+.34*night);
            result=mix(result,silver*vec3(.562,.687,.739),.41*middle);
            vec3 backing=mix(vec3(.081,.133,.171)*(1.-.72*night),silver,.187);
            result=mix(result,backing,.886*spandrel);
            result=mix(result,vec3(.755,.811,.823)*(1.-.78*night),frit*.53);
        }
        if(lib69){
            // 021, 023. The reflective outer skin sits above a darker
            // reading room. Only the recessed slab edge is near black.
            float shelf79=1.-smoothstep(.061,.154+px,abs(p.y-8.81));
            vec3 blue79=mix(vec3(.617,.728,.841),vec3(.834,.932,1.096),(upper?1.:0.));
            result*=mix(blue79,vec3(1.),night)*(1.-.41*shelf79);
            if(upper){
                float line79=min(abs(p.y-12.51),abs(p.y-16.835));
                result+=night*vec3(.615,.497,.313)*(1.-smoothstep(.035,.116+px,line79));
            }
        }else if(ad69){
            // O19. A deeper slate tone is visible in the return above
            // the short south bank. Floor shadows stop at the corner.
            vec3 sky79=mix(vec3(.091,.172,.29),vec3(.392,.55,.713),smoothstep(6.9,23.7,p.y));
            float joint79=abs(mod(p.y-.196,4.08)-2.04);
            result=mix(result,sky79,.641*(1.-night)*(1.-fresnel)*smoothstep(55.,68.,p.z));
            result*=1.-.23*smoothstep(1.66,1.89,joint79);
        }
        float portico=ad69 && p.z>49.34 && p.z<56.32 && p.y<9.25?.6:1.;
        return result*(1.-.324*heads)*portico;
    }
    // D13. The north podium has a second row of supports behind the
    // glass. Reproject it with eye movement, leaving the real fins in front.
    if(lib69 && lower69){
        vec2 interior=p.xy+view46.xy*(2.9/max(.26,abs(view46.z)));
        float col=abs(fract((interior.x-83.)/6.08+.5)-.5)*6.08;
        float pillar=1.-smoothstep(.184,.213+px,col);
        float floorLine=1.-smoothstep(.077,.128+px,abs(interior.y-4.17));
        float light=1.-smoothstep(.022,.043+px,abs(mod(interior.y,4.17)-3.76));
        light*=smoothstep(.33,.46,col);
        // 023: a second line of daylight is visible between the
        // inner piers. Its verticals must shift under a raking view.
        vec2 rear=p.xy+view46.xy*(6.37/max(.26,abs(view46.z)));
        float repeatX=abs(mod(rear.x-83.+3.04,6.08)-3.04);
        float repeatY=mod(rear.y-.11,4.17);
        float aperture72=smoothstep(.54,.64+px,repeatX)*smoothstep(.3,.47,repeatY)
                     *(1.-smoothstep(3.39,3.67,repeatY))*step(.17,rear.y)
                     *(1.-smoothstep(8.05,8.41,rear.y));
        float bar=1.-smoothstep(.027,.046+px,abs(mod(rear.x-83.+.76,1.52)-.76));
        vec3 behind=mix(vec3(.124,.155,.162),vec3(.454,.556,.536),aperture72*(1.-.81*bar));
        vec3 inside=mix(behind,vec3(.319,.321,.304),max(pillar,floorLine));
        float row=floor((interior.x-83.)/6.08+.5);
        float on=smoothstep(-.55,.63,sin(row*2.37+step(4.21,interior.y)*3.12));
        inside=inside*(1.-.58*night)+vec3(.369,.262,.174)*night*on*(1.-pillar);
        inside+=vec3(.78,.716,.591)*light*near46*(.42+.58*on);
        vec3 lowerGlass=mix(inside,mirror,(.343+.347*fresnel)*(1.-.49*night));
        return mix(lowerGlass,mirror,smoothstep(.56,.92,1.-incidence));
    }
    // B03 looks across the court at the red return of the adjoining
    // reading room. The sign of the ray and the shared plane keep the
    // reflected window jambs continuous across the door transom.
    if(p.z> -154. && p.z< -152. && abs(p.x-206.7)<3.76 &&
       p.y>2.64 && p.y<3.56 && ray.z>.23 && era28.z==0.){
        // The north-facing return of 15A is at Z=-101.1.
        vec3 hit=p+ray*((-101.1-p.z)/ray.z);
        float jamb=abs(fract((hit.x-213.25)/3.18+.5)-.5);
        float storey=fract((hit.y-.43)/3.76);
        float trim=1.-smoothstep(.02,.046+px,jamb);
        float edge=1.-smoothstep(.06,.12+px,abs(storey-.74));
        vec3 facing=mix(vec3(.252,.324,.352),vec3(.657,.664,.634),max(trim,edge));
        float mask=smoothstep(0.,.43,hit.y)*(1.-smoothstep(20.7,21.3,hit.y));
        mask*=1.-smoothstep(46.,47.,abs(hit.x-205.4));
        mirror=mix(mirror,facing,.51*mask*near46*(1.-night));
    }
    // 4127–4134. The upper and lower glass turn on one plane.
    // Reflect the return using the camera ray. A pane's UV must never
    // repeat the end bay as it would on a tiled decal.
    if(p.x> -317.84 && p.x< -253.3 && p.z> -27.04 && p.z<84.17 && abs(n.y)<.15){
        vec2 tangent=vec2(.164399,.986394);
        vec2 normal=vec2(-tangent.y,tangent.x);
        vec2 west=p.xz-vec2(-270.708,-6.25);
        float across=dot(west,tangent);
        float depth=dot(west,normal);
        bool portal=across> -8.34 && across<6.02 && depth>.38 && depth<1.71;
        bool corner=abs(p.z+26.682)<1.55 && abs(n.z)>.93;
        if((across> -18.6 && across<91.59 && depth> -.431 && depth<1.52 && abs(n.x)>.84) || corner){
            float head=portal?(p.y<3.61 && across> -4.61?3.543:15.346):
                         (p.y<4.17?4.134:(p.y<8.14?8.066:(p.y<12.16?12.084:15.811)));
            float bottom=portal?.07:max(.143,head-3.86);
            vec3 glass=reveal69(p,n,ray,view46,mirror,px,fidelity,fresnel,false,false,
                              portal,bottom,head);
            float sky=smoothstep(.11,.66,ray.y);
            if(!portal){
                float silver=dot(mirror,vec3(.264,.619,.117));
                vec3 outside=mix(mirror,vec3(silver)*vec3(.733,.922,.963),.62);
                float band=1.-smoothstep(.011,.061+px,abs(p.y-head+.221));
                return mix(glass*.724,outside*(.841-.38*band),(.475+.29*sky)*(1.-.38*night));
            }
            float du=dot(ray.xz,tangent);
            float t=(-9.02-across)/min(du,-.001);
            float h=p.y+t*ray.y;
            float d=dot(west+t*ray.xz,normal);
            vec3 film=mix(mirror*vec3(.843,.941,1.046),vec3(.202,.306,.466)*(.99-.833*night),sky*.61);
            if(du<-.01 && t>0. && d>.85 && d<24.6 && h>0. && h<16.24){
                float aa=clamp(px*(1.+t*.09),.012,.137);
                float x=abs(fract((d-.85)/4.389)-.5)*4.389;
                float y=abs(fract((h-.19)/3.88+.5)-.5)*3.88;
                float face=1.-smoothstep(.65,.68+aa,x);
                float beam=1.-smoothstep(.069,.078+aa,y);
                float mull=1.-smoothstep(.031,.049+aa,abs(x-1.698));
                vec3 wing=mix(vec3(.099,.167,.196),vec3(.668,.661,.63),face);
                wing=mix(wing,vec3(.846,.872,.84),max(mull,beam));
                float vis=smoothstep(.85,1.15,d)*(1.-smoothstep(22.,24.6,d))*(1.-smoothstep(16.04,16.24,h));
                film=mix(film,wing,.938*vis*fidelity*(1.-night));
            }
            float cover=smoothstep(15.31,15.597,p.y+1.337*view46.y/max(.24,incidence));
            bool base=p.y<3.644 && across> -4.66;
            float amount=(base?.29:.772+.109*fresnel)*(1.-.57*night);
            vec3 result=mix(glass*(base?.677:.79),film,amount);
            return result*(1.-.51*cover);
        }
    }
    // 0568: use the existing canopy field at the two trees in front of
    // the link. Sample it at the reflected position, not in pane UV.
    if(abs(p.x+177.36)<.13 && abs(p.z+117.46)<8.33 &&
       p.y>4.71 && p.y<8.03 && ray.x<-.18 && era28.z==0.){
        vec3 rayHit=p+ray*((-185.46-p.x)/ray.x);
        float crown=bank28(rayHit.xz,.31).g*32.;
        float foliage=smoothstep(rayHit.y-.61,rayHit.y+.54,crown);
        vec3 leaves=mix(vec3(.111,.181,.172),vec3(.296,.382,.297),smoothstep(4.,8.,rayHit.y));
        return mix(vec3(.187,.258,.289),mix(mirror,leaves,foliage*.82),.61*near46)*(1.-.72*night);
    }
    vec3 iron=mix(vec3(.112,.164,.207),dye*.54,.26);
    vec3 film=mirror*vec3(.939,.982,1.)+vec3(.003,.011,.019);
    if(abs(n.y)<.19 && p.y<17.4 && ((p.x>280.5 && p.x<354.235 && p.z>24.45 && p.z<26.41) ||
        (p.x>329.858 && p.x<363.428 && p.z>68.203 && p.z<70.431) ||
        (p.x>362.172 && p.x<375.625 && p.z>40.96 && p.z<48.01))){
        // Recessed panes in 3663/64 face north across the lawn. The rim
        // of the roof shades the top of each opening, not the stone face.
        float light=smoothstep(-.11,.539,ray.y);
        float sky=.13+.262*light+.4*fresnel;
        float base=smoothstep(.03,4.22,p.y);
        vec3 color=mix(vec3(.091,.121,.144)*(1.-.69*night),mirror,.219+sky*.684);
        return color*(.68+.32*base)*(1.-.159*smoothstep(15.145,16.177,p.y));
    }
    // 3647, 3690, 3705, 3719. The paired door leaves are in
    // separate hardware batches but share the curtain wall's reflection.
    if(p.x>223. && p.x<381.81 && p.z< -7. && p.z> -49. && p.y<4.34 && abs(n.y)<.21){
        vec3 glass=hallReturn69(p,ray,mirror,near46,px);
        float sky=smoothstep(-.074,.381,ray.y);
        vec3 dark=vec3(.057,.079,.088)*(1.-.77*night);
        return mix(dark,glass,.583+.201*fresnel+.103*sky);
    }
    // 3814–3962. Across a residence lobby the far wall, lights and
    // window reflection continue across the doors. The pale stone wing
    // opposite is only visible up to its roof. Use world metres here
    // since the real centre lites and side lites have different widths.
    bool dorm69=p.x>29.18 && p.x<265.66 && p.z< -61. && p.z> -228. &&
                (p.x<138.7 || p.x>156.77) && abs(n.y)<.14;
    // The two six-bay stairs face the north road. Place both flights
    // behind the uninterrupted lite at fixed world depths. The exterior
    // mullions, portal, treads and opaque returns are in stairwell69.
    bool lobbyH=abs(p.z+214.7525)<.016 && p.x>85.10 && p.x<94.35;
    bool lobbyD=abs(p.z+224.7465)<.016 && p.x>197.618 && p.x<207.08;
    if((lobbyH||lobbyD) && abs(n.z)>.98 && p.y<21.106){
        float hand=lobbyH?1.:-1.;
        float first=lobbyH?85.111:207.07;
        vec2 delta=view46.xy/max(.25,incidence);
        vec2 q=p.xy+delta*1.488;
        float run=clamp(((q.x-first)*hand-2.006)/4.718,0.,1.);
        float v=mod(q.y-.714,4.571);
        float aa=clamp(px*1.079,.013,.284);
        float flight=1.-smoothstep(.123,.146+aa,abs(v-(.274+(1.-run)*1.993)));
        vec2 back=p.xy+delta*2.966;
        float up=clamp(((back.x-first)*hand-2.006)/4.718,0.,1.);
        float y=mod(back.y-.714,4.571);
        float upper=1.-smoothstep(.127,.157+aa,abs(y-(2.267+up*2.013)));
        float slab=1.-smoothstep(.157,.193+aa,min(y,4.571-y));
        float grille=1.-smoothstep(.019,.037+aa,abs(v-(1.136+(1.-run)*1.993)));
        vec3 recess=mix(vec3(.151,.209,.213),vec3(.271,.349,.354),
                        smoothstep(.34,1.268,y)*(1.-smoothstep(3.31,4.519,y)));
        recess+=vec3(.226,.211,.196)*max(slab,.77*upper);
        recess=mix(recess,vec3(.537,.591,.581),max(flight,grille*.78)*fidelity);
        vec3 silver=mix(mirror,vec3(.73,.824,.884),.38*sky59);
        vec3 backlight=mix(recess,vec3(.64,.561,.454)*(.569+.366*flight),night*.816);
        return mix(backlight,silver,clamp(.358+.149*sky59+.316*fresnel+.086*gold-.161*night,.16,.83));
    }
    if(dorm69 && p.y<4.201){
        bool angled=abs(n.x)>.217 && abs(n.x)<.573;
        bool low=abs(p.z+152.854)<.546 && abs(p.x-206.7)<4.116 ||
                 abs(p.x-136.18)<.786 && abs(p.z+152.674)<5.967 ||
                 abs(p.x-30.48)<.808 && abs(p.z+120.744)<4.321;
        bool doorway=angled || low ||
                 (abs(p.z+64.365)<.64 && abs(p.x-102.072)<2.435) ||
                 (abs(p.z+62.15)<.629 && abs(p.x-88.963)<3.323) ||
                 (abs(p.z+71.01)<.719 && abs(p.x-209.012)<3.332);
        vec2 t=vec2(n.z,-n.x);
        float across=dot(t,p.xz);
        float slope=dot(t,view46.xz)/max(incidence,.19);
        float rise=view46.y/max(incidence,.19);
        vec2 back=vec2(across,p.y)+vec2(slope,rise)*6.875;
        vec2 nearPost=vec2(across,p.y)+vec2(slope,rise)*1.615;
        float top=angled?4.165:(low?3.556:4.041);
        float aa=clamp(px*(1.34+abs(slope)),.009,.233);
        float aperture=smoothstep(.037,.214,back.y)*(1.-smoothstep(top-.556,top-.376,back.y));
        float jamb=abs(mod(back.x+.828,1.656)-.828);
        float crossbar=1.-smoothstep(.026,.048+aa,abs(back.y-2.506));
        float frame=max(1.-smoothstep(.032,.065+aa,jamb),crossbar);
        float pier=1.-smoothstep(.181,.245+aa,abs(mod(nearPost.x+3.133,6.266)-3.133));
        float roof=smoothstep(top-.448,top-.213,nearPost.y);
        float floorShade=1.-smoothstep(-.241,.054,back.y);
        vec3 inner=mix(vec3(.082,.091,.099),vec3(.405,.447,.445),aperture*(1.-.76*frame));
        inner=mix(inner,vec3(.239,.245,.222),floorShade);
        inner=mix(inner,vec3(.244,.254,.239),pier*(1.-floorShade*.57));
        inner=mix(inner,vec3(.107,.123,.124),roof);
        float lamp=1.-smoothstep(.013,.036+aa,abs(nearPost.y-top+.361));
        float line=1.-smoothstep(1.262,1.381,abs(mod(nearPost.x+1.723,3.446)-1.723));
        inner=inner*(1.-.724*night)+vec3(.622,.563,.434)*(night*(.067+.357*aperture)+
              lamp*line*fidelity*(.611+.313*night));
        vec3 through=mix(inner,vec3(.083,.127,.151)*(1.-.58*night),doorway?.117:.32);
        // Steep rays hit the canopy underside. At a lower angle a single
        // reflection of the window reveals crosses the whole transom.
        float outsideHeight=p.y+ray.y*(angled?20.6:24.3)/max(incidence,.18);
        float u=across+slope*(angled?20.6:24.3);
        vec2 grid=abs(fract(vec2((u+.79)/3.39,(outsideHeight-6.54)/4.615)+.5)-.5);
        float blur=clamp(.031+px*1.435,.019,.21);
        float visible=smoothstep(3.934,4.556,outsideHeight)*(1.-smoothstep(22.18,23.106,outsideHeight));
        float window=1.-smoothstep(.342-blur,.342+blur,max(grid.x,grid.y*1.18));
        vec3 distant=mix(vec3(.596,.613,.595),vec3(.214,.284,.301),window);
        distant*=1.-.29*(1.-smoothstep(.018,.037+blur,abs(grid.x-.112)));
        float cover=smoothstep(top-.291,top+.028,p.y+(angled?3.804:(low?.582:2.19))*rise);
        vec3 reflection=mix(film,distant,.338*visible*fidelity*(1.-night));
        reflection*=1.-.596*cover;
        if(angled)reflection=mix(reflection,vec3(.29,.086,.073)*(1.-.72*night),cover*.676);
        reflection=mix(reflection,vec3(.31,.317,.305)*(1.-.69*night),
                             (1.-smoothstep(-.4,-.023,ray.y))*.386);
        float k=mix(doorway?.342:.463,.846,fresnel);
        vec3 pane=mix(through,reflection,k*(1.-.39*night));
        // A clear view below the lintel with a narrow shadow at the head.
        return pane*(1.-.337*smoothstep(top-.262,top,p.y))*(doorway?.97:.926);
    }
    // The four panes of each angled residence lounge share a recessed
    // ceiling and a single reflected sky. Keep mullions on the real mesh.
    if(p.y>5.24 && p.y<22.02 && p.x>65. && p.x<235. && p.z< -82. &&
       p.z> -210. && abs(n.y)<.04 && abs(n.x)>.28 && abs(n.x)<.5 &&
       min(metres.x,metres.y)<.008){
        vec2 tangent=vec2(n.z,-n.x);
        float u=dot(p.xz,tangent);
        float advance=dot(view46.xz,tangent)/max(.27,incidence);
        bool lowBay=(p.z> -181. && p.z< -100.);
        float first=lowBay?9.46:9.42;
        float second=lowBay?13.88:13.74;
        float floorY=p.y<first?5.28:(p.y<second?first:(p.y<18.03?second:18.03));
        float topY=p.y<first?first:(p.y<second?second:(lowBay?18.01:(p.y<18.03?18.03:21.91)));
        float depth=(topY-.42-p.y)/max(.02,view46.y);
        float travel=clamp(depth*incidence,.0,6.);
        float innerU=u+advance*travel;
        float ceiling=(1.-smoothstep(4.8,6.,travel))*smoothstep(.02,.19,view46.y);
        float shadow=smoothstep(topY-.61,topY,p.y);
        float col=abs(fract((u+advance*2.18)*.251+.5)-.5);
        float returnWall=1.-smoothstep(.019,.037+.34*px,col);
        vec3 room=mix(vec3(.105,.142,.157),vec3(.349,.353,.333),returnWall*.54);
        room*=.74+.26*smoothstep(floorY,floorY+1.31,p.y);
        // The ceiling is seen through the outer glass. Its light strips
        // recede with the eye instead of being painted onto the panes.
        float joint=abs(fract(innerU*.811+.5)-.5);
        float footprint=clamp(.811*px*(1.+abs(advance)/max(.23,view46.y)),.004,.4);
        float strip=1.-smoothstep(max(.0,.024-footprint),.024+footprint,joint);
        float light=strip*min(1.,.047/footprint)*smoothstep(.86,1.29,travel)
                    *(1.-smoothstep(3.1,4.26,travel))*near46;
        vec3 overhead=mix(vec3(.397,.39,.362),vec3(.18,.204,.216),shadow);
        room=mix(room,overhead,ceiling)*(1.-.78*night);
        room+=vec3(.47,.429,.366)*light*ceiling*(.42+.58*night);
        vec3 sky=mix(vec3(.751,.798,.818),vec3(.447,.60,.714),smoothstep(.0,.85,ray.y));
        vec3 coating=mix(film,sky,smoothstep(.01,.42,ray.y)*.63*(1.-night));
        // 3818 / 3903. The dark slab band recurs once per floor,
        // keeping the reflected elevations legible across all four lites.
        vec2 target=vec2(u,p.y)+vec2(advance,ray.y/max(.21,incidence))*19.88;
        float occupied=smoothstep(3.56,4.34,target.y)*(1.-smoothstep(19.72,22.86,target.y));
        vec2 q=abs(fract(vec2(target.x/3.518,(target.y-6.479)/4.537)+.5)-.5);
        float pane=1.-smoothstep(.265-px,.316+px,max(q.x,q.y*1.164));
        vec3 opposite=mix(vec3(.541,.564,.567),vec3(.145,.207,.234),pane);
        // Facing blocks are visible mainly below the line of the trees.
        // Keep the sky and the recessed ceiling legible at eye level.
        float lowStorey=1.-smoothstep(5.56,13.14,p.y);
        float exposure=mix(.185,.421,lowStorey)*(.64+.36*fresnel);
        coating=mix(coating,opposite,occupied*exposure*fidelity*(1.-night));
        room+=vec3(.652,.688,.699)*light*ceiling*(1.-night);
        float weight=mix(.476+.132*sky59,.836,fresnel);
        return mix(room,coating,weight*(1.-.42*night))*(1.-.32*shadow);
    }
    if(dorm69 && p.y>4.31 && p.y<23.29){
        // Folded red rims in 3623, 3760, 3769, 3789 and 3738–40 / 3883.
        // The lower B stair has three storeys, the D corners four.
        // Use the local curtain planes to keep neighbouring casements opaque.
        bool shortBay=p.y>5.32 && p.y<15.59 &&
          ((abs(p.x-263.111)<.044 && p.z< -132.68 && p.z> -136.34) ||
           (abs(p.z+136.341)<.043 && p.x>256.83 && p.x<263.12));
        bool cornerD=p.y>4.912 && p.y<23.028 &&
          ((abs(p.x-251.30)<.132 && p.z< -219.776 && p.z> -225.581) ||
           (abs(p.z+225.527)<.147 && p.x>245.31 && p.x<251.34) ||
           (abs(p.x-157.923)<.139 && p.z< -219.618 && p.z> -225.421) ||
           (abs(p.z+225.317)<.136 && p.x>157.894 && p.x<163.986));
        if(shortBay || cornerD){
            float floorH=shortBay?3.716:4.456;
            float baseY=shortBay?4.307:5.1;
            float story=floor((p.y-baseY)/floorH);
            float within=p.y-(story*floorH+baseY);
            float band=shortBay?smoothstep(floorH-.47,floorH-.16,within):
                       1.-smoothstep(.75,.974,within);
            float aa=clamp(px*1.47,.013,.238);
            vec3 dir=view46/max(.163,incidence);
            vec2 along=vec2(n.z,-n.x);
            float back=p.y+dir.y*1.43-(story*floorH+baseY);
            float offset=dot(p.xz+1.43*dir.xz,along);
            float rail=1.-smoothstep(.026,.042+aa,abs(back-(shortBay?1.04:1.812)));
            float stile=1.-smoothstep(.026,.043+aa,abs(fract(offset/1.497)-.5)*1.497);
            float post=stile*step(.458,back)*step(back,1.824);
            float slab=smoothstep(floorH-.276-aa,floorH-.179+aa,back);
            vec3 depth=mix(vec3(.185,.236,.252),vec3(.34,.384,.393),slab);
            depth+=vec3(.278,.264,.211)*max(post,rail)*fidelity;
            // 3769. Narrow parallel ceiling strips recede behind the glass.
            if(!shortBay && dir.y>.077){
                float r=(floorH-.329-within)/dir.y;
                // The two lites see one set of parallel recessed lamps.
                // Reflecting the strips independently at the corner made
                // a chevron through every floor on the opposite face.
                vec2 hit=p.xz+r*dir.xz;
                float axis=hit.x;
                float glow=1.-smoothstep(.022,.043+aa,abs(fract(axis/1.467)-.5)*1.467);
                float strip=smoothstep(.411,.625,r)*(1.-smoothstep(3.21,3.504,r));
                float louvre=smoothstep(.36,.883,abs(n.z))*(1.-smoothstep(7.,17.,p.y)*.883);
                depth+=vec3(.832,.818,.71)*glow*strip*fidelity*louvre;
            }
            vec3 silver=mix(vec3(.594,.676,.705),vec3(.829,.851,.874),sky59);
            vec3 reflected=mix(mirror,silver,.34+.233*sky59);
            vec3 vision=mix(depth,reflected,.57+.097*sky59+.196*fresnel);
            vec3 lit=mix(depth*vec3(1.41,1.027,.725),mirror,.299+.299*fresnel);
            vec3 finish=mix(vision,lit,night);
            return mix(finish,vec3(.226,.289,.339)*(1.-.73*night),.67*band);
        }
        // 3925 and 3941. Recessed stair glazing, uncurtained,
        // with the landings behind the continuous mullion line.
        if(abs(n.x)>.91 && p.y>4.977 && (
           (abs(p.x-159.275)<.218 && abs(p.z+77.483)<2.351) ||
           (abs(p.x-135.826)<.218 && abs(p.z+71.267)<2.351))){
            float u=p.x>145.?p.z+77.483:-p.z-71.267;
            float across=u+view46.z*1.16/max(.17,incidence);
            float y=p.y+view46.y*1.16/max(.17,incidence);
            float landing=mod(y-4.299,4.685);
            float flight=abs(landing-2.332-clamp(across,-1.904,1.904)*.597);
            float edge=1.-smoothstep(.073,.121+px,flight);
            float solid=1.-smoothstep(.246,.356+px,min(landing,4.685-landing));
            float upright=1.-smoothstep(.138,.189+px,abs(abs(across)-1.397));
            vec3 backing=mix(vec3(.068,.089,.103),vec3(.274,.287,.277),max(solid,.69*upright));
            backing=mix(backing,vec3(.407,.416,.394),edge*.829*fidelity);
            backing=mix(backing,vec3(.647,.512,.317)*(.67+.24*edge),.66*night);
            return mix(backing,mirror,mix(.422,.819,fresnel)*(1.-night*.51));
        }
        bool stair=(abs(p.x-164.602)<.714 && abs(p.z+101.119)<.191) ||
                   (abs(p.x-106.2)<1.211 && abs(p.z+64.64)<.37) ||
                   (abs(p.x-188.884)<1.199 && abs(p.z+71.534)<.44);
        float h=p.z< -101. && p.z> -184.6?3.716:4.677;
        float lo=4.311+h*floor((p.y-4.311)/h);
        float hi=lo+h;
        vec2 along=vec2(n.z,-n.x);
        vec2 slope=vec2(dot(view46.xz,along),view46.y)/max(.19,incidence);
        vec2 rear=vec2(dot(p.xz,along),p.y)+slope*.524;
        float seed=fract((floor(address.y*.5)+.5)*.4971+floor(lo)*.3613);
        float aa=clamp(px*1.377,.011,.21);
        float curtains=1.-smoothstep(.189,.274,seed);
        float fold=.5+.5*cos(rear.x*34.+.88*sin(rear.x*5.417));
        float fabric=curtains+(1.-curtains)*smoothstep(.24,.283,abs(fract(rear.x*.414)-.5))*seed;
        float rim=1.-smoothstep(.025,.081+aa,abs(rear.y-hi+1.097));
        vec3 shade=mix(vec3(.108,.133,.127),vec3(.489,.507,.477)*(.842+.153*fold*fidelity),fabric);
        float occupied=smoothstep(.634,.79,seed);
        vec3 warm=vec3(.727,.554,.329)*(.051+.789*occupied);
        shade=shade*(1.-.872*night)+warm*night*(1.-fabric*.44);
        shade+=vec3(.051,.064,.059)*rim;
        if(stair || min(metres.x,metres.y)<.009){
            shade=reveal69(p,n,ray,view46,film,px,fidelity,fresnel,false,false,false,lo,hi);
        }
        float t=dot(mirror,vec3(.227,.68,.093));
        vec3 soft=mix(mirror,vec3(.949,.991,1.012)*t,.648);
        float weight=mix(.467+.109*sky59,.841,fresnel);
        return mix(shade,soft,(1.-.512*night)*weight)*(1.-.171*smoothstep(hi-.946,hi-.537,p.y));
    }
    bool ib66=p.x> -201. && p.x< -57. && p.z>110. && p.z<156.;
    bool ab66=p.z>71.13 && p.z<72.03 && abs(p.x+74.61)<5.23;
    bool foyer69=abs(p.x+149.547)<7.99;
    bool west69=abs(p.x+110.5)<2.7 && p.z>14. && p.z<70.2 && abs(n.x)>.82;
    bool east69=p.x> -76.15 && p.x< -67.9 && p.z> -55.3 && p.z<71.04 && abs(n.x)>.85;
    bool main69=east69 && abs(p.z+12.49)<12.67;
    if((ib66 || ab66 || west69 || east69) && abs(n.y)<.18){
        bool lab69=ib66 && p.x> -141.55;
        float head=ib66?(foyer69?4.23:4.64):(west69?(p.z>34.83?6.48:4.31):(main69?4.11:4.81));
        float sill=lab69?.62:(ib66 && p.z>140.?.68:(ab66 || main69 || west69?.51:.14));
        if(p.y<head && p.y>sill-.26)
            return reveal69(p,n,ray,view46,film,px,fidelity,fresnel,lab69,east69,
                            foyer69 || main69 || ab66 || west69,sill,head);
    }
    if((ib66 || ab66) && abs(n.y)<.18){
        // 4980/4982/5011. The silver blades and horizontal opaque bands
        // stay in front of the continuous window. Recess the lower rail
        // and tilt the apparent slab returns with the angle of the eye.
        vec2 top=vec2(8.1,11.8);
        float head=p.y<8.51?top.x:(p.y<12.22?top.y:15.72);
        float pitch=ib66?3.33:4.12;
        float start=ib66?-130.97:-74.61;
        vec2 slope=vec2(abs(n.x)>.71?view46.z:view46.x,view46.y)/max(.22,incidence);
        vec2 back=vec2(abs(n.x)>.71?p.z:p.x,p.y)+slope*1.78;
        float joint=abs(mod(back.x-start+pitch*.5,pitch)-pitch*.5);
        float pillar=1.-smoothstep(.109,.143+px,joint);
        float blind=smoothstep(.51,.66,fract(floor((back.x-start)/pitch)*.398+head*.919));
        float bottom=head-2.86;
        float box=smoothstep(head-.39,head-.27,back.y);
        float light=1.-smoothstep(.021,.062+px,abs(back.y-head+.283));
        float shade=smoothstep(head-1.72,head-1.68,back.y)*blind;
        float lath=1.-smoothstep(.015,.039+px,abs(mod(back.y,.106)-.053));
        vec3 core=mix(vec3(.091,.122,.145),vec3(.328,.356,.359),pillar);
        core=mix(core,vec3(.513,.548,.552)*(.87+.13*lath*fidelity),shade*.76);
        core=mix(core,vec3(.282,.289,.279),box);
        core*=1.-.62*(1.-smoothstep(bottom-.04,bottom+.11,p.y));
        core=core*(1.-.71*night)+vec3(.657,.556,.39)*light*fidelity*(.48+.4*night);
        vec3 grey=vec3(dot(film,vec3(.24,.63,.13)));
        vec3 outer=mix(film,grey,.294)*vec3(.848,.941,1.009);
        float high=smoothstep(.051,.34,ray.y);
        float cover=smoothstep(14.91,16.11,p.y);
        float strength=mix(.344+.157*high,.869,fresnel);
        return mix(core,outer,strength*(1.-.54*night))*(1.-.44*cover);
    }
    // West court mirror and recessed lobbies. Oblique walls carry their
    // own tangent. Translate the inner surfaces with the eye while the
    // seals and stone returns remain real exterior geometry.
    bool westAb49=p.x> -173. && p.x< -108.49 && p.z> -70.9 && p.z<71.66;
    bool westHotel49=p.x> -322. && p.x< -254. && p.z> -56. && p.z<84.88;
    bool quay49=p.x> -255. && p.x< -237. && p.z> -55. && p.z< -9.;
    if((westAb49 || westHotel49 || quay49) && abs(n.y)<.18){
        vec2 along49=normalize(vec2(n.z,-n.x));
        float u49=dot(p.xz,along49);
        bool tall49=(westAb49 && p.x> -114. && p.z>15.4 && p.z<35.)
                 || (westHotel49 && p.x> -276. && p.z> -15.4 && p.z<.6)
                 || (quay49 && abs(p.z+15.12)<4.33);
        vec2 slope49=vec2(dot(view46.xz,along49),view46.y)/max(.24,incidence);
        vec2 axis49=vec2(u49,p.y);
        float step49=westAb49?4.04:3.86;
        if(westAb49 && p.z>34.83)step49=6.415;
        float gap49=tall49?4.97:3.917;
        vec2 cell49=vec2(gap49,step49);
        vec2 q49=(axis49+slope49*.84-vec2(.57,.45))/cell49;
        vec2 room49=fract(q49);
        float seed49=fract(sin(dot(floor(q49),vec2(1.79,5.88)))*358.37);
        float rr49=abs(room49.x-.5);
        float recess49=1.-smoothstep(.406,.47,rr49);
        float top49=smoothstep(.832,.993,room49.y);
        float opening49=smoothstep(.028,.11,room49.y)*(1.-top49)*recess49;
        float roll49=1.-smoothstep(.0023,.009+px*.26,abs(room49.y-.851));
        float down49=smoothstep(.482,.489+px*.5,room49.y-.321*seed49);
        float louver49=1.-smoothstep(.018,.164+px*1.4,abs(fract(q49.x*19.)-.5));
        float interior49=tall49?.24:.86;
        vec3 roomTint49=mix(vec3(.086,.121,.142),vec3(.167,.224,.246),opening49);
        roomTint49+=interior49*vec3(.19,.159,.122)*down49*(.63+.279*louver49)*recess49;
        float lamp49=smoothstep(.43,.721,seed49)*interior49;
        roomTint49*=1.-.64*night;
        roomTint49+=vec3(.845,.586,.313)*(lamp49*(.08+.77*night)*opening49+roll49*recess49*(.101+.37*night));
        float foyer49=(1.-smoothstep(3.5,4.096,p.y))*(tall49?1.:.0);
        roomTint49+=vec3(.65,.384,.155)*foyer49*(.05+.861*night);
        // Keep the environment continuous across the measured joints.
        vec3 real50=film*vec3(.837,.894,.993);
        float roof50=smoothstep(.085,.512,ray.y);
        real50*=mix(vec3(.94,.973,1.),vec3(.674,.739,.897),roof50);
        real50*=1.-.237*(1.-smoothstep(-.29,.008,ray.y));
        float daylight50=1.-night;
        float overhead50=1.-smoothstep(.013,.04+px*.28,abs(room49.y-.81));
        float lamp50=overhead50*(1.-smoothstep(.086,.151,rr49))*recess49;
        float fin50=1.-smoothstep(.006,.017+px*.13,abs(room49.x-.044));
        float far50=1.-smoothstep(.006,.018+px*.14,abs(room49.x-.917));
        vec3 studio50=mix(roomTint49,vec3(.051,.087,.108),.31*daylight50);
        studio50*=1.-.417*max(fin50,far50);
        studio50+=vec3(.682,.604,.482)*lamp50*(.67+night*.237);
        float cone50=1.-smoothstep(.0,.636,incidence);
        if(tall49 && westAb49){
            // 028/5028. Cool coated glass under the limestone surround.
            // A recessed ceiling crosses the joints behind the sky.
            float t=(13.27-p.y)/max(.018,slope49.y);
            float across=p.z+t*view46.z/max(.24,incidence);
            float soffit=(1.-smoothstep(5.8,6.43,t))*step(.0,t);
            float gap=abs(mod(across-21.84355+1.95,3.9)-1.95);
            float fixture=(1.-smoothstep(.038,.062+px,gap))*smoothstep(.94,1.21,t)
                         *(1.-smoothstep(3.49,3.63,t))*near46;
            studio50=mix(studio50,vec3(.216,.237,.227)*(1.-.59*night),soffit);
            studio50+=vec3(.813,.723,.518)*soffit*fixture*(.59+.37*night);
            // Reflect the protruding left return up to the edge of
            // the plaza. Only a ray striking the wall can see a return.
            if(ray.z<-.004 && ray.x<-.01){
                float hit=(16.586-p.z)/ray.z;
                vec2 wing=p.xy+hit*ray.xy;
                float reach=smoothstep(-135.6,-135.1,wing.x)*step(0.,hit)
                           *(1.-smoothstep(19.36,19.88,wing.y));
                float gap=abs(mod(wing.x+109.64,4.28)-2.14);
                float ledge=abs(mod(wing.y-.28,4.35)-2.175);
                float lite=(1.-smoothstep(.71,.83+px,gap))*(1.-smoothstep(1.256,1.36+px,ledge));
                vec3 sidewall=mix(vec3(.469,.484,.463),vec3(.112,.181,.215),lite);
                real50=mix(real50,sidewall*(1.-.77*night),reach*.89);
            }
            real50=mix(real50,vec3(dot(real50,vec3(.23,.64,.13))),.324);
            real50*=.88+.12*smoothstep(.03,.46,ray.y);
            float stop=smoothstep(12.91,13.4,p.y+1.12*slope49.y);
            real50=mix(real50,vec3(.098,.109,.12)*(1.-.68*night),stop*.71);
        }
        float strength50=mix(.72-.223*foyer49,.948,cone50);
        float theatre50=step(34.84,p.z)*step(p.z,71.)*step(-112.44,p.x);
        vec3 mix50=mix(studio50,real50,strength50*(1.-.464*night));
        if(theatre50>.5){
            float u50=abs(fract((p.z-49.1)/3.997111+.5)-.5);
            float v50=fract((p.y-.43)/6.415);
            float shade50=smoothstep(.744,.942,v50)*.346+smoothstep(.327,.442,u50)*.22;
            float ground=1.-smoothstep(3.94,6.68,p.y);
            float recess=1.-smoothstep(1.41,1.72,abs(p.z-49.1));
            vec3 silver=vec3(dot(mix50,vec3(.25,.62,.13)));
            mix50=mix(mix50,silver,.51);
            float joint=1.-smoothstep(.023,.034+px,abs(mod(u49+slope49.x*2.,1.73)-.865));
            float head=1.-smoothstep(.026,.058+px,abs(p.y+2.*slope49.y-4.42));
            mix50*=(1.-shade50*.822)*(1.-ground*.36)*(1.-.44*recess);
            mix50+=vec3(.172,.183,.179)*max(joint,head)*near46*(1.-night);
        }
        return mix50;
    }
    // 4959/4962. Use one background across all the lights, including
    // the baked panels, with an independently moving inner column line.
    if(east69){
        bool porch=abs(p.x+72.05)<.16 && abs(p.z+12.49)<12.67 && p.y<4.13;
        bool door=abs(p.z-39.018)<1.56 && p.y<3.62;
        vec2 behind=p.zy+view46.zy*(1.42/max(.22,abs(view46.x)));
        float colDist=abs(mod(behind.x-32.19+4.155,8.31)-4.155);
        float column=1.-smoothstep(.123,.141+px,colDist);
        float low=1.-smoothstep(4.58,5.06,p.y);
        float shadow=smoothstep(14.8,19.47,p.y);
        float reflectSky=smoothstep(.018,.184,ray.y);
        vec3 neutral=vec3(dot(film,vec3(.27,.62,.11)));
        vec3 outside=mix(film,neutral,.54);
        outside=mix(outside,vec3(.776,.806,.822)*(1.-night*.88),.35*reflectSky);
        vec3 inside=mix(vec3(.067,.088,.092),vec3(.153,.178,.193),1.-low);
        inside+=column*vec3(.298,.297,.28)*(.96-colDist*.13);
        float ceiling=abs(mod(behind.y+.703,4.93)-4.41);
        float lamp=(1.-smoothstep(.021,.049+px,ceiling))*smoothstep(.42,.65,colDist);
        inside=inside*(1.-.73*night)+vec3(.63,.58,.473)*lamp*(.42+.54*night);
        // Reach across the quad, skipping the facade at the ray origin.
        // Use the campus height field, keeping the same tree and roof
        // silhouettes visible from either end of the reflecting pool.
        if(near46>.01 && ray.y<.39 && era28.z==0.){
            float seen=0.;
            for(int j=0;j<6;j++){
                float t=16.+float(j)*(7.+2.2*float(j));
                vec3 q=p+ray*t;
                vec2 heights=bank28(q.xz,.27+.17*float(j)).rg*32.;
                float tree=smoothstep(.02,.44,heights.y-max(.34,q.y));
                float wall=smoothstep(.0,.31,heights.x-max(.34,q.y));
                float signal=(1.-seen)*max(tree,wall)*smoothstep(-.28,.2,q.y);
                float axis=abs(ray.z)>abs(ray.x)?q.x:q.z;
                float joint=smoothstep(.394,.46,abs(fract(axis/3.87)-.5));
                float floorBand=smoothstep(.32,.452,abs(fract(q.y/4.16)-.5));
                vec3 facade=mix(vec3(.127,.156,.161),vec3(.453,.473,.466),max(joint,floorBand));
                vec3 leaves=vec3(.096,.126,.099)*(.82+.54*noise56(q.xy*2.));
                outside=mix(outside,mix(facade,leaves,tree)*(1.-.69*night),.46*signal*near46);
                seen+=signal;
            }
        }
        float weight=porch||door?.46:.54+.135*reflectSky;
        vec3 glazing=mix(inside,outside,mix(weight,.892,fresnel));
        float upper=smoothstep(7.84,7.93,p.y)*(1.-smoothstep(15.4,15.52,p.y));
        vec2 dotUV=p.zy*vec2(14.6,23.7);
        dotUV.x+=.5*mod(floor(dotUV.y),2.);
        float dotShape=1.-smoothstep(.164,.295,length(fract(dotUV)-.5));
        float cover=mix(dotShape,.164,smoothstep(.008,.029,px));
        glazing=mix(glazing,vec3(.86,.867,.844)*(1.-.86*night),upper*cover*.69);
        float headBand=smoothstep(13.,15.76,p.y);
        glazing*=1.-.51*shadow-.18*low-.11*headBand;
        glazing+=vec3(.043,.037,.027)*upper*reflectSky;
        if(porch||door)glazing*=.74;
        return glazing;
    }
    // V48. The low iron glass at the lake has a dark, continuous rear
    // plane. Retain the projection in world space; the secondary ceiling
    // moves with the view, while the aluminium caps remain solid geometry.
    bool hotel48=p.x< -185.31 && p.x> -320. && p.z> -53.7 && p.z<84.85;
    if(hotel48 && abs(n.y)<.56){
        bool front48=p.x> -187.2 && p.z>53.;
        bool side48=p.z<.7 && p.z> -15.6 && p.x> -275. && p.x< -266.;
        bool water48=p.z<54.1 && p.z> -21. && p.x> -252.;
        bool lobby48=(front48 && abs(p.z-73.905)<6.32)
            || side48
            || (water48 && abs(p.z+15.12)<3.91 && p.x< -235.);
        float sideU48=abs(n.x)>abs(n.z)?p.z:p.x;
        float floor48=(p.y-4.665)/3.571;
        vec2 t48=vec2(sideU48, floor48);
        float shift48=dot(view46.xz,vec2(n.z,-n.x))/max(.31,incidence);
        t48+=vec2(shift48*.294,view46.y*.159)/max(.6,incidence);
        float room48=fract(t48.x*.281+.155);
        float phase48=fract(t48.y);
        float shade48=smoothstep(.71,.98,phase48);
        float slit48=1.-smoothstep(.008,.026+px*.34,abs(phase48-.78));
        float mask48=smoothstep(.06,.22,room48)*(1.-smoothstep(.78,.96,room48));
        float light48=.5+.5*sin(floor(t48.x*.281+.155)*7.86+floor(t48.y)*2.86);
        float on48=lobby48?.85:(.093+.83*smoothstep(.34,.81,light48));
        float top48=smoothstep(1.8,12.8,p.y);
        float col48=.5+.5*cos(15.4*t48.x+.2);
        vec3 inside48=mix(vec3(.045,.072,.08),vec3(.154,.172,.172),.26+shade48*.46);
        if(!lobby48)inside48+=vec3(.095,.073,.042)*(1.-mask48)*(.67+.33*col48)*near46;
        vec3 lightFilm48=mix(film,vec3(dot(film,vec3(.235,.61,.155))),.32);
        lightFilm48*=mix(vec3(.775,.842,.879),vec3(1.078,1.045,.992),top48);
        if(lobby48)lightFilm48=mix(lightFilm48,lightFilm48*vec3(1.184,1.047,.913)
                        +vec3(.085,.053,.027),.47+.43*gold);
        float flare48=slit48*mask48*near46;
        vec3 luminous48=vec3(.922,.657,.359)*(on48*(.19+.161*shade48+.252*flare48+.107*mask48));
        inside48+=vec3(.212,.174,.121)*flare48*.47;
        inside48=mix(inside48,vec3(.023,.035,.064)+luminous48,night);
        float f48=(lobby48?.629:.452)+.168*top48+.107*gold;
        return mix(inside48,lightFilm48,mix(f48*(1.-night*.52),.913,fresnel));
    }
    // Preserve the source atlas on the original textured envelopes. Horizon
    // proxies and coloured instanced props have no local window coordinates.
    if(baked>.5){
        vec3 base46=mix(dye,dye*vec3(.76,.693,.683),.648);
        return mix(base46*(1.-.76*night),film,.453+.198*fresnel);
    }
    if(min(metres.x,metres.y)<.008){
        // Unaddressed entry panels have actual jambs. Restrict the tint to
        // vertical panels so transom rebates stay crisp at walking height.
        float h48=smoothstep(.29,3.27,p.y);
        float vestibule48=(1.-smoothstep(2.95,4.18,p.y))*near46;
        float shade48=.067*vestibule48*(1.-h48);
        vec3 entry48=mix(iron,vec3(.108,.12,.126),vestibule48*.71);
        entry48*=1.-.68*night;
        entry48+=vec3(.338,.231,.128)*vestibule48*night*(.4+.293*h48);
        // Align the internal transom across unaddressed entrance lights.
        float rail66=p.y+.82*view46.y/max(.3,incidence);
        float line66=1.-smoothstep(.027,.084+px,abs(rail66-2.83));
        entry48+=vec3(.121,.116,.105)*near46*line66*(1.-night*.6);
        float rearHeight=p.y+1.42*view46.y/max(.29,incidence);
        float soffit=smoothstep(3.04,3.66,rearHeight)*(1.-smoothstep(4.,4.48,p.y));
        entry48=mix(entry48,vec3(.405,.396,.363)*(1.-.78*night),.56*soffit);
        entry48+=vec3(.048,.062,.061)*(1.-night);
        return mix(entry48,film,.409+.419*fresnel-shade48);
    }
    vec2 tag=floor((address+.25)*.5);
    vec2 uv=clamp(address-tag*2.,vec2(0.),vec2(1.));
    float seed=(tag.y+.5)*.0625;
    bool opaque=tag.x==1.;
    bool door=tag.x==2.;
    bool home=tag.x==3.;
    bool transom=tag.x==5.;
    if(tag.x==4.)return mix(iron*(1.-.73*night),film,.167+.24*fresnel);
    float haze=smoothstep(.045,.87,ray.y+.018*p.y);
    float strength=opaque?.27:(door?.374:(home?.431:.485));
    strength+=.027*haze+.047*cloud28.y+.091*(seed-.5);
    strength=mix(strength,.948,fresnel);
    vec3 backing=mix(iron,dye,.198);
    if(opaque)backing=dye*.713+vec3(.017,.019,.025);
    float interior=0.;
    if(!opaque && !transom){
        // Only the interior plane moves. No world-space floor stripe or
        // repeated window grid crosses a door, a corner or a blind.
        vec2 axis=normalize(vec2(n.z,-n.x)+vec2(.00001));
        if((abs(axis.x)>abs(axis.y)?axis.x:axis.y)<0.)axis=-axis;
        vec2 slope=vec2(dot(view46.xz,axis),view46.y)/max(.39,incidence);
        vec2 q=uv+slope*min(vec2(.42),vec2(.46)/max(metres,vec2(.09)));
        // Recessed side reveals in metres. Intersect the inner jamb,
        // lintel or sill before the plane carrying the blind. Keep the
        // effect continuous when a row is viewed from either direction.
        vec2 hit59=mix(uv,1.-uv,step(vec2(0.),slope))*metres/max(abs(slope),vec2(.001));
        float run59=min(hit59.x,hit59.y);
        float jamb59=(1.-smoothstep(.13,.23+px,run59))*near46;
        // Intersect the upper reveal before the rear wall. At eye level
        // only a narrow ceiling is visible, widening as one looks upward.
        float ceiling=smoothstep(.872,.971+px*.16,q.y);
        float foot=1.-smoothstep(.02,.23,q.y);
        float room=1.-smoothstep(.28,.62,abs(q.x-.46));
        float reveal=1.-smoothstep(.46,.57,abs(q.x-.5));
        float lightOn=door?1.:smoothstep(home?.53:.68,.79,seed);
        float lamp=lightOn*(night+.27*gold)*(1.-.37*foot);
        float blind=home?smoothstep(.39,.447,abs(q.x-.5)-.038*seed):0.;
        vec3 rear=mix(vec3(.071,.104,.124),vec3(.293,.319,.323),.54*room);
        rear=mix(rear,vec3(.445,.438,.416),.78*ceiling);
        rear*=1.-.454*foot-.22*(1.-reveal);
        float shadeDepth=clamp((seed-.63)*1.7,0.,.62);
        if(!door && !home && metres.y>1.6){
            float roller=smoothstep(.993-shadeDepth,1.008-shadeDepth,q.y);
            rear=mix(rear,vec3(.421,.451,.444)*(.93+.07*q.y),roller*.61);
        }
        float ceilingLamp=trim28(q.y-.804,.007)*trim28(q.x-.52,.231);
        ceilingLamp*=door?.16:smoothstep(.51,.84,seed)*(home?.38:.76);
        rear+=vec3(.317,.269,.176)*ceilingLamp*(.29+.71*lightOn);
        if(door){
            float ledge=trim28((uv.y*metres.y)-.951,.012);
            rear+=vec3(.186,.241,.257)*ledge;
        }
        rear=mix(rear,vec3(.52,.524,.476)*(.891+.084*cos(34.*q.x)),.53*blind);
        float shelf59=step(hit59.y,hit59.x)*step(slope.y,0.);
        vec3 stone59=mix(vec3(.115,.127,.132),vec3(.355,.353,.324),shelf59);
        rear=mix(rear,stone59*(.67+run59),.86*jamb59);
        if(home && metres.y>1.45 && p.y>4.21){
            // Resolve the recessed sides and the ceiling as separate planes.
            // Use metres for the depth so corner windows do not stretch.
            float distanceToWall=min(run59,2.48);
            float above=step(hit59.y,hit59.x)*step(.0,slope.y);
            float side=step(hit59.x,hit59.y);
            float recess=smoothstep(.17,.31,run59)*(1.-smoothstep(2.31,2.55,run59));
            float bounce=.57+.43*smoothstep(.19,1.8,distanceToWall);
            vec3 soffit=mix(vec3(.315,.332,.339),vec3(.52,.49,.43),.26+seed*.42);
            vec3 jamb=mix(vec3(.133,.157,.162),vec3(.323,.318,.282),seed);
            vec3 revealLight=mix(vec3(.113,.13,.129),soffit,above);
            revealLight=mix(revealLight,jamb,side);
            rear=mix(rear,revealLight*bounce,recess*.89);
            float rebate=1.-smoothstep(.017,.042+px,abs(distanceToWall-.31));
            rear*=1.-.38*rebate;
            // Varied blind drops and light catching the sill behind the glass.
            float hem59=1.073-.49*smoothstep(.56,.97,seed);
            float drop59=smoothstep(hem59-.01,hem59+.01+px,q.y);
            float pleat59=.89+.09*sin(61.*q.x+.5*sin(4.*q.y));
            rear=mix(rear,vec3(.57,.548,.497)*pleat59,drop59*near46*.58*(1.-jamb59));
            rear*=1.-.21*(1.-smoothstep(.002,.01+px,abs(q.y-hem59)));
        }
        backing=mix(backing,rear,near46*(door?.8:.76));
        vec3 amber=mix(vec3(.72,.502,.303),vec3(1.,.846,.609),ceiling*.42+room*.49);
        float luminaire=trim28(q.y-.828,.011)*trim28(q.x-.46,.269)*near46;
        interior=lamp*(.56+.44*reveal);
        backing=backing*(1.-.707*night)+amber*interior*(.69+.21*ceiling+.13*blind+.42*luminaire);
    }else{
        backing*=1.-.774*night;
    }
    // Pane-local shading. Attenuate the second reflection at very oblique
    // angles and extinguish the thin warm-edge spacer at distance. It is
    // tied to the actual lite dimensions, including short corner transoms.
    vec2 pane48=min(uv,1.-uv)*metres;
    float edge48=min(pane48.x,pane48.y);
    float view48=near46*(1.-fresnel);
    if(!opaque && view48>.006){
        float foot48=1.-smoothstep(.01,.335,pane48.y);
        float spacer48=1.-smoothstep(.003,.007+.42*px,abs(edge48-.033));
        float seat48=1.-smoothstep(.0,.146+px,edge48);
        float low48=(1.-smoothstep(1.85,5.85,p.y));
        float clear48=home?.68:(door?.81:.487);
        vec3 ash48=vec3(dot(film,vec3(.2126,.7152,.0722)));
        film=mix(film,ash48,(.12+.121*low48)*view48);
        film*=1.-.166*seat48*view48;
        film+=spacer48*view48*vec3(.081,.089,.087)*(1.-night*.72);
        backing*=1.-view48*(.096*foot48+.138*seat48+.149*low48);
        strength*=1.-view48*clear48*(.051+.172*low48);
        if(home){
            // Parted drapes in the recessed side lights, warm room reveal.
            float pull48=.094+.167*seed;
            float channel48=1.-smoothstep(pull48,pull48+.022+px,pane48.x);
            float folds48=.51+.49*cos(63.*pane48.x+1.73*seed);
            float drape48=channel48*view48*(1.-smoothstep(.012,.059,px));
            vec3 linen48=mix(vec3(.219,.201,.183),vec3(.587,.521,.396),folds48);
            backing=mix(backing,linen48*(1.-night*.85+interior*.95),drape48*.59);
        }
    }
    // Outdoor sky and glass tint remain continuous over adjacent lights.
    // A clear pane keeps a dark reveal and a brighter reflected upper edge.
    if(home && p.y>4.21){
        float skyline=smoothstep(.014,.47,ray.y);
        vec3 wash=mix(vec3(.732,.784,.809),vec3(.49,.626,.741),skyline);
        film=mix(film,wash,.48*skyline*(1.-night));
        float upper=smoothstep(.05,.89,uv.y);
        backing+=vec3(.069,.094,.104)*upper*(1.-night);
        strength=mix(strength,.62+.26*fresnel,skyline*.71*(1.-night));
        film+=vec3(.054,.063,.065)*upper*(1.-night);
    }
    vec3 colour=mix(backing,film,strength);
    colour+=vec3(.095,.063,.03)*interior;
    return colour;
}

// Addressed panes only. Never stamp an edge on a sloped cut, a
// spandrel, a baked facade or a coloured survey prop.
vec3 window46(vec3 dye,vec3 p,vec3 n,vec2 address,vec2 metres,float baked,float px){
    vec3 colour=paneField72(dye,p,n,address,metres,baked,px);
    if(baked>.5 || min(metres.x,metres.y)<.085 || px>.096)return colour;
    vec2 tag=floor((address+.25)*.5);
    if(tag.x==1. || tag.x==4.)return colour;
    vec2 uv=clamp(address-tag*2.,vec2(0.),vec2(1.));
    vec2 side=min(uv,1.-uv)*metres;
    float d=min(side.x,side.y);
    float aa=clamp(px*.58,.001,.052);
    float nearEdge=1.-smoothstep(.022,.096,px);
    float shade=1.-smoothstep(.004,.064+aa,d);
    float stop=1.-smoothstep(.011-aa,.011+aa,d);
    float bevel=(1.-smoothstep(.001,.004+aa,abs(d-.017)))*min(1.,.005/aa);
    float head=1.-smoothstep(.0,.103,(1.-uv.y)*metres.y);
    colour*=1.-(.27*shade+.169*head)*nearEdge;
    colour=mix(colour,vec3(.036,.057,.064)*(1.-.64*cap28.w),stop*.87*nearEdge);
    float bevelLight=mix(.251,.97,smoothstep(.01,.94,uv.y-uv.x+.49));
    return colour+vec3(.228,.246,.256)*bevelLight*bevel*nearEdge*(1.-.71*cap28.w);
}

// Static survey props carry a linear vertex palette. A reconstructed
// triangle normal preserves thin fins without storing a normal stream.
vec3 facet36(vec3 p,vec3 fallback36){
    // p is camera relative. Its derivative is in world axes.
    vec3 f=cross(dFdx(p),dFdy(p));
    float ls=dot(f,f);
    if(ls<1.e-19)return fallback36;
    f=f*inversesqrt(ls);
    return dot(f,-p)<0.?-f:f;
}
float prop36(vec3 c,float k){
    // Avoid metallic highlights on leaves embedded in the architectural
    // batches. Exclude teal signs and the chromatic green locker enamel.
    if((k==24.||k==40.) && c.g>c.r*1.09 && c.g>c.b*1.42 && c.r>.28*c.g)return 10.;
    if(k>=51. && k<=56.){
        if(k==55. && c.b>c.r*1.21 && c.g>c.r*1.16)return 9.;
        return k;
    }
    if(k==23. || (k>=31. && k<=34.) || k==42. || k==43. || k==49. || k==50.)return k;
    // The exterior batch has both vision units and structural returns.
    // Select the blue vision glass without turning grey seals into mirrors.
    if(k==44.){
        if(c.b>.32 && c.b>1.219*c.r && c.g>1.127*c.r)return 9.;
        if(c.r>1.27*c.g && c.r>1.57*c.b)return 6.;
        return c.r>.746 && c.b<=c.r*1.035?4.:5.;
    }
    if(k==35.)return 2.;
    if(k==36.)return c.g>c.b*1.26?2.:32.;
    if(k==37.)return 3.;
    if(k==38.)return c.b>c.r*1.21 && c.g>c.r*1.16?9.:5.;
    if(k==39.)return 39.;
    if(k==40. || k==41.){
        if(c.r>.915 && c.r>c.b+.154 && c.g>.809)return 40.;
        return k==41.?6.:5.;
    }
    if(k==24.)return 5.;
    if(k==25.)return 6.;
    if(k==26.)return c.r>c.g*1.17?6.:5.;
    if(k==27.)return 0.;
    if(k==29. || k==59.)return k;
    if(k==30.)return 21.;
    return max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))>.149?5.:11.;
}
// Display-referred campus palette. The sun response is evaluated in linear
// space. Stone stays warm in direct light, cool in the shadow of an arcade.
vec3 tone36(vec3 rgb){
    vec3 c=max(vec3(0.),rgb);
    float y=dot(c,vec3(.233,.686,.081));
    c=mix(vec3(y),c,1.066);
    c=(c-.46)*1.053+.446;
    vec3 peak=max(c-.812,vec3(0.));
    return clamp(min(c,vec3(.812))+peak/(1.+peak*3.33),vec3(.014),vec3(1.));
}

// A compact isotropic GGX lobe. World-space coordinates stay locked to a
// surface through all camera modes. Coarse geometry uses only the base lobe.
vec3 material36(vec3 rgb,vec3 p,vec3 n,vec2 uv,float kind,float span,float wet,float visibility){
    float near36=1.-smoothstep(.032,.155,span);
    bool metal=kind==5.||kind==7.||kind==20.;
    bool wood=kind==6.||kind==12.||kind==19.;
    bool stone=kind==3.||kind==4.||kind==11.||kind==13.||kind==16.||kind==15.;
    bool garden=kind==2.||kind==10.;
    bool paint=metal && rgb.r>1.38*rgb.g;
    float m=metal?(paint?.16:.79):.0;
    float r=metal?(paint?.318:.38):(wood?.58:(stone?.722:(garden?.93:.82)));
    if(kind==15.||kind==18.)r=.405;
    if(kind==14.)r=.658;
    float rain=wet*.77;
    float local36=0.;
    vec2 micro36=vec2(.0);
    if(near36>.001 && era28.z!=1.){
        vec2 grainUV=uv*.254;
        if(wood)grainUV=uv*vec2(.078,1.32);
        if(metal)grainUV=uv*vec2(.026,1.84);
        vec3 g=proceduralTexture56(grainUV).rgb-.5;
        if(kind==1.||kind==2.){
            vec2 stoneUV=p.xz*31.7;
            float damp=1.-smoothstep(.015,.051,span);
            g+=damp*.48*(vec3(noise56(stoneUV),noise56(stoneUV+3.24),noise56(stoneUV*.46))-.5);
        }
        local36=(g.r*.64+g.g*.35)*near36;
        micro36=(g.rg+g.gb*.217)*near36;
        if(stone){
            vec2 veinUV=uv*vec2(.074,.257);
            vec2 marble=proceduralTexture56(veinUV+g.rg*.013).gb-.5;
            float vein=smoothstep(.164,.28,marble.x+.46*marble.y);
            rgb*=1.+(.16*marble.x-.066*vein+.087*g.r)*near36;
            rgb+=.012*vec3(1.,.77,.53)*vein*near36;
        }
        if(wood){
            float ring=sin(uv.y*127.+g.r*5.+1.32*sin(uv.x*2.1+g.b));
            rgb*=1.+(.19*g.g+.029*ring)*near36;
        }
        if(metal)rgb*=1.+(.101*g.g+.043*g.r)*near36;
    }
    r=clamp(r+local36*.175-rain*.48,.144,.985);
    vec3 v=eye28.w>.5?normalize(eye28.xyz-p):normalize(vec3(.12,.86,.52));
    vec3 N=n*mix(-1.,1.,step(0.,dot(n,v)));
    vec3 tangent=abs(N.y)>.74?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N));
    float bump=(garden?.38:(metal?.039:(stone?.119:.088)))*(1.-rain*.61);
    N=normalize(N+(tangent*micro36.x+cross(N,tangent)*micro36.y)*bump);
    vec3 l=normalize(sun28.xyz);
    vec3 h=normalize(v+l+vec3(.00003));
    float nl=max(.0,dot(N,l));
    float nv=max(.035,dot(N,v));
    float nh=clamp(dot(N,h),0.,1.);
    float vh=clamp(dot(v,h),0.,1.);
    float a=r*r;
    float a2=a*a;
    float q=nh*nh*(a2-1.)+1.;
    float D=a2/(3.14159*q*q+.00002);
    float k=(r+1.)*(r+1.)*.125;
    float G=nl/(nl*(1.-k)+k);
    G*=nv/(nv*(1.-k)+k);
    vec3 f0=mix(vec3(.038),rgb*rgb,m);
    vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
    vec3 spec=min(vec3(.53),F*(D*G/(4.*nv+.0001)));
    vec3 reflected=reflect(-v,N);
    float fres=pow(1.-clamp(nv,0.,1.),4.);
    vec3 sky=mix(vec3(.158,.196,.241),mix(rim28.rgb,cap28.rgb,smoothstep(.0,.87,reflected.y)),
                 smoothstep(-.17,.31,reflected.y));
    vec3 sunColor=mix(vec3(1.,.926,.789),vec3(1.,.484,.183),rim28.w);
    float direct=(1.-cloud28.x*.79)*(1.-cap28.w)*visibility;
    vec3 c=rgb*rgb;
    if(era28.z>=0.){
        c*=mix(vec3(.775,.854,.982),vec3(1.077,1.018,.962),smoothstep(.0,.73,nl)*visibility);
        c+=spec*sunColor*direct*(garden?.37:.85);
        c=mix(c,sky*sky,clamp((.04+fres*.65+m*.32+rain*.19)*(1.-r)*(.6+.4*visibility),0.,.64));
    }else{
        c+=vec3(.034,.025,.016)*spec;
        c*=vec3(1.022,.995,.969);
    }
    return tone36(sqrt(max(c,vec3(0.))));
}

// Shared, camera-independent finish functions. Distances are in campus metres.
// Ground classes and shading are georeferenced. Colour comes from geometry
// and metre-scale procedural finishes. The two clients use the same filters.
float seam26(vec2 p,float width) {
    vec2 q=abs(fract(p+.5)-.5);
    vec2 aa=max(fwidth(p),vec2(.00025));
    vec2 joint=1.0-smoothstep(vec2(width),aa*.84+width,q);
    joint*=1.0-smoothstep(vec2(.052),vec2(.28),aa);
    return max(joint.x,joint.y);
}

float hash26(vec2 v) {
    vec3 q=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}

// Filter the joints using the un-staggered footprint. A step in the
// staggered UVs is not a real change in the pixel size of the stone.
float bond26(vec2 p,float width,float stagger) {
    vec2 fp=max(fwidth(p),vec2(.00025));
    vec2 cell=p+vec2(stagger*mod(floor(p.y),2.0),0.);
    float tile=hash26(floor(cell));
    vec2 q=fract(cell+.5)-.5;
    vec2 gate=1.-smoothstep(vec2(.082),vec2(.36),fp);
    vec2 joint=(1.0-smoothstep(vec2(width*.46),fp*.72+width,abs(q)))*gate;
    vec2 lit=(1.0-smoothstep(vec2(width*.46),fp*.67+width,abs(q-width*2.1)))*gate;
    float closeUp=1.0-smoothstep(.081,.39,max(fp.x,fp.y));
    return 1.+closeUp*(tile-.5)*.105-.285*max(joint.x,joint.y)+.118*max(lit.x,lit.y);
}

float traceJade(float d,float width,float aa){
    return 1.-smoothstep(max(.0,width-aa*.48),width+aa*.66,abs(d));
}

// Fold the 5.92 metre arrival disc into eight identical sectors. This
// leaves the inscription lines smooth under zoom without a decal texture.
vec3 courtJade(vec2 local,vec3 thread,float span){
    float r=length(local);
    if(r>.994)discard;
    float aa=clamp(span/2.96,.0007,.025);
    vec2 q=abs(local);
    vec2 p=vec2(max(q.x,q.y),min(q.x,q.y));
    vec2 rot=vec2((p.x+p.y)*.70710678,(p.x-p.y)*.70710678);
    vec2 petal=p.y<rot.y?p:rot;
    vec3 celadon=vec3(.235,.428,.414);
    vec3 deep=vec3(.151,.293,.313);
    vec3 ivory=vec3(.828,.804,.709);
    vec3 bronze=vec3(.824,.659,.388);
    vec3 base=mix(ivory,celadon,smoothstep(.322,.322+aa,r));
    base=mix(base,deep,smoothstep(.856,.856+aa,r));
    base=mix(base,ivory,smoothstep(.914,.914+aa,r));
    base=mix(base,deep,smoothstep(.973,.973+aa,r));
    // Curved jade leaves on either side of each brass vein.
    float inside=length((petal-vec2(.568,-.182))*vec2(.885,1.))-.285;
    float outline=traceJade(inside,.004,aa);
    vec3 glaze=mix(vec3(.355,.574,.513),vec3(.595,.723,.616),smoothstep(.33,.804,petal.x));
    base=mix(base,glaze,1.-smoothstep(-aa,aa,inside));
    float spine=traceJade(petal.y,.0028,aa)*smoothstep(.325,.347,r)*(1.-smoothstep(.784,.81,r));
    vec2 offset=vec2(.92387953*(p.x)+.38268343*p.y,abs(.92387953*p.y-.38268343*p.x));
    float diamond=abs(offset.x-.627)+2.54*offset.y;
    base=mix(base,deep,1.-smoothstep(.131,.132+aa,diamond));
    float inlay=max(traceJade(diamond-.133,.0048,aa),max(outline,spine));
    float dots=traceJade(length(offset-vec2(.632,0.))-.029,.006,aa);
    float rings=max(traceJade(r-.302,.005,aa),traceJade(r-.329,.01,aa));
    rings=max(rings,max(traceJade(r-.849,.008,aa),traceJade(r-.915,.005,aa)));
    rings=max(rings,max(traceJade(r-.979,.006,aa),traceJade(r-.799,.0027,aa)));
    float ticks=min(petal.y,offset.y);
    float tick=traceJade(ticks,.006,aa)*traceJade(r-.942,.021,aa);
    float mark=traceJade(abs(petal.y)+.5*abs(r-.888),.014,aa);
    base=mix(base,bronze+thread.g*.181,max(max(rings,dots),max(inlay,mark)));
    base=mix(base,deep,tick);
    float grout=bond26(local*vec2(5.,8.),.003,.5);
    return base*(1.+.248*thread.r+.092*thread.g)*mix(1.,grout,.42);
}

// Athletics field. Work in metres so a touchline remains a line from
// ground level. Radial distance continues smoothly around both bends.
vec3 stadium31(vec3 source,vec2 point,float px,vec3 fibres,vec3 speck){
    // Frame shared by the runner traces, paint, numbers and hedges (oval69.py).
    vec2 p=point-vec2(315.894,-138.43);
    p=vec2(p.x-.007116*p.y,p.y+.007116*p.x)*.999949365;
    vec2 a=abs(p);
    // Resolve paint across each line. In a grazing view the long axis
    // of the projected pixel can be 50x the width on the ground. Using
    // it for both axes dissolved the lane boundaries into orange bands.
    vec2 gx=dFdx(p),gy=dFdy(p);
    float bend=max(0.,a.y-41.282);
    float r=length(vec2(p.x,bend));
    // The long straight starts well behind the south tangent. The finish
    // adjoins the north tangent. The last two lanes end at this line.
    float run=max(-41.282-p.y,p.y-70.93);
    float sprint=max(max(35.474-p.x,p.x-44.9816),run);
    // 3614, 3618. Recesses in the north end leave room for a raised bed.
    bool northApron=point.x>346. && point.x<363.92 && point.y< -193. &&
                    point.y> -213.65 && (point.x>354.03 || point.y> -209.39);
    bool seatsApron=point.x>350. && point.x<363.64 && point.y< -64.63 && point.y>= -201.24;
    float verge=r-44.22;
    if(verge>.27 && !northApron && !seatsApron)return source;
    float aa=clamp(px,.003,.177);
    // Thirteen full mowing passes on either side of midfield.
    // The turf has its own post centres. The middle of the crossbars
    // is at -189.99 and -87.53, a little off the oval axes.
    vec2 pitch=point-vec2(315.916,-138.76);
    vec2 side=abs(pitch);
    // F423–580. Keep the surveyed mowing pitch. Vary the nap of alternating
    // passes rather than baking the strong amber, low-angle light into the turf.
    float stripeAA87=clamp(.44*length(vec2(gx.y,gy.y)),.027,1.296);
    // F151/201: on the near touchline the lighter strip stops at
    // midfield. Follow the grain right across the goal line.
    float softEdge=max(.142,stripeAA87);
    float stripe=smoothstep(-softEdge,softEdge,-sin(3.14159265*13.*pitch.y/51.23));
    // F1294. A reversing nap changes brightness more than hue.
    vec3 grass=mix(vec3(.254,.367,.121),vec3(.356,.464,.149),stripe);
    vec3 eye92=normalize(eye28.xyz-vec3(point.x,0.,point.y));
    vec3 light92=normalize(sun28.xyz);
    float low92=(1.-smoothstep(.304,.561,light92.y))*(1.-cap28.w)*(1.-cloud28.x*.83);
    vec2 mat92=pitch*vec2(.41,2.17);
    float fibre92=noise56(mat92)-.5;
    float seed92=noise56(pitch*.151)-.5;
    float rough92=(noise56(mat92*4.633)-.5)*(1.-smoothstep(.075,.248,px));
    float noise92=.149*fibre92+.118*seed92+.091*rough92;
    float dir92=max(0.,dot(eye92,reflect(-light92,vec3(0.,1.,0.))));
    float sheen92=pow(dir92,8.)*(1.+noise92*1.79);
    grass*=1.+noise92;
    // The light-facing nap is lime at a grazing angle. Keep the darker
    // olive base visible from above and the warm kick near the sun.
    float crest92=(1.-smoothstep(.092,.473,eye92.y))*low92;
    grass*=mix(vec3(1.),vec3(.77,.645,.602),low92);
    grass*=mix(vec3(1.),vec3(1.018,1.296,.887),crest92);
    grass+=vec3(.012,.048,.009)*stripe*crest92;
    grass+=mix(vec3(.281,.188,.063),vec3(.243,.228,.052),crest92)*low92*sheen92*(.56+stripe*.442);
    // Very low viewpoints pick up the specular fibre ends, never the sky.
    grass+=vec3(.072,.058,.019)*low92*pow(dir92,41.)*(1.-smoothstep(.14,.34,eye92.y));
    // F127–205 and F1229–1353. Backscatter from the strand ends
    // leans to amber in the direction of the light, less so across it.
    float forward92=clamp(dot(eye92.xz,-light92.xz)/
        max(.062,length(eye92.xz)*length(light92.xz)),0.,1.);
    float band92=low92*pow(forward92,23.)*(.821+.231*stripe+.483*fibre92);
    float dusk92=smoothstep(.18,.48,-light92.x)*low92;
    grass*=mix(vec3(1.),vec3(.969,.901,.788),low92);
    grass+=vec3(.157,.065,.006)*band92*(.341+.659*sheen92);
    grass+=vec3(.043,.008,.007)*dusk92;
    grass+=vec3(.037,.022,.008)*low92*pow(forward92,8.);
    grass+=vec3(.154,.092,.027)*pow(dir92,18.)*low92*stripe;
    float seam87=abs(fract(13.*pitch.y/51.23+.5)-.5)*3.94077;
    grass*=1.-.049*(1.-smoothstep(.032,.078+aa,seam87))*(1.-smoothstep(.055,.2,px));
    // Compression in the goal mouths is confined to the infield.
    if(side.x<5.6 && side.y>45.4){
        vec2 worn87=(side-vec2(0.,50.56))/vec2(4.72,3.198);
        float pad87=1.-smoothstep(.108,1.,dot(worn87,worn87)+.23*fibres.g+.147*speck.b);
        grass=mix(grass,vec3(.416,.507,.223),pad87*.38);
    }
    float nap=0.;
    if(px<.078){
        vec2 fibre=p*vec2(55.,17.);
        fibre.x+=.74*sin(fibre.y*.64);
        nap=(noise56(fibre)-.5)*(1.-smoothstep(.013,.051,px));
    }
    grass+=vec3(.067,.079,.038)*(fibres.b+.75*speck.b)+.026*fibres.g;
    grass+=vec3(.117,.161,.064)*nap;
    // Bounds, midfield, centre circle and penalty areas on the inner turf.
    float border=max(side.x-33.264,side.y-51.23);
    vec2 groundAA=max(vec2(.004),sqrt(gx*gx+gy*gy));
    float borderAA=side.x-33.264>side.y-51.23?groundAA.x:groundAA.y;
    float paint=clamp((.052+.50*borderAA-abs(border))/borderAA,.0,min(1.,.104/borderAA));
    if(border<0.){
        vec2 end=vec2(side.x,51.23-side.y);
        float box=max(end.x-20.15,end.y-16.5);
        float smallBox=max(end.x-9.16,end.y-5.5);
        float spot=length(end-vec2(0.,11.));
        // Integrate each marking along its own normal. A lateral
        // projection and the penalty box have very different footprints
        // in F1274. Taking the lesser one leaves a dotted line.
        vec2 spotAxis=end-vec2(.0,11.);
        float spotArc=end.y>=16.5?abs(spot-9.15):1.;
        float centreArc=abs(length(pitch)-9.15);
        vec2 corner87=vec2(33.264-side.x,end.y);
        float cornerArc=abs(length(corner87)-1.);
        float line=min(abs(box),abs(smallBox));
        vec2 dir=line==abs(box)?
            (end.x-20.15>end.y-16.5?vec2(1.,0.):vec2(0.,1.)):
            (end.x-9.16>end.y-5.5?vec2(1.,0.):vec2(0.,1.));
        if(side.y<line){line=side.y;dir=vec2(.0,1.);}
        if(centreArc<line){line=centreArc;dir=pitch/max(.01,length(pitch));}
        if(spotArc<line){line=spotArc;dir=spotAxis*sign(pitch)*vec2(1.,-1.)/max(.01,spot);}
        if(cornerArc<line){
            line=cornerArc;
            dir=corner87*sign(pitch)/max(.01,length(corner87));
        }
        float markingAA=max(.003,length(vec2(dot(dir,gx),dot(dir,gy))));
        paint=max(paint,clamp((.051+.53*markingAA-line)/markingAA,.0,min(1.,.101/markingAA)));
        paint=max(paint,traceJade(min(spot,length(pitch)),.174,aa));
    }
    grass=mix(grass,vec3(.895,.904,.824),paint*.888);
    float lane=clamp(((sprint<0. ? p.x:r)-35.474)/1.18845,0.,sprint<0.?7.999:5.999);
    float grain=.057*fibres.r+.104*speck.g+.044*fibres.g;
    if(px<.032)grain+=(hash56(floor(149.*p))-.5)*.111*(1.-smoothstep(.004,.028,px));
    vec3 rubber=mix(vec3(.553,.228,.248),vec3(.574,.241,.26),mod(floor(lane),2.));
    rubber*=mix(vec3(1.),vec3(1.06,.843,.787),low92*(1.-crest92));
    rubber+=vec3(.031,.02,.017)*low92*pow(dir92,15.);
    rubber+=vec3(.077,.059,.036)*sheen92*low92;
    rubber*=mix(vec3(1.),vec3(.914,.962,1.087),dusk92);
    rubber+=vec3(.091,.044,.017)*band92*low92;
    // A slightly lighter strip follows the direction of travel. Keep it
    // periodic through the bend and exclude the apron beyond the lanes.
    float foot87=1.-smoothstep(.09,.44,abs(fract(lane)-.5));
    rubber+=vec3(.029,.018,.013)*foot87*(1.-smoothstep(.086,.37,px));
    // EPDM granules disappear smoothly before the lane paint does.
    float binder=noise56(p*vec2(5.31,6.76))-.5;
    float flecks=noise56(p*vec2(58.2,53.9))-.5;
    rubber+=grain+(.069*binder+.107*flecks*(1.-smoothstep(.009,.029,px)))
                    *(1.-smoothstep(.048,.145,px));
    float arcLine=abs(r-clamp(floor((r-35.474)/1.18845+.5),0.,6.)*1.18845-35.474);
    float straightLine=abs(p.x-clamp(floor((p.x-35.474)/1.18845+.5),0.,8.)*1.18845-35.474);
    float straight=max(straightLine,run);
    // IMG 3568, 3625–33. Dashes only in the area where the bend runs
    // across the straight. Retain the six continuous lines to the north.
    float offset=0.;
    if(p.x>34.8 && p.y>41.282 && p.y<58.4)
        offset=.098*smoothstep(.24,.29,abs(fract((p.y-41.282)*.87)-.5));
    // Approximate covered area of a narrow white stripe, also at aerial
    // angles. The previous fixed-width kernel lost entire lanes at distance.
    vec2 across92=vec2(p.x,sign(p.y)*bend)/max(.01,r);
    float projected=length(vec2(dot(gx,across92),dot(gy,across92)));
    float halfPx87=clamp(.51*projected,.002,.626);
    float lineDist87=min(arcLine+offset,straight);
    float marking=clamp((.025+halfPx87-lineDist87)/(2.*halfPx87),0.,min(1.,.025/halfPx87));
    if(sprint<.09){
        float trans=min(min(abs(p.y-56.54),abs(p.y-66.25)),abs(run));
        float relay=max(abs(mod(p.y+41.282,10.)-5.)-.026,straightLine-.129);
        float across=clamp(groundAA.y,.003,.218);
        float finish=clamp((.032+.5*across-trans)/across,0.,min(1.,.064/across));
        marking=max(marking,max(finish,.56*(1.-smoothstep(-aa,aa,relay))));
        float yellow=max(abs(p.y-14.66)-.033,.273-straightLine);
        if(p.y>14.66)yellow=min(yellow,max(abs(p.x-36.0682)-.038,abs(fract(p.y)-.5)-.144));
        // F2678, F2713. Leave fw61Start's two sets of numerals exposed.
        // A short transverse stroke on the approach side brackets each number.
        float top87=max(abs(p.y+40.347)-.019,.278-straightLine);
        marking=max(marking,1.-smoothstep(-aa,aa,top87));
        // F2740, F2766. The dashed yellow guide lies between the third
        // and fourth white boundaries from the turf. Keep it separate from
        // the existing lane-one guide near the opposite end of the straight.
        if(p.y> -31.71 && p.y< -5.706 && p.x>37.89 && p.x<39.026){
            // The guide terminates at the pair of short angled
            // marks before the home straight (F1334, 1344, 1351).
            vec2 guide87=vec2(p.x-38.445125,p.y+31.71);
            float dash87=max(abs(guide87.x)-.026,abs(fract(guide87.y/.615)-.5)-.168);
            float stripes92=abs(abs(guide87.y-25.892-.546*guide87.x)-.061)-.018;
            dash87=min(dash87,max(abs(guide87.x-.314)-.094,stripes92));
            float mark87=abs(mod(guide87.y+4.5,10.)-5.);
            float triangle87=max(abs(guide87.x-.197)-.097,mark87-.84*(.296-guide87.x));
            yellow=min(yellow,min(dash87,triangle87));
        }
        float chip92=hash56(floor(p*vec2(43.,49.)));
        float tint=.375+.327*noise56(floor(11.7*p));
        tint*=mix(.91,.274+1.124*chip92,1.-smoothstep(.018,.086,px));
        rubber=mix(rubber,vec3(.926,.723,.347),tint*(1.-smoothstep(-aa,aa,yellow)));
    }
    // The grass ends at the football pitch and its narrow runoff, including
    // the two red crescents inside the bends. Leave the tips grass-coloured
    // until they meet the innermost lane, without a rectangular white slab.
    float football=max(r-34.889,side.y-53.548);
    float wedge=1.;
    if(p.y< -58.12 && p.x>3.88 && p.x<27.619 && p.y> -72.58){
        float rise=-p.y-58.41;
        float left=4.145+.024*rise*rise;
        wedge=max(max(-rise,left-p.x),max(.584*p.x+.812*rise-15.74,r-33.83));
        marking=max(marking,traceJade(wedge,.028,aa));
    }
    vec3 base=vec3(.531,.217,.228)+grain+.029*low92*sheen92;
    rubber=mix(rubber*vec3(.812,.814,.84),base,smoothstep(42.51,42.68,r)*smoothstep(-aa,aa,sprint));
    // Beyond the lane paint the same plain rubber covers the whole
    // crescent. No negative lane repeats or chequered starting carpet.
    rubber=mix(base,rubber,smoothstep(35.24-aa,35.33+aa,r));
    vec3 result=mix(grass,rubber,smoothstep(-aa,aa,min(football,wedge)));
    // F1233, F1238: two short white runs north of the safety net.
    if(point.y< -193. && point.y> -197. && point.x>316.){
        float run92=max(abs(point.x-327.21)-11.53,abs(abs(point.y+195.256)-.541)-.031);
        marking=max(marking,1.-smoothstep(-aa,aa,run92));
    }
    // The damp rubber crescent beyond the grass tip, 3623. Keep it
    // flush with the lanes. It fades with surface moisture.
    if(cloud28.z>.018 && p.y< -70.1 && p.x> -9. && p.x<10. && r<35.31){
        vec2 q=(p-vec2(.72,-72.918))/vec2(6.97,1.27);
        float edge=length(q)+.068*sin(3.74*p.x+1.19*p.y)+.109*speck.g+.049*fibres.r;
        float damp=(1.-smoothstep(.878-aa,1.039+aa,edge))*cloud28.z;
        vec3 sheen=mix(result*.48,cap28.rgb,.14*(1.-smoothstep(.721,.97,edge)));
        result=mix(result,sheen,damp);
    }
    // The worn binder carries a faint red/pink tint. Area coverage
    // protects oblique lane lines, retaining the thin mark at the end.
    float ink=.81+.074*noise92-.037*foot87;
    result=mix(result,vec3(.906,.871,.876)+grain*.65,marking*ink);
    // 3564–68. Individual drain slots follow arc length on the bends and
    // run parallel to the hedge on the straight. No raised collision seam.
    float arc=41.282+r*atan(bend,max(a.x,.01));
    float along=bend>0.?arc:a.y;
    float slot=1.-smoothstep(.103,.121+aa,abs(mod(along,.497)-.2485));
    float inner=traceJade(r-35.31,.018,min(.064,2.*halfPx87));
    float outer=traceJade(verge+.195,.021,aa);
    if(p.x>33.77 && p.y> -62.72 && p.y<73.84){
        outer=traceJade(point.x-363.234,.025,aa);
        if(p.y>41.282 && p.x>35.232)inner=0.;
    }
    result=mix(result,vec3(.196,.116,.119),.504*max(inner,outer)*slot*(1.-smoothstep(.036,.095,px)));
    if(northApron && verge>-.08){
        float edge=max(abs(p.y+62.58)-.026,abs(p.x-40.6)-6.68);
        return mix(base,vec3(.91,.89,.84),1.-smoothstep(-aa,aa,edge));
    }
    return seatsApron?result:mix(result,source,smoothstep(-aa,aa,verge));
}

// Work in slab metres. Use the footprint before staggering so mortar does
// not get thicker or shimmer as the camera walks across a course.
vec3 paver41(vec2 p,vec2 pitch,vec3 albedo,vec2 metres,float span,vec3 grain,float offset){
    vec2 stepPx=max(fwidth(p),vec2(.00045));
    vec2 uv=p/pitch;
    uv.x+=offset*mod(floor(uv.y),2.);
    float id=hash26(floor(uv));
    float veil=1.-smoothstep(.058,.23,span);
    vec2 q=(fract(uv+.5)-.5)*pitch;
    float w=.0021+.00096*grain.r;
    vec2 lip=(1.-smoothstep(vec2(.0),stepPx*.69+w,abs(q)))*min(vec2(1.),(.0028/stepPx));
    vec2 rim=(1.-smoothstep(vec2(.0),stepPx*.74+.0032,abs(q-.005)))*min(vec2(1.),(.004/stepPx));
    float wear=1.-smoothstep(.002,.027,min(abs(q.x),abs(q.y))+.007*grain.g);
    // A sawn slab changes grain direction at each joint. Stable aggregates
    // fade with the footprint, keeping fine stone out of the skyline.
    vec2 block=floor(uv);
    vec2 bed=metres+vec2(8.4,2.17)*id;
    if(id>.5)bed=vec2(-bed.y,bed.x);
    float grit=.087*grain.r+.049*grain.g;
    if(span<.081){
        float matrix57=noise56(bed*vec2(6.4,9.6))-.5;
        float fine57=1.-smoothstep(.008,.039,span);
        float quartz=noise56(bed*51.3);
        float pits=smoothstep(.72,.92,quartz)-.87*(1.-smoothstep(.06,.31,quartz));
        grit+=.068*matrix57*(1.-smoothstep(.033,.081,span))+
               fine57*(.094*(quartz-.5)+.081*pits);
        if(span<.012) grit+=(hash56(floor(bed*191.))-.5)*.087*(1.-smoothstep(.002,.012,span));
    }
    float quarry=(id-.5)*.079+.045*(hash26(block*.141)-.5);
    // Maintain block-scale colour after individual aggregate is subpixel.
    float bedTone=(noise56(metres*.689)-.5)*.046*(1.-smoothstep(.28,.69,span));
    // Adjacent flags are sawn from the same stone. Limit tile-to-tile
    // hue shifts and retain the individual grain, wear and joint depth.
    vec3 c=albedo+vec3(.009,.004,-.005)*(id-.5)*veil;
    float cool=1.-smoothstep(.015,.42,id);
    c*=mix(vec3(1.019,1.003,.984),vec3(.959,.969,.971),cool*veil);
    return c*(1.+bedTone+grit+veil*(quarry-.56*max(lip.x,lip.y)+.129*max(rim.x,rim.y)-.067*wear));
}

// F986–1046. The corners and curved gaps are projected onto the lawn,
// using both paths to constrain scale. East-facing point near x=19.8 m.
vec3 cutLawn87(vec3 turf,vec2 world87,float width87,float seed87,float grain87){
    vec2 a=world87.yx-vec2(7.12,11.88);
    a.x=abs(a.x);
    if(a.x>11.2 || abs(a.y)>8.9)return turf;
    float w=clamp(width87*.63,.027,.31);
    float border=max(-a.y-7.94,(a.x*1.509+a.y-7.94)*.552);
    float curve=3.35*sqrt(max(0.,a.x-.15))+.085*a.x-7.94;
    float gap=max(.269-abs(a.y-curve)*.78,.261-a.x-1.64*max(a.y+7.21,0.));
    float d=max(border,gap)+.058*(grain87-.5);
    float inside87=1.-smoothstep(-w,w,d);
    float rim87=1.-smoothstep(.074,.148+w,abs(d));
    float cut87=.053+.333*grain87+.246*seed87+.282*noise56(world87*2.4)+.194*noise56(world87*.67);
    vec3 sunBleach=mix(vec3(.245,.289,.141),vec3(.584,.539,.36),cut87);
    float dry=.213*noise56(world87*6.97)*(1.-smoothstep(.047,.194,width87));
    float fleck92=.086*(noise56(world87*3.341)-.5)+.058*(noise56(world87*9.68)-.5);
    vec3 stubble=mix(turf,sunBleach,.653+.158*grain87)*(.964+dry+fleck92);
    return mix(turf,stubble,inside87)*(1.-.246*rim87);
}

// F928-985. Irregular split granite on both sides of the axis, in
// metres. A joint borders the two nearest blocks. Fade its coverage with
// the pixel footprint, keeping the separate header course at the grass.
vec3 groveSetts92(vec2 p,float span){
    float haze92=noise56(p*.56)-.5;
    vec3 mean92=vec3(.384,.382,.384)*(1.+.126*haze92);
    if(span>.234)return mean92;
    float rough=noise56(p*13.63)-.5;
    vec2 cells=mat2(.818,.575,-.575,.818)*p*vec2(3.87,4.847)+rough*.051;
    vec2 cell=floor(cells);
    float first=9.;
    float next92=9.;
    vec2 tile=cell;
    vec2 bevel=vec2(1.);
    for(int j=0;j<9;j++){
        vec2 offset=vec2(j%3,j/3)-1.;
        vec2 key=cell+offset;
        vec2 jitter=vec2(hash26(key+vec2(17.,33.)),hash26(key.yx-vec2(3.56,8.27)))-.5;
        vec2 delta=fract(cells)-offset-.5-.79*jitter;
        float r=dot(delta,delta)+.137*max(abs(delta.x),abs(delta.y));
        if(r<first){
            next92=first;
            first=r;
            tile=key;
            bevel=delta;
        }else next92=min(next92,r);
    }
    float aa=clamp(span*3.37,.002,.351);
    float d=next92-first;
    float grout=1.-smoothstep(.028,.116+aa,d);
    float lip=1.-smoothstep(.011,.137+aa*.49,abs(d-.141));
    float seed=hash26(tile*vec2(4.196,2.732));
    float tint=hash26(tile-2.23)-.5;
    float chips=(hash26(floor(211.*p))-.5)*(1.-smoothstep(.008,.039,span));
    float worn=.911+seed*.41+.047*rough+.125*chips+.087*tint;
    float face=dot(bevel,vec2(.713,-.695));
    vec3 stone=mean92*(worn+lip*.098*face)*vec3(1.+.093*tint,1.,1.-.095*tint);
    float contrast=mix(.589,.347,smoothstep(.014,.109,span));
    vec3 joint=mix(stone,vec3(.142,.138,.142),contrast*grout);
    return mix(joint,mean92,smoothstep(.069,.234,span));
}
vec3 quadWalk92(vec3 p,float span,vec3 dye){
    if(p.x< -36.35 || p.x>34.21 || p.y>.069 || p.z< -52.8 || p.z>65.4)return dye;
    bool south=p.z>29.43;
    bool north=p.z< -15.246;
    if(p.x>12.62 && (south || north)){
        vec2 size92=north?vec2(16.93,34.85):vec2(19.12,34.52);
        vec2 local=p.xz-(north?vec2(13.52,-51.64):vec2(13.38,30.25));
        vec2 edge92=min(local,size92-local);
        float lip=min(edge92.x,edge92.y);
        if(lip>-.013){
            // Keep the real square mulch wells and the circular drain
            // covers. The centre strip is made of large sawn blocks.
            if((north && (abs(p.y-.041)<.001 || abs(p.y-.054)<.00067)) ||
               (south && (abs(p.y-.054)<.00047 || abs(p.y-.061)<.0007))){
                if(abs(p.y-.041)<.001 || (south && abs(p.y-.054)<.00047)){
                    return vec3(.236,.201,.166)*(.871+.232*noise56(p.xz*25.3));
                }
                return dye*.789;
            }
            if(lip<.24)return vec3(.71,.701,.684)*bond26(p.xz*1.188,.008,.0);
            float strip=abs(p.x-(north?21.315:22.05));
            if(strip<.664 && edge92.y>3.849){
                vec3 flag=vec3(.542,.537,.536);
                return flag*bond26(vec2(strip*.872,p.z*1.263),.006,0.);
            }
            return groveSetts92(p.xz,span);
        }
        if(north && p.z>= -52.071 && p.x<13.54)return vec3(.747,.745,.714)*bond26(p.xz,.011,.0);
        if(south && p.x<13.148)return dye;
    }
    // F797/816 and F986/1016/1046. The lawns share a straight
    // western edge and there is a continuous forecourt beyond the paths.
    if(p.x< -29.174){
        vec2 uv=p.xz+vec2(29.174,52.071);
        vec3 chips=field56(p.xz*.33)-.5;
        return paver41(uv,vec2(.987,.4935),vec3(.667,.661,.648),p.xz,span,chips,.5);
    }
    bool rail=(p.z> -15.246 && p.z< -9.449) || (p.z>23.651 && p.z<29.49);
    bool crosswalk=p.x>=28.716 && p.z>=-15.246 && p.z<=29.49;
    if(rail || crosswalk){
        vec2 q=crosswalk?p.zx:p.xz;
        vec3 slate=vec3(.467,.464,.473)*(.966+.051*noise56(p.xz*.768));
        float joints=mix(bond26(q*vec2(1.579,3.158),.0047,.5),.986,smoothstep(.041,.183,span));
        return slate*joints*(.976+.041*hash26(floor(q*vec2(1.579,3.158))));
    }
    return dye;
}

// F778: two dark ribbons between the planted margins and the lawn.
bool avenue92(vec3 p){
    return p.x>=33.18 && p.x<=121.72 && abs(p.y-.051)<.004 &&
        ((p.z>=14.198&&p.z<=20.202)||(p.z>=-5.203&&p.z<=.904));
}
// F035, 353, 1431. Restore the thin verge next to the grey
// diagonal and the far edge of the stand. The coarse site mask
// has a break under the former bench and a scalloped road margin.
float groveEdge92(vec2 q,float span,float lawn){
    if(q.x<80. || q.x>129. || q.y<115. || q.y>151.)return lawn;
    float aa=clamp(span*.48,.012,.213);
    float brim=abs(dot(q-vec2(107.707,125.232),vec2(-.676,.7369)));
    float lateral=smoothstep(102.,106.,q.x)*(1.-smoothstep(123.,126.,q.x));
    lawn=mix(lawn,smoothstep(1.32-aa,1.32+aa,brim),lateral*(1.-smoothstep(2.77,3.91,brim)));
    float verge=smoothstep(140.,143.,q.y)*(1.-smoothstep(148.8,150.32,q.y))*
                smoothstep(80.,88.,q.x)*(1.-smoothstep(122.,126.,q.x));
    return mix(lawn,1.-smoothstep(145.63-aa,145.63+aa,q.y),verge);
}
vec3 groveStone92(vec2 q,vec3 colour){
    if(q.x<68. || q.x>139. || q.y<88. || q.y>155.)return colour;
    float brim=abs(dot(q-vec2(107.707,125.232),vec2(-.676,.7369)));
    float inside=smoothstep(68.,78.,q.x)*smoothstep(88.,104.,q.y);
    float diagonal=(1.-smoothstep(1.53,2.89,brim))*(1.-smoothstep(128.4,130.6,q.x));
    float edge=smoothstep(125.4,129.,q.x)*(1.-smoothstep(134.,139.,q.x));
    float apron=smoothstep(143.,146.1,q.y)*(1.-smoothstep(151.4,155.,q.y));
    vec3 grey=mix(vec3(.921,.935,.953),vec3(.785,.704,.726),max(apron,edge));
    return colour*mix(vec3(1.),mix(grey,vec3(.553,.581,.63),diagonal),inside);
}
vec3 path92(vec2 p,float span){
    float near92=1.-smoothstep(.017,.089,span);
    float fine92=near92>.002?noise56(p*168.)-.5:0.;
    float worn92=noise56(p*1.671)-.5;
    return vec3(.377,.361,.371)*(.984+.058*worn92+.181*near92*fine92);
}
// The large formal lawns have a shorter and finer sward than the banks.
// Variation in cut direction is kept below the contrast of the actual paths.
vec3 turf92(vec2 q,float span,vec3 grain){
    float drift=noise56(q*.069+vec2(1.128,-5.39));
    float patchiness=noise56(q*.476+.514*drift);
    float green=.584*drift+.416*patchiness;
    bool academic=q.x> -36.5 && q.x<29.53 && q.y> -51.7 && q.y<64.4;
    bool entrance=q.x>134.7 && q.x<197.4 && q.y>31. && q.y<147.3;
    float cut=sin(1.378*(academic?q.y:q.x)+.277*drift);
    vec3 grass=mix(vec3(.232,.373,.143),vec3(.361,.486,.196),green);
    if(academic||entrance)grass=mix(vec3(.263,.399,.122),vec3(.366,.499,.167),green);
    // Mower scatter and slower, irregular colour changes on open grass.
    float sward=noise56(q*vec2(.239,.472)+drift)-.5;
    grass*=.984+cut*(academic?.016:.028)+.091*grain.g+.059*grain.b;
    grass+=vec3(.068,.057,.016)*sward*(1.-smoothstep(.45,1.6,span));
    if(span<.274){
        float tufts=(noise56(q*3.627+green*.92)-.5)*(1.-smoothstep(.083,.274,span));
        float blades=(noise56(q*vec2(31.7,17.3)+.44*patchiness)-.5)*(1.-smoothstep(.014,.07,span));
        float nap=(hash26(floor(q*vec2(69.,27.)))-.5)*(1.-smoothstep(.013,.036,span));
        grass+=vec3(.102,.126,.081)*((academic?.86:.99)*tufts+1.55*blades+.894*nap);
    }
    if(academic)grass=cutLawn87(grass,q,span,drift,patchiness);
    if(era28.y==0.)grass*=vec3(.946,1.132,1.12);
    if(era28.y==2.)grass*=vec3(1.092,1.022,.926);
    if(era28.y==3.)grass=mix(grass,vec3(.466,.413,.263),.433+.244*green);
    return grass;
}
vec3 meadow57(vec2 p, float span, vec3 localGrain, float contact){
    float patchiness=noise56(p*.72);
    vec3 meadow=turf92(p,span,localGrain);
    return mix(meadow,vec3(.315,.264,.187)*(.85+.27*patchiness),.67*contact);
}
// Independent paths and coarse aerial meshes must meet without a change
// in scale. Anchor terminal stones, edge courses and paint in world metres.
vec3 precinct43(vec3 original,vec2 p,float span){
    vec2 uv=p;
    vec2 pitch=vec2(.598,.298);
    vec3 slab=vec3(.682,.683,.672);
    float stagger=.5;
    float bevel=0.;
    float aa=max(.002,span*.64);
    float strip=0.;
    float lane=abs(p.y+233.14);
    if(p.x>31.8 && p.x<276.1 && lane<3.447){
        vec3 n=proceduralTexture56(p*vec2(.47,.51)).rgb-.5;
        float tyres=abs(abs(lane-1.66)-.74);
        vec3 asphalt=vec3(.319,.341,.351)*(1.+.33*n.r+.197*n.g-.047*(1.-smoothstep(.037,.359,tyres)));
        float dash=(1.-smoothstep(.053,.059+aa,lane))*(1.-smoothstep(1.74,1.78+aa,abs(mod(p.x,7.)-3.5)));
        dash*=smoothstep(5.82,6.01,abs(p.x-148.));
        float side=1.-smoothstep(.046,.047+aa,abs(lane-3.08));
        asphalt=mix(asphalt,vec3(.887,.748,.36),dash*(.84+.21*n.r));
        asphalt=mix(asphalt,vec3(.859,.854,.788),side*(.88+.139*n.r));
        return mix(asphalt,vec3(.589,.598,.578),smoothstep(3.29,3.318+aa,lane));
    }else if(p.x>271.076 && p.x<294.04 && p.y> -14.51 && p.y< -3.131){
        // 0313–0317. A single granite field continuing to the entry mat.
        uv=p-vec2(281.514,-9.994);
        pitch=vec2(.95);
        stagger=0.;
        slab=vec3(.743,.735,.707);
    }else if(p.x>=121.58 && p.x<203.49 && (p.x<136.51 || p.x>195.68) && abs(p.y-51.88)<3.6){
        // 021 -> 034. Eight courses across, opposed triangles with
        // vertices on actual paving joints, including the two aprons.
        uv=p-vec2(123.61,51.88);
        pitch=vec2(.9);
        stagger=0.;
        float diag79=abs(mod(uv.x+3.6,7.2)-3.6)-abs(uv.y);
        float rhomb79=1.-smoothstep(-aa,aa,diag79);
        slab=mix(vec3(.739,.719,.673),vec3(.524,.531,.523),rhomb79);
        strip=.184*smoothstep(3.511,3.56,abs(uv.y));
    }else if(p.x>=120.78 && p.x<129.78 && p.y> -10.52 && p.y<5.4 &&
             (p.x>=121.70 || p.y<.84)){
        // 074, south approach to the CCT bridge. Both opposed stone
        // inlays meet on a full joint, in phase with the eastern plaza.
        uv=p-vec2(167.20,7.2);
        pitch=vec2(.9);
        stagger=0.;
        vec2 delta=abs(p-vec2(124.38,-2.7));
        float cut=max(delta.y-delta.x,delta.x-3.6);
        float triangles=1.-smoothstep(-aa,aa,cut);
        slab=mix(vec3(.674,.679,.688),vec3(.508,.525,.564),triangles);
        slab=mix(slab,vec3(.711,.706,.689),smoothstep(3.6,5.4,max(delta.x,delta.y)));
    }else if(p.x>=122.04 && p.x<208.83 && p.y> -10.52 && p.y<33.14 &&
             (p.y<14.2 || (p.x>129.93 && p.x<201.98))){
        // D07 / 0684. Each diagonal ends on a joint in the same slab grid.
        // 0.9 m is an estimate from the threshold, not a measured size.
        uv=p-vec2(167.20,7.2);
        pitch=vec2(.9);
        stagger=0.;
        slab=vec3(.711,.706,.689);
        vec2 dist=abs(mod(uv+7.2,14.4)-7.2);
        vec2 joint=abs(mod(uv,14.4)-7.2);
        float motif=1.-smoothstep(3.6-aa,3.6+aa,dist.x+dist.y);
        float pair=1.-smoothstep(3.6-aa,3.6+aa,joint.x+joint.y);
        float base=1.-smoothstep(7.2-aa,7.2+aa,dist.x+dist.y);
        strip=.35*motif+.31*pair+.126*base;
        if(p.y< -2.7 || p.y>31.14)strip=0.;
    }else if(p.x>=208.82 && p.x<386.966 && p.y>=.604 && p.y<12.185){
        // The single lawn crossing meets the western edge of the forecourt.
        if((p.x>219.61 && p.x<270.991) || (p.x>275.122 && p.x<365.677)){
            vec3 seed=proceduralTexture56(p*.47).rgb-.5;
            vec3 turf=meadow57(p,span,seed,0.);
            float straw=smoothstep(.37,.81,noise56(p*.39)+.18*seed.x);
            vec3 short69=mix(vec3(.235,.311,.126),vec3(.368,.423,.192),straw);
            short69*=1.+.16*seed.g+.098*seed.r;
            return mix(turf,short69,era28.y==3.?.896:.432);
        }
        uv=p-vec2(271.076,.604);
        pitch=vec2(.784,.576);
        slab=p.x>365.677?vec3(.562,.576,.589):vec3(.411,.427,.443);
    }else if(p.x>=201.98 && p.x<386.966 && p.y>=12.185 && p.y<24.4){
        // 3662–64: the matching verge is beyond the second path.
        // Entrance 61 interrupts the planting on its own axis.
        if(p.y>15.982 && ((p.x>275.246&&p.x<317.883)||(p.x>322.293&&p.x<362.632))){
            vec3 tileSeed=proceduralTexture56(p*.61).rgb-.5;
            vec3 green=mix(vec3(.243,.282,.136),vec3(.347,.379,.151),noise56(p*.91));
            return green*(1.+.271*tileSeed.r+.224*tileSeed.b);
        }
        uv=p-vec2(201.98,15.);
        pitch=vec2(.8,.8);
        stagger=0.;
        slab=vec3(.602,.613,.612);
    }else if(p.x>208.82 && p.x<386.963 && p.y> -3.978 && p.y<.604){
        uv=p.yx-vec2(-3.978,0.);
        pitch=vec2(.763,.547);
        slab=vec3(.405,.419,.439);
        strip=.18*(1.-smoothstep(.049,.049+aa,abs(uv.x-.102)));
    }else if(p.x>=211.91 && p.x<225. && p.y< -3.944 && p.y>= -54.356){
        // The outer corner of the bed is round, the stone grid is square.
        uv=p-vec2(216.631,-53.97);
        pitch=vec2(.579);
        stagger=0.;
        slab=vec3(.566,.593,.603);
        vec2 q=max(vec2(221.016-p.x,-49.586-p.y),vec2(0.));
        if(length(q)<4.385 && (p.y< -23.508 || p.y> -19.031))return original;
        if(p.y> -23.508 && p.y< -19.031 && p.x>216.631){
            slab=vec3(.763,.752,.703);
            pitch=vec2(.768,.562);
        }
    }else if(p.x>380.291 && p.x<386.944 && p.y< -3.957 && p.y> -45.596){
        bool access=p.y> -22.053 && p.y< -18.085;
        if(!access && (p.x<383.227 || p.x>384.679))return original;
        uv=p-vec2(383.227,-22.053);
        pitch=vec2(.238,.417);
        stagger=.5;
        slab=vec3(.481,.503,.507);
        if(access){
            pitch=vec2(.633,.458);stagger=0.;
            slab=vec3(.714,.71,.688);
        }
    }else if(p.x>224.77 && p.x<381.65 && p.y> -11.313 && p.y< -3.978){
        if(p.x<271.076 || p.x>294.04)return original;
        uv=p-vec2(281.514,-9.994);
        pitch=vec2(.95);
        stagger=0.;
        slab=vec3(.773,.757,.72);
    }else if(p.x>210.7 && p.x<278.39 && abs(p.y+55.6)<2.19){
        uv=p.yx;
        pitch=vec2(.588,.388);
        slab=vec3(.609,.625,.616);
    }else if(p.x>267.46 && p.x<270.4 && p.y< -78. && p.y> -222.){
        pitch=vec2(.497,.247);
        slab=vec3(.641,.65,.612);
    }else if((abs(p.x-101.)<12.03 && abs(p.y+176.8)<5.5) ||
             (abs(p.x-96.)<12.03 && abs(p.y+97.8)<5.5) ||
             (abs(p.x-199.5)<12.03 && abs(p.y+105.)<5.5)){
        // 3842, 3900–13. Three pale courses and a single slate band.
        float centre=p.x<148.?(p.y< -143.?101.:96.):199.5;
        uv=p.yx-vec2(0.,centre);
        pitch=vec2(.998,.748);
        stagger=0.;
        float border=abs(fract(uv.y/3.)-.875)*3.;
        strip=1.-smoothstep(.359,.363+aa,border);
        slab=vec3(.786,.774,.727);
    }else if(abs(p.x-148.)<1.735 && (p.y< -189.64 || p.y> -128.49) && p.y< -58. && p.y> -226.6){
        uv=p-vec2(148.,0.);
        slab=vec3(.62,.642,.643);
        pitch=vec2(.572,.38);
        strip=1.-smoothstep(.071,.074+aa,abs(abs(uv.x)-1.531));
    }else if(abs(p.x+237.)<1.43 && p.y>110. && p.y<154.72){
        // 5129, 5132. Small cool-grey blocks gradually meet the pale steps.
        pitch=vec2(.213,.108);
        uv=p+vec2(237.,0.);
        slab=vec3(.644,.657,.642);
        strip=1.-smoothstep(.039,.041+aa,abs(abs(uv.x)-1.32));
    }else if(p.x> -213. && p.x< -209.8 && p.y> -87. && p.y< -61.8){
        pitch=vec2(.791,.397);
        uv=p+vec2(211.4,0.);
        slab=vec3(.728,.717,.677);
        strip=1.-smoothstep(.072,.077+aa,abs(abs(uv.x)-1.15));
    }else if(p.x> -156. && p.x< -143.1 && p.y>21.9 && p.y<52.3){
        pitch=vec2(.592,.592);
        stagger=0.;
        slab=vec3(.655,.669,.66);
    }else if(p.x< -282.9 && p.x> -334.7 && abs(p.y+151.)<1.26){
        pitch=vec2(.212,.106);
        slab=vec3(.565,.573,.549);
    }else return original;
    slab=mix(slab,vec3(.329,.357,.375),strip*.918);
    vec3 sample43=proceduralTexture56(p*vec2(.301,-.275)).rgb-.5;
    vec3 stone=paver41(uv,pitch,slab,p,span,sample43,stagger);
    if(p.x>=122.04 && p.x<382. && p.y> -5. && p.y<34. && !(p.x>271.076 && p.x<294.04 && p.y< -3.978)){
        // 072: the visible variation is in luminance, not alternating tile dyes.
        float grey=dot(stone,vec3(.299,.587,.114));
        stone=mix(stone,vec3(grey)*vec3(.981,.998,1.023),.9);
    }
    return stone*(1.-.42*bevel);
}

// Surveyed paving crosses three independently exported meshes. Keep the
// running bond in metres on the same origin on either side of a mesh seam.
vec3 granite42(vec3 base,vec2 p,float span){
    vec2 uv=p;
    vec2 pitch=vec2(.797,.397);
    vec3 colour=vec3(.717,.711,.688);
    float joint=.5;
    float trim=0.;
    float guide=0.;
    float angle42=p.x+242.39-.222*p.y;
    float aa=max(.003,span*.66);
    if(p.y<44.8 && p.y> -23.3 && angle42>.08 && angle42<11.86){
        // Lakeshore. The long edge of the stone is perpendicular to the
        // sloping curtain wall. The dark line is a recessed slot drain.
        uv=vec2(angle42*.97622,(p.y+.222*(p.x+242.39))*.97622);
        pitch=vec2(.898,.448);
        float edge=abs(uv.x-8.72);
        trim=.92*(1.-smoothstep(.021,.022+aa,edge))+.27*(1.-smoothstep(.036,.038+aa,abs(edge-.103)));
        guide=1.-smoothstep(.097,.10+aa,abs(uv.x-3.042));
    }else if(p.x> -234. && p.x< -177. && p.y>=44.8 && p.y<54.34){
        uv=p.yx-vec2(44.8,0.);
        pitch=vec2(.898,.448);
        trim=.74*(1.-smoothstep(.018,.021+aa,abs(uv.x-1.634)));
        guide=1.-smoothstep(.096,.10+aa,abs(uv.x-6.71));
    }else if(p.x> -186.18 && p.x< -176.8 && p.y>=54.34 && p.y<84.96){
        // 065. Long staggered stones between a pale cross course and
        // the direction change at the edge of the planted strip.
        uv=p-vec2(-186.18,54.34);
        pitch=vec2(.241,.713);
        float logo48=abs(p.y-70.582);
        float edge48=abs(uv.x-4.39);
        float strip48=abs(fract((uv.y-1.58)/6.418+.5)-.5)*6.418;
        guide=1.-smoothstep(.164,.173+aa,strip48);
        colour=mix(vec3(.478,.497,.525),vec3(.606,.614,.607),smoothstep(2.44,2.54+aa,edge48));
        trim=.712*(1.-smoothstep(.02,.024+aa,abs(edge48-2.616)));
        if(logo48<3.449 && uv.x<6.98){
            uv=uv.yx;
            colour*=1.073;
            guide=1.-smoothstep(.142,.153+aa,abs(uv.y-4.836));
        }
    }else if(p.x> -211.2 && p.x< -199.45 && p.y>105.65 && p.y<151.73){
        uv=p-vec2(-204.83,115.);
        pitch=vec2(.595,.595);
        joint=0.;
        float bar=abs(fract(uv.y/4.76+.5)-.5)*4.76;
        trim=.33*(1.-smoothstep(.101,.103+aa,bar));
    }else if(p.x> -199.45 && p.x< -60.94 && p.y>109.43 && p.y<116.27){
        uv=p-vec2(-199.4,113.43);
        pitch=vec2(.596,.596);
        joint=0.;
        colour=vec3(.65,.665,.667);
        trim=.72*(1.-smoothstep(.06,.063+aa,abs(uv.y+1.233)));
    }else if(p.x> -199.49 && p.x< -59.55 && p.y>149.42 && p.y<158.7){
        uv=p.yx-vec2(155.,-134.98);
        float lane=abs(uv.x);
        if(abs(uv.y)>6.8 && lane<2.24){
            pitch=vec2(.198,.099);
            colour=vec3(.635,.638,.607);
            trim=.58*(1.-smoothstep(.056,.06+aa,abs(lane-1.989)));
        }else{
            pitch=vec2(.78,.388);
            trim=.36*(1.-smoothstep(.057,.062+aa,abs(lane-2.313)));
        }
    }else if(p.x> -36.3 && p.x<26.1 && p.y>72.1 && p.y<80.99){
        uv=p.yx-vec2(75.82,1.);
        pitch=vec2(.74,.37);
        colour=vec3(.718,.722,.709);
        trim=.46*(1.-smoothstep(.048,.051+aa,abs(uv.x+1.96)));
    }else if(p.x> -53.79 && p.x< -49.85 && p.y>91.1 && p.y<154.9){
        uv=p-vec2(-51.8,91.);
        pitch=vec2(.219,.108);
        colour=vec3(.681,.678,.654);
        trim=.55*(1.-smoothstep(.052,.054+aa,abs(abs(uv.x)-1.781)));
    }else if(p.x> -149.9 && p.x< -128.4 && p.y>158.71 && p.y<180.74){
        uv=p-vec2(-134.98,155.);
        pitch=vec2(.398,.199);
        colour=vec3(.663,.662,.653);
        trim=.33*(1.-smoothstep(.128,.134+aa,abs(abs(uv.x)-6.771)));
    }else if(p.x> -34.6 && p.x<26.8 && p.y>158.09 && p.y<166.34){
        if(p.y<163.1 && (p.x>9.71 || p.x< -18.42))return base;
        pitch=vec2(.209,.104);
        colour=vec3(.66,.659,.641);
        trim=.34*(1.-smoothstep(.129,.13+aa,abs(p.y-164.65)));
    }else return base;
    vec3 grain=vec3(0.);
    if(span<.08)grain=(proceduralTexture56(p*vec2(.668,.541)).rgb-.5)*(1.-smoothstep(.021,.08,span));
    vec3 stone=paver41(uv,pitch,colour,p,span,grain,joint);
    float grooves=(1.-smoothstep(.005,.006+aa,abs(fract(uv.x*25.+.5)-.5)*.04))*(1.-smoothstep(.005,.036,span));
    stone=mix(stone,vec3(.545,.511,.428)*(.91+.1*grooves+grain.r*.21),guide*.79);
    return stone*(1.-.58*trim);
}

// Project the fine winter silhouette onto the return and the kerb.
// All three receiving surfaces share the same world-space tree plane.
float westShade69(vec3 p, vec3 sun, float span){
    float t=(p.z+24.427)/(abs(sun.z)<.031?.031:-sun.z);
    if(abs(sun.z)<.031 || t<0. || t>13.)return 0.;
    vec2 q=p.xy+t*sun.xy;
    if(q.x< -326.6 || q.x> -279. || q.y<0. || q.y>5.9)return 0.;
    float i=clamp(floor((q.x+325.83)/4.203),0.,10.);
    float stem=i<.5?-323.719:(i<1.5?-320.126:(i<2.5?-315.717:(i<3.5?-311.495:
               (i<4.5?-307.26:(i<5.5?-302.597:(i<6.5?-298.494:(i<7.5?-294.352:
               (i<8.5?-290.189:(i<9.5?-285.856:-281.935)))))))));
    float x=q.x-stem;
    float h=q.y/(.94+.118*cos(1.966*i));
    float aa=clamp(span+.012+.011*t,.015,.16);
    float trunk=1.-smoothstep(.082,.12+aa,abs(x-.024*h));
    float twig=trunk*(1.-smoothstep(.957,1.19,h));
    float v=h-1.14;
    if(v>=-.02 && v<4.23){
        float arc=abs(x-.115*sin(i*1.17+v))-.396*v;
        float side=abs(arc)-.156*max(v-.731,.0);
        float tip=abs(side)-.262*max(v-1.513,.0);
        twig=max(twig,(1.-smoothstep(.018,.054+aa,abs(arc)))*(1.-smoothstep(1.5,2.89,v)));
        twig=max(twig,(1.-smoothstep(.008,.027+aa,abs(side)))*.79);
        twig=max(twig,(1.-smoothstep(.0,.015+aa,abs(tip)))*.63);
        twig*=1.-smoothstep(2.817,4.23,v);
    }
    return twig*(1.-smoothstep(9.,13.,t));
}
// Thin coated vision glass. The low resolution field is georeferenced to
// the same campus as the path system. Sampling in the reflected direction
// keeps the tree line and the building opposite attached to the world.
vec3 outlook92(vec3 p, vec3 r, float rough){
    float night=cap28.w;
    float sunlit=(1.-night)*(1.-.89*cloud28.x);
    float alt=clamp(r.y,0.,1.);
    vec3 low=mix(rim28.rgb,vec3(.757,.815,.844),.38*sunlit);
    vec3 high=mix(cap28.rgb,vec3(.083,.239,.465),.714*sunlit);
    vec3 sky=mix(low,high,1.-exp(-5.6*alt));
    vec3 soil=mix(vec3(.239,.292,.203),vec3(.463,.487,.484),smoothstep(-.825,-.03,r.y));
    vec3 reflected=mix(soil*(1.-.81*night),sky,smoothstep(-.051,.073,r.y));
    float covered=0.;
    if(era28.z==0. && r.y<.915 && depthJade<184.){
        float lo=3.2;
        // Dynamic counts keep the D3D compiler from expanding the loop.
        for(int j=0;j<probeCounts28.w;j++){
            float t=float(j);
            float travel=lo+t*(2.9+t*2.78);
            vec3 q=p+travel*r;
            vec3 site=bank28(q.xz,.12+rough+.173*t);
            float soft=.235+travel*(.011+.007*rough);
            float base=max(.44,q.y);
            float slab=site.r*32.;
            float block=smoothstep(-soft,soft,slab-base);
            float tree=smoothstep(-soft,soft,site.g*32.-base)*smoothstep(-.35,1.13,q.y);
            float ground=1.-smoothstep(-soft,soft,q.y);
            float hit=(1.-covered)*max(ground,max(tree,block));
            if(hit>.006){
                float storey=abs(fract(.243*q.y+.127)-.5);
                float bay=abs(fract((q.x+q.z)*.516)-.5);
                float exposed=.69+.31*clamp(q.y*.055+.1,0.,1.);
                float wall=max(smoothstep(.213,.37,storey),smoothstep(.369,.451,bay)*.59);
                vec3 building=mix(vec3(.19,.268,.314),vec3(.711,.717,.693),wall)*exposed;
                float crown=.5+.5*noise56(q.xz*1.32+q.y*.529);
                vec3 leaf=mix(vec3(.115,.185,.096),vec3(.389,.478,.198),crown*crown);
                if(era28.y==2.)leaf*=vec3(1.38,.91,.79);
                if(era28.y==3.)leaf=vec3(.186,.193,.182)+.177*crown;
                vec3 street=mix(vec3(.527,.543,.523),vec3(.22,.334,.166),
                                smoothstep(.28,.7,textureLod(site57,q.xz*vec2(2.5/2048.,2.5/1536.)+.5,1.18).r));
                vec3 reflectedSite=mix(mix(building,leaf,tree),mix(street,vec3(.228,.337,.374),site.b),ground);
                reflected=mix(reflected,reflectedSite*(1.-.768*night),.875*hit);
                covered+=hit;
            }
            if(covered>.991 || q.y>33.)break;
        }
    }
    float sunRay=clamp(dot(r,normalize(sun28.xyz)),0.,1.);
    vec3 sunColor=mix(vec3(1.,.967,.881),vec3(1.,.738,.419),rim28.w);
    reflected+=sunColor*sunlit*(.16*pow(sunRay,14.)+1.42*pow(sunRay,428.))*(1.-covered*.87);
    return reflected;
}

// F893–927. Project the upper and lower edges of each swept blade
// (envelope.sunshade). A grazing ray sees more aluminium and less sky.
// Share the aperture with daylight projected on the atrium backing.
float abOpening92(vec3 hit,vec2 slope,float aa){
    vec2 through=slope*.74;
    float q=abs(hit.z+.5*through.y-7.89);
    float wave=sin(q*.049724);
    float x0=-68.362-3.8145*cos(q*.024862)+.8176*wave*wave*wave;
    float w=-62.48-x0;
    float parts=q>43.95?4.:(q>30.04?5.:(q>14.044?6.:7.));
    // In the centre bays the blades splay towards the wall. Use
    // their inclined side faces to determine the visible sky gap.
    float adjust=parts>4.?(.368/(parts-2.)):0.;
    float lean=min(.684,.083+.094*max(.0,-62.48-hit.x));
    float rel=through.x-lean;
    float pitch=w/parts+adjust;
    float dx=-62.48-hit.x;
    float slot=clamp(floor((dx+adjust-.5*rel)/pitch+.5),1.,parts-1.);
    float rib=abs(dx-.5*rel+adjust-pitch*slot);
    float side=min(min(dx-max(.0,through.x),w-dx+min(.0,through.x-.867)),rib-.264-.5*abs(rel));
    float endWall=min(min(q,abs(q-14.044)),min(abs(q-30.04),abs(q-43.95)));
    float crossbar=min(endWall-1.107,57.493-q)-.5*abs(through.y);
    return smoothstep(-aa,.83*aa,min(side,crossbar));
}

vec3 clerestory92(vec3 env,vec3 p,vec3 ray,float span){
    if(ray.y<=.045 || ray.x<=0. || p.y>19.8 || depthJade>105.)return env;
    vec3 hit=p+ray*((19.8-p.y)/ray.y);
    float u=clamp((hit.x+68.82)/9.66,0.,1.);
    hit+=ray*(1.35*u*u/ray.y);
    if(hit.x> -59.16 || abs(hit.z-7.89)>64.17)return env;
    float aa=clamp(span*2.33,.121,.54);
    float slot=abOpening92(hit,ray.xz/ray.y,aa);
    float openSky=1.-.194*cloud28.x;
    float recess=smoothstep(-72.7,-68.7,hit.x);
    vec3 white=vec3(.768,.877,.821)*mix(.571,1.065,recess)*(1.-cap28.w*.833)*openSky;
    vec3 blue=mix(rim28.rgb,vec3(.11,.228,.336)*(1.-cap28.w),smoothstep(.0,.65,ray.y));
    float gain=(.876-.216*smoothstep(4.,13.,p.y))*(1.-smoothstep(62.,105.,depthJade));
    return mix(env,mix(white,blue,slot),gain);
}

// The backing of the glazed atrium stands roughly 6.4 m behind the
// bowed wall. Follow the changing solar direction as it passes through
// the roof, then the glass head and frame. This also works at eye level.
float abDaylight92(vec3 p,vec3 v,vec3 n,vec3 sun,float span){
    if(sun.x<.081 || sun.y<.16 || v.y<=.012 || p.y>=8.12 || depthJade>68.)return 0.;
    vec3 back=p+v*(6.38/max(.17,-dot(n,v)));
    if(back.y<5.4 || back.y>10.2 || abs(back.z-7.89)>60.52)return 0.;
    vec3 roof=back+sun*((19.8-back.y)/sun.y);
    if(roof.x< -72.52 || roof.x> -62.39 || abs(roof.z-7.89)>57.8)return 0.;
    float u=clamp((roof.x+68.82)/9.66,0.,1.);
    roof+=sun*(1.35*u*u/sun.y);
    float open92=abOpening92(roof,sun.xz/sun.y,clamp(.073+span*3.15,.074,.47));
    float gap=min(10.2-back.y,back.y-5.4);
    vec3 crossing=back+sun*(6.38/max(.21,dot(n,sun)));
    float column=abs(fract((crossing.z-7.89)/1.661+.5)-.5);
    float wide=clamp(.044+span,.04,.116);
    float through=smoothstep(.061-wide,.061+wide,column);
    float joint=min(abs(crossing.y-15.62),abs(crossing.y-13.));
    through*=smoothstep(.14,.32,joint);
    open92*=.065+.935*through;
    float pillar=abs(fract((back.z-7.89)/4.983+.5)-.5);
    return open92*smoothstep(.0,.297,gap)*(.69+.31*smoothstep(.014,.053,pillar))*
           smoothstep(.04,.33,v.y)*(1.-smoothstep(37.,68.,depthJade));
}

// F1088–1106. Follow the coping right out to the driveway edges.
// One staggered joint grid across the entire forecourt and verge.
// Ground mask texels span 40 cm. Keep the last green texel underneath
// the raised coping of the round bed at the south entrance of IB (F1095).
float ibLawn92(vec3 p,float lawn){
    vec2 q=(p.xz-vec2(-149.18,189.15))/vec2(6.28,6.38);
    float r=dot(q,q);
    return (r>1.93 || r<.785)?lawn:0.;
}

vec3 ibApron92(vec3 land,vec3 p,float road,float grain){
    if(p.x< -176.||p.x> -122.||p.z<157.1||p.z>205.7)return land;
    vec2 ix=p.xz*vec2(1.584,2.61);
    ix.x+=.5*mod(floor(ix.y),2.);
    float weather=.951+.245*(hash26(floor(ix))-.5)+.181*grain;
    float seams=seam26(ix,.015);
    vec3 slab=vec3(.529,.565,.634)*weather*(1.-.253*seams);
    float reach=smoothstep(157.1,163.1,p.z)*(1.-smoothstep(197.3,205.7,p.z));
    reach*=smoothstep(-176.,-165.,p.x)*(1.-smoothstep(-136.,-122.,p.x));
    return mix(land,slab,.911*reach*(1.-road));
}

// The perforated section follows the curved upper panes. Integrate the
// staggered pattern into its mean coverage beyond the resolving distance.
vec3 abFrit92(vec3 pane,vec3 p,vec3 n,float span){
    if(p.x< -75.66 || p.x> -68.61 || abs(p.z-7.91)>63.13 || abs(n.x)<.83 ||
       p.y<7.87 || p.y>15.839)return pane;
    vec2 m=vec2(p.z,p.y);
    vec2 cell=m/vec2(.112,.071);
    vec2 footprint=fwidth(cell);
    float detail=1.-smoothstep(.497,1.093,max(footprint.x,footprint.y));
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 q=(fract(cell)-.5)*vec2(.871,1.112);
    float feather=clamp(.254*span/.079,.035,.169);
    float openArea=mix(.414,1.-smoothstep(.357-feather,.357+feather,length(q)),detail);
    float light=1.-cap28.w*.827;
    float grain=(noise56(m*1.27)-.5)*.026;
    float course=abs(fract((p.y-7.87)/2.385)-.5);
    vec3 approach=normalize(p-eye28.xyz);
    float incidence=clamp(abs(dot(n,approach)),.0,1.);
    float metal=mix(.353,.51,smoothstep(7.87,15.421,p.y))+.058*course+grain;
    metal+=.048*(1.-incidence)+.073*detail;
    float rim=smoothstep(.277,.34,abs(q.y))*(1.-smoothstep(.34,.49,abs(q.y)));
    // F893–927. The punched metal is behind the glass. Reflect the
    // roof on both surfaces, with softer edges in the screened band.
    float up=smoothstep(.068,.71,approach.y);
    vec3 screen=(metal+.056*rim*detail)*vec3(.953,1.017,1.072)*light;
    float panel=seam26((m-vec2(7.89,7.87))/vec2(1.661,2.385),.004);
    vec3 backing=pane*mix(vec3(.794,.852,.942),vec3(.441,.544,.632),detail);
    // A thin glass reflection in front of the punched screen.
    float top=smoothstep(9.15,15.83,p.y);
    screen=mix(screen,pane*vec3(.811,.907,.93)+.114*light,up*(.314+.472*top));
    vec3 result=mix(backing,screen,.89*(1.-openArea));
    float through=smoothstep(.133,.613,approach.y);
    result=mix(result,pane,.053+.222*through*top);
    return result*(1.-.24*panel);
}

// The underside returns the ground floor, not the sky. Resolve the
// stepped front, champagne fins and open north corner in local metres.
vec3 libraryCeiling92(vec3 p,vec3 n,float span){
    vec3 r=reflect(normalize(p-eye28.xyz),n);
    vec3 district=localReflection92(p,r,3,.331,vec3(.333,.355,.271));
    vec3 col=district*.732;
    if(r.x<-.001){
        float dx=(121.59-p.x)/r.x;
        vec3 hit=p+dx*r;
        vec3 screen=p+((122.272-p.x)/r.x)*r;
        bool forward=p.x>122.272 && screen.z>45.24 && screen.y>3.33;
        if(forward)hit=screen;
        float pitch=forward?.50427:.7378;
        float base=forward?45.247:28.819;
        float cell=(hit.z-base)/pitch;
        float idx=floor(cell+.5);
        float seed=hash26(vec2(idx,3.67));
        float d=abs(cell-idx)*pitch;
        float aa=clamp(span*.78,.012,.104);
        float fin=1.-smoothstep(.044,.072+aa,d);
        float edge=1.-smoothstep(.053,.137+aa,d);
        float inner=abs(fract(cell+.093)-.43)*pitch;
        float extra=(1.-smoothstep(.003,.036+aa,inner))*smoothstep(.31,.60,seed);
        float glazing=smoothstep(.07,.31,hit.y)*smoothstep(28.25,28.39,hit.z)*(1.-smoothstep(77.28,77.51,hit.z));
        float rail=smoothstep(8.41,8.78,hit.y);
        vec3 glass=vec3(.08,.104,.129)+district*.224;
        glass*=.796+.291*seed;
        vec3 bronze=mix(vec3(.348,.35,.328),vec3(.803,.781,.67),seed);
        vec3 band=mix(glass,vec3(.088,.11,.126),edge);
        band=mix(band,bronze,max(fin,.846*extra));
        band=mix(band,vec3(.107,.135,.157),rail);
        col=mix(col,band,glazing*step(0.,dx));
    }
    vec2 sheet=(p.xz-vec2(121.59,28.34))/vec2(1.62,1.46833);
    float seam=seam26(sheet,.0027);
    float grain=(noise56(vec2(p.x*18.3,p.z*.611))-.5)*.016;
    col=col*(1.-.248*seam)+grain+vec3(.026,.023,.013);
    return mist28(tone36(col*(1.-.804*cap28.w)),depthJade);
}

vec3 roofMetal92(vec3 col,vec3 p,vec3 n,float span){
    if(p.x>56.48 && p.x<127.16 && p.z>27.36 && p.z<77.99){
        // The north return is shaded. Only the thin leading edges catch
        // the sun grazing across from the east side.
        if(p.z<28.65 && p.y>8.66 && p.x<126.42){
            float rim=max(n.x,0.);
            col*=mix(vec3(.323,.382,.485),vec3(.491,.539,.644),rim);
        }else if(p.x>126.31 && p.y>9.4){
            float side=mix(.82,1.12,smoothstep(.23,.86,n.x));
            float upper=smoothstep(15.68,19.47,p.y);
            float day=(1.-cap28.w)*(1.-.81*cloud28.x);
            float bow=smoothstep(.614,.95,abs(normalize(p-eye28.xyz).x));
            vec3 trim=mix(col,vec3(.899,.918,.942)*side,.16+.213*bow);
            col=mix(col,trim*(.977+.15*upper),day);
            vec3 eye=normalize(eye28.xyz-p+vec3(.00001));
            if(p.y>18.523 && p.y<22.744){
                // F658..716 and F746..775. Brushed crown blades are
                // brightest around the return of the low sun. Their
                // undersides at steep incidence remain in shade.
                vec3 ray=vec3(eye.x,-eye.y,-eye.z);
                vec3 sun=normalize(sun28.xyz);
                float nearSun=pow(max(0.,dot(ray,sun)),9.);
                float morning=1.-smoothstep(.231,.475,sun.y);
                float steep=smoothstep(.598,.912,ray.y);
                float highlight=morning*(.313+.492*nearSun);
                float glint=smoothstep(.061,.198,ray.y)*(1.-smoothstep(.334,.693,ray.y))*.442*smoothstep(.39,.817,ray.x);
                float cover=1.-smoothstep(.234,.719,abs(n.y));
                vec3 satin=mix(col,vec3(.972,.987,1.),min(.935,highlight+glint));
                satin+=morning*vec3(.179,.232,.287)*(.582+.418*cover);
                satin*=1.-steep*(.073+.138*(1.-cover));
                col=mix(col,satin,day);
            }else if(p.y>10. && p.y<17.921){
                float low=smoothstep(.33,.84,eye.x);
                col=mix(col,col*1.257+vec3(.098,.082,.064),low*day);
            }
        }else if(p.x>121.13 && p.y<8.9 && p.y>.21){
            float front=smoothstep(.51,.877,abs(n.x));
            col*=mix(vec3(.473,.468,.483),vec3(1.343,1.276,1.159),front);
            // The blades have a bright narrow edge, a bronze cheek
            // and a dark back. Do not brighten the fascia above them.
            if(p.y<7.8 && p.x>121.26){
                float outer=smoothstep(121.303,121.584,p.x);
                float direct=(1.-cap28.w)*(1.-.87*cloud28.x);
                vec3 silver=vec3(.788,.724,.672);
                float bevel=front*smoothstep(.25,.73,n.x);
                vec3 roll=mix(col*.837,1.017*col+silver*.291,bevel*outer);
                col=mix(col,roll,direct);
            }
        }
    }else if(p.x> -76.91 && p.x< -58.8 && abs(p.z-7.89)<64.38){
        if(p.y>19.764 && p.y<22.793){
            float q=abs(p.z-7.89);
            float across=min(min(q,abs(q-14.044)),min(abs(q-30.04),abs(q-43.95)));
            float nearSlot=smoothstep(.0,1.53,min(across,58.8-abs(p.z-7.89)));
            nearSlot*=1.-smoothstep(-62.6,-59.16,p.x);
            float view92=smoothstep(.128,.682,abs(normalize(p-eye28.xyz).y));
            float bounced=.281+.037*nearSlot+view92*(.271+.023*nearSlot);
            if(p.x< -62.476&&p.x> -73.01&&p.y>19.803)
                bounced+=view92*(.025+.016*smoothstep(.0,1.,abs(n.y)));
            float gap=seam26(p.xz/vec2(1.106,2.93),.0017);
            vec3 underside=vec3(1.,.989,.974)*bounced*(1.-gap*.053);
            bool inclined=abs(n.x)>.55 && p.x< -62.37 && p.x> -72.33 && q<58.74;
            if(n.y<-.39 || inclined || abs(n.y)<.3 && p.x< -62.37 && q<58.74){
                if(inclined || abs(n.y)<.3){
                    // At grazing incidence the eye sees mostly the pale
                    // sides of the blades, with dark lower faces between.
                    float face92=.487+.293*nearSlot+view92*.198;
                    float inner=1.-smoothstep(-69.88,-62.5,p.x);
                    face92+=view92*(.043+.058*inner);
                    if(inclined){
                        float wq=sin(q*.049724);
                        float west=-68.362-3.8145*cos(q*.024862)+.8176*wq*wq*wq;
                        float side92=1.-smoothstep(.26,.561,p.x-west-.909*(p.y-19.8));
                        face92-=side92*(.148+.289*view92);
                    }
                    face92-=.119*(1.-smoothstep(19.8,20.46,p.y));
                    vec3 bounced92=vec3(1.013,.999,.974)*(face92+.037*max(n.z,0.));
                    underside=mix(underside,bounced92,.968);
                }
                col=mix(col,underside*(1.-.795*cap28.w)*(1.-.19*cloud28.x),.895);
            }else if(p.x> -59.271 && abs(n.x)>.69){
                float edge92=smoothstep(.31,.83,max(0.,sun28.x));
                float brow=1.-smoothstep(.018,.072,22.66-p.y);
                float roll=.024*sin(p.z*1.121)+.019*(noise56(p.zy*2.464)-.55);
                vec3 steel=mix(vec3(.445,.481,.523),vec3(.925,.917,.885),edge92);
                steel+=vec3(roll+.063*brow);
                col=mix(col,steel*(1.-.84*cap28.w)*(1.-.197*cloud28.x),.971);
            }else if(p.x> -59.271&&abs(n.z)>.56&&abs(p.z-7.89)<64.082){
                col=mix(col,vec3(.54,.573,.606)*(1.-.804*cap28.w),.941);
            }else if(n.z>.81)col=mix(col,vec3(.986,.965,.911)*(1.-.802*cap28.w),.609);
        }else if(p.y<19.77 && p.x< -68.58 && abs(p.z-7.89)<63.12 && abs(n.x)>.56){
            float clamp92=smoothstep(.055,.114,p.x+68.895+6.31*cos((p.z-7.89)*.024861));
            float corner=p.z-7.89+clamp((p.z-51.11)/17.217,.0,1.)*2.578;
            float clip92=abs(fract(corner/1.66105+.5)-.5)*1.66105;
            float hardware=smoothstep(.038,.049,clip92)*(1.-smoothstep(.058,.069,clip92));
            float brass92=abs(dot(normalize(p-eye28.xyz),n));
            hardware*=smoothstep(.061,.114,p.x+68.895+6.31*cos(corner*.024861));
            col*=mix(vec3(.258,.281,.331),vec3(.337,.369,.421),clamp92);
            // Spider fittings stand proud of the dark seals.
            if(hardware>.0 && p.y<15.92){
                float spec92=pow(brass92,4.);
                col+=vec3(.68,.682,.674)*hardware*(.537+.612*spec92)*(1.-cap28.w);
            }
        }
    }
    return col;
}


// Compartment interiors and coatings respond to the building orientation.
// The ground-floor openings are structural. These filters make their
// recesses legible in both the interactive and full-quality programs.
vec3 campusGlass92(vec3 c,vec3 p,vec3 n,float span){
    float day=1.-cap28.w;
    float direct=day*(1.-.821*cloud28.x);
    vec3 v=normalize(p-eye28.xyz+vec3(.00001));
    vec3 r=reflect(v,n);
    vec3 sun=normalize(sun28.xyz);
    bool research=p.x> -32.251 && p.x<24.696 && p.z>80.188 && p.z<88.461 && n.z<-.739;
    bool academic=p.x> -75.519 && p.x< -68.516 && abs(p.z-7.89)<63.24 && n.x>.764 && p.y<19.77;
    if(research || academic){
        // F880, F928–985. The moving red bay on the north glazing
        // belongs to the opposite hall, not to the laboratory. The
        // narrow light-coloured lines are its real window returns.
        float h=research?p.x:p.z;
        vec2 grid=vec2(h/(research?1.884:1.661),(p.y-.238)/4.27);
        float bend=hash26(floor(grid)+23.71)-.5;
        vec3 glassRay=normalize(r+vec3(.0045*bend,.0067*bend,.0021*bend));
        float angle=1.-abs(dot(n,v));
        float wear=.25+.614*smoothstep(.054,.286,span);
        if(research){
            vec3 local=localReflection92(p,glassRay,14,wear,c);
            float height=p.x> -8.36?17.206:19.45;
            float floorLine=abs(fract((p.y-.084)/(height*.25)+.5)-.5);
            float opaque=1.-smoothstep(.127,.151,floorLine);
            vec3 body=mix(vec3(.081,.122,.145),vec3(.114,.134,.151),opaque);
            vec3 reflected=localReflection92(p,glassRay,13,wear,local);
            float sheen=mix(.363,.55,angle)*(.956-.761*opaque);
            vec3 glass=mix(body,reflected*vec3(.912,.961,1.017),sheen);
            glass*=.99+.077*bend;
            c=mix(c,glass,day*.91);
        }else{
            float lower=1.-smoothstep(7.61,8.11,p.y);
            float thin=smoothstep(7.69,7.95,p.y)*(1.-smoothstep(15.46,15.95,p.y));
            c*=1.-.137*day*thin*(1.-smoothstep(.041,.232,v.y));
            float upper=smoothstep(15.43,16.19,p.y);
            float shade=1.-smoothstep(.034,.141,glassRay.y);
            vec3 local=localReflection92(p,glassRay,13,wear,c);
            float opening=mix(.189,.865,upper)*(.91+.164*angle);
            local*=vec3(.614,.606,.584);
            local=max(local,vec3(.049,.068,.079));
            c=mix(c,local,day*opening*shade*smoothstep(8.92,14.86,p.y));
            // Inner slab edge and brackets have parallax independent of
            // the spider fittings on the outer surface. Skip the lobby.
            float side=smoothstep(61.21,62.92,abs(p.z-7.89));
            float inset=min(7.33,3.119/max(.186,abs(v.x)));
            vec3 inside=p+inset*v;
            float slab=abs(fract((inside.y-.157)/4.638+.5)-.5);
            float reveal=abs(fract((inside.z-7.89)/1.661+.5)-.5);
            float clearance=smoothstep(.015,.068,reveal)*smoothstep(.124,.179,slab);
            float cavity=1.-smoothstep(.042,.115,span);
            vec3 depth=vec3(.081,.119,.133)+vec3(.102,.134,.145)*clearance;
            depth+=.084*vec3(.811,.88,.926)*(1.-smoothstep(.007,.026,reveal));
            float transmitted=smoothstep(.061,.494,v.y);
            float rebate=(.22+.338*side)*(.195+.806*cavity)*(.18+.82*transmitted);
            c=mix(c,depth,rebate*lower*day);
            float high=smoothstep(4.722,5.162,p.y)*(1.-smoothstep(6.885,7.619,p.y));
            c*=mix(vec3(1.),vec3(.982,.98,.916),lower*day);
            c*=1.-.113*high*day;
            float lit=abDaylight92(p,v,n,sun,span);
            c+=vec3(.183,.238,.204)*lit*direct;
            c+=vec3(.043,.035,.046)*lower*day*smoothstep(.072,.395,v.y);
            c*=1.-.213*day*lower*(1.-smoothstep(-.13,.165,v.y));
            float shoulder=smoothstep(58.1,68.21,p.z);
            float returnLight=shoulder*(1.-smoothstep(.025,.319,v.y))*direct*.671;
            c=mix(c,c*vec3(1.246,1.122,.956)+vec3(.073,.053,.023),returnLight);
        }
    }else if(p.x>266.124 && p.x<375.92 && p.z>24.32 && p.z<164.72 && p.y<17.49){
        // F035, F353 and the three passes along the sculpture court.
        // Neutral glass, deep reveals and slab shadows in the three
        // upper rows. The end stair returns use folded zinc instead.
        bool front=p.z<26.34 && p.x>280.9 && p.x<354.23;
        float stop=front?3.444:4.015;
        float a=abs(n.x)>.75?p.z:p.x;
        vec2 grid=vec2(a*.633,(p.y-(front?3.981:4.37))/stop);
        float band=abs(fract(grid.y+.5)-.5);
        float slab=1.-smoothstep(.095,.137,band);
        float blind=hash26(floor(grid)-.427);
        float parallax=fract((a+v.y*.238)/1.582);
        float curtain=smoothstep(.52,.89,blind)*(1.-smoothstep(.84,.92,parallax));
        float m=dot(c,vec3(.27,.62,.11));
        vec3 neutral=mix(c,vec3(.932,.984,1.069)*m,.564);
        vec3 inside=mix(vec3(.077,.104,.121),vec3(.244,.244,.217),curtain);
        vec3 pane=mix(inside,neutral,.425+.248*(1.-abs(dot(n,v))));
        pane*=1.-.271*slab;
        if(front)pane*=.834;
        if(p.y<3.55)pane*=.832;
        c=mix(c,pane,day*.91);
    }else if(p.x>207.98 && p.x<211.85 && p.z>25.62 && p.z<86.91 && p.y<24.45 && n.x<-.8){
        // AD west. Look through the stone banks to the horizontal floor
        // ends. The wall itself is a continuous dark unitized curtain.
        float spandrel=smoothstep(.18,.24,abs(fract((p.y-.245)/4.079+.5)-.5));
        float cap=1.-smoothstep(.012,.035+min(span,.15),abs(fract((p.y-.198)/4.079+.5)-.5));
        vec3 base=mix(vec3(.132,.171,.21),vec3(.175,.216,.255),spandrel);
        float bay=hash26(floor(vec2((p.z-25.8)*.64,(p.y-.173)*.245)));
        base*=.88+.21*bay;
        vec3 pane=mix(base,c,.554+.19*smoothstep(.12,.43,r.y));
        if(r.y<.012)pane=mix(pane,base,.43);
        float corner=smoothstep(64.13,64.47,p.z)*(1.-smoothstep(71.17,71.92,p.z));
        pane=mix(pane,pane*vec3(.61,.661,.715),corner);
        pane*=1.-.239*cap;
        bool entrance=p.z>49.37 && p.z<56.17 && p.y<9.27;
        if(entrance)pane*=.481+.216*(1.-smoothstep(2.84,4.,p.y));
        c=mix(c,pane,day);
    }else if(p.x>40.29 && p.x<120.22 && p.z< -6.34 && p.z> -15.68 && p.y<18.56){
        // The two short ribbon windows see the shadowed side of LIB.
        // Their green-grey coating is much darker than the mullion noses.
        float angle=1.-abs(dot(n,v));
        float side=smoothstep(.35,.88,abs(n.x));
        float light=smoothstep(-.16,.28,r.y);
        vec3 return92=c*vec3(.364,.501,.391)+vec3(.015,.043,.047);
        return92+=vec3(.064,.059,.054)*angle*angle*(.22+light);
        return92=mix(return92,return92*vec3(1.057,1.171,1.241),side*.648);
        c=mix(c,return92,day*(.92-.291*cloud28.x));
    }else if(p.x>54. && p.x<126.47 && p.z>27.67 && p.z<28.63 && n.z<-.79){
        // F776-796. The north glass has sky above the dark tree band.
        float top=smoothstep(9.08,14.95,p.y);
        vec3 shade=c*vec3(.761,.851,.873)+vec3(.012,.023,.028);
        c=mix(c,shade*(.783+.364*top),day);
    }else if(p.x>216.48 && p.x<223.46 && abs(p.z+71.311)<.103 && n.z>.79){
        // 15A south stair. The coating has a muted green edge. The
        // opaque slab and landing are well behind the glass, so project
        // them on their own plane rather than on the vertical mullions.
        vec2 window=p.xy+v.xy*1.46/max(-v.z,.17);
        float y=fract((window.y-4.307)/4.685);
        float slab=smoothstep(.841,.934,y);
        float jamb=smoothstep(.28,.37,abs(fract((window.x-216.481)/3.43)-.5));
        float value=.187+.092*jamb+.062*hash26(floor(window/vec2(3.43,4.685)))-.116*slab;
        vec3 pane=c*vec3(.418,.483,.564)+vec3(value*.154,value*.392,value*.384);
        // F623/640/657. Small patches of the pale interior show through
        // the stair landing at the west jamb, below the roof reflection.
        float level=1.-smoothstep(.139,.212+min(span,.16),abs(y-.187));
        float back=1.-smoothstep(1.15,1.714,abs(window.x-217.622));
        pane+=vec3(.156,.166,.117)*level*back;
        pane+=vec3(.003,.017,.029);
        c=mix(c,pane*.858,day);
    }else if(p.y>4.78 && p.y<16.814 && (
             (n.x>.83 && abs(p.x-263.111)<.089 && abs(p.z+134.24)<2.069) ||
             (n.z<-.83 && abs(p.z+136.341)<.088 && abs(p.x-259.95)<3.161))){
        // F1354/1383/1410. A pale landing is visible behind two lower
        // storeys of the east-facing red surround. Project it back off
        // the glass, keeping the warmer vertical edges on the outside.
        bool east=n.x>.83;
        vec3 inner=p+v*min(4.821,1.31/max(.146,abs(dot(n,v))));
        float across=east?inner.z+136.23:263.-inner.x;
        float depth=east?3.882:5.997;
        float line=fract((inner.y-4.307)/4.432);
        float sill=1.-smoothstep(.071,.124+min(.071,span),abs(line-.32));
        float width=smoothstep(.177,.583,across)*(1.-smoothstep(depth-.52,depth-.1,across));
        float backing=smoothstep(.263,.379,line)*(1.-smoothstep(.782,.842,line));
        float shade=(.121+.879*width)*(1.-smoothstep(12.624,13.873,inner.y));
        vec3 wall=mix(vec3(.074,.092,.078),vec3(.569,.572,.432),shade*backing);
        wall+=vec3(.148,.147,.125)*sill;
        float facing=clamp(dot(n,-v),.0,1.);
        vec3 reflection=min(c,vec3(.731,.787,.824))*vec3(.838,.941,.953);
        c=mix(c,mix(wall,reflection,.613-.305*facing)*(.81+.19*direct),day*.926);
    }else if(p.y<4.301 && p.x>244.21 && p.x<264.83 && p.z< -71.19 && p.z> -222.79){
        // Air below the residence floors stays in shade. The back of the
        // colonnade takes less sky than the free edge of the first floor.
        float well=smoothstep(.0,4.2,(p.z< -184. ? 250.093:p.z> -100.?251.48:263.07)-p.x);
        c*=1.-day*(.24+.41*well);
    }else if(p.z> -225.1 && p.z< -70.43 && p.x>155. && p.x<265.5 && p.y>4.237){
        // F1344 / F1354–1410. Short steel-cased vents and full length
        // stair glazing have different backings. Project the floor edge
        // inside the openings. Keep the actual sash and hinge in front.
        float h=abs(n.x)>.62?p.z:p.x;
        bool gridD=abs(p.x-250.437)<.241 && p.z< -196.53;
        float pitch=gridD?4.061:(p.z< -187.1 || p.z> -100.1)?4.686:3.931;
        vec2 coordinate=vec2(h,(p.y-4.302)/pitch);
        vec2 bay=floor(vec2(h/3.523,coordinate.y));
        float blind=hash26(bay+7.26);
        float slip=fract(coordinate.y);
        float curtain=smoothstep(.41,.559,blind)*smoothstep(.24+.278*blind,.29+.276*blind,slip);
        float aisle=step(.5,hash26(bay+13.848));
        float shade=sin(148.*p.y)*(1.-smoothstep(.016,.064,span));
        bool stair=abs(p.x-263.118)<.172 && abs(p.z+134.075)<2.27 ||
                   abs(p.x-251.043)<.147 && abs(p.z+78.352)<.653 ||
                   abs(p.x-263.673)<.142 && abs(p.z+160.091)<.658 ||
                   abs(p.x-250.764)<1.087 && p.z< -218.2;
        float head=smoothstep(.674,.826,slip);
        vec3 backing=vec3(.064,.087,.071)+vec3(.455,.448,.333)*curtain*(.863+.073*shade);
        backing*=1.-.415*head;
        float wall=abs(fract(h*.937)-.5);
        backing+=vec3(.114,.091,.042)*aisle*(1.-smoothstep(.052,.112,wall));
        if(stair){
            float slab=1.-smoothstep(.108,.195,abs(slip-.151));
            backing=mix(vec3(.074,.123,.111),vec3(.399,.426,.362),slab);
        }
        vec3 coating=c*vec3(.98,.941,.925)+vec3(.028,.017,.009);
        float angle=1.-clamp(abs(dot(v,n)),.0,1.);
        vec3 light=mix(backing,coating,(stair?.501:.563)+.183*angle);
        if(n.x>.77&&p.x>237.){
            // Warm returns and the narrow opening sash remain readable
            // against the darker internal landing in the end elevations.
            float reveal92=1.-smoothstep(.022,.061+min(.17,span),abs(fract(h*.593+.5)-.5));
            vec3 bronze92=light*vec3(.991,.992,.954)+vec3(.044,.048,.022);
            light=mix(light,bronze92*(.804+.263*shade+.149*reveal92),stair?.24:.82);
        }
        c=mix(c,light,day*.894);
    }else if(p.z> -11.33 && p.z< -7.11 && p.x>140.2 && p.x<202.2 && n.z>.77 && p.y<23.57){
        // Community Center. The perforated blind is visible through the
        // shaded upper panes. Vary its position by the actual bay pitch.
        bool row=p.y>16.729 && p.y<20.403;
        bool local=p.x>175.71 && p.x<192.534 && p.y>6.44 && p.y<9.74;
        float glare=pow(max(.0,dot(r,sun)),16.)*direct;
        float lower=1.-smoothstep(2.71,4.231,p.y);
        c=mix(c,c*vec3(.559,.627,.704)+vec3(.009,.023,.029),day*(.413+.404*lower));
        if(row || local){
            // CC east glass edges are 1.3442 m apart. Keep the blinds
            // inside that rebate behind the different horizontal louvers.
            // F623/640/657 show separate banks, with two narrow gaps.
            float x=(p.x-154.413)/1.3442;
            float y=local?(p.y-6.485)/.808:(p.y-16.784)/.836;
            float i=floor(x);
            bool drawn=local?(i>=19. && i<28.):
                (i<4. || i==6. || i==7. || i==9. || i==10. ||
                (i>=15. && i<24.) || i>=29.);
            float cloth=hash26(vec2(i,local?13.3:2.21));
            float blind=(drawn?.878:(!local && i==26.?.277:.043))*(.822+.177*cloth);
            float edge=min(.19,.714*span);
            float panel=smoothstep(.041,.103+edge,abs(fract(x+.5)-.5));
            float top=1.-smoothstep(3.24+cloth*.251,3.52+cloth*.319,y);
            float strip=1.-smoothstep(.087,.175+edge,abs(fract(y+.5)-.5));
            float sill=1.-smoothstep(.11,.27,fract(y));
            vec3 shade=mix(vec3(.551,.624,.614),vec3(.699,.745,.692),cloth);
            c=mix(c,shade,blind*panel*(1.-strip*.884)*(1.-sill*.137)*top*day);
        }
        if(p.y>22.14 || (p.y>10.61 && p.y<11.924 && p.x>175.72)){
            c=mix(c,c*vec3(.392,.448,.42)+vec3(.092,.074,.047),.873*day);
        }
        c+=glare*vec3(.132,.141,.146);
    }else if(p.x>210.67 && p.x<250.93 && p.z>123. && p.z<137.18 && p.y<6.76){
        // Visitor Center. The pergola cuts off the top of the reflected
        // scene. Reflect the pale stone path just below the tree line.
        float high=p.y+8.13*r.y/max(.218,abs(r.z));
        float top=smoothstep(6.543,7.628,high);
        float facing=clamp(1.-abs(dot(n,v)),.0,1.);
        vec3 oblique=mix(c*vec3(.763,.801,.926),vec3(.098,.112,.123),top*.69);
        if(r.z>.1 && r.y<-.002){
            vec2 hit=p.xz+r.xz*(.507-p.y)/r.y;
            float path=1.-smoothstep(142.2,143.82,hit.y);
            oblique=mix(oblique,vec3(.623,.543,.457),path*.361);
        }
        float mu=max(0.,dot(sun,r));
        vec3 warm=vec3(.998,.868,.701);
        oblique+=warm*direct*((.514+.612*facing)*pow(mu,91.)+1.535*pow(mu,1278.))*(1.-top);
        // Above the silver transom the dark backing is a perforated
        // veil. It stays behind the reflection, never on the approach.
        if(p.z>136.08 && p.x>222.8 && p.x<240.14){
            float grille=smoothstep(4.632,4.671,p.y);
            float wave=.5+.5*cos((p.y+p.x*.131)*237.);
            float wire=(1.-smoothstep(.005,.038,span))*(wave-.5)*.138;
            oblique=mix(oblique,vec3(.103,.099,.092)+wire,grille*.783);
            oblique*=.925;
        }
        c=mix(c,oblique,day);
    }else if(p.x>120.88 && p.x<126.88 && p.z>28.23 && p.z<77.55 && n.x>.68){
        float elevation=smoothstep(-.29,.113,r.y);
        float skirt=1.-smoothstep(8.93,9.41,p.y);
        float angle=pow(max(.0,dot(r,sun)),7.);
        vec3 neutral=c*vec3(1.,1.042,1.13);
        float plant=clamp((c.g-c.b)*3.32,0.,1.);
        neutral=mix(neutral,neutral*vec3(.736,.716,1.012),plant*.69);
        neutral*=.859+.118*elevation-.079*skirt;
        // F690/700, 733 and 767. Most of the east sun glances from
        // the bronze screen below the clear coating. A grazing lobe,
        // not solid saturation across the sky, catches the highlight.
        float up=smoothstep(.131,.407,r.y);
        neutral*=mix(vec3(1.),vec3(.694,.679,.629),up*(1.-skirt));
        neutral+=direct*angle*mix(vec3(.069,.067,.061),vec3(.357,.319,.238),skirt);
        float facing=smoothstep(.721,.964,abs(r.x));
        float rail=smoothstep(13.71,17.33,p.y);
        float openSky92=smoothstep(.483,.907,r.x)*(1.-smoothstep(.513,.849,r.y));
        // The upper panes face the sun across the lawn. The lower
        // register is shaded by the projecting crown and entrance.
        neutral+=vec3(.182,.171,.164)*openSky92*rail*direct;
        float rim=pow(max(.0,dot(r,sun)),39.);
        neutral+=vec3(.187,.181,.176)*(1.-up)*facing*rail*(1.-.74*cloud28.x);
        if(p.y>=9.47 && p.y<18.03){
            // The outer skin returns a cooler skyline when seen from
            // below. From the side the sky is broken by the axial tree
            // line. Retain the parallax of the sampled campus.
            float oblique=smoothstep(.15,.625,r.z);
            float clearSky=smoothstep(.034,.105,r.y)*(1.-smoothstep(.308,.575,r.y));
            float lowSun=1.-smoothstep(.25,.613,sun.y);
            float bright=smoothstep(.236,.581,neutral.g);
            float tower=1.-smoothstep(.166,.614,r.y);
            vec3 veil=mix(vec3(.675,.665,.683),vec3(.906,.914,.941),bright);
            neutral*=1.-oblique*tower*(1.-rail)*vec3(.013,.089,.155);
            neutral+=vec3(.112,.033,.007)*oblique*rail*tower*direct;
            neutral+=clearSky*oblique*direct*vec3(.103,.083,.063)*(1.-.431*rail);
            neutral=mix(neutral,veil,.348*lowSun*rail*direct);
            neutral+=vec3(.228,.19,.154)*rail*up*direct;
        }
        neutral=mix(neutral,vec3(.124,.158,.219)+vec3(.045,.038,.044)*angle,
                     up*(1.-skirt)*(.297+.247*rim));
        // The round columns are behind the glass, visible in the dark
        // parts of the coating between vertically uninterrupted panes.
        if(p.y>9.5 && n.x>.81 && p.x>126.4 && eye28.x>126.4){
            vec3 q=p+v*((125.752-p.x)/min(-.024,v.x));
            // Four broad shafts in the near pass, inset from the silver
            // glazing line. Their shadows roll off the cylindrical face.
            float diff=abs(fract((q.z-30.92)/7.125+.5)-.5)*7.125;
            float column=(1.-smoothstep(.178,.221+min(.213,span),diff))*smoothstep(9.96,10.22,q.y);
            float mullion=1.-smoothstep(.452,.497,abs(fract((p.z-28.34)/1.46833)-.5));
            float cut=seam26(q.zy/vec2(7.125,1.835),.0097);
            float halfRound=.646+.348*sqrt(clamp(1.-diff*diff/.053,.0,1.));
            vec3 pillar=vec3(.749,.772,.795)*(1.-.733*cap28.w)*(halfRound-.46*cut);
            float reveals=1.-smoothstep(9.946,10.048,p.y);
            neutral=mix(neutral,neutral*1.121+vec3(.078,.069,.052)*(1.-cap28.w),.79*reveals);
            neutral=mix(neutral,pillar,column*(.517+.226*abs(v.y))*(.579+.421*mullion));
        }
        if(p.y<8.67 && p.y>.23 && p.x<121.628){
            // Under the head the folded metal casts a dark band on
            // the cool glass. The bright low reflection ends at the fins.
            float lip92=1.-smoothstep(6.12,7.16,p.y);
            float highlight92=pow(max(.0,dot(r,sun)),54.);
            neutral=neutral*vec3(.856,.874,.946)+vec3(.042,.048,.077)*lip92*direct;
            neutral+=vec3(.447,.431,.367)*highlight92*lip92*direct;
            neutral*=.591+.409*lip92;
            float air=smoothstep(.075,.188,r.y)*(1.-smoothstep(.322,.58,r.y));
            float back=smoothstep(.035,.23,r.y);
            vec3 sky=vec3(.184,.224,.295)+vec3(.104,.095,.113)*air;
            float beam=smoothstep(.623,.978,abs(v.x));
            neutral=mix(neutral,sky,.381*air*direct*beam);
            neutral+=vec3(.019,.022,.033)*back*beam*direct;
            neutral*=.921+.147*smoothstep(.018,.156,r.y);
        }
        if(p.y<8.67 && p.y>3.39 && p.x>121.978 && p.x<122.39){
            // The outer screen sees the courtyard below the steel head.
            float toe=smoothstep(.044,.341,abs(v.y));
            float shade=1.-smoothstep(6.97,8.57,p.y);
            neutral*=vec3(.774,.794,.853)*(.482+.518*shade);
            float flash=pow(max(.0,dot(r,sun)),13.);
            neutral+=vec3(.36,.317,.287)*flash*toe*direct*shade;
        }
        c=mix(c,neutral,day);
    }else if(p.x>57.28 && p.x<126.53 && abs(p.z-28.34)<.072 && n.z<-.73 && p.y>9.46 && p.y<18.026){
        // Sky reflected by the shaded north return when the shared
        // reflector is drawing the foreground basin.
        float sky=smoothstep(.023,.127,r.y);
        c=mix(c,c*vec3(.601,.779,1.028)+vec3(.01,.016,.044),sky*day*.891);
    }else if(p.y<13.752 && ((p.x< -242.5 && p.x> -261. && p.z> -53.47 && p.z< -19.)||
                (p.x> -169. && p.x< -154. && p.z< -26.4 && p.z> -51.42))){
        // F1048/82. The OC glass faces the morning sun. The low west
        // auditorium sits in deep return shadows on the opposite bank.
        float band=1.-smoothstep(.023,.142+min(.19,span),abs(p.y-4.465));
        float line=smoothstep(.145,.43,r.y);
        vec3 glass=c*vec3(.469,.659,.827)+vec3(.017,.057,.064);
        if(p.x< -237.)glass+=vec3(.017,.066,.086)*line+vec3(.313,.355,.363)*band;
        else glass*=.713+.27*smoothstep(.559,2.64,p.x+167.);
        c=mix(c,glass,.791*day);
    }else if(abs(p.x+149.3)<62.8 && p.z>149.12 && p.z<153.19 && n.z>.66){
        c=mix(c,vec3(.104,.141,.164)+.642*c*vec3(.838,.917,.988),day*.684);
        if(p.x> -141.22 && p.y>4.784 && p.y<16.124){
            vec3 v=normalize(p-eye28.xyz);
            float y=p.y+.23*noise56(p.xy*.04);
            float floorLine=abs(fract((y-4.711)*.2656+.5)-.5);
            float screen=smoothstep(.258,.52,floorLine);
            float transom=1.-smoothstep(.088,.146,floorLine);
            float pane=hash26(floor((p.xy+vec2(140.952,-4.62))/vec2(1.665,3.767)));
            vec3 frost=mix(vec3(.441,.555,.634),vec3(.767,.776,.773),pane);
            frost*=mix(.771,1.059,transom);
            float sky=smoothstep(-.015,.218,v.y);
            c=mix(c,frost,day*(.278+.257*sky+.229*transom-.121*screen));
        }
    }
    return c;
}

vec3 cladding92(vec3 c,vec3 p,vec3 n,float kind,float span){
    float day=1.-cap28.w;
    if(kind==5.)c=roofMetal92(c,p,n,span);
    if(kind==5. && p.x>121.32 && p.x<123.076 && p.z>28.61 && p.z<77.47){
        // Door hood, F686/700/716. A warmer reflected top and satin
        // leading edge, distinct from the shadowed lower face.
        if(p.y>3.336 && p.y<3.48 && p.x>121.921 && p.z>47.724 && p.z<56.04){
            float grain=noise56(p.xz*vec2(4.31,44.913))-.5;
            float slab=abs(fract((p.z-47.728)*.9634+.5)-.5);
            float gap=1.-smoothstep(.0018,.012+min(.086,span),slab);
            float cap=smoothstep(123.003,123.061,p.x);
            vec3 satin=vec3(.479,.401,.303)*(.966+.056*grain-.286*gap);
            satin=mix(satin,vec3(.762,.73,.656),cap);
            if(n.y<-.61)satin*=.488;
            c=mix(c,satin,day*.893);
        }else if(p.x<121.8 && p.x>121.685 && p.y>.193 && p.y<7.465){
            // The deep side faces of the paired fins are in shadow.
            float rim=smoothstep(121.757,121.795,p.x);
            float angle=smoothstep(.16,.806,n.x);
            float edge92=rim*(.071+.826*angle);
            float flake=hash26(vec2(floor(p.z*19.),.334));
            vec3 bronze=vec3(.687,.642,.564)*(.738+.325*flake);
            c=mix(c,c*(.544+.327*rim)+bronze*edge92,.894*day);
        }
    }
    if(p.x>227.29 && p.x<229.625 && p.z> -47.33 && p.z< -23.278 && p.y<23.09){
        // F444/454/467. Deep west gable fins above a single ribbon
        // of dark glazing. The cut stone returns remain in shade while
        // the front edges catch the sky. Keep the thin courses continuous.
        bool raised=p.y>13.441;
        if(abs(n.z)>.74 && (raised || p.y<8.996)){
            float reveal=smoothstep(.019,.731,p.x-(raised?227.512:228.105));
            c*=mix(vec3(.731,.793,.838),vec3(.262,.328,.398),reveal);
        }else if(abs(n.x)>.71 && kind==5. && p.x>228.255 && p.y>9.203){
            c*=.534;
        }
    }
    if(p.x>26.5 && p.x<265.811 && p.z> -226.11 && p.z< -62.7){
        // Honed ivory on the residential courts. The reveals have dark,
        // narrow returns. Low sun brings out a warmer outer arris without
        // turning the window blinds and zinc cappings orange.
        bool returnWall=p.x>233.11 && abs(n.x)>.71;
        float val=dot(c,vec3(.306,.617,.077));
        if((kind==4. || kind==11. || kind==5. || kind==38. || kind==55.) &&
           p.y>4.235 && c.r>c.b*.729 && abs(c.g-c.r)<.224){
            float warmth=clamp(abs(dot(n,normalize(sun28.xyz))),.0,1.);
            float amber=warmth*(1.-smoothstep(.231,.458,sun28.y))*(1.-cloud28.x);
            vec3 limestone=val*mix(vec3(1.016,1.005,.99),vec3(1.126,1.027,.892),warmth);
            // Use the installed stone thickness to shade the inner lip.
            float side=abs(n.x)>.69?p.z:p.x;
            float joint=fract(p.y*1.154+.141);
            float seam=smoothstep(.956,.997,joint)*(1.-smoothstep(.039,.137,span));
            float m=hash26(floor(vec2(side*.749,p.y*1.154)));
            limestone*=.979+.041*m-.067*seam;
            if(returnWall && kind==38. && p.y<23.05 && val<.584)limestone*=.912;
            limestone*=mix(vec3(1.),vec3(1.039,1.008,.958),amber);
            c=mix(c,limestone,day*.621);
        }else if(kind==0. && p.y>4.24 && p.y<22.38 && c.r>c.b*1.224){
            c=mix(c,vec3(.963,.939,.841)*val,day*.79);
        }
        if(c.r>.214 && c.r>1.759*c.g && c.r>1.391*c.b && (kind==5. || kind==6. || kind==38.)){
            // Coated aluminium. Preserve each joint in the folded edge
            // and the deep red of the shadow face. Avoid a clipped scarlet.
            float rough=noise56(vec2(p.x+p.z,p.y)*4.062)-.5;
            float fade=1.-smoothstep(.04,.159,span);
            vec3 enamel=vec3(c.r*.824+.018,c.g*.776+.009,c.b*.909+.018);
            enamel*=1.+.038*rough*fade;
            c=mix(c,enamel,day);
        }
    }
    if(p.y>3.65 && p.y<26.43 && p.z> -15.721 && p.z< -5.63 && p.x>40.33 && p.x<202.33){
        // Warm pale limestone surrounds, aluminium spandrels, deep
        // shading on the dining wing. Keep physical saw cuts and seals.
        bool west=p.x<120.882;
        if(west && p.x>57.168 && p.y>4.461 && p.y<18.436 && p.z> -11.821 && n.x>.83){
            c*=.916;
        }
        if(kind==4. || kind==11.){
            float m=dot(c,vec3(.237,.686,.077));
            float lift=smoothstep(.384,.836,m);
            vec3 face=mix(c,vec3(m*1.032,m*1.015,m*1.004),.861);
            float streak=noise56(vec2((abs(n.x)>.58?p.z:p.x)*5.12,p.y*.417))-.5;
            face*=1.+streak*.079*(1.-smoothstep(.031,.142,span));
            if(west && p.x>57.2 && p.x<117.89)face*=.841+.059*lift;
            if(!west && p.x>149.1){
                face*=vec3(1.034,1.016,.962);
                if(p.y>15.477 && p.y<22.222 && abs(n.z)>.78)face*=vec3(1.036,1.016,.987);
            }
            c=mix(c,face,.941*day);
        }
        if(kind==5. && p.y>3.85){
            // Oblique pieces of the limestone jambs have lower vertex
            // luminance and arrive via the mixed metal batch.
            float m=dot(c,vec3(.27,.62,.11));
            c=mix(c,vec3(m*1.039,m*1.014,m*.996),day*(.451+.517*smoothstep(.27,.451,m)));
            bool spandrel=(p.y<7.078 || (p.y>10.375 && p.y<12.67) || p.y>16.086);
            if(west && spandrel && p.y<18.451 && p.x>56.47 && p.z< -11.56 && abs(n.z)>.67){
                float flute=1.-smoothstep(.009,.026+span,abs(fract(7.435*p.x+.5)-.5));
                float amt=.053*(1.-smoothstep(.029,.156,span));
                vec3 out92=vec3(.961,.987,.964)*m*(.85-amt*flute);
                c=mix(c,out92,day);
            }else if(west && p.y<18.45 && p.y>4.46 && !spandrel && m<.473){
                // The projecting blade has a narrow satin outer edge.
                vec3 satin=vec3(.948,.988,.991)*m*(1.066+.212*abs(n.y));
                c=mix(c,satin,day*.722);
            }
        }
    }
    if(abs(p.x-167.2)<2.846 && p.z> -9.897 && p.z< -9.803 &&
       p.y>3.604 && p.y<10.966 && n.z>.81 && (p.y<6.261 || p.y>9.923)){
        // A perforated screen behind glass. Retain the six real profiles
        // and the 30 horizontal strips in each panel when walking up.
        float base=dot(c,vec3(.27,.62,.11));
        float hole=length(fract(p.xy*vec2(25.,22.99))-.5);
        float metal=mix(.801,smoothstep(.176,.316,hole),1.-smoothstep(.006,.024,span));
        vec3 satin=vec3(.661,.612,.496)*(.453+.771*base)*(.81+.221*metal);
        if(p.y>9.923)satin*=1.064;
        c=mix(c,satin,.917*day);
    }
    if(kind==7. && p.y>10. && n.y>.73 && p.x< -54. && p.z<157.){
        // Protective cement screed behind the folded coping. Reflectance
        // varies by wing. Keep the leading edge of the AB canopy white.
        bool ab=p.x> -174.2 && p.z> -74. && p.z<78.;
        float finish=ab?1.-smoothstep(-83.2,-71.1,p.x):1.;
        vec2 sheet=abs(p.x+259.)<23.?vec2(dot(p.xz,vec2(.16439899,.98639392)),
            dot(p.xz,vec2(-.98639392,.16439899))):p.xz;
        float joint=seam26(sheet*vec2(.626,.1546),.009);
        float mottling=.056*(noise56(sheet*3.61)-.5)+.18*(noise56(sheet*.438)-.5);
        float panel92=noise56(floor(sheet*vec2(.084,.242)));
        vec3 tone=p.z>105.?vec3(.605,.616,.63):p.z< -87.?vec3(.691,.701,.698):vec3(.565,.608,.662);
        tone*=.966+.06*panel92+mottling-.16*joint;
        c*=mix(vec3(1.),tone,day*finish);
    }
    if(p.x>54.23 && p.x<126.622 && p.y>3.125 && p.y<9.101 &&
       p.z>27.764 && p.z<29.151 && (kind==5. || kind==4.)){
        float m=dot(c,vec3(.247,.691,.062));
        c=mix(c,vec3(m*1.03,m,m*.971),day*.792);
    }
    if(p.x< -179.5&&p.x> -320.&&p.z> -54.5&&p.z<84.9&&n.y>.79){
        bool quay=abs(p.y-4.8)<.059;
        bool gallery=p.x> -231.&&p.z>52.2&&p.z<67.3&&abs(p.y-15.788)<.21;
        if(quay||gallery){
            vec2 tile=p.xz*(quay?vec2(1.614,1.213):vec2(.563,.312));
            float k=.566+.114*noise56(.462*p.xz)+.074*noise56(floor(tile));
            c*=mix(vec3(1.),vec3(.975,.992,1.027)*k*(1.-.175*seam26(tile,.009)),day);
        }
    }
    // 15A-H. The dormitory orbit at 08, 29, 43 and 60 s shows the
    // same chalky waterproofing on both sides of the central walk.
    // Filter the laps with the screen footprint, independent of sunlight.
    if(kind==7. && n.y>.68 && p.y>14. && p.x>30.3 && p.x<265. &&
       p.z< -63.7 && p.z> -225.61){
        float overlap=seam26(p.xz*vec2(.74,.14),.008);
        float weather=.104*(noise56(p.xz*.766)-.5)+.05*(noise56(p.xz*4.)-.5);
        c*=vec3(.888,.877,.862)*(1.+weather-.079*overlap);
    }
    // WDR1 00:38 and WDR2 00:24. Stagger the seams on the opaque
    // exposed roof only. Keep the open light court and glazing untouched.
    if(n.y>.88 && p.x> -32.1 && p.x<25.3 && p.z>80.9 && p.z<157.9 &&
       (abs(p.y-19.45)<.012 || abs(p.y-17.206)<.012)){
        vec2 module27=p.xz*vec2(.372,.348);
        float wear27=.08*(noise56(p.xz*.71)-.5)+.055*(noise56(p.xz*4.82)-.5);
        float joint27=seam26(module27,.008);
        c*=mix(vec3(1.),vec3(.783,.786,.772)*(1.+wear27-.17*joint27),day);
    }
    if(p.x>129.3 && p.x<275.11 && p.z< -63.7 && p.z> -225.61){
        // F1354–1410. The shaded return of each cast bay is appreciably
        // darker than the shiplap panel. Preserve its measured shadow.
        if(p.y>4.23 && (kind==4. || kind==11. || kind==5.)){
            float painted=smoothstep(.051,.204,c.r-1.44*c.g);
            float dry=1.-cloud28.x;
            float lip=smoothstep(.12,.36,abs(n.z))*smoothstep(.021,.75,abs(n.x)+.09);
            float matte=smoothstep(.42,.59,max(c.g,c.b));
            vec3 stone=mix(c,c*vec3(.755,.775,.834),matte*(.71+.29*dry));
            stone*=1.-.093*lip;
            vec3 pigment=c*vec3(1.097,.638,.978);
            pigment+=vec3(.087,.009,.054)*smoothstep(.24,.674,c.r);
            c=mix(c,mix(stone,pigment,painted),day);
        }
        if(n.y>.76 && p.y<.152 && p.x>267.61 && p.x<270.418 && p.z< -94.14 && p.z> -190.77){
            c=mix(c,c*vec3(.617,.623,.658),day);
        }
        if(p.y<.079 && p.y>.038 && n.y>.87 && kind==5. &&
           ((abs(p.z+79.43)<15.3 && abs(p.x-258.5)<7.67) ||
            (abs(p.z+204.09)<17.9 && abs(p.x-257.5)<7.67))){
            if(c.r<.57 && c.b>c.r*1.31)c*=vec3(.823,.85,1.036);
        }
    }
    if(p.x>349.3 && p.x<370.31 && p.z> -9.96 && p.z< -7.91 && p.y>.716 && p.y<9.391 && kind!=9.){
        float nose=smoothstep(-9.241,-9.001,p.z);
        float lip=smoothstep(.496,.914,abs(n.z))*nose;
        if(kind==5. || kind==0. || kind==11.){
            float y=dot(c,vec3(.21,.72,.07));
            vec3 satin=vec3(.089,.095,.104)+vec3(.11,.104,.086)*clamp(y,.0,.89);
            satin+=lip*vec3(.084,.079,.063);
            // The metal head of the opening (z=-9.748) lies behind
            // a 1.6 m deep soffit. Sunlight reaches below its lip and
            // past the left jamb, not the whole bank of dark louvres.
            vec3 sun=normalize(sun28.xyz);
            float back=max(.0,-8.115-p.z)/max(.034,sun.z);
            float sky=smoothstep(.055,.38,sun.z)*(1.-cloud28.x);
            float jamb=smoothstep(349.321,350.178,p.x+sun.x*back);
            float head=1.-smoothstep(9.011,9.302,p.y+sun.y*back);
            float edge=smoothstep(7.182,7.314,p.y);
            float openSky=sky*jamb*head;
            vec3 metal=mix(vec3(.422,.437,.439),vec3(1.,.648,.293),rim28.w);
            satin+=metal*openSky*(.716*edge+.31*lip+.073);
            satin+=vec3(.202,.141,.075)*smoothstep(8.516,9.241,p.y)*smoothstep(.28,.716,y);
            c=mix(c,satin,.819*day);
        }
    }
    if(p.x>360.7 && p.x<362.818 && p.z>4.3 && p.z<7.93 && p.y>4.565 && p.y<6.401){
        c=mix(c,c*vec3(1.43,1.321,1.211),smoothstep(.14,.39,c.b)*day);
    }
    if(p.x>266.11 && p.x<375.98 && p.z>24.31 && p.z<164.72 && p.y>.011){
        bool low=p.z<39.21 && p.x<355.397;
        float head=low?15.202:17.6;
        bool ac=p.y>head+.124;
        if(kind==7. && n.y>.74 && p.y>head-.064){
            float joint=1.-smoothstep(.003,.016+span,min(abs(fract(p.x*.6)-.5),abs(fract(p.z*.6)-.5)));
            float wear=noise56(p.xz*.21);
            c*=1.-(.302+.146*wear+.085*joint)*day;
        }
        bool shortWall=(abs(n.x)>.72 && (
              (p.x<292.5 && p.x>288.69 && (p.z>148.26 || abs(p.z-74.74)<7.53)) ||
              (p.x<328.78 && p.x>326.56 && (abs(p.z-76.44)<6.851 || abs(p.z-110.)<7.99)) ||
              (p.x>353.873 && p.x<355.269 && p.z<38.723))) ||
              (abs(n.z)>.76 && ((p.z>145.12 && p.z<145.72 && p.x<287.81) ||
              (abs(p.z-64.39)<.32 && p.x<283.419)));
        if((kind==5. && shortWall) || ((kind==5. || kind==4.) && ac && abs(n.y)<.26)){
            float u=abs(n.x)>.72?p.z:p.x;
            float seam=abs(fract(u*.634+.5)-.5);
            float joint=1.-smoothstep(.005,.019+span,seam);
            float variation=.938+.116*hash26(floor(vec2(u*.634,p.y*.902)));
            float y=dot(c,vec3(.29,.61,.1));
            vec3 zinc=mix(vec3(.072,.085,.094),vec3(.256,.263,.289),clamp(y*1.012,.0,1.));
            c=mix(c,zinc*variation*(1.-joint*.227),.911*day);
        }
        if(p.x>353.939 && p.z<38.776 && abs(n.x)>.78 && p.x<355.38){
            if(kind==4. && p.z>25.814 && p.z<28.999)c*=mix(vec3(1.),vec3(1.121,1.072,1.006),day);
            if(p.z>32.216 && kind==5.)c*=1.-day*.097;
        }else if(p.x<353.71 && p.z<26.09){
            float depth=smoothstep(25.33,25.94,p.z);
            if(kind==5. || kind==0.)c*=1.-day*.481*depth;
            if(kind==4.)c*=1.-day*.117;
        }
    }
    if(p.x>260. && p.x<378. && abs(p.z-6.105)<21.5 && p.y<.138 && n.y>.64){
        if((p.z>11.63&&p.z<15.986)||(p.z<.492&&p.z> -3.98)){
            float speck=noise56(p.xz*8.1)-.5;
            c*=vec3(1.154,1.129,1.197)*(1.+.044*speck);
        }
    }
    if(p.x>206.98 && p.x<208.99 && p.z>25.48 && p.z<85. && kind!=9.){
        // The side of a projecting limestone blade is shaded by its
        // neighbour. A fine warm arris is all that catches oblique sun.
        float edge=smoothstep(.502,.859,abs(n.x));
        float valley=smoothstep(.49,.866,abs(n.z));
        if((kind==4.||kind==0.||kind==11.) && p.y<24.482 && p.y>.22){
            c*=mix(vec3(1.),mix(vec3(.493,.501,.545),vec3(1.084,1.018,.98),edge),day*(.46+.54*valley));
        }
    }
    if(p.x>205.27 && p.x<211.51 && abs(p.z-52.78)<3.61 && p.y<9.257 && p.y>.31){
        c*=1.-.45*day*smoothstep(207.69,210.7,p.x);
    }
    if(p.x>207.29 && p.x<254.1 && p.z>121.44 && p.z<146.81){
        // Warm, slightly streaked stone and dark powder-coated steel at VC.
        float warm=(1.-smoothstep(.23,.521,sun28.y))*(1.-cloud28.x)*day;
        if(kind==5. && p.y>.51 && p.y<7.96 && (p.z>136.12 || p.y>6.91)){
            if(p.y>6.69 || p.z>142.9)c*=mix(vec3(1.),vec3(.521,.466,.446),day);
            else c*=1.-.198*day;
        }
        if((kind==4. || kind==11.) && p.y>.633 && p.y<6.24 && p.z<136.45){
            float streak=noise56(vec2(n.z>.54?p.x:p.z,p.y*.061)*3.92)-.5;
            float stain=1.+streak*.144*(1.-smoothstep(.034,.092,span));
            vec3 warmFace=mix(c*vec3(1.084,1.002,.903),vec3(.842,.754,.664),.67);
            c=mix(c,warmFace*stain,warm*.557);
            if(p.z>136.03 && p.x>217.49 && n.z>.64){
                float h=p.y+(144.513-p.z)*sun28.y/max(.243,sun28.z);
                float canopy=1.-smoothstep(6.63,7.27,h);
                float wallSun=warm*smoothstep(.67,.89,sun28.x)*canopy;
                c*=mix(vec3(1.),vec3(1.127,1.089,1.062),wallSun);
            }
        }
    }
    if(p.y>4.767 && p.y<16.437 && p.x> -199.92 && p.x< -156.97 &&
       p.z>149.423 && p.z<158.1 && (kind==4.||kind==11.) && c.r>c.b*.864){
        // Horizontal limestone courses continue into the high return.
        float shade=smoothstep(.36,.834,max(c.r,c.g));
        c=mix(c,mix(c*vec3(1.025,.989,.988),vec3(.909,.901,.891),.396*shade),day);
    }
    if(p.y>4.615 && p.y<16.23 && p.z>152.31 && p.z<153.83 &&
       p.x> -141.21 && p.x< -60.94 && kind==5.){
        // Narrow lab fins return a cool rim while the cover strips
        // behind the glass remain in the shadow of the main reveal.
        vec3 re=reflect(normalize(p-eye28.xyz),n);
        float edge=smoothstep(.37,.94,abs(n.x));
        float glint=pow(max(.0,dot(re,normalize(sun28.xyz))),14.)*(1.-cloud28.x);
        vec3 silver=vec3(.695,.733,.761)*(.39+.517*edge+.307*glint);
        c=mix(c,mix(silver,c*vec3(1.174,1.249,1.361),.473),day);
    }
    if(abs(p.x+149.176)<8.16 && p.z>149.69 && p.z<150.19 && p.y>4.6 && p.y<15.81 && kind==5.){
        // Slim silver cap glints over darker gaskets. The alternate
        // points of the twelve-panel grid remain charcoal.
        float post=abs(fract((p.x+149.177)*6./15.956+.5)-.5);
        float cap=1.-smoothstep(.021,.033+min(span*.346,.128),post);
        float bar=min(abs(p.y-13.327),min(abs(p.y-10.314),abs(p.y-9.064)));
        float silver=max(cap,1.-smoothstep(.032,.064+min(span*.37,.083),bar));
        c=mix(c,c*vec3(.763,.873,.973)+vec3(.303,.353,.412)*silver,day*.781);
    }
    if(abs(p.x+149.177)<8.11 && p.z>149.5 && p.z<154.17 && abs(p.y-16.119)<.015 && n.y<-.65){
        // Narrow cedar boards run along the head, with the downlights
        // seated in the lower face.
        float grain=noise56(p.xz*vec2(.697,22.641))-.5;
        float board=hash26(vec2(4.7,floor((p.z-149.574)/.142)));
        float spill=.702+.379*smoothstep(150.41,154.17,p.z);
        vec3 wood=vec3(.69,.363,.252)*(.989+.022*board+.065*grain)*spill;
        c=mix(c,wood,day*.814);
    }
    return c;
}

vec3 facade92(vec3 dye,vec3 p,vec3 n,float span){
    vec3 eye=normalize(p-eye28.xyz+vec3(.00001));
    vec3 ray=reflect(eye,n);
    float f=pow(1.-clamp(abs(dot(n,eye)),.0,1.),4.5);
    float night=cap28.w;
    float h=abs(n.x)>.68?p.z:p.x;
    bool reading=p.x>51. && p.x<127. && p.z>27. && p.z<78.;
    bool teaching=p.x< -67.61 && p.x> -76. && abs(p.z-7.91)<64. && abs(n.x)>.81;
    bool vc=p.x>210.9 && p.x<250.91 && p.z>121.5 && p.z<137.21;
    bool ad=p.x>206.3 && p.x<250.9 && p.z>25. && p.z<87.33;
    bool lobby=p.x>139. && p.x<203. && p.z> -12.45 && p.z< -6.72;
    // Preserve the measured gaps between real panes and vary only
    // the coating, mullion returns and fittings visible through each pane.
    vec2 panel=vec2((reading&&abs(n.x)>.81?(h-28.34)/1.46833:h/1.65),(p.y-.21)/(teaching?4.54:4.235));
    vec2 key=floor(panel);
    float seed=hash26(key+vec2(17.6,12.4));
    float office=hash26(floor(panel*vec2(.3333,1.))+11.41);
    float spandrel=(dye.b-dye.r<.078 && dye.r>.26)?.72:0.;
    float bend=.0041*(seed-.5)+.00094*sin(dot(p,vec3(4.2,2.83,4.2)));
    ray=normalize(ray+vec3(bend,bend*1.31,-bend));
    vec3 env=outlook92(p,ray,.17+spandrel);
    int index92=-1;
    if(reading&&n.x>.81&&p.x>119.)index92=3;
    else if(reading&&n.z<-.81&&p.z<31.)index92=4;
    else if(vc&&n.z>.81)index92=5;
    else if(lobby&&n.z>.81)index92=6;
    else if(ad&&n.x<-.81)index92=7;
    else if(teaching&&n.x>.81)index92=8;
    else if(p.x>216.48 && p.x<223.46 && abs(p.z+71.31)<.176 && n.z>.81)index92=15;
    else if(p.x>250.911 && p.x<265.5 && abs(p.z+135.54)<44.4 && n.x>.81)index92=16;
    else if(p.x>249.28 && p.x<251.54 && abs(p.z+210.633)<16.4 && n.x>.81)index92=17;
    else if(abs(p.x+149.6)<49. && p.z>149.&&p.z<161. && n.z>.81)index92=9;
    else if(p.x>275.&&p.x<372.&&abs(p.z-6.12)<27.6&&abs(n.z)>.77)index92=10;
    else if(p.x>270.&&p.x<371.&&p.z> -49.7&&p.z< -39.&&n.z<-.71)index92=12;
    if(index92>=0 && depthJade<(index92==15?229.:152.)){
        vec3 probe=localReflection92(p,ray,index92,.12+.72*spandrel+smoothstep(53.,134.,depthJade),env);
        float fade=index92==15?smoothstep(197.,229.,depthJade):smoothstep(109.,152.,depthJade);
        env=mix(env,probe,.911*(1.-fade));
    }
    if(teaching)env=clerestory92(env,p,ray,span);
    vec3 tint=mix(vec3(.695,.807,.891),vec3(.892,.945,.956),f);
    if(reading)tint*=p.y<8.97?vec3(.924,.941,.873):vec3(1.121,1.106,1.019);
    if(teaching)tint=p.y<7.87?vec3(.591,.788,.848):vec3(.819,.944,.97);
    if(reading && p.z<28.38 && n.z<-.66)tint*=vec3(.595,.674,.748);
    if(vc)tint=mix(vec3(.811,.804,.773),vec3(.932,.954,.968),f);
    float clear=1.-smoothstep(.054,.198,span);
    float y=fract(panel.y);
    float shade=smoothstep(.72-.35*office,.75-.35*office,y)*smoothstep(.81,.936,office);
    float storey=smoothstep(.807,.973,abs(2.*y-1.));
    float slats=.5+.5*sin(p.y*139.);
    vec3 room=vec3(.065,.103,.129)+dye*vec3(.111,.122,.116);
    room+=vec3(.092,.086,.063)*shade*(.84+slats*clear*.33);
    room*=.772+.38*office-.192*storey;
    room+=vec3(.559,.404,.212)*night*smoothstep(.724,.75,office)*(1.-storey)*(.78+.22*slats);
    float glass=.525+.216*f-.138*spandrel+.036*(seed-.5);
    if(reading)glass+=p.y>9.?.139:.039;
    if(teaching)glass+=p.y<7.42?-.096:.026;
    if(lobby||ad)glass-=.075;
    if(vc)glass+=.064;
    glass=clamp(glass,.25,.94);
    vec3 c=mix(room,env*tint,glass);
    c*=1.+.212*(dye.r-.475)+.071*(seed-.5);
    if(spandrel>.0)c=mix(c,vec3(.184,.232,.257)*(1.-.82*night),spandrel*(teaching?.294:.691));
    if(teaching){
        if(p.y<7.87){
            // Seen from the south corner the guard glass is blue and
            // still translucent. Keep the fittings separate and bright.
            c*=vec3(.758,.881,.996);
            float up=smoothstep(.18,.41,ray.y);
            vec3 incoming=normalize(p-eye28.xyz);
            vec3 second=clerestory92(c,p,reflect(incoming,n),span);
            c=mix(c,second*vec3(.663,.754,.812),.284*up);
            c+=vec3(.025,.029,.05)*(1.-night)*smoothstep(.08,.5,ray.y);
        }
        if(p.y>15.84)c+=env*.116;
        c=abFrit92(c,p,n,span);
    }
    if(reading && p.y>=9. && p.y<=18.6){
        c*=mix(vec3(.867,.948,.984),vec3(.812,.885,.939),smoothstep(.113,.392,ray.y));
        float glint=pow(max(.0,dot(ray,normalize(sun28.xyz))),9.);
        c+=vec3(.139,.144,.137)*glint*(1.-night);
    }
    if(index92==12){
        // The dark north elevation is in shadow even on the sunny
        // passes across the pitch. Both levels are behind the stone fins.
        float mullion=1.-smoothstep(.003,.018+.117*span,abs(fract((p.x-279.13)*.719+.5)-.5));
        float reveal=1.-smoothstep(.017,.119,abs(p.y-10.468));
        vec3 cool=c*vec3(.539,.619,.661);
        vec3 rib=vec3(.371,.353,.336)*(1.-night);
        c=mix(cool,rib,.461*max(mullion,reveal)*clear);
        c*=mix(vec3(1.),vec3(.931,.943,.898),1.-night);
    }
    if(p.x>134. && p.x<266. && p.z< -62. && p.z> -228. && p.y>4.22){
        // Bronze neutral glass, pale roller blinds and a dark bottom
        // vent. The reflection varies with the observer and sun, while
        // similar panes in one bay share a blind and finish.
        vec2 unit=vec2(h/3.72,(p.y-4.307)/4.432);
        float drape=hash26(floor(unit));
        float shine=.419+.581*max(0.,dot(normalize(sun28.xyz),n));
        float linen=smoothstep(.54,.97,drape);
        vec3 bronze=c*vec3(.963,.903,.811);
        bronze+=vec3(.183,.124,.061)*shine*(.52+linen);
        c=mix(c,bronze,.91*(1.-night)*(1.-.563*cloud28.x));
    }
    c*=.849+.151*smoothstep(.0,.89,p.y);
    return mist28(tone36(campusGlass92(c,p,n,span)),depthJade);
}
// Used by the first frame material and the detailed program. A negative
// return leaves ordinary atrium fittings on their individual finish.
vec3 lightwell92(vec3 point,vec3 side,float night){
    vec3 result=vec3(-1.);
    // The only light sources in the IB well are the roof and far windows.
    // Floor edges, returns and the two sets of mullions occlude them in 3D.
    if(point.y>4.8 && point.y<15.93 &&
       ((point.z>115.95 && point.z<124.5)||(point.z<149.68 && point.z>141.13))){
        bool south=point.z>132.;
        float d=south?149.384-point.z:point.z-116.246;
        float x=abs(point.x+149.177);
        if(side.y>.99 && abs(point.y-15.90)<.004){
            float open78=smoothstep(.0,1.02,min(min(d+.28,8.16-d),7.87-x));
            vec3 lit=mix(vec3(.496,.608,.632),vec3(.87,.94,.936),open78);
            if(south){
                // The ribs mask the lantern on both sides. F1126 shows
                // three bright centre bays set within a much darker field.
                float aperture=(1.-smoothstep(3.396,4.922,x))*smoothstep(1.74,5.,d);
                lit=mix(vec3(.124,.187,.233),lit*vec3(.731,.942,.951),aperture);
            }
            lit*=1.-.19*cloud28.x;
            result=mist28(mix(lit,vec3(.114,.171,.208)*(.62+.38*open78),night),depthJade);
        }else if(side.z>.99 && abs(d-8.10)<.004){
            bool upper=point.y>13.;
            bool low=point.y<9.;
            float sill=upper?13.91:(low?6.39:10.17);
            float halfWidth=upper?6.69:(low?5.54:6.05);
            float clear=smoothstep(0.,.38,min(halfWidth-x,min(point.y-sill,sill+1.97-point.y)));
            float bay=floor((point.x+149.177)*6./halfWidth);
            float warm=.46+.54*smoothstep(-.61,.72,sin(bay*1.98+sill));
            vec3 day=mix(vec3(.309,.421,.452),vec3(.879,.946,.901),.27+.73*clear);
            day*=(upper?.39:(south?(low?.48:.69):(low?.95:.87)))*(1.-.17*cloud28.x);
            if(south){
                float shaft=1.-smoothstep(3.892,5.691,x);
                float light=upper?.853:(low?.854:1.15);
                day=day*(.343+shaft*light)+vec3(.053,.079,.089);
            }
            vec3 dusk=mix(vec3(.078,.137,.179),vec3(.883,.703,.465),
                          (upper?.18:.92)*warm*(.41+.59*clear));
            result=mist28(mix(day,dusk,night),depthJade);
        }
    }
    return result;
}
vec3 finish26(vec3 dye,vec3 point,vec3 face,vec3 sight,vec4 profile,vec4 atmosphere,float radius,vec2 address){
    // The orthographic camera looks towards -Z. Remove only material in
    // front of the local player's actual position, even with a panned lens.
    // Real floors and roofs on the far side never disappear as a whole.
    float edge=0.0;
    if(radius>0.0 && profile.x!=12.0 && point.y>.135 && sight.z>-.035) {
        vec2 lens=sight.xy*vec2(1.0,.875);
        float d2=dot(lens,lens)/(radius*radius);
        if(d2<1.0)discard;
        edge=1.0-smoothstep(1.0,1.15,d2);
    }
    float kind=profile.x;
    float contact53=1.;
    if(kind==33.){
        // The white porcelain caps have an analytic normal in the vertex
        // stream, encoded before instancing. Their placement has zero yaw.
        vec3 packed53=pow(max(dye,vec3(0.)),vec3(2.2))*2.-1.;
        contact53=clamp(length(packed53),.48,1.);
        face=normalize(packed53);
    }
    vec3 side=abs(face);
    vec2 coord=side.y>.675?point.xz:(side.x>side.z?point.zy:point.xy);
    float span=max(length(dFdx(coord)),length(dFdy(coord)));
    float fade=1.0-smoothstep(.038,.21,span);
    float night=atmosphere.w;
    vec3 tint=atmosphere.rgb;
    vec3 result=dye;
    if(kind==29.){
        bool stand69=point.x>377.69 && point.x<379.831 && point.z> -196. && point.z< -84.;
        vec2 screen37=coord*(stand69?vec2(16.13,18.626):vec2(10.,11.));
        screen37.x+=.5*mod(floor(screen37.y),2.);
        float hole37=length(fract(screen37)-.5);
        float edge37=stand69?.323:.29;
        if(span<(stand69?.024:.038) && hole37<edge37)discard;
        if(stand69){
            // The staggered perforations have dark returns into the cavity.
            dye*=.678+.322*smoothstep(.307,.371,hole37);
            dye*=1.-.176*smoothstep(.017,.052,span);
        }
        dye*=mix(.79,1.,smoothstep(.26,.354,hole37));
        result=dye;
        kind=5.;
    }
    bool exterior=era28.z>=0.;
    if(exterior && kind==5. && abs(point.x+149.177)<7.97){
        vec3 lightwell=lightwell92(point,side,night);
        if(lightwell.r>=.0)return lightwell;
    }
    bool level=side.y>.67 && point.y<1.49;
    float soak=0.;
    float openness36=1.;
    float lip=0.;
    float waterDepth=0.;
    bool walk41=kind==23.;
    bool quay41=kind==31. || kind==32.;
    vec4 land41=vec4(0.);
    if(exterior && level)land41=texture(site57,point.xz*vec2(2.5/2048.,2.5/1536.)+.5);
    if(exterior && (kind==21. || (level && point.y<.148 && (kind<=4. || kind==11.)))){
        float bank=bank28(point.xz,.0).b;
        // At the four approaches the water runs between parallel timber
        // tongues. The wet margin must not expose a dry strip of lawn.
        if(point.z< -79.11 && point.z> -85.91 && point.y<.035 &&
            ((point.x> -267.45 && point.x< -237.65) || (point.x> -183.10 && point.x< -152.1)))
            bank=max(bank,.72);
        if(bank>.59 || kind==21.)waterDepth=max(kind==21.?.61:0.,bank);
        else lip=smoothstep(.163,.59,bank);
    }
    if(kind==42. && ((point.x>124.55 && point.x<161.59) || (point.x>173.38 && point.x<199.98 && point.z> -7.41)) && point.z< -2.78 && point.z> -10.25 && dye.b>dye.r+.105)
        waterDepth=.706;
    // Keep one call site for the whole water shader. Some drivers inline a
    // separate copy for the lake, fountain and wet shoreline otherwise.
    vec3 shoreWater=vec3(0.);
    if(waterDepth>0. || lip>.001){
        shoreWater=water28(point,waterDepth>0.?waterDepth:.55,span);
        if(waterDepth>0.)return shoreWater;
    }
    // At map scale the mortar would be sub-pixel. Skip both micro-normal
    // samples and the paving pattern once its band limit is reached.
    if(kind==1.0 && point.y>1.35)kind=7.0;
    if(kind==1.0 || kind==2.0){
        float edgeWidth=mix(.205,.029,fade);
        float lawn=kind==2.?1.:smoothstep(.5-edgeWidth,.5+edgeWidth,land41.r);
        float road=smoothstep(.51-edgeWidth,.51+edgeWidth,land41.g);
        // The field resolves whole paths. Give the joint at lawn level a
        // narrow bevel. Use an analytic edge along the surveyed avenues.
        float hem=(1.-smoothstep(.047,.138,abs(land41.r-.5)))*fade;
        if(point.x> -36.32 && point.x<29.12 && point.z> -52.068 && point.z<65.199){
            float west=point.x+29.174;
            float width92=clamp(span*.492,.012,.309);
            float d=abs(point.z-7.101)-16.55;
            if(abs(point.z-7.101)<22.354){
                d=max(-west,max(point.x-27.512,d));
                lawn=1.-smoothstep(-width92,width92,d);
                hem=1.-smoothstep(width92,width92+.062,abs(d));
            }else if(point.x< -25.){
                lawn=smoothstep(-width92,width92,west);
                hem=1.-smoothstep(width92,width92+.047,abs(west));
            }
        }
        // Suppress the coarse driveway stencil beneath the fitted lanes.
        // Keep the original cross street, the lawns and the full fallback.
        if(entryLanes && point.z>161.53 && point.z<217.7){
            float flank=abs(point.x-166.1);
            if(point.z>192.06)road*=smoothstep(60.,77.,flank);
            else if(flank<43.8)road=0.;
            if(flank<42.6 && point.z>193.9 && point.z<212.3){
                lawn=smoothstep(42.4,42.6,flank)*lawn;
                hem=0.;
            }
        }
        if(abs(point.x+237.)<7.95 && point.z>112.3 && point.z<156.97){
            lawn=smoothstep(1.505,1.566,abs(point.x+237.));
            road=0.;
            hem=0.;
        }
        if(abs(point.x-148.)<6.22 && point.z> -224.6 && point.z< -193.2){
            lawn=smoothstep(1.63,1.747,abs(point.x-148.));
            road=0.;
            hem=0.;
        }
        // Chipped limestone, asphalt and grass each use their own frequency.
        vec3 mixin=vec3(0.);
        vec3 fleck=vec3(0.);
        if(span<.15){
            mixin=(vec3(noise56(coord*.47),noise56(coord.yx*1.07),noise56(coord*3.7))-.5)*
                (1.-smoothstep(.074,.15,span));
            if(span<.046)fleck=(vec3(noise56(coord*27.1),noise56(coord*8.2),
                 noise56(coord.yx*39.))-.5)*(1.-smoothstep(.015,.046,span));
        }
        float seed=mixin.r;
        vec3 concrete=vec3(.691,.698,.674);
        if(span<.2 && lawn<.999 && road<.999)
            concrete=paver41(coord,vec2(.788,.394),concrete,coord,span,mixin,.5);
        vec3 asphalt=vec3(.331,.357,.378)*(1.+.087*seed+.19*fleck.r+.071*mixin.g);
        if(road>.001 && span<.025){
            float chips=noise56(coord*77.)-.5;
            asphalt+=vec3(.135,.128,.112)*chips*(1.-smoothstep(.006,.025,span));
        }
        vec3 land=mix(concrete,asphalt,road);
        vec3 field=lawn>.001?meadow57(coord,span,mixin,land41.b):land;
        // DKU square, 00:39 and 00:45. Parallel mowing runs stop at
        // the crossing. Retain live weather, tree shadows and fairway edges.
        if(lawn>.032 && point.x>136.24 && point.x<195.67 &&
           ((point.z>36.3 && point.z<87.31)||(point.z>92.58 && point.z<145.17))){
            float grass27=sin((point.x-136.24)*.88+.18*noise56(point.xz*.3));
            field*=vec3(1.025,.964,.942)*(1.+.094*grass27+.09*(noise56(point.xz*.33)-.5));
        }
        soak=1.-lawn;
        if(abs(point.x+237.)<5.67 && point.z>110.1 && point.z<157.12){
            vec2 u=vec2(abs(point.x+237.)-3.17,mod(point.z-108.,6.)-3.);
            float root=smoothstep(.719,1.042,length(u));
            vec3 meadow=vec3(.287,.34,.148)*(1.+.32*mixin.g+.295*fleck.r);
            if(era28.y==3.)field=mix(field,meadow,.796);
            field*=.627+.373*root;
        }
        // 3917–28 and 3930–55. Leaf litter below the evergreen
        // avenue grades into short, reddish groundcover under bare
        // trees alongside the cross street. Limit this to planting.
        if(lawn>.032 && point.x>39. && point.x<204. &&
            ((point.x>135.67 && point.x<159.24 && point.z> -115. && point.z< -63.) ||
             (point.z> -71.5 && point.z< -57.796))){
            float avenue=(point.z< -70. && point.x>135.67 && point.x<159.24)?1.:0.;
            float winter=era28.y==3.?1.:.0;
            float litter69=noise56(coord*vec2(.49,.337));
            float cover=smoothstep(.281,.627,litter69+.713*mixin.g+.118*seed+.252*avenue);
            vec3 soil=mix(vec3(.362,.299,.184),vec3(.437,.332,.234),winter);
            vec3 lower=mix(vec3(.205,.284,.105),vec3(.38,.268,.137),winter*(1.-avenue*.41));
            vec3 fragment=mix(soil,lower,cover)*(1.+.216*seed+.245*fleck.r+.148*mixin.b);
            if(span<.055){
                float tip=noise56(point.xz*31.28);
                float dry=smoothstep(.714,.932,tip);
                fragment=mix(fragment,vec3(.679,.476,.282),dry*.672*fade);
            }
            field=mix(field,fragment,.463+.244*winter);
        }
        lawn=groveEdge92(point.xz,span,ibLawn92(point,lawn));
        land=groveStone92(point.xz,land);
        land=ibApron92(land,point,road,mixin.r);
        result=mix(land,field,lawn)*(1.-.13*hem);
        if(exterior && level && abs(point.x-315.894)<49. && abs(point.z+138.43)<87.){
            result=stadium31(result,point.xz,span,mixin,fleck);
        }
    }else{
        vec2 ripple=coord/4.7;
        if(kind==5.0)ripple=vec2(coord.y*.31,coord.x*.33);
        vec3 thread=vec3(.0);
        if(span<.102)thread=(proceduralTexture56(ripple).rgb-.5)*(1.-smoothstep(.071,.101,span));
        float detail=0.0;
        if(profile.w>.5 && span<.102){
            vec2 bump=proceduralTexture56(address*2.31+17.4).rg-.5;
            detail=dot(bump,vec2(.173,.132));
        }
        if(kind==56.){
            // The fillet and the straight centre share the same joint
            // grid, even at the tangent. Keep the curved stone edge dark.
            vec2 a=abs(point.xz-vec2(148.,-65.977));
            float r=length(vec2(a.x-10.073,a.y));
            vec2 sheet=point.xz+vec2(-146.081,59.97);
            result=paver41(sheet,vec2(.63966,1.0735),dye,point.xz,span,thread,0.);
            result*=.812+.188*smoothstep(.032,.157,r-8.154);
            kind=3.;
        }else if(kind==55.){
            // Sheltered ground floors, 3829, 3838, 3882 and 3945.
            // Close to the ceiling only skylight from the sides remains.
            // The bases have soft contact with the paving.
            float head=smoothstep(2.63,4.13,point.y);
            float foot=1.-smoothstep(.088,.381,point.y);
            float shadow=(1.-.46*head)*(1.-.253*foot);
            float border=abs(point.x-148.);
            vec3 ambient=mix(vec3(.763,.794,.853),vec3(.582,.604,.627),
                             smoothstep(12.,21.,border)*.713);
            vec3 quartz=proceduralTexture56(coord*.634).rgb-.5;
            float rough=.053*quartz.g+.107*quartz.r;
            vec3 material=dye*(1.+rough*fade);
            if(side.y<.1 && dye.r>.363 && dye.r<.696){
                // The satin metal cylinder has a wide, soft vertical
                // reflection. The wall and service doors remain matte.
                vec3 r=reflect(normalize(point-eye28.xyz),face);
                float glint=pow(max(.0,dot(r.xz,vec2(.537,.843))),5.);
                material*=.718+.241*smoothstep(-.87,.81,r.z)+.307*glint;
            }
            if(side.y>.79 && point.y<.126){
                material*=1.+(noise56(point.xz*63.37)-.5)*.266*fade;
            }
            if(side.y>.72 && point.y>3.89)shadow*=1.476;
            return mist28(tone36(material*shadow*ambient*(1.-.66*night)),depthJade);
        }else if(kind==54.){
            vec2 strip50=point.xz-vec2(-140.,112.786);
            result=paver41(strip50,vec2(.814,.193),dye,point.xz,span,thread,.5);
            result*=.762+.238*smoothstep(.0,.819,abs(point.z-115.812));
            kind=3.;
        }else if(kind==51. || kind==53.){
            // Clipped shrubs and the separate narrow grass borders. The
            // leaf clusters have an independent silhouette, in world space.
            vec3 fleck50=proceduralTexture56(coord*1.246).rgb-.5;
            float spot50=hash26(floor(coord*24.65))-.5;
            float green50=smoothstep(.017,.096,dye.g-dye.r);
            float ground50=kind==53.?1.:0.;
            float leafy50=kind==51.?1.:green50;
            float shell50=mix(smoothstep(.015,.64,point.y),1.,ground50);
            result=dye*(.72+.315*shell50+.36*thread.g);
            result*=1.+leafy50*(.667*fleck50.r+.277*fleck50.b+.325*spot50*fade);
            result+=vec3(.037,.046,.012)*shell50*green50;
            if(ground50>.5 && green50>.5){
                float beside50=1.-smoothstep(.0,.481,abs(point.x+114.81));
                float under50=1.-smoothstep(.08,.84,abs(point.x+117.82));
                result*=1.-.372*max(beside50,under50);
            }
            kind=leafy50>.6?10.:4.;
        }else if(kind==52.){
            vec3 noise50=proceduralTexture56(coord*.721).rgb-.5;
            float pits50=hash26(floor(coord*103.))-.5;
            result=dye*(.973+.287*noise50.g+.18*thread.r+.236*pits50*fade);
            // Fine longitudinal fissures in the whitewash on the terrace
            // and on the avenue. A continuous angle keeps the texture wrapped.
            vec2 p52=point.xz+vec2(211.535,50.875);
            vec2 a52=p52-sign(p52)*vec2(5.115,4.225);
            if(point.z>110.61 && point.z<153.39){
                a52=vec2(abs(point.x+237.)-3.17,mod(point.z-108.,6.)-3.);
            }
            if(dot(a52,a52)<.125 && point.y>.0 && point.y<2.393 && span<.033 && dye.r>.59){
                vec2 uv52=vec2(atan(a52.y,a52.x)*13.846,point.y*4.75);
                float cracks=noise56(uv52+noise50.gg*.863);
                result*=1.-.54*smoothstep(.802,.937,cracks)*(1.-smoothstep(.007,.033,span));
            }
            kind=4.;
        }else if(kind==49.){
            // IMG_5036/37. Intersect the reflected ray with the projecting
            // pier plane first, then the recessed glass. Both planes share
            // the spacing and level of the model. No second scene pass.
            vec3 incident50=normalize(point-eye28.xyz);
            vec2 uv50=point.xz-vec2(-113.152,34.759);
            float w50=sin(uv50.y*7.28+uv50.x*4.72+era28.x*.581);
            vec3 n50=normalize(vec3(thread.r*.012+.0019*w50,1.,.0021*w50+.019*thread.b));
            vec3 r50=reflect(incident50,n50);
            float cos50=clamp(-dot(incident50,n50),.0,1.);
            float edge50=pow(1.-cos50,3.);
            vec3 echo50=reflected46(point,r50,.264);
            float t50=(-111.98-point.x)/max(.012,r50.x);
            vec3 front50=point+r50*t50;
            vec3 back50=front50+r50*(1.254/max(.012,r50.x));
            float strip50=abs(fract((front50.z-49.1)/3.997111)-.5)*3.997111;
            float step50=abs(fract((front50.y-.43)/6.415+.5)-.5)*6.415;
            float bay50=abs(fract((back50.z-49.1)/3.997111+.5)-.5)*3.997111;
            float sill50=fract((back50.y-.43)/6.415)*6.415;
            float pixel50=clamp(span*.842,.003,.173);
            float mull50=min(min(bay50,abs(bay50-1.659)),abs(sill50-5.129));
            float pane50=1.-smoothstep(.027,.053+pixel50,mull50);
            vec3 glass50=mix(vec3(.112,.169,.198),vec3(.332,.442,.535),smoothstep(.71,9.78,back50.y));
            glass50*=mix(.47,1.,smoothstep(.054,.456,abs(sill50-6.415)));
            glass50+=vec3(.21,.18,.15)*pane50;
            glass50*=1.-.55*smoothstep(1.64,1.689+pixel50,bay50);
            float stone50=1.-smoothstep(.143,.174+pixel50,min(strip50,step50));
            float valid50=(1.-smoothstep(17.88,18.162,abs(front50.z-52.555)))
                          *(1.-smoothstep(19.59,20.,front50.y))*smoothstep(.0,.071,r50.x);
            vec3 return50=mix(glass50,vec3(.722,.747,.746),stone50);
            echo50=mix(echo50,return50*(1.-.755*night),valid50);
            float tile50=bond26((uv50+vec2(.0,.092))*vec2(1.72,1.72),.014,.0);
            vec3 floor50=vec3(.128,.152,.147)*(.242+.758*tile50+.244*thread.r);
            float rim50=1.-smoothstep(.972,1.173,abs(uv50.x));
            result=mix(floor50,echo50,.307+.604*edge50+.132*(1.-cos50));
            result*=.69+.305*rim50;
            return mist28(tone36(result),depthJade);
        }else if(kind==50.){
            // Lane grain is in metres. Preserve the vector paint at all LODs.
            if(dye.r<.48 && dye.b<.51){
                float chip49=hash26(floor(point.xz*96.))-.5;
                float close49=1.-smoothstep(.005,.023,span);
                // Two aggregate sizes and soft tyre polishing. Both fade
                // before the aggregate reaches subpixel size.
                float grit50=hash26(floor(point.xz*41.))-.5;
                float fine50=1.-smoothstep(.011,.036,span);
                float wear50=proceduralTexture56(point.xz*.053).g-.5;
                result=dye*(1.+.194*thread.g+.122*thread.r+.329*chip49*close49+detail);
                result*=1.+.279*grit50*fine50+.154*wear50;
            }else{
                float tooth50=hash26(floor(point.xz*69.))-.5;
                result=dye*(.987+.172*thread.r+.17*tooth50*(1.-smoothstep(.007,.032,span)));
                if(level&&point.x< -239.&&point.z<0.&&dye.r>dye.b+.21&&point.y<.101){
                    float wear=hash26(floor(point.xz*47.))+.29*thread.r;
                    float chip=(1.-smoothstep(.007,.039,span))*smoothstep(.852,1.04,wear);
                    result=mix(result*vec3(.914,.927,1.24),vec3(.312,.304,.279),chip*.572);
                }
            }
            kind=3.;
        }else if(kind==42.){
            // Distinct joint spacing per survey zone. Entry granite is
            // already cut into oblique blocks and only needs stone grain.
            vec2 p44=point.xz;
            if(level && dye.r>.48 && point.x<33.){
                bool north44=point.z<0.;
                vec2 m44=p44-(north44?vec2(13.71,-16.98):vec2(13.38,64.77));
                result=paver41(m44,north44?vec2(.441,.222):vec2(.606,.303),dye,p44,span,thread,.5);
                float lane44=abs(point.x-(north44?21.985:22.94));
                // Narrow saw-cut inlays terminate at the end headers.
                float cut44=abs(lane44-(north44?1.65:1.81));
                float edge44=1.-smoothstep(.046,.052+span,cut44);
                result*=1.-.237*edge44;
            }else if(level && dye.r<.49 && point.x<33.){
                result*=.83+.26*thread.r+.46*thread.b;
            }else{
                result*=1.+.108*thread.g+.064*thread.r;
            }
            kind=3.;
        }else if(kind==43.){
            // Interlocking tiles rotate with the court. Keep line paint
            // smooth and preserve its thin silhouette at shallow angles.
            vec2 dx44=point.xz-vec2(-276.045,128.975);
            vec2 m44=vec2(dot(dx44,vec2(.9794,-.2018)),dot(dx44,vec2(.174,.9845)))/.9996;
            if(level && point.y<.102 && dye.r>.55){
                // IMG 040 and the walk past the net in 5127. Long brick
                // edges follow each side of the raked fence, including turns.
                bool side44=abs(m44.y)<20.55 && abs(m44.x)>17.11;
                vec2 uv44=side44?m44.yx:m44;
                result=paver41(uv44,vec2(.387,.183),dye,point.xz,span,thread,.5);
            }else if(level && point.y<.135 && dye.r<.83){
                vec2 q44=abs(fract((m44+vec2(14.34,19.))/.3048+.5)-.5);
                float joint44=1.-smoothstep(.002,.013+span*1.6,min(q44.x,q44.y));
                float fleck44=1.-smoothstep(.003,.022,span);
                float grit44=hash26(floor(m44*152.))-.5;
                result*=1.-joint44*.21*fleck44+.068*thread.r+.099*grit44*fleck44;
                // Area coverage on the old single sheet helps the
                // narrow white paint survive grazing angles and LODs.
                vec2 game44=vec2(abs(abs(m44.x)-6.916),abs(mod(m44.y+5.246,10.492)-5.246));
                float stripe44=min(abs(game44.x-2.141),abs(game44.x-6.392));
                float sideline44=abs(game44.y-3.059);
                float service44=max(2.14-game44.x,game44.y);
                float line44=max(max(abs(m44.y)-13.583,max(game44.y-3.08,game44.x-6.41)),
                                 min(min(stripe44,sideline44),service44)-.023);
                float width44=clamp(fwidth(line44)*.56,.002,.10);
                result=mix(result,vec3(.842,.865,.831),
                    (1.-smoothstep(-width44,width44,line44))*min(1.,.035/width44));
                float border44=min(13.78-abs(m44.x),18.53-abs(m44.y));
                result*=.79+.21*smoothstep(.02,1.02,border44);
                vec2 foot44=abs(m44)-vec2(6.916,0.);
                foot44.y=abs(mod(foot44.y+5.246,10.492)-5.246);
                float underNet=1.-smoothstep(.03,.208,abs(foot44.x));
                float endFoot=1.-smoothstep(.119,.416,abs(foot44.y-3.324));
                result*=1.-underNet*(.108+.236*endFoot)*(1.-smoothstep(3.35,3.63,foot44.y));
            }
            kind=point.y>1.8?5.:0.;
        }else if(kind==39.){
            // Pale, running-bond stone with broad charcoal bands at the dorms.
            float dist41=abs(fract((coord.y+.22)/2.83+.5)-.5)*2.83;
            float stripe=1.-smoothstep(.314,.318+span,dist41);
            vec3 field41=mix(vec3(.787,.777,.732),vec3(.384,.402,.415),stripe);
            result=paver41(coord,vec2(.389,.193),field41,coord,span,thread,.5);
            kind=3.;
        }else if(kind==33.){
            float sky41=smoothstep(.0,.87,face.y);
            vec3 porcelain=mix(vec3(.765,.795,.807),vec3(.963,.961,.952),sky41);
            float contact41=smoothstep(.0,.245,point.y);
            float strata53=sin(15.*point.y+1.75*point.x+1.2*point.z+5.*thread.r);
            result=porcelain*(.812+.188*contact41+.054*thread.r+.009*strata53);
            result*=mix(vec3(.91,.957,1.),vec3(1.05,1.024,.972),clamp(.52+.52*face.x,0.,1.));
            result+=vec3(.018,.04,.003)*(1.-contact41);
            result*=.25+.75*contact53;
            result+=vec3(.051,.049,.037)*pow(max(.0,dot(face,normalize(sun28.xyz))),9.);
        }else if(kind==34.){
            // Subdued silhouettes on the far side of the campus belt.
            vec2 uv41=side.x>side.z?point.zy:point.xy;
            vec2 windows=fract(uv41/vec2(2.02,3.17));
            float glazing=step(.262,windows.x)*step(.378,windows.y)*(1.-smoothstep(.16,.42,span));
            result=mix(dye,vec3(.462,.574,.616),.548*glazing);
            result=mix(result,vec3(.679,.756,.808),.49);
            if(night>.35)result+=vec3(.637,.421,.128)*glazing*step(.719,hash26(floor(uv41/vec2(2.02,3.17))));
        }else if(kind==59.){
            // IMG 3585 to 3608. These treads and cheeks have cast and
            // repaired edges, never a second, room-sized grid of tiles.
            float chroma=max(dye.r,max(dye.g,dye.b))-min(dye.r,min(dye.g,dye.b));
            bool shell69=point.x>366.5 && point.x<376.36 && point.y>2.31 && point.y<6.45
                && abs(point.z+140.)<55.1 && (chroma>.161 || dye.r>.797);
            if(shell69){
                // Preserve the neutral white letter and moulded seat lip.
                result=dye*(1.+.023*thread.b);
            }else{
                float grain=proceduralTexture56(coord*.52).r-.5;
                result=dye*(1.+.21*thread.r+.124*thread.g+.165*grain+.6*detail);
                if(side.y>.68 && abs(point.y-2.04)<.014 && point.x>364.43 && point.x<367.01){
                    float edge=1.-smoothstep(.045,.416,abs(point.x-366.861));
                    float stain=smoothstep(.152,.336,grain+.063*thread.r+.087);
                    float water=edge*stain;
                    result*=1.-.273*water;
                    result+=vec3(.042,.059,.061)*water;
                }
                if(side.y>.67 && point.x>366.7 && point.x<376.48 && point.y>2.106){
                    float inset=fract((point.x-366.90)/.47);
                    result*=1.-.172*smoothstep(.871,1.,inset)*fade;
                }
            }
            kind=14.;
        }else if(walk41 || kind==3.0){
            bool meridian=walk41 && abs(point.x+237.)<12.7 && point.z>99. && point.z<158.;
            bool residence=walk41 && point.x>31. && point.z< -53.;
            vec2 plank=walk41?address.yx*.5+vec2(0.,1.5):coord;
            vec2 pitch=meridian?vec2(.251,.125):(residence?vec2(.612,.3):vec2(.759,.375));
            vec3 body=meridian?vec3(.711,.697,.652):vec3(.702,.715,.712);
            if(walk41 && dye.r<.689){
                // Stone kerb, narrow dark drainage strip and cross-joint.
                body=dye.r<.54?vec3(.347,.383,.389):vec3(.619,.627,.595);
                pitch=vec2(1.4,.6);
            }else if(residence){
                float stripe=1.-smoothstep(.131,.145+span,abs(plank.y-1.35));
                body=mix(body,vec3(.565,.582,.593),.72*stripe);
            }else if(!walk41)body=mix(body,dye,.61);
            if(walk41 && exterior)body=groveStone92(point.xz,body);
            result=paver41(plank,pitch,body,coord,span,thread,.5)*(1.+detail);
            kind=3.;
        }else if(quay41){
            // Terrace and coping already contain modelled joints. Do not
            // draw a second grid across them. Keep tread edges and lamp stems.
            if(dye.g>dye.r*1.16){
                result=vec3(.281,.285,.172)*(1.+.32*thread.b+.282*thread.r);
                kind=10.;
            }else if(dye.r>.803 && point.y>.45){
                result=dye*(1.+.13*thread.g);
                kind=5.;
            }else{
                vec2 slab41=(coord+vec2(211.4,43.15))/vec2(.44,.72);
                float value=hash26(floor(slab41));
                float margin=abs(point.x+211.4);
                float channel=1.-smoothstep(.104,.138+span,abs(margin-1.295));
                vec3 stone=mix(vec3(.682,.704,.703),dye,.273);
                if(kind==31. && side.y>.65)stone=mix(stone,vec3(.395,.423,.452),channel*.77);
                result=stone*(1.+.266*thread.r+.093*thread.g+(value-.5)*.088*fade);
                if(side.y<.6)result*=.78;
                if(kind==31. && point.y<.201)result*=.68;
                kind=3.;
            }
        }else if((kind==4. || kind==5.) && exterior && point.y>.103 && point.y<17.646 &&
                 ((point.x>279.8 && point.x<355.31 && point.z>24.39 && point.z<32.336) ||
                  (point.x>329.858 && point.x<363.428 && point.z>68.203 && point.z<70.431) ||
                  (point.x>361.84 && point.x<375.67 && point.z>39.75 && point.z<48.066))){
            // White stone perimeter and slate zinc returns beside the pool.
            if(kind==4.){
                vec2 grid=coord/vec2(1.063,1.113);
                float variation=hash26(floor(grid))-.5;
                float seam=seam26(grid,.009)*fade;
                result=vec3(.875,.85,.791)*(1.+.064*variation+.067*thread.b-.24*seam);
            }else{
                bool zinc=dye.r>.448 && ((point.x>362. && point.z<41.36) ||
                     (point.z>26.595 && point.z<32.34));
                result=dye*(zinc?.689:.858)*(1.+.037*thread.r);
            }
        }else if((kind==4.0 || kind==11.0 || kind==5.0) && exterior &&
                 point.x>227.29 && point.x<382.45 && point.z> -49.063 && point.z< -6.24 && point.y>.11){
            // The large sports hall joints are modelled around their reveals.
            // Do not paint a second bond through the slate or aluminium infill.
            float fleck69=proceduralTexture56(coord*vec2(.274,.353)).r-.5;
            float grain69=hash26(floor(coord*59.))-.5;
            vec3 base69=dye;
            if(kind==4. && dye.r>.696)base69=mix(base69,vec3(.908,.884,.819),.68);
            // Joint strips are a few mm wide. Reduce contrast at a
            // distance so individual subpixels do not look like black holes.
            if(profile.y==0. && ((kind==11. && abs(dye.r-.54)<.022)||
               (kind==4. && abs(dye.r-.63)<.022)))
                base69=mix(base69,vec3(.814,.812,.786),.221+.653*smoothstep(.017,.093,span));
            if(kind==5. && dye.r<.46)base69*=vec3(.662,.696,.744);
            if(kind==5. && dye.r>.642 && side.y>.6)base69=mix(base69,vec3(.812,.792,.74),.717);
            result=base69*(1.+.061*fleck69+.056*fade*grain69);
            // "side" is unsigned. Test the actual downward normal so
            // the roof stays continuous and only the underside is jointed.
            if(face.y<-.89 && point.z> -19.09 && point.z< -6.25 && point.y>3.69 && point.x<339. &&
               ((kind==4. && dye.r>.798) || (kind==5. && dye.r>.638 && dye.r<.755 && abs(dye.r-dye.b)<.05))){
                // 3699–3703. Staggered metal plates on the underside.
                vec2 q=(point.xz-vec2(228.384,-6.622))/vec2(1.339,.531);
                q.x+=.5*mod(floor(q.y),2.);
                vec2 seams=abs(fract(q+.5)-.5)*vec2(1.339,.531);
                float line=(1.-smoothstep(.0024,.006+.819*span,min(seams.x,seams.y)))*
                    min(1.,.016/max(.012,span));
                vec3 board=vec3(.816,.797,.754)*(.997+.032*(hash26(floor(q))-.5));
                result=mix(result,board,.883)*(1.-.317*line*fade);
            }
            if(point.z> -15.12 && point.z< -9.91 && point.x<276.24 && point.y<7.111){
                float shadow69=smoothstep(.13,4.234,-9.48-point.z);
                result*=1.-shadow69*.461;
            }
        }else if(kind==4.0 || kind==11.0){
            vec2 slab=coord*(kind==4.0?vec2(.786,1.57):vec2(.41,.851));
            result*=bond26(slab,.003,kind==4.0?.5:0.0);
            result*=1.0+thread.r*.183+thread.g*.103+detail;
            if(exterior && kind==4.0 && side.y<.67){
                float facet33=hash26(floor(slab));
                float bone=1.-smoothstep(.085,.36,length(dye.rg-dye.gb));
                float ash33=proceduralTexture56(coord*vec2(.038,.161)).r-.5;
                result=mix(result,vec3(.782,.764,.716),.265*bone);
                float recessed43=seam26(slab*vec2(.5,.33333),.0033);
                float lip43=seam26(slab*vec2(.5,.33333)+vec2(.004,.005),.0012);
                result*=1.+(.068*(facet33-.5)+.182*ash33-.205*recessed43+.095*lip43)*fade;
                result+=vec3(.035,.033,.022)*seam26(slab-vec2(.005,.008),.004)*fade;
            }
        }else if(kind==5.0){
            if(exterior && point.z< -81. && point.z> -208. && point.x>66. && point.x<234.
                    && point.y<4.37 && abs(dye.r-.635)<.006 && abs(dye.b-.493)<.006){
                // Warm stainless V tubes (3826). A continuous cylindrical
                // reflection, independent of the triangulation and camera.
                vec3 r=reflect(normalize(point-eye28.xyz),normalize(face));
                float beam=pow(abs(dot(r.xz,vec2(.846,.533))),14.);
                float sheen=smoothstep(-.46,.52,r.y+.14*r.x);
                vec3 outside=mix(vec3(.224,.211,.187),vec3(.611,.588,.535),sheen);
                outside+=vec3(.226,.217,.198)*beam;
                outside*=.73+.24*smoothstep(.11,1.141,point.y)-.18*smoothstep(3.76,4.33,point.y);
                return mist28(tone36(outside*(1.-.69*night)),depthJade);
            }
            // 4983 / 5002–03. Single brushed metal sleeve and dark foot.
            // The silhouette is the mesh, the highlight uses its smooth radius.
            if(exterior && point.y>.51 && point.y<4.53 && point.x> -141. && point.x< -64. &&
                (abs(point.z-112.91)<.29 || abs(point.z-150.309)<.35)){
                bool pool=point.z<125.;
                float stepX=pool?8.:7.96;
                float dx=mod(point.x+(pool?133.:137.1)+.5*stepX,stepX)-.5*stepX;
                vec2 axis=vec2(dx,point.z-(pool?112.91:150.309));
                if(abs(length(axis)-(pool?.275:.332))<.012){
                    vec3 v=normalize(point-eye28.xyz);
                    vec3 r=reflect(v,vec3(normalize(axis).x,0.,normalize(axis).y));
                    float sky=smoothstep(-.61,.72,pool?-r.z:r.z);
                    float bright=pow(max(.0,dot(r.xz,normalize(vec2(.47,pool?-1.:1.)))),7.);
                    float strip=pow(max(.0,dot(r.xz,normalize(vec2(-.84,pool?-.44:.44)))),16.);
                    float sheeting=.006*sin(134.*point.y)*(1.-smoothstep(.02,.083,span));
                    float k=.228+.276*sky+.344*bright+.159*strip+sheeting;
                    k*=.723+.272*smoothstep(.46,1.55,point.y)-.23*smoothstep(3.61,4.56,point.y);
                    vec3 steel=mix(vec3(.963,.985,1.),vec3(1.,.968,.892),max(r.y,.0))*k;
                    return mist28(tone36(steel*(1.-.61*night)),depthJade);
                }
            }
            float light=.88+.135*smoothstep(-.9,.62,face.x-face.z*.39);
            result=result*(light+.24*thread.g+detail)+vec3(.045,.062,.065);
            if(exterior && dye.r>dye.g*1.6 && dye.r>.28){
                float joint35=seam26(coord*vec2(.667,.25),.006);
                result=mix(result,vec3(.776,.211,.157)*light,.46);
                result*=1.+(.095*thread.r-.225*joint35)*fade;
            }
        }else if(kind==6.0 || kind==12.0){
            vec2 board=coord*vec2(.413,2.45);
            float ring=sin(39.0*board.y+thread.g*3.72+sin(board.x*4.0)+thread.r*.993);
            result=mix(dye,vec3(.772,.52,.296),kind==12.0?.29:.18);
            result*=bond26(board,.004,.5)*(1.0+.057*ring*(1.-smoothstep(.012,.041,span))+.357*thread.g+.07*thread.r+detail);
            if(point.x< -280. && point.z>9. && point.y<3.1){
                // Follow the grain across and along the two oblique decks.
                vec2 timber45=point.xz-vec2(-327.46,98.33);
                vec2 metres45=vec2(dot(timber45,vec2(.98188,-.18949)),dot(timber45,vec2(.18949,.98188)));
                vec2 b45=abs(metres45.y)<1.17?metres45.yx:metres45;
                float cut45=sin(b45.y*184.+sin(b45.x*3.1+thread.g)+7.*thread.b);
                vec3 pores45=proceduralTexture56(b45*vec2(.24,1.12)).rgb-.5;
                result=dye*(1.+.376*pores45.r+.157*pores45.g+.047*cut45*fade);
                result=mix(result,vec3(.411,.343,.299),.135);
                if(level&&point.y>.128&&point.y<.165&&abs(metres45.y)>1.078){
                    // Fractional wear follows the cross-grain. Restrict it
                    // to the horizontal board faces between the edge strips.
                    float stain=smoothstep(.24,.617,pores45.g+.339+.15*thread.r);
                    result=mix(result,vec3(.576,.489,.453),.223*stain*fade);
                    result*=1.-.116*(1.-stain);
                    // IMG 041. Natural wood stays lighter on the worn top,
                    // with dark pores and narrow water streaks near the joints.
                    float silver80=smoothstep(-.19,.327,pores45.r+.36*pores45.g);
                    result=mix(result,vec3(.66,.548,.45),.15+.36*silver80);
                    result*=.962+.054*sin(b45.y*123.1+thread.b*3.7)*fade;
                }
            }else if(point.x< -140. && point.z< -79. && point.z> -86.5 && level){
                // Quay already has individually modelled 17 cm boards. Run
                // the grain across the pier and leave the physical gaps open.
                float plank45=point.x< -217.?-82.95:-83.30;
                float start45=point.x< -217.?-267.40:-183.05;
                float pitch45=point.x< -217.?29.70/175.:30.90/182.;
                if(point.z<plank45){
                    start45=point.x< -255.?-263.60:(point.x< -217.?-248.90:(point.x< -170.?-179.30:-163.65));
                    pitch45=point.x< -217.?.171:(point.x< -170.?.170:6.25/37.);
                }
                float cell45=(point.x-start45)/pitch45;
                float key45=hash26(vec2(floor(cell45),plank45));
                vec2 fibres45=point.zx*vec2(.17,1.161);
                vec3 grain45=proceduralTexture56(fibres45).rgb-.5;
                float knots45=sin(235.*point.x+2.8*grain45.g+.81*sin(5.62*point.z)+key45*5.);
                float lines45=(1.-smoothstep(.007,.028,span))*knots45;
                float joint45=1.-smoothstep(.014,.044+span*3.,abs(fract(cell45+.5)-.5));
                vec3 timber45=mix(vec3(.358,.259,.197),vec3(.535,.419,.322),.29+.49*key45);
                result=mix(timber45,dye,.19)*(1.+.319*grain45.r+.237*grain45.g+.042*lines45);
                result*=1.-.34*joint45*fade;
                vec2 near45=vec2(point.x< -260.?-265.36:(point.x< -217.?-254.22:(point.x< -175.?-181.19:-168.53)),plank45+.74);
                vec2 gap45=max(vec2(0.),abs(point.xz-near45)-vec2(.914,.263));
                result*=1.-.471*exp(-dot(gap45,gap45)*11.02);
                vec2 shade45=max(vec2(0.),abs(point.xz-near45+normalize(sun28.xyz).xz*.354)-vec2(1.072,.416));
                result*=1.-.231*exp(-dot(shade45,shade45)*34.)*(1.-cloud28.x);
            }
        }else if(kind==7.0){
            vec3 roof=mix(vec3(.622,.695,.71),dye,.06);
            vec2 seam=coord*vec2(.39,.235);
            float ridges=1.0-.089*seam26(coord*vec2(3.12,.235),.008);
            float flash=seam26(seam+vec2(.005,.007),.003);
            result=roof*bond26(seam,.003,0.0)*ridges+vec3(.066*flash);
            if(profile.x==1.0){
                // Sample the orthophoto once per module at a fixed mip.
                // Narrow silicon cells and mounting frames stay straight,
                // even where the original image only has a few pixels.
                vec2 module=address*vec2(409.6,256.);
                vec2 panelUV=fract(module);
                float metal=seam26(module,.014);
                float cell=seam26(module*vec2(5.,8.),.007);
                float gloss=.5+.5*cos(module.x*.423+module.y*.87);
                vec3 silicon=mix(vec3(.154,.254,.34),vec3(.282,.462,.581),gloss);
                silicon*=.87+.13*panelUV.y;
                silicon+=vec3(.13,.168,.175)*cell;
                silicon=mix(silicon,vec3(.717,.807,.813),metal);
                float plate=1.;
                result=mix(result,silicon,plate*(1.-smoothstep(.10,.32,span)));
            }
            result*=1.0+.14*thread.r+.078*thread.g+detail;
        }else if(kind==8.0){
            if(point.x>342.7 && point.x<379.35 && abs(point.z+8.216)<.067 && abs(point.y-12.97)<.072)
                return mist28(tone36(mix(vec3(.73,.727,.682),vec3(1.31,.824,.256),max(night,rim28.w))),depthJade);
            return tone36(mix(dye,vec3(1.,.84,.49),.47+.25*night));
        }else if(kind==9.0){
            if(exterior){
                vec3 glazing=window46(dye,point,face,address,profile.zw,profile.y,span);
                glazing=campusGlass92(abFrit92(glazing,point,face,span),point,face,span);
                return mist28(tone36(glazing),depthJade);
            }
            result=dye;
        }else if(kind==10.0){
            vec2 twigs69=coord*vec2(1.26,1.93);
            float foliage69=proceduralTexture56(twigs69).g-.5;
            float speck69=hash26(floor(twigs69*18.))-.5;
            result=dye*(.99+.28*thread.b+.14*thread.r+.56*foliage69+.239*fade*speck69);
        }else if(kind==15.0){
            // Porcelain, slate and a brass four-petal compass at usable doors.
            vec2 q=abs(address);
            float margin=max(q.x,q.y);
            float rad=length(q);
            float grout=bond26(address*3.,.003,.0);
            float aa=clamp(fwidth(rad),.002,.12);
            float course=smoothstep(.802,.803+aa,margin);
            float rim=1.-smoothstep(.009,.009+aa,abs(margin-.91));
            float goldBand=1.-smoothstep(.006,.006+aa,abs(margin-.776));
            vec2 petal=vec2(max(q.x,q.y),min(q.x,q.y));
            float vein=length((petal-vec2(.325,0.))*vec2(.565,1.));
            float lotus=1.-smoothstep(.012,.012+aa,abs(vein-.144));
            vec3 ivory=vec3(.725,.78,.746);
            result=mix(ivory,dye*.87,course)*grout;
            result=mix(result,vec3(.359,.536,.524),.6*lotus);
            result=mix(result,vec3(.997,.843,.533),max(rim,goldBand));
            result*=1.+.216*thread.r;
        }else if(kind==13.0 || kind==16.0){
            bool bridge=kind==16.0;
            vec2 stone=coord*(bridge?vec2(1.472,2.94):vec2(1.19,2.38));
            // Vary the inclusion colour and use a slightly worn stone edge.
            float faceTone=hash26(floor(stone+vec2(.5*mod(floor(stone.y),2.),0.)));
            result=mix(dye,vec3(.825,.805,.739),bridge?.29:.524);
            result+=vec3(.058,.023,-.029)*(faceTone-.5)*fade;
            float mortar=bond26(stone,.007,.5);
            float chip=smoothstep(.12,.32,-thread.r);
            float speckle=.0;
            if(span<.046)speckle=(fbm56(coord.yx*.422)-.5)*(1.-smoothstep(.016,.046,span));
            result*=mortar*(1.0+.236*thread.r+.071*thread.g+.171*speckle-.086*chip);
        }else if(kind==17.0){
            result=dye*bond26(vec2(coord.x*.167,coord.y*.93),.004,0.)*(1.+.32*thread.r);
        }else if(kind==18.0){
            result=courtJade(address,thread,span);
        }else if(kind==20.0){
            // Enamelled wayfinding badge. No invented building names or directions.
            vec2 panel=address*vec2(2.07,1.);
            vec2 trim=abs(panel)-vec2(1.922,.86);
            float band=traceJade(max(trim.x,trim.y),.022,max(.009,span*4.));
            float ring=traceJade(length(panel)-.59,.037,span*4.);
            float leaf=traceJade(abs(panel.x-.39*panel.y)+.51*abs(panel.y),.238,span*3.);
            float rule=traceJade(abs(panel.x)-1.22,.398,span*2.)*traceJade(panel.y,.022,span*3.);
            result=mix(dye,vec3(.893,.755,.491),max(band,rule));
            result=mix(result,vec3(.886,.923,.798),max(ring,leaf));
            result*=1.+.127*thread.g;
        }else if(kind==19.0){
            float grain=sin(107.*coord.y+thread.g*5.3+sin(coord.x*5.3+thread.g));
            result=dye*bond26(coord*vec2(.42,5.2),.008,.5)*(1.+.36*thread.g+.072*grain*(1.-smoothstep(.012,.038,span)));
        }else{
            result*=1.0+.112*thread.r+detail;
        }
    }
    if(exterior && level && point.y<.055 && point.x<26.1 && point.x> -248. && point.z> -23.3 &&
       (walk41 || profile.x==1. || profile.x==3. || profile.x==11.)){
        result=granite42(result,point.xz,span);
    }
    // The last strip of the north footway sits 5 cm above the plaza.
    // Carry the west inlay onto that strip, stopping at the turf edging.
    bool westInlay=point.x>=120.78 && point.x<121.71 && point.z> -5.201 && point.z<.84;
    bool readingWalk79=point.x>=121.58 && point.x<203.49 && (point.x<136.51 || point.x>195.68)
                       && abs(point.z-51.88)<3.6 && point.y<.091;
    if(exterior && level && (point.y<.0475 || (westInlay && point.y<.06) || readingWalk79) &&
       (walk41 || profile.x==1. || profile.x==2. || profile.x==3. || profile.x==11. || readingWalk79)){
        result=precinct43(result,point.xz,span);
    }
    if(kind==3. && exterior && avenue92(point))result=path92(point.xz,span);
    // Stone flags in 4963–4965 and on the low bridges. Set albedo before
    // sun, shadow and fog so the original mosaic cannot show through.
    if(exterior && level && point.y>=0. && (point.y<.139 || (profile.x==42. && point.y<=.541)) && waterDepth==0. &&
       (profile.x<5. || walk41 || profile.x==11. || profile.x==31. || profile.x==42.)){
        vec2 p45=point.xz;
        bool spine45=abs(p45.x+211.45)<1.61 && p45.y> -43.197 && p45.y< -26.475;
        bool cross45=p45.x> -238.29 && p45.x< -158.81 && p45.y> -26.49 && p45.y< -21.018;
        bool apron45=profile.x==42. && p45.x> -215. && p45.x< -211. && p45.y> -21.03 && p45.y< -14.5;
        bool south47=p45.x> -87.69 && p45.x< -58.2 && p45.y>77.64 && p45.y<88.7 && point.y<.049;
        if(spine45 || cross45 || apron45 || south47){
            vec2 grid45=p45+(south47?vec2(74.61,-77.64):vec2(211.45,24.82));
            if(spine45 || apron45)grid45=grid45.yx;
            vec3 grain45=proceduralTexture56(grid45*.237).rgb-.5;
            vec3 grey45=south47?vec3(.664,.663,.645):vec3(.566,.569,.561);
            result=paver41(grid45,vec2(.813,.38),grey45,p45,span,grain45,.0);
            if(!apron45 && !south47){
                float bank45=spine45?1.32-abs(p45.x+211.45):min(abs(p45.y+(p45.x< -212.08?21.02:21.614)),abs(p45.y+26.482));
                result*=.876+.124*smoothstep(.02,.046+span,abs(bank45-.167));
            }
        }
    }
    // 5129–5134. The course turns at the circular way. The low kerbs
    // have a different pitch from the short square-set units in the field.
    if(exterior && level && point.z>99.99 && point.z<157.14 && point.y<.073 &&
       abs(point.x+237.)<1.481 && (profile.x==11. || walk41)){
        vec2 m=point.xz+vec2(237.,-100.);
        vec3 grain=proceduralTexture56(m*.514).rgb-.5;
        result=paver41(m,vec2(.151,.125),vec3(.619,.61,.578),point.xz,span,grain,.5);
        result*=1.-.134*smoothstep(1.16,1.495,abs(m.x));
        kind=3.;
    }
    // 5091. Flush long slabs aligned with the crossing. The wet bands
    // vary across several pavers without colouring individual stones.
    if(exterior && level && point.z> -86.24 && point.z< -63.687 &&
       point.y<.219 && abs(point.x+211.45)<1.581 && waterDepth==0.){
        vec2 a=point.zx+vec2(86.213,211.45);
        vec3 grain=proceduralTexture56(a*.233).rgb-.5;
        float damp=noise56(a*vec2(.73,1.19)+.142*grain.r);
        damp=smoothstep(.547,.796,damp+.058*grain.g);
        vec3 stone=mix(vec3(.62,.611,.585),vec3(.467,.47,.454),damp);
        result=paver41(a,vec2(.881,.441),stone,point.xz,span,grain,.0);
        result*=.846+.154*smoothstep(.0,.311,1.58-abs(a.y));
        kind=3.;
    }
    // 5061, 5078, 5089. The grey bands run up to the short timber
    // seat returns. Preserve the same longitudinal joint on either side.
    if(exterior && level && point.z> -63.695 && point.z< -43.146 &&
       point.x> -223.65 && point.x< -198.773 && point.y>.211 && point.y<.428 &&
       (profile.x==11. || quay41)){
        vec2 a=point.xz+vec2(211.45,50.875);
        float dx=abs(a.x);
        bool stair=abs(a.y)<2.257 && dx>2.889 && dx<4.14;
        vec3 grain=proceduralTexture56(a*.298).rgb-.5;
        if(stair){
            result=dye*(.99+.151*grain.g+.128*grain.r);
        }else{
            float u=abs(a.y);
            float gap=min(abs(u-3.227),abs(u-5.219));
            float width=.178;
            float band=(1.-smoothstep(width,width+.01+span,gap))*
                       (1.-smoothstep(2.914,2.935+span,abs(a.x+.085)));
            vec3 stone=mix(vec3(.733,.715,.672),vec3(.411,.409,.391),band);
            result=paver41(a,vec2(.743,1.011),stone,point.xz,span,grain,.0);
        }
        kind=3.;
    }
    // 4124–4135. A rectangular drive along the north return meets an
    // oblique drop-off loop here. The long leg has no carriageway by
    // its windows. The parking court sits on the far side of the trees.
    if(exterior && level && point.x> -332. && point.x< -253. &&
        point.z> -26.52 && point.z<98.11 && point.y<.073 &&
        (walk41 || profile.x==1. || profile.x==2. || profile.x==3. || profile.x==11.)){
        vec2 oblique=point.xz-vec2(-270.708,-6.25);
        vec2 wd=vec2(dot(oblique,vec2(.164399,.986394)),dot(oblique,vec2(-.986394,.164399)));
        float u=wd.x,d=wd.y;
        bool crossDrive=point.x> -329.84 && point.x< -280.25 && point.z> -21.596 && point.z< -17.348;
        bool vestibule=u> -18.436 && u<8.34 && d>2.65 && d<14.248;
        bool bed=(u> -16.935 && u< -10.653 && d>3.911 && d<8.128) ||
                 (u>4.611 && u<8.42 && d<4.602);
        bool loop=point.x> -305.7 && point.x< -282.8 && point.z> -17.544 && point.z< -3.483 &&
                  (point.z< -17.23 || point.x> -298.27 || point.z> -10.82);
        if((crossDrive || loop || vestibule) && !bed){
            float wheel=length(point.xz-vec2(-281.1,-13.6));
            vec2 run=crossDrive?point.xz:wd;
            float edge=abs(mod(run.x-1.18,7.65)-3.825);
            float band=1.-smoothstep(.166,.194+span,edge);
            vec3 shade=mix(vec3(.397,.399,.39),vec3(.647,.631,.58),band);
            if(abs(u)<4.58 && d<8.182)shade=vec3(.61,.578,.497);
            vec2 pitch=wheel<4.||loop?vec2(.237,.147):(abs(u)<4.58 && d<8.18?vec2(1.12,.595):vec2(.644,.213));
            vec3 thread=proceduralTexture56(run*.28).rgb-.5;
            result=paver41(run,pitch,shade,point.xz,span,thread,.5);
        }
        if(u>7.68 && u<98.82 && d>13.226 && d<44.332 && land41.g>.52){
            // White T-lines and two dashed, muted yellow lane marks.
            float row=abs(d-28.684);
            bool middle=row<5.147 && ((u>37.61 && u<47.94) || (u>51.611 && u<61.74) ||
                          (u>65.28 && u<75.58) || (u>79.246 && u<89.52));
            float x0=u<51.?37.608:(u<65.?51.597:(u<79.?65.275:79.237));
            float line=abs(mod(u-x0+1.287,2.574)-1.287);
            bool outer=u>31.3 && u<88.5 && (d>40.703 || d<17.473);
            float mark=middle?min(line,min(row,abs(row-5.092))):
                       (outer?min(line,min(abs(d-40.75),abs(d-17.41))):10.);
            float aa=clamp(span*.71,.012,.22);
            result=mix(result,vec3(.871,.877,.835),(1.-smoothstep(.028,.055+aa,mark))*.782);
            float axis=min(abs(d-37.648),u>28.21?abs(d-20.259):8.);
            result=mix(result,vec3(.772,.662,.361),
                   (1.-smoothstep(.031,.057+aa,axis))*(1.-smoothstep(1.02,1.15+aa,abs(mod(u,4.)-2.))));
        }
    }
    // The west court is paved in wide grey flags with paired pale
    // courses and fine bronze drains (025, 028, 5028). Keep tree grids,
    // water and raised steps separate from the paving pass.
    if(exterior && level && point.y<.049 && point.x< -105. && point.x> -154.26 &&
       point.z> -23.8 && point.z<71.71 && (walk41 || profile.x==1. || profile.x==2. || profile.x==3. || profile.x==11.)){
        vec2 apron49=point.xz-vec2(-113.716,21.84355);
        float aa49=clamp(span*.61,.002,.098);
        float edge49=abs(abs(apron49.y)-3.74);
        float drain49=abs(apron49.x+2.137);
        float lines49=1.-smoothstep(.091,.096+aa49,abs(edge49-.264));
        float joint49=1.-smoothstep(.023,.026+aa49,drain49);
        vec3 noise49=proceduralTexture56(apron49*.184).rgb-.5;
        vec3 tint49=mix(vec3(.498,.506,.503),vec3(.612,.611,.587),smoothstep(3.98,4.3,abs(apron49.y)));
        tint49=mix(tint49,vec3(.804,.793,.741),lines49);
        result=paver41(apron49,vec2(.876,.438),tint49,point.xz,span,noise49,.5);
        result*=1.-.627*joint49;
        float long50=abs(fract((apron49.x+1.188)/6.133+.5)-.5)*6.133;
        float slab50=abs(fract((apron49.y+.438)/4.38+.5)-.5)*4.38;
        float joint50=1.-smoothstep(.004,.008+aa49*.61,min(long50,slab50));
        result*=1.-.416*joint50*(1.-smoothstep(.01,.083,span));
        float bottom50=abs(point.x+114.64);
        float recess50=1.-smoothstep(1.424,1.657,abs(point.z-49.1));
        if(point.z>34.5 && point.z<69.25)
            result*=1.-.36*(1.-smoothstep(.013,.598,bottom50))*(1.-recess50);

    }
    if(exterior && level && point.y<.048 && (walk41 || profile.x<=3. || profile.x==11.)){
        // The west court continues to the coping of the main pool.
        // Running joints rather than a second layer of pale boxes.
        if(point.x> -333. && point.x< -274.1 && point.z> -82. && point.z< -61.47){
            vec2 edge77=min(point.xz+vec2(333.,82.),vec2(-274.1,-61.47)-point.xz);
            vec3 grain77=proceduralTexture56(point.xz*.31).rgb-.5;
            vec3 slab77=paver41(point.xz,vec2(.93,.469),vec3(.565,.544,.502),point.xz,span,grain77,.0);
            result=mix(result,slab77,.86*smoothstep(.01,.84,min(edge77.x,edge77.y)));
        }
        vec2 lane50=point.xz-vec2(-291.84,-60.1);
        if(abs(lane50.x)<3.74 && abs(lane50.y)<8.98){
            vec3 grain50=proceduralTexture56(point.xz*.246).rgb-.5;
            vec3 concrete50=vec3(.581,.568,.541)*(1.+.317*grain50.g+.161*grain50.b);
            concrete50*=bond26(lane50*vec2(.274,.363),.003,.0);
            float mask50=(1.-smoothstep(3.55,3.72,abs(lane50.x)))*(1.-smoothstep(8.77,8.968,abs(lane50.y)));
            result=mix(result,concrete50,mask50);
        }
        if(point.x> -127. && point.x< -119. && point.z>23. && point.z<34.){
            vec2 planter50=max(abs(point.xz-vec2(-121.728,28.658))-vec2(.99,2.955),vec2(.0));
            result*=1.-.549*exp(-dot(planter50,planter50)*8.4);
        }
    }
    vec3 sun=normalize(sun28.xyz);
    // Project from each actual support, at the height of this fragment.
    // Thus the shadow breaks over each riser and continues on the return.
    if(exterior && point.x> -222. && point.x< -199. && point.z> -61. &&
       point.z< -42. && point.y<.94 && point.y>.17 && span<.108){
        vec2 slope=sun.xz/max(.338,sun.y);
        vec2 p=point.xz+vec2(211.535,50.875);
        vec2 root=vec2(5.115,4.225)*sign(p+2.18*slope);
        p-=root;
        vec2 tie=slope*(point.y-3.818);
        vec2 foot=slope*(point.y-.626);
        float shade=segment28(p,foot,tie,.111);
        for(int i=0;i<3;i++){
            vec2 b=i==0?vec2(-1.318,-1.276):(i==1?vec2(.139,1.51):vec2(1.347,-.928));
            shade=max(shade,segment28(p,b+foot,b*.077+tie,.031));
        }
        result*=mix(vec3(1.),vec3(.652,.684,.745),
                    shade*(1.-night)*(1.-cloud28.x)*(1.-smoothstep(.035,.108,span)));
    }
    if(exterior && point.x> -329. && point.x< -277. && point.z> -26.682 &&
        point.z< -17.39 && point.y<5.9 && kind!=10. && kind!=51. && era28.y==3.){
        float shade69=westShade69(point,sun,span);
        result*=mix(vec3(1.),vec3(.536,.59,.648),shade69*(1.-night)*(1.-cloud28.x));
    }
    if(exterior && point.y<.84 && point.x> -47. && point.x<25. && point.z>60. && point.z<91.){
        // Project the steel beams onto the walk as the sun moves.
        vec2 grid42=point.xz+sun.xz*((3.68-point.y)/max(.18,sun.y));
        float dx42=grid42.x+(grid42.x< -10.?32.24:4.19);
        float len42=grid42.x< -10.?16.:20.;
        float dz42=abs(grid42.y-75.974);
        float bar42=abs(fract(dx42*.25+.5)-.5)*4.;
        float slat42=1.-smoothstep(.074,.161+span,bar42);
        slat42=max(slat42,1.-smoothstep(.057,.133+span,abs(dz42-1.944)));
        slat42*=1.-smoothstep(1.998,2.18,dz42);
        slat42*=1.-smoothstep(.104,.223,abs(dx42-len42*.5)-len42*.5);
        result*=mix(vec3(1.),vec3(.712,.78,.854),slat42*(1.-night)*(1.-cloud28.x));
    }
    if(exterior && point.y<1.3 && point.x> -318. && point.x< -273. && abs(point.z+58.826)<6.1){
        vec2 projected50=point.xz+sun.xz*((3.69-point.y)/max(.17,sun.y));
        float dx50=projected50.x+(projected50.x< -293.?313.1:286.76);
        float len50=projected50.x< -293.?13.17:8.78;
        float dz50=abs(projected50.y+58.826);
        float pitch69=mod(dx50,4.39);
        float group69=abs(mod(pitch69-.157,.344)-.172);
        float rib50=min(pitch69,4.39-pitch69);
        if(pitch69>.157 && pitch69<1.19)rib50=min(rib50,group69+.023);
        float bar50=1.-smoothstep(.067,.137+span,rib50);
        float shadow50=max(bar50,1.-smoothstep(.048,.104+span,abs(dz50-1.644)));
        shadow50*=(1.-smoothstep(1.728,1.824,dz50))*(1.-smoothstep(.024,.119,abs(dx50-len50*.5)-len50*.5));
        result*=mix(vec3(1.),vec3(.582,.663,.745),shadow50*(1.-night)*(1.-cloud28.x));
    }
    if(exterior && level)result=quadWalk92(point,span,result);
    float bright=clamp(.5+dot(face,sun)*.49,.0,1.0);
    result*=mix(vec3(.75,.815,.886),vec3(1.052,1.03,.992),bright);
    float litStone=.0;
    if((kind!=12.0 && kind!=14.0) && point.y<1.49 && (side.y>.60 || kind==33.)){
        float opacity=0.;
        if(exterior){
            litStone=max(.0,land41.a*2.-1.004);
            vec2 siteUV=point.xz*vec2(3./2560.,3./1920.)+.5;
            float projected=max(0.,texture(relief57,siteUV).a*2.-1.004);
            float reference=smoothstep(.71,.985,dot(sun,normalize(vec3(.62,.74,.27))));
            float stationary=projected*mix(.23,.86,reference)*(1.-smoothstep(.18,1.22,point.y));
            float moving=0.;
            if(night<.95 && span<.37){
                vec2 delta=sun.xz/max(sun.y,.305);
                vec2 wind=vec2(.024,-.016)*era28.x*min(1.,era28.w);
                float brokenLight=0.;
                if(span<.12){
                    brokenLight=noise56(point.xz*2.42+wind)*.54+noise56(point.zx*6.91+wind*.65)*.46-.5;
                }
                vec2 branch=point.xz+delta*max(1.,3.16-point.y);
                float high=bank28(branch,1.03).g*32.;
                float nearTree=bank28(branch-delta*1.31,.67).g*32.;
                float tall=bank28(branch+delta*1.78,1.23).g*32.;
                float density=max(max(high-1.66,nearTree-1.25),tall-2.42);
                float cover=smoothstep(-.81,1.78,density+brokenLight*2.33);
                float holes=.41+.55*smoothstep(-.194,.209,brokenLight);
                float canopy=cover*holes*(era28.y==3.?.39:.92);
                moving=canopy*(1.-smoothstep(.16,.37,span));
                if(reference<.96 && era28.z==0. && span<.16)
                    moving=max(moving,(1.-reference)*shade28(point,sun)*.83);
            }
            opacity=max(stationary,moving)*(1.-.69*cloud28.x);
        }
        openness36=1.-opacity;
        result*=mix(vec3(1.0),vec3(.502,.604,.723),opacity*(1.0-.84*night));
        if((level || kind==33.) && exterior){
            float contact=land41.b*(1.-smoothstep(.16,.79,point.y));
            if(kind==33.)contact=.51*(1.-smoothstep(.0,.223,point.y));
            result*=1.-contact*vec3(.389,.343,.309);
        }
    }
    if(side.y<.6 && kind!=12.0 && kind!=33.)result*=.774+.226*smoothstep(.0,1.62,point.y);
    // Haze uses perspective depth. Map and detail lenses are orthographic.
    float air=.224*smoothstep(33.,167.,depthJade);
    if(exterior){
        float facing=abs(dot(face,sun));
        if(side.y<.67 && kind!=10. && kind!=33.){
            result*=mix(vec3(.79,.876,.99),vec3(1.105,1.049,.961),facing);
            result+=vec3(.105,.048,.007)*facing*rim28.w;
        }
        // Dormant turf and cool, dry stone in winter. No permanent snow
        // layer on every horizontal surface in a clear Kunshan scene.
        if(era28.y==3. && side.y>.7 && kind!=14. && kind!=12.)
            result*=vec3(.988,1.,1.024);
    }
    if(exterior && point.y<4.6 && point.x> -200. && point.x< -159. && point.z>110.6){
        float hall42=1.-smoothstep(18.41,19.77,abs(point.z-133.18));
        float eave42=smoothstep(15.13,16.92,abs(point.z-133.18))*hall42;
        eave42*=1.-smoothstep(19.36,20.58,abs(point.x+179.35));
        result*=mix(vec3(1.),vec3(.774,.814,.851),eave42);
        result+=vec3(.105,.065,.025)*night*eave42;
    }
    // Daylight diffuses through the opal infill only. Leave the perimeter
    // beam, intermediate battens and joints in shade.
    if(exterior && profile.x==11. && abs(point.y-19.67)<.003 && side.y>.98 &&
       point.x> -75.4 && point.x< -59.55 && point.z> -55.91 && point.z<71.77){
        float reach=point.x+75.294-.001584*(point.z-7.89)*(point.z-7.89);
        float rim=min(reach,-59.596-point.x);
        float bay=abs(mod(point.z+55.91+3.99,7.98)-3.99);
        // Narrow shade where a carrier touches the panel. Keep the
        // middle clear. Fade hairline joints before they start aliasing.
        float rib=abs(mod(-59.596-point.x+1.288,2.576)-1.288);
        float clear=smoothstep(.0,.84,rim)*smoothstep(.26,.814,bay);
        clear*=.75+.25*smoothstep(.07,.31,rib);
        float joint=abs(mod(point.z+55.91+.665,1.33)-.665);
        float line=(1.-smoothstep(.004,.011+span,joint))*(1.-smoothstep(.018,.108,span));
        float daylight=(.98-.242*cloud28.x)*(1.-.177*line);
        vec3 opal=mix(vec3(.635,.657,.678),vec3(.935,.932,.912),clear);
        return mist28(mix(opal*daylight,vec3(.197,.201,.196)*(.72+.28*clear),night),depthJade);
    }
    result=mix(result,vec3(.713,.827,.905),air)*tint;
    float sunset=1.-smoothstep(.0,.12,abs(tint.g-.822));
    result+=vec3(.399,.251,.103)*litStone*(night+.36*sunset);
    if(exterior){
        result*=1.-.152*cloud28.x;
        if(soak==0. && kind>=3. && kind!=10.)soak=.84;
        if(level && soak>.02 && cloud28.z>.01 && eye28.w>.5)
            result=damp28(result,point,span,soak*cloud28.z);
        result=mist28(result,depthJade);
    }
    if(exterior && kind==5. && point.x>121.58 && point.x<126.48 && point.z>28.3 && point.z<76.82 &&
        abs(point.y-8.93)<.004 && face.y<-.95)return libraryCeiling92(point,face,span);
    result=material36(result,point,face,coord,kind,span,soak*cloud28.z,openness36);
    if(exterior)result=cladding92(result,point,face,kind,span);
    // 5075 / O30, only the folded edge and the inside of the pavilion.
    // Same 5.786 m pitch and 7.362 m return as pavilion69.enclosure.
    // prop36 resolves the mixed batch to stone or metal before this pass.
    if(night>.001 && point.y>.43 && point.y<6.17 && abs(point.x+200.09)<11.59 && abs(point.z+15.78)<7.39){
        vec2 local71=abs(point.xz+vec2(200.09,15.78));
        float arch71=abs(fract(local71.x/5.786)-.5)*2.;
        float drop71=point.y-4.648-1.227*arch71*arch71;
        float lamp71=1.-smoothstep(.028,.131,abs(drop71-.044));
        float edge71=smoothstep(7.316,7.357,local71.y);
        float soffit71=exp(-abs(drop71+.018)*6.)*abs(face.y)*(1.-.6*edge71);
        float wash71=exp(-1.58*abs(local71.y-6.512)-.93*abs(point.y-.77)-arch71*5.);
        float reveal71=(1.-smoothstep(.025,.153,abs(local71.y-5.922)))*smoothstep(.48,1.53,point.y);
        result+=night*vec3(1.,.693,.318)*(1.57*lamp71*edge71+.47*soffit71+.83*wash71+.355*reveal71);
        // O30. The uprights and transom catch the interior lighting.
        // Gate on depth as well as colour to exclude the interior chairs.
        if(local71.y>5.989 && local71.y<6.119 && point.y<4.66 && kind==5.){
            float enamel79=smoothstep(.184,.619,dye.r);
            result+=night*vec3(1.,.847,.546)*(.199+.903*enamel79);
        }
    }
    if(exterior && abs(point.x+200.09)<10.68 && point.z< -26.58 && point.z> -29.99 && point.y<1.56){
        // Green reeds turn ochre in winter. Keep a dark line at water level.
        float straw79=era28.y==3.?1.:(era28.y==2.?.45:0.);
        result=mix(result,vec3(.474,.368,.206)*(.61+min(point.y,.8))*(1.-night*.76),straw79*.71);
        result*=.64+.36*smoothstep(.05,.48,point.y);
    }
    if(exterior && point.y<1.23 && point.x> -246.5 && point.x< -242. && abs(point.z+15.64)<3.65){
        // Inset stair lamps. Test the lateral positions in the skew plane.
        vec2 dock79=point.xz-vec2(-245.7466,-15.12);
        float u79=abs(dot(dock79,vec2(-.216724,-.976233)));
        if(min(abs(u79-.831),abs(u79-2.497))<.071 && point.y<.51 && side.x>.95 && dye.r>.46)
            result+=vec3(.651,.497,.228)*night;
    }
    if(exterior && point.y<.52 && point.y>.41 && abs(point.x-10.53)<2. && abs(point.z+93.77)<.432){
        float grain79=noise56(point.xz*vec2(3.65,81.));
        float tone79=.72+.56*grain79+.084*sin(point.z*92.4);
        result=vec3(.501,.304,.179)*tone79*(1.-.741*night)*(.641+.359*side.y);
    }
    if(exterior && point.x>223.99 && point.x<370.28 && point.z> -10.1 && point.z< -3.77){
        if(kind==6. && point.y>.155 && point.y<.825 && point.z>= -4.64 && point.z<= -3.83){
            float run79=point.z+.817*point.y;
            float ring79=noise56(vec2(71.4*point.x,run79*5.4));
            float fade79=1.-smoothstep(.015,.095,span);
            result*=.918+fade79*(ring79-.5)*.382;
            result*=.73+.27*smoothstep(.172,.444,point.y);
        }
        if(point.x>342.98 && point.x<370.055 && abs(point.z+9.748)<.021 && side.z>.968 &&
           ((point.y>4.22 && point.y<5.89) || (point.y>9.588 && point.y<12.961))){
            float return79=point.y>9.?12.954:5.889;
            float recess79=smoothstep(0.,1.45,return79-point.y);
            result*=mix(vec3(.337,.346,.364),vec3(.766,.727,.687),recess79);
            result+=night*vec3(.275,.178,.033)*exp(-3.4*abs(return79-point.y));
        }
    }
    // 4146, 3838, 4979: local finish corrections. Restrict them to
    // the actual slab, slit and runner instead of retinting all props.
    if(point.x< -277.9 && point.x> -313.96 && abs(point.z+58.826)<1.565 && point.y<.221){
        if((point.x< -299.929 || point.x> -286.761) && point.y>.099 && abs(face.y)>.92)
            result*=vec3(.858,.905,.961);
        if(abs(point.x+313.534)<.019 && abs(point.z+59.457)<.165 && abs(point.y-.159)<.044)
            result+=vec3(.77,.56,.292)*night;
    }
    if(abs(point.z+174.385)<1.1 && point.y>4.23 && point.y<19.061 && abs(point.x-129.888)<5.012){
        if(abs(point.x-129.888)<.397 && point.z> -173.484 && kind==9.){
            float level71=floor((point.y-4.25)/3.73);
            result=result*vec3(.427,.572,.621)+vec3(.011,.017,.029)*(level71+1.)*(1.-night);
        }else if(kind==5. && point.z< -174.36 && abs(face.z)>.94)
            result*=vec3(1.094,1.015,.931)*(1.-.047*noise56(point.xy*vec2(12.6,.68)));
    }
    if(abs(point.x+149.547)<4.80 && abs(point.z-151.384)<.842 && abs(point.y-.695)<.003)
        result*=vec3(.549,.416,.364);
    if(kind==40.)result=mix(result,vec3(1.,.86,.623),.39+.58*night);
    if(campus_eye26.w>0. && exterior && level && night<.5){
        // A separate contact term remains legible on the dappled paving.
        float silhouette=runner28(point,sun)*(1.-cloud28.x*.89);
        result=mix(result,result*vec3(.374,.488,.647),.8*silhouette);
    }
    if(lip>.001)result=mix(result,shoreWater,lip);
    if(exterior && point.x< -318. && point.x> -337. && abs(point.z-98.33)<3.8 && point.y<2.75){
        // Seven treads per end meet a shallow arch. The cap shadow
        // tracks the arch, with no extra pools of light at the old steps.
        vec2 d45=point.xz-vec2(-327.46,98.33);
        vec2 uv45=abs(vec2(dot(d45,vec2(.98188,-.18949)),dot(d45,vec2(.18949,.98188))));
        if(uv45.y<1.18 && uv45.x<6.38){
            float ground45=.148+1.078*max(0.,1.-pow(uv45.x/6.32,2.));
            float joist45=abs(fract(uv45.x/1.58+.5)-.5)*1.58;
            float room45=max(.0,.953-uv45.y);
            float below45=max(.0,point.y-ground45-.176);
            float post45=exp(-16.*joist45*joist45-6.32*room45*room45-6.42*below45);
            if(point.y<ground45+.067)
                result*=1.-.23*smoothstep(.638,1.,uv45.y)-.215*post45;
        }
    }
    if(exterior && point.x> -85. && point.x< -46. && point.z> -56. && point.z<84.){
        if(point.y<.682 && side.y>.8 && (kind==3. || kind==5. || kind==11. || kind==4.)){
            vec2 stone47=point.xz;
            float course47=1.-smoothstep(.06,.074+span,abs(fract((point.z+.177)/3.84+.5)-.5)*3.84);
            float grain47=(hash26(floor(stone47/vec2(.76,.376)))-.5)*.067;
            float return47=1.-smoothstep(-71.35,-57.7,point.x);
            float well47=exp(-.21*abs(point.x+59.13))*smoothstep(-9.09,-8.79,point.z)*(1.-smoothstep(78.14,78.36,point.z));
            float plain47=.917+grain47-.103*course47-.08*return47-.095*well47;
            if(point.z>30.578 && point.z<42.398 && point.x< -67.42 && point.y>.633){
                float nearDoor=1.-smoothstep(.9,3.48,length(point.xz-vec2(-72.,39.018)));
                plain47=1.115+grain47-.137*nearDoor*smoothstep(.4,.67,noise56(point.xz*2.47));
            }
            result*=mix(1.,plain47,1.-night*.82);
            result=mix(result,vec3(dot(result,vec3(.294,.581,.125))),.28*(1.-night));
        }
        if(point.y<.625 && abs(point.x+59.16)<.032 && abs(face.x)>.86){
            float crest47=smoothstep(.061,.501,point.y);
            float line47=1.-smoothstep(.0,.02+span,abs(fract(point.z/3.61+.5)-.5));
            vec3 reflected=reflect(normalize(point-eye28.xyz),vec3(1.,0.,0.));
            vec2 paving=point.xz+reflected.xz*min(8.,point.y/max(.06,-reflected.y));
            float seam=bond26(paving/vec2(.76,.376),.016,.5);
            vec3 grain=proceduralTexture56(point.zy*vec2(.11,3.14)).rgb-.5;
            float brush=sin(717.*point.y+grain.g)*.014*(1.-smoothstep(.002,.011,span));
            result=mix(vec3(.181,.178,.163),vec3(.419,.405,.378),sqrt(crest47));
            result+=vec3(.062,.056,.047)*(seam-.6+grain.r)+vec3(brush);
            result=(result+vec3(.016)*sin(point.z*2.+point.y*.52))*(1.-line47*.18)*(1.-.746*night);
        }
        if(kind==5. && point.y>1. && abs(point.x+75.2-.001584*(point.z-7.89)*(point.z-7.89))<.459 && dye.r<.68){
            result*=mix(vec3(.42,.454,.488),vec3(.64),night);
        }
    }
    // Vertical depth under window heads and a warm limestone plinth.
    // Use millimetre-scale band limiting to avoid shimmering in long views.
    if(exterior && abs(face.y)<.4 && point.y>.24 && kind==4.){
        float ground48=1.-smoothstep(.29,1.09,point.y);
        float dirt48=1.-smoothstep(.11,.55,point.y);
        result*=1.-.124*ground48-.09*dirt48;
        if(point.x< -184.8 && point.x> -319.7 && point.z> -54. && point.z<85.2){
            result*=mix(vec3(1.027,1.0,.949),vec3(1.),night);
        }
    }
    if(exterior && point.y<4.4 && point.z< -52.){
        if(point.x> -13. && point.x<16. && point.z> -107. && point.z< -91.){
            if(kind==33. || point.y<.125){
                vec2 uv53=point.xz-vec2(6.563,-98.23);
                float lamp53=min(abs(uv53.x),min(abs(uv53.x+4.683),abs(uv53.x-3.159)));
                float beam53=exp(-lamp53*lamp53/(.36+abs(uv53.y)*.37));
                beam53*=smoothstep(-5.06,-2.93,uv53.y)*(1.-smoothstep(-.08,.33,uv53.y));
                float weight53=kind==33.?contact53*(.54+.46*max(face.z,.0)):.28;
                result+=vec3(.71,.489,.257)*night*beam53*weight53;
            }
            if(point.y<.22)result+=vec3(.27,.134,.04)*night*
                (1.-smoothstep(1.59,2.16,abs(point.x-10.53)))*
                (1.-smoothstep(.0,.66,abs(point.z+93.47)));
        }
        if(abs(point.x+314.)<13.1 && abs(point.z+68.37)<4.9 && point.y>.055 && point.y<.532){
            // Fine and coarse broken granite. Fade the small grains first
            // so a low view down the slab row does not sparkle in motion.
            vec2 grit77=point.xz+point.y*vec2(1.81,.933);
            float fleck77=(hash26(floor(grit77*116.))-.5)*(1.-smoothstep(.004,.022,span));
            float grain77=(hash26(floor(grit77*42.))-.5)*(1.-smoothstep(.012,.054,span));
            float wash77=noise56(grit77*3.62)-.5;
            result*=vec3(1.067,1.014,.947)*(1.+.36*fleck77+.22*grain77+.124*wash77);
            if(abs(point.x+314.)<12.409 && abs(point.z+68.37)<4.209){
                float line53=1.-smoothstep(.004,.023+span,abs(point.y-.441));
                result*=mix(vec3(.56,.552,.539),vec3(1.),smoothstep(.435,.465,point.y));
                result+=vec3(.045,.036,.029)*line53*fade;
            }
        }
        if(abs(point.x+282.37)<4.75 && abs(point.z+58.826)<2.18 && point.y<.48){
            result+=vec3(.481,.27,.091)*night*exp(-5.49*abs(point.z+60.108));
        }
    }
    if(exterior && abs(point.x+112.215)<.132 && point.y>.462 && point.y<.733 &&
       min(abs(point.z-42.816),abs(point.z-55.29))<.377 && kind==5.){
        float spl53=sin(point.z*88.+point.y*13.+era28.x*3.2);
        float flow53=sin(point.y*48.+era28.x*7.56+2.7*spl53);
        vec3 film53=vec3(.408,.587,.594)+vec3(.136,.149,.142)*flow53+.071*spl53;
        result=mix(result,film53*tint,.73*fade);
    }
    if(exterior && night>.001 && point.y<1.7){
        if(abs(point.x+156.634)<1.12 && abs(point.z+25.733)<1.21){
            float lamp53=exp(-2.5*abs(abs(point.x+156.634)-.895));
            result+=vec3(.447,.221,.071)*lamp53*night;
        }
    }
    // Fine copper cut edge. An outer blue-green half-shadow separates the
    // foreground from the usable path without a translucent sorting pass.
    result=mix(result,vec3(.092,.273,.314),edge*.79);
    result=mix(result,vec3(.986,.826,.499),smoothstep(.855,.979,edge)*.92);
    return result;
}
`;
// Reuse only the weather and walking shadows in the smaller site shader.
export const weatherAndStride=shared.slice(0,shared.indexOf('// End of weather and stride helpers'))+
  '\n#define DKU_PAVING92 1\n'+shadows92;
const palette={
  neutral:[1,1,1,0], noon:[1.04,1.026,1,0], mist:[1.113,1.008,.867,0],
  gold:[1.018,.932,.811,0], night:[.394,.519,.732,1]
};
// These surfaces already compute their final display colours. Explicit GLSL
// inputs let the main and reflection cameras share the same WebGL program
// regardless of the renderer's output colour space, lights or mesh type.
const vertexShader=`
  precision highp float;
  precision highp int;
  uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
  uniform vec3 cameraPosition;
  uniform bool instanced26;
  uniform vec4 campus_eye26;
  uniform vec4 profile26;
  in vec3 position,normal,color;
  in mat4 instanceMatrix;
  in vec2 uv,detailUv26;
  out vec3 swatch36;
  out vec2 base26,detail26;
  out vec3 coord26,face26,sight26,relative36;
  out float depthJade;
  void main(){
    swatch36=color;
    base26=uv;
    detail26=detailUv26;
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    if(instanced26){
      detail26=(profile26.x==20.?position.xy:position.xz)*2.;
      if(profile26.y<-.5){
        bool side=abs(normal.x)>.5;
        base26=vec2(side?position.z:position.x,position.y)+.5;
        detail26=vec2(side?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
      }
      p=instanceMatrix*p;
      n=mat3(instanceMatrix)*n;
    }
    if(profile26.x==24. && profile26.w<0. && position.y>.5)p.y-=${sluiceDrop};
    coord26=(modelMatrix*p).xyz;
    // fwPath310 crosses the continuous IB paving at an angle. Feather
    // the raised lip into the plaza, keeping it above the 4 mm ground.
    if(profile26.x==23. && coord26.y>=0. && coord26.y<.06){
      vec2 d=abs(coord26.xz-vec2(-148.3,78.5));
      float ramp=smoothstep(3.1,4.95,d.x)+smoothstep(7.,11.,d.y);
      coord26.y=mix(.005+.064*coord26.y,coord26.y,min(1.,ramp));
    }
    // Move the origin before perspective interpolation. On a glazed
    // bay 200 m from the centre of the map, subtracting adjacent world
    // positions in the fragment loses enough precision to break up a
    // reflected light strip as the camera moves.
    relative36=coord26-cameraPosition;
    vec3 wn=mat3(modelMatrix)*n;
    face26=dot(wn,wn)>1e-15?normalize(wn):vec3(0.,1.,0.);
    vec3 rel=coord26-campus_eye26.xyz;
    sight26=vec3((viewMatrix*vec4(rel,0.)).xy,dot(rel.xz,vec2(-viewMatrix[2][0],viewMatrix[0][0]))+.35);
    vec4 viewPos=viewMatrix*vec4(coord26,1.);
    depthJade=projectionMatrix[3][3]<.5?-viewPos.z:0.;
    gl_Position=projectionMatrix*viewPos;
  }
`;
const fragmentShader=`
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform vec3 cameraPosition;
  uniform ivec4 probeCounts28;
  uniform int octaves56;
  #define DKU_DETAIL_OCTAVES octaves56
  in vec3 swatch36;
  uniform vec4 touch33;
  uniform sampler2D site57,relief57,waterImage92;
  uniform mat4 waterVP92;
  uniform vec2 waterMode92;
  uniform vec4 basinWest92,basinEast92;
  uniform vec4 sun28,cloud28,era28,walk28,eye28,cap28,rim28;
  uniform bool entryLanes,border94;
  uniform vec4 profile26,campus_eye26,campus_light26;
  uniform vec3 pigment26;
  in vec2 base26,detail26;
  in vec3 coord26,face26,sight26,relative36;
  in float depthJade;
  layout(location=0) out vec4 surfaceColor;
  ${shadows92}
  ${shared}
  ${surfaceSource93}
  ${waterCuts}
  // IMG_5015, 5031, 5040. Keep the stone grain in metres on both the
  // tread and the vertical return. Suppress subpixel inclusions in the distance.
  float graniteGrain(vec2 plane,float px,float slab){
    if(px>=.047)return 0.;
    vec2 bed=plane+slab*3.8;
    float quartz=noise56(bed*82.);
    float grit=(.19*(quartz-.5)+.115*(smoothstep(.75,.92,quartz)-smoothstep(.75,.92,1.-quartz)))
                *(1.-smoothstep(.004,.019,px));
    return grit+(noise56(bed*vec2(7.,12.))-.5)*.074*(1.-smoothstep(.02,.047,px));
  }
  // IMG_5014: the side of the bridge is segmented stone over a dark beam.
  // Never pass the new solid surfaces through the old water coverage mask.
  void ibStone(inout vec3 c,vec3 p,vec3 n){
    vec2 face=abs(n.y)>.65?p.xz:abs(n.x)>.65?p.zy:p.xy;
    float px=max(.0005,length(fwidth(face)));
    bool deck=abs(p.y-.004)<.001 && abs(n.y)>.95;
    if(deck){
      vec2 local=vec2(p.x+148.4,p.z-93.);
      // The twin inlays stop on the plaza. IMG_5015 shows crosswise
      // running bond at the bridge end, with plain border stones.
      float margin=3.8-abs(local.x);
      vec3 grain=field56(face*.29)-.5;
      vec3 stone=vec3(.637,.651,.656);
      bool border=margin<.35;
      c=paver41(border?vec2(local.y,margin):local,border?vec2(1.1,.35):vec2(.824,.4125),
                border?stone*.942:stone,face,px,grain,border?0.:.5);
      c*=.81+.19*smoothstep(.08,.38,margin);
      c*=.83+.17*smoothstep(0.,.17,16.5-local.y);
      // A narrow hardware shadow grounds the raised rail on the deck.
      float shadow=abs(margin-.31*abs(sun28.x)/max(.35,sun28.y));
      if(local.x*sun28.x>0.)c*=1.-.21*(1.-smoothstep(.026,.048+px,shadow))*(1.-cloud28.x);
    }else if(p.y<-.49 && n.y>.8){
      // Irregular chips on the exposed pebble beds beside the wet plinth.
      float stone=noise56(face*vec2(11.,15.));
      float aggregate=smoothstep(.25,.54,stone)-.52;
      c*=1.+(.63*aggregate+.27*(noise56(face*32.)-.5))*(1.-smoothstep(.011,.076,px));
    }else{
      c*=1.+graniteGrain(face,px,0.);
      if(p.y<-.156)c*=.68+.32*smoothstep(-.59,-.16,p.y);
      if(abs(n.y)<.3 && p.y<.01){
        float wet=1.-smoothstep(-.59,-.51,p.y+.048*noise56(face*5.));
        c*=1.-.36*wet;
      }
    }
  }
  // IMG_5056 / 5091. Pores along the saw cuts stay dark longer.
  // Bind the drying front to the actual joints, with independent mineral
  // inclusions inside each flag and broader patches shared across courses.
  float flagPatina(vec2 grid,vec2 pitch,float px){
    if(px>.095)return 1.;
    vec2 uv=grid/pitch;
    vec2 rim=(.5-abs(fract(uv)-.5))*pitch;
    float edge=min(rim.x,rim.y);
    float id=hash56(floor(uv)+19.4);
    vec2 bed=grid+id*vec2(3.75,8.45);
    float fine=1.-smoothstep(.004,.022,px);
    float silt=noise56(grid*vec2(1.17,1.61))-.5;
    float pattern=noise56(bed*vec2(5.1,8.6))-.5;
    float chips=(noise56(bed*31.2)-.5)*fine;
    float front=edge+.125*pattern+.058*chips+.092*(id-.5)+.107*silt;
    float chalk=smoothstep(.064,.104+px,front);
    float trace=1.-smoothstep(.002,.014+px,abs(front-.061));
    float joint=1.-smoothstep(.001,.039+px,edge);
    float patina=.142*(chalk-.44)-.063*trace-.071*joint+.084*silt+.125*chips;
    return 1.+(1.-smoothstep(.025,.095,px))*patina;
  }
  // Extend the same surveyed joints to the mobile/first-draw material.
  // Orient each bond in path space. Don't cross grass, handrails or risers.
  void surveyedFlags(inout vec3 dye,inout vec4 profile,vec3 p){
    // prop36 converts relief 24 and 28 to generic finishes. Select the
    // original surface here so we can also tile the raised detail meshes.
    float k=profile26.x;
    if(p.y<0. || p.y>.556 || (profile.x==28. && k!=28.))return;
    bool flags=k==1. || k==3. || k==11. || k==23. || k==42.;
    bool bicycleBay=k==1. && abs(p.x+322.14)<4.95 && p.z> -146.48 && p.z< -145.79;
    bool grove=k==28. && abs(p.x+237.)<1.48 && p.z>100. && p.z<157.13 && p.y<.093;
    // bridge69.rise. The sloping S148 flags sit 16 mm above the apron.
    // Use the same bond on both surfaces as the fine survey streams in.
    bool bridge=false;
    float edge=1.;
    if((k==42. || k==24.) && p.x> -238.27 && p.x< -158.84 && p.z> -40.25 && p.z< -21.02){
      bool spine=p.z< -26.482 && abs(p.x+211.4525)<1.5845;
      float slope=spine?(p.z+40.25)/13.768:p.x< -214.70?(p.x+226.9)/12.2:(-173.7-p.x)/12.2;
      float height=mix(spine?.066:.042,.534,clamp(slope,0.,1.));
      bridge=(spine || p.z>= -26.482) && abs(p.y-height-(k==24.?.015:0.))<.0025;
    }
    if(!grove && !bridge && (!flags || p.y>.136))return;
    vec2 grid=p.xz,pitch=vec2(.81,.375);
    float stagger=.5;
    vec3 stone=vec3(.672,.674,.655);
    if(grove || (abs(p.x+237.)<1.48 && p.z>100. && p.z<157.13)){
      // IMG_5129. Small setts with a straight soldier course along each verge.
      grid+=vec2(237.,-100.);
      edge=1.48-abs(grid.x);
      pitch=vec2(.154,.126);
      if(edge<.127){
        grid=vec2(grid.y,edge);
        pitch=vec2(.302,.127);
        stagger=0.;
      }
      stone=vec3(.615,.607,.58);
    }else if(bicycleBay){
      // IMG_5115. Follow the five hoop bases on the north facade (survey37).
      grid+=vec2(322.14,145.25);
      edge=abs(p.z+145.79);
      pitch=vec2(.183,.103);
      stone=vec3(.576,.532,.469);
    }else if(bridge){
      // IMG_5056. Long rows and irregularly faded centres on the exposed flags.
      bool spine=p.z< -26.482;
      grid+=vec2(211.45,24.82);
      if(spine)grid=grid.yx;
      edge=spine?1.585-abs(p.x+211.4525):min(p.z+26.482,(p.x< -212.08?-21.021:-21.614)-p.z);
      pitch=vec2(.868,.32925);
      if(!spine)grid=p.xz+vec2(185.89,25.974);
      if(spine){
        grid=vec2(p.z+40.19,p.x+211.45);
        pitch=vec2(.796,.355);
      }else if(p.x< -214.70){
        grid=p.xz+vec2(226.864,26.096);
        pitch=vec2(.865,.34);
      }
      stagger=0.;
      stone=vec3(.581,.58,.562)*flagPatina(grid,pitch,length(fwidth(p.xz)));
    }else if(p.x> -152.2 && p.x< -143.18 && p.z>35. && p.z<55.625){
      // IMG_5019–5022. Continue the paired pale inlays past the seating.
      float x=abs(p.x+148.3);
      float band=abs(abs(x-2.31)-.33);
      float aa=min(max(fwidth(p.x),.001),.18);
      float line=1.-smoothstep(.057-aa*.5,.063+aa*.5,band);
      grid=vec2(108.365-p.z,p.x+148.465);
      pitch=vec2(1.,.33);
      stagger=0.;
      stone=mix(vec3(.638,.648,.649),vec3(.816,.805,.755),line);
    }else if(k==23. && p.x>35. && p.x<270. && p.z< -55. && dye.r>.688){
      // Lateral UV uses the measured heading of each path, even on the bends.
      grid=detail26.yx*.5+vec2(0.,1.5);
      pitch=vec2(.612,.3);
      edge=abs(grid.y-1.35);
      stone=mix(vec3(.566,.582,.59),vec3(.702,.713,.7),smoothstep(.125,.148,edge));
      edge=1.;
    }else return;
    if(k==1. && !bicycleBay){
      vec2 zone=texture(site57,p.xz*vec2(2.5/2048.,2.5/1536.)+.5).rg;
      if(zone.r>.51 || zone.g>.54)return;
    }
    if(!bridge && k!=23. && bank28(p.xz,0.).b>.59)return;
    float px=length(fwidth(p.xz));
    vec3 grain=field56(p.xz*.31)-.5;
    dye=paver41(grid,pitch,stone,p.xz,px,grain,stagger);
    dye*=.84+.16*smoothstep(.0,.29,edge);
    profile.x=28.;
  }

  // IMG 5062, 5089 and 5091. Follow both survey overlays and the lower
  // resolution slabs. Keep the lateral treads free of crossing dark bands.
  void northPaving(inout vec3 dye,inout vec4 profile,vec3 p){
    if(p.x< -223.65 || p.x> -198.52 || p.z< -86.25 || p.z> -40.25)return;
    float k=profile26.x;
    if(p.z> -43.16){
      // The last 2.9 metres are Terrace in shore.bin, not the apron mesh.
      // Keep joints in the same phase all the way down the splayed ramp.
      if(k==31. && abs(p.x+211.45)<1.274 && p.y>.05 && p.y<.219){
        vec2 grid=p.zx+vec2(40.19,211.45);
        dye=paver41(grid,vec2(.796,.355),vec3(.59,.587,.556),p.xz,
                    length(fwidth(p.xz)),field56(p.xz*.287)-.5,0.);
        dye*=flagPatina(grid,vec2(.796,.355),length(fwidth(p.xz)));
        profile.x=28.;
      }
      return;
    }
    if(k!=28. && k!=31. && k!=24.)return;
    vec2 a=p.xz+vec2(211.45,50.875);
    float x=abs(a.x),px=length(fwidth(a));
    vec3 grain=field56(a*.24)-.5;
    if(p.z< -63.69){
      if(x>1.582 || p.y<.003 || p.y>.222)return;
      vec2 uv=p.zx+vec2(86.213,211.45);
      vec2 pitch=vec2(.881,.441);
      float wear=noise56(a*vec2(1.35,.73)+.18*grain.g);
      vec3 grey=mix(vec3(.623,.617,.596),vec3(.458,.454,.428),smoothstep(.55,.78,wear));
      dye=paver41(uv,pitch,grey,p.xz,px,grain,0.);
      dye*=.78+.22*smoothstep(.0,.3,1.58-x);
    }else{
      if(p.y<.211 || p.y>.452)return;
      if(x>2.88 && x<4.15 && abs(a.y)<2.268){
        dye*=1.+graniteGrain(p.xz,px,0.);
        profile.x=28.;
        return;
      }
      if(k==24. && abs(p.y-.448)>.002)return;
      float aa=clamp(px,.002,.062);
      float gap=min(abs(abs(a.y)-3.227),abs(abs(a.y)-5.219));
      float band=1.-smoothstep(.159,.18+aa,gap);
      vec3 stone=mix(vec3(.674,.673,.645),vec3(.432,.436,.422),band);
      dye=paver41(a,vec2(.743,1.011),stone,p.xz,px,grain,0.);
    }
    profile.x=28.;
  }
  // End grain and wear are evaluated in the long direction of each board.
  // Keep the surveyed planks, cracks, nail heads and leaf litter visible.
  vec3 boardWear(vec3 c,vec3 p,float k){
    if(p.y<.066 || p.y>1.25 || depthJade>38.)return c;
    bool dock=k==25. && p.z> -86.27 && p.z< -79.1 && p.y<.095;
    bool brook=k==26. && p.x< -292. && p.z>8. && p.z<212.;
    if(!dock && !brook)return c;
    vec2 v=p.xz;
    if(brook){
      v+=vec2(327.46,-98.33);
      v=mat2(.98181,.18985,-.18985,.98181)*v;
      if(abs(v.y)<1.09)v=v.yx;
    }else v=v.yx;
    float px=length(fwidth(v));
    float fade=1.-smoothstep(.012,.062,px);
    float split=noise56(v*vec2(3.,69.)+.13*noise56(v*4.))-.5;
    float streak=noise56(v*vec2(1.1,16.))-.5;
    float bleach=smoothstep(.07,.41,.53*split+streak+.32*(noise56(v*.82)-.5))*fade;
    // Worn fibres turn silver. Break up streaks along the board length
    // and leave the recessed joints dark, even in direct sun.
    float fibre=noise56(v*vec2(2.7,124.)+vec2(0.,split))-.5;
    float worn=bleach*(.65+.61*fibre+.57*streak);
    float dry=(1.-.71*cloud28.z)*(1.-.78*cap28.w);
    c*=1.+fade*(.204*split+.128*streak+.137*fibre);
    c=mix(c,vec3(.658,.602,.534),clamp(worn*dry*.48,0.,.54));
    if(dock && fade>.01){
      // Use the same plank cuts as the quay mesh. Two countersunk heads
      // sit across the width of each board, close to the outside bearer.
      bool west=p.x< -217.;
      float start=west?-267.40:-183.05;
      float pitch=west?29.70/175.:30.90/182.;
      float end=west?-79.24:-79.96;
      vec2 d=vec2(abs((fract((p.x-start)/pitch)-.5)*pitch)-.042,p.z-end+.103);
      float r=length(d);
      float aa=min(.022,.414*px);
      float socket=1.-smoothstep(.012-aa,.012+aa,r);
      float head=1.-smoothstep(.007-aa,.007+aa,r);
      c*=1.-.73*socket*fade;
      c=mix(c,vec3(.536,.512,.456)*dry,head*fade);
    }
    return c;
  }

  // Weathering is in world metres, applied once over existing joints. The
  // colour variation spans several stones. Cut off fine grains at distance.
  vec3 pathFinish(vec3 c,vec3 p,float kind){
    if(p.y<0. || p.y>.72 || depthJade>45.)return c;
    if(kind==50. && p.x< -243. && p.x> -278. && p.z> -176.14 && p.z< -156.75 &&
       p.y>.075 && p.y<.080){
      // Only the asphalt sheet and spur. Avoid touching paint, tyres and curbs.
      float px=length(fwidth(p.xz));
      float wear=abs(abs(abs(p.z+167.57)-1.39)-.72);
      float fleck=hash56(floor(p.xz*88.))-.5;
      float stain=field56(p.xz*.3).g-.5;
      return c*(1.+(1.-smoothstep(.03,.12,px))*(.19*stain-.09*(1.-smoothstep(.07,.34,wear)))
                  +.34*fleck*(1.-smoothstep(.006,.043,px)));
    }
    bool timber=kind==6. || kind==12. || kind==19.;
    bool slab=kind==3. || kind==4. || kind==11. || kind==13. || kind==16. ||
              kind==23. || kind==28. || kind==31. || kind==39. || kind==42. || kind==56.;
    if(!slab && !timber && kind!=1.)return c;
    float px=length(fwidth(p.xz));
    if(px>.115)return c;
    float asphalt=0.;
    if(kind==1.){
      vec2 mask=texture(site57,p.xz*vec2(2.5/2048.,2.5/1536.)+.5).rg;
      if(mask.r>.46 || (abs(p.x-315.894)<49. && abs(p.z+138.43)<87.))return c;
      asphalt=smoothstep(.48,.56,mask.g);
    }
    if(kind<=4. || kind==11.){
      if(p.y<.148 && bank28(p.xz,0.).b>.47)return c;
    }
    float close=1.-smoothstep(.036,.115,px);
    float fine=1.-smoothstep(.005,.029,px);
    vec2 q=p.xz;
    vec3 fleck=field56(q*.163)-.5;
    float stain=smoothstep(.065,.37,fleck.r+.25*fleck.b);
    float grit=hash56(floor(q*93.))-.5;
    if(timber){
      // The board ends and grooves already belong to the source decking.
      return c*(1.+close*(.103*fleck.g-.07*stain)+.093*fine*grit);
    }
    float pits=smoothstep(.33,.49,grit)-.14;
    float dust=close*(.066*fleck.b-(.061+.182*cloud28.z)*stain);
    float aggregate=fine*(.087*grit-.073*pits+asphalt*(.203*grit+.129*pits));
    return c*(vec3(1.+dust+aggregate)+vec3(.031,.008,-.024)*fleck.g*close);
  }
  // IMG_5020–21. One stone-filled lid spans three courses. Keep the
  // through joints under the inset, with a recessed rim and lifting eyes.
  vec3 plazaDetail(vec3 c,vec2 p,float px){
    if(px>.095 || abs(p.y-76.865)>3.8)return c;
    vec2 q=p-vec2(-146.98,76.865);
    float fade=1.-smoothstep(.027,.095,px);
    if(max(abs(q.x),abs(q.y))<.62){
      float aa=clamp(.43*px,.001,.038);
      vec2 box=abs(q)-vec2(.495,.5);
      float d=max(box.x,box.y);
      float groove=1.-smoothstep(.016-aa,.016+aa,abs(d));
      float steel=1.-smoothstep(.006-aa,.006+aa,abs(d+.005));
      float light=box.x>box.y?sign(q.x):sign(q.y);
      vec2 slot=abs(q)-vec2(.366,.45);
      float plate=max(abs(slot.x)-.047,abs(slot.y)-.024);
      float key=length(vec2(max(0.,abs(slot.x)-.018),slot.y));
      vec3 lid=c*(1.-.088*(1.-smoothstep(-.046,.0,d)));
      lid=mix(lid,vec3(.173,.174,.162),groove);
      lid=mix(lid,vec3(.55,.551,.535)+.13*light,steel);
      lid=mix(lid,vec3(.388,.389,.368),1.-smoothstep(-aa,aa,plate));
      lid*=.29+.71*smoothstep(.009-aa,.009+aa,key);
      return mix(c,lid,fade);
    }
    // A low spot beside the hedge dries at the edges first. Leave just
    // mineral staining on dry days and deepen the wet patch in rain.
    vec2 a=(p-vec2(-149.35,76.08))*vec2(.72,1.02);
    float water=cloud28.z;
    float depth=length(a)+.45*(noise56(p*2.73)-.5)+.16*(noise56(p*9.75)-.5);
    float stain=1.-smoothstep(.56,.74+px,depth-.35*water);
    return c*(1.-fade*stain*(.107+.314*water));
  }
  // World-aligned joints on the approach continue through the thin ramps.
  // Restrict the treatment to original slab tops: keep rail feet, anti-slip
  // inserts, lamps and the rubber mats at their own finish and elevation.
  void entryPaving(inout vec3 dye,inout vec4 profile,vec3 p){
    float k=profile26.x;
    if(p.y<0. || p.y>.695 || p.x> -50. || p.x< -205. || p.z< -33. || p.z>167.)return;
    vec2 uv=p.xz,pitch=vec2(.813,.32);
    float shift=.5,edge=1.,wear=0.;
    vec3 stone=vec3(.614,.621,.622);
    float px=length(fwidth(p.xz));
    if(k==38. && p.x> -82. && p.x< -53. && p.z<81. && p.y>.032){
      bool east=p.z< -8.8;
      bool south=p.z>71.1;
      if(!east && !south)return;
      float along=east?p.x+59.16:p.z-75.36;
      float across=east?p.z+21.892:p.x+73.226;
      bool ramp=east?p.z< -26.55:p.x< -79.605;
      if(ramp){
        float run=east?along:p.z-74.5;
        float h=east?.64-.60*run/5.6:.64-.593*run/6.25;
        if(run<0. || abs(p.y-h)>.0016 || dye.r<.46)return;
        uv=east?vec2(p.z+31.79,run):vec2(p.x+81.394,run);
        pitch=east?vec2(.87333,.35):vec2(.894,.3125);
        edge=east?min(uv.x,5.24-uv.x):min(uv.x,1.788-uv.x);
        stone=east?vec3(.604,.607,.592):vec3(.71,.699,.658);
      }else if(along>.001){
        // IMG_4960, 4963. Two cuts along the run of each deep east step.
        float going=east?1.4:.70;
        float h=.491-.15*floor(along/going);
        if(abs(p.y-h)>.0017 || abs(across)>4.69 || dye.r<.48)return;
        uv=vec2(across,along);
        pitch=vec2(east?.615:1.23,going*.5);
        shift=0.;
        stone=east?vec3(.617,.619,.608):vec3(.759,.735,.681);
        edge=mod(along,going)+.014;
        wear=east?.42:.24;
      }else{
        if(abs(p.y-.64)>.001 || dye.r<.58)return;
        uv=east?vec2(p.z+20.90023+.745,p.x+59.5):vec2(p.x+78.83,p.z-75.36);
        pitch=east?vec2(.745,.35):vec2(1.04,.35);
        stone=east?vec3(.642,.646,.637):vec3(.738,.719,.678);
        shift=0.;
      }
    }else if(k==26. && p.x> -155.51 && p.x< -131.7 && p.z>149.38 && p.z<157.47){
      if(p.z<154.77){
        // IMG_4979. Half-lap bond stops at the dark entrance mat.
        if(abs(p.y-.6725)>.0021)return;
        uv=vec2(p.x+149.547,p.z-154.77);
        pitch=vec2(.798,.269);
        edge=154.77-p.z;
        wear=.55;
      }else{
        float d=p.z-154.77;
        if(abs(p.y-(.574-.106*floor(d/.45)))>.0016)return;
        uv=vec2(p.x+149.547,d);
        pitch=vec2(1.272,.45);
        shift=0.;
        edge=mod(d,.45)+.008;
        wear=.46;
        stone=vec3(.565,.569,.562);
      }
    }else if(k==28. && p.y>.05 && dye.r>.49 && p.z>114. && p.z<147. &&
             !(p.x> -203.126 && p.x< -199.349 && p.z>119.874 && p.z<137.626)){
      bool east=abs(p.x+59.93)<1.191 && p.z>115.37 && p.z<124.376;
      bool west=p.x> -203.126 && p.x< -201.124 && p.z>137.624 && p.z<146.626;
      if(west || (east && p.z>=119.375)){
        float d=west?p.z-137.625:p.z-119.375;
        if(abs(p.y-(.575-.52*d/(west?9.:5.)))>.002)return;
        uv=vec2(d,p.x+(west?203.125:61.121));
        pitch=west?vec2(.6,.25):vec2(.5,.26467);
        shift=0.;
        edge=west?min(uv.y,2.-uv.y):min(uv.y,2.382-uv.y);
      }else if(east && p.z>=116.875){
        if(abs(p.y-.575)>.001)return;
        uv=p.xz+vec2(61.121,-116.875);
        pitch=vec2(.794,.3125);
      }else{
        float d=0.,width=0.,u=0.,run=.5,top=.575,rise=.13;
        if(east){d=116.875-p.z;width=2.382;u=p.x+59.93;}
        else if(abs(p.x+201.55)<1.27 && p.z<119.88){d=119.875-p.z;width=2.54;u=p.x+201.55;}
        else if(abs(p.z-133.79)<1.68 && p.x< -203.125){d=-203.125-p.x;width=3.36;u=p.z-133.79;rise=.08;}
        else if(abs(p.x+200.25)<.875 && p.z>137.625){d=p.z-137.625;width=1.75;u=p.x+200.25;}
        else return;
        if(d<0. || d>1.501 || abs(p.y-(top-rise*(1.+floor(d/run))))>.002)return;
        uv=vec2(u+width*.5,d);
        pitch=vec2(width/floor(width/.91+.5),run);
        shift=0.;
        edge=run-mod(d,run);
      }
    }else if(k==28. && p.z>149.39 && p.z<157.47 && p.x> -134.4 && p.x< -131.7){
      float d=p.x+134.4;
      if(abs(p.y-(.574-.106*floor(d/.45)))>.002)return;
      uv=vec2(p.z-149.41,d);
      pitch=vec2(.93,.45);
      shift=0.;
      edge=mod(d,.45)+.008;
    }else if(k==28. && p.x> -203.126 && p.x< -199.349 &&
             p.z>119.874 && p.z<137.626 && abs(p.y-.575)<.001){
      // West gallery. Keep the surveyed transverse joint every 0.612 m.
      uv=vec2(p.z-119.875,p.x+203.125);
      pitch=vec2(17.75/29.,3.775/16.);
      shift=0.;
      edge=min(p.x+203.125,-199.35-p.x);
    }else if(k==28. && p.x> -57.98 && p.x< -56.86 && abs(p.z-148.755)<.776 && p.y>.14){
      // Exposed faces of the short service stair stop at the recess.
      if(dye.r<.36 || abs(fract((p.y-.2145)/.172+.5)-.5)>.095)return;
      uv=vec2(p.z-148.755,p.x+56.883);
      pitch=vec2(.773,.124);
      stone=vec3(.515,.522,.517);
      shift=0.;
    }else if(k==62. && p.z>147. && p.z<150.){
      // IMG_4991–92. Thin lengthwise blocks between the planting beds.
      uv=vec2(p.x+56.9085,p.z-147.916);
      pitch=vec2(.7446,.24);
      stone=vec3(.66,.644,.601);
      edge=min(uv.y,1.68-uv.y);
      wear=.79;
    }else if(k==62. && p.z<82.){
      if(p.x< -79.){
        uv=vec2(p.x+81.394,p.z-74.5);
        pitch=vec2(.894,.3125);
        stone=vec3(.71,.699,.658);
      }else{
        uv=vec2(p.x+73.226,p.z-78.16);
        pitch=vec2(.615,.35);
        shift=0.;
        stone=vec3(.65,.654,.649);
      }
    }else if(k==62. && p.x< -199.){
      uv=vec2(p.z-137.625,p.x+203.125);
      pitch=vec2(.6,.25);
      shift=0.;
    }else if(k==62. && p.x> -63.){
      bool foot=p.z<116.;
      uv=vec2(p.x+59.93,p.z-(foot?115.375:119.375));
      pitch=foot?vec2(.6615,.28475):vec2(.26467,.5);
      edge=(foot?1.323:1.191)-abs(uv.x);
      shift=0.;
    }else if(k==54. && p.z>112.77 && p.z<116.18 && abs(p.x+104.)<36. && abs(p.y-.077)<.001){
      // IMG_4993, 4996. Long narrow flags inside the drainage channel.
      uv=p.xz+vec2(140.,-112.786);
      pitch=vec2(.814,.193);
      edge=abs(p.z-115.812)*.36;
      wear=.35;
    }else if(k==62. || (k==1. && p.y<.016 && (
        (abs(p.x+149.547)<6. && p.z>161.55 && p.z<166.95) ||
        (p.x> -143.58 && p.x< -68. && p.z>149.95 && p.z<155.58) ||
        (abs(p.x+104.)<35.99 && p.z>109.72 && p.z<112.78) ||
        (abs(p.x+73.226)<4.66 && p.z>78.15 && p.z<84.5)))){
      if(k==1. && (texture(site57,p.xz*vec2(2.5/2048.,2.5/1536.)+.5).r>.48 || bank28(p.xz,0.).b>.57))return;
      if(p.z<85.){
        uv=vec2(p.x+73.226,p.z-78.16);
        pitch=vec2(.615,.35);
        shift=0.;
        stone=vec3(.65,.654,.649);
      }else if(p.z<119.){
        uv=p.xz+vec2(140.,-112.786);
        pitch=vec2(.814,.193);
        wear=.32;
      }else if(p.z<156.){
        // IMG_4980–83. The bond turns to follow the colonnade.
        uv=p.xz+vec2(143.59,-150.13);
        pitch=vec2(.764,.241);
        wear=.72;
      }else{
        uv=vec2(p.x+149.547,p.z-157.47);
        pitch=vec2(.92,.306);
        float inset=abs(abs(uv.x)-4.811);
        float aa=min(.04,px*.42);
        stone*=.99-.27*(1.-smoothstep(.032-aa,.035+aa,inset));
        wear=.38;
      }
    }else return;
    vec3 grain=field56(p.xz*.31)-.5;
    if(wear>0.){
      vec2 grid=uv;
      grid.x+=pitch.x*shift*mod(floor(grid.y/pitch.y),2.);
      stone*=mix(1.,flagPatina(grid,pitch,px),wear);
    }
    dye=paver41(uv,pitch,stone,p.xz,px,grain,shift);
    dye*=.81+.19*smoothstep(.0,.115,edge);
    profile.x=28.;
  }
  void courtPaving(inout vec3 dye,inout vec4 profile,vec3 p,vec3 normal){
    if(p.x> -132.25 && p.x< -119.75 && p.z>93. && p.z<103.53 &&
       (profile26.x==24. || profile26.x==28.)){
      profile.x=28.;
      return;
    }
    if(profile26.x==61.){
      // Below-grade strips: damp mineral joints and a dark waterline.
      vec2 wall=abs(normal.x)>.65?p.zy:p.xy;
      float level=p.x< -280.?-.235:-.49;
      float wet=1.-smoothstep(level+.034,level+.169,p.y+.045*noise56(wall*7.));
      float px=length(fwidth(wall));
      dye*=1.-.35*wet+graniteGrain(wall,px,0.);
      if(p.x> -280. && abs(normal.y)<.4){
        float joint=abs(fract(wall.x*.79)-.5);
        dye*=.77+.23*smoothstep(.002,.008+px,joint);
        dye*=1.+.037*(noise56(wall*vec2(1.6,93.))-.5);
      }
      profile.x=28.;
      return;
    }
    if(profile26.x==60.){
      ibStone(dye,p,normal);
      profile.x=28.;
      return;
    }
    // The 1/3 m vegetation field blurs the old footprint into the dry
    // border. Use hard paving only at the surveyed edges, outside the cut.
    if(profile26.x==1. && p.x> -190.55 && p.x< -73.65 && p.z>92.35 && p.z<109.96 && p.y<.1){
      dye=paver41(p.xz,vec2(.824,.4125),vec3(.638,.644,.637),p.xz,length(fwidth(p.xz)),field56(p.xz*.29)-.5,.5);
      profile.x=28.;
      return;
    }
    if(p.y>.61 || p.y<0. || p.z>116.25 || p.z<16.7)return;
    vec2 u=vec2(p.x+148.3,109.625-p.z);
    float x=abs(u.x);
    bool ab=profile26.x==24. && p.x< -109.64 && p.x> -114.16 &&
            (abs(p.z-25.38455)<8.59 || abs(p.z-49.1)<1.627);
    if(!ab && (x>9. || u.y>54.))return;
    vec2 plane=abs(normal.y)>.7?p.xz:(abs(normal.x)>.7?p.zy:p.xy);
    float px=max(.0005,max(length(dFdx(plane)),length(dFdy(plane))));
    if(ab){
      // AB west: different widths on the main and pool-side flights.
      bool pool=p.z>40.;
      float d=-109.64-p.x;
      if(d>(pool?4.506:4.11) || dye.r<.51 || p.y>.523)return;
      vec2 grid=vec2(d,p.z-49.1);
      if(pool && d<2.935 && abs(normal.y)>.9 && abs(p.y-.52)<.003){
        dye=paver41(grid,vec2(.81,.271),vec3(.715,.704,.667),plane,px,field56(plane*.31)-.5,.5);
      }else{
        float cell=floor((p.z-(pool?47.473:16.79405))/(pool?1.08467:1.22721));
        float seed=hash26(vec2(cell,floor((p.y+.02)/.13)));
        dye*=1.+graniteGrain(plane,px,seed)+.057*(seed-.5);
        if(abs(normal.x)>.85)dye*=.83+.17*smoothstep(.005,.048,mod(p.y,pool?.13:.129));
      }
      profile.x=28.;
      return;
    }
    // IB north: use the actual six blocks per step and preserve the dark strip.
    if(profile26.x==28. && u.y<.05 && p.y>.06){
      float course=floor((.575-p.y+.012)/.13);
      float slab=hash26(vec2(floor((u.x+2.8)*6./5.6),course));
      float grit=graniteGrain(plane,px,slab);
      if(x<2.81 && u.y> -1.51){
        float back=fract((u.y+.001)*2.)*.5;
        float shade=1.-smoothstep(.015,.119,back);
        if(abs(normal.y)>.8 && dye.r>.4){
          dye=mix(dye,vec3(.708,.706,.684),.54);
          dye*=1.+.088*(slab-.5)-.205*shade;
        }else if(abs(normal.z)>.8 && dye.r>.35){
          float drop=mod(.575-p.y+.001,.13);
          dye*=1.18-.26*(1.-smoothstep(.034,.067,drop));
        }
      }
      dye*=vec3(1.038,1.012,.977)*(1.+grit);
      profile.x=28.;
      return;
    }
    if(u.y<0. || x>4.95 || p.y<-.01 || p.y>.115 || abs(normal.y)<.9)return;
    float k=profile.x;
    if(k!=1. && k!=3. && k!=4. && k!=11. && k!=13. && k!=16. && k!=23.)return;
    if(k==1. && texture(site57,p.xz*vec2(2.5/2048.,2.5/1536.)+.5).r>.48)return;
    if(bank28(p.xz,0.).b>.59)return;
    // Long sides run towards the doors. Two warm bands frame each lane.
    float aa=min(max(fwidth(p.x),.001),.18);
    float band=abs(abs(x-2.31)-.33);
    float trim=(1.-smoothstep(.057-aa*.5,.063+aa*.5,band))*smoothstep(1.25,1.31,u.y)*(1.-smoothstep(.07,.24,px));
    vec2 grid=vec2(u.y-1.26,u.x+.165);
    vec3 grain=field56(p.xz*.29)-.5;
    vec3 body=mix(vec3(.638,.648,.649),vec3(.816,.805,.755),trim);
    float dark=hash26(floor(grid.yx/vec2(.33,1.)));
    body*=1.-.089*smoothstep(.89,.96,dark)*(1.-trim)*(1.-smoothstep(.04,.14,px));
    // IMG_5019–5021: three transverse courses before the long flags.
    bool header=u.y<1.26;
    dye=paver41(header?u:grid,header?vec2(.84,.42):vec2(1.,.33),
                header?vec3(.642,.65,.65):body,p.xz,px,grain,header?.5:0.);
    if(!header)dye=plazaDetail(dye,p.xz,px);
    dye*=.78+.22*smoothstep(.0,.17,u.y);
    profile.x=28.;
  }

  // World-space displacement is evaluated on the measured water skins.
  // The one mirror is never sampled while it is being rendered.
  vec3 waterFlight92(vec3 p,bool pool,float bank){
    float t=waterMode92.y;
    vec3 dir=normalize(p-cameraPosition);
    float grazing=1.-clamp(abs(dir.y),0.,1.);
    float glint=grazing*grazing;
    float night=cap28.w;
    float wind=.68+.32*sin(1.41*p.z+.63*p.x-.53*t);
    float sw=sin(.79*p.x-.37*p.z+.57*t);
    vec2 r=p.xz+vec2(.63,.041)*sw;
    vec2 wave=vec2(sin(dot(r,vec2(1.91,15.43))-1.41*t),
                   sin(dot(r,vec2(3.13,21.2))+1.29*t));
    wave+=.58*vec2(sin(3.1*p.x-9.32*p.z+1.8*t),sin(4.37*p.x+12.7*p.z-1.36*t));
    wave+=.26*vec2(cos(23.31*p.x+31.77*p.z-.96*t),sin(19.5*p.x-34.21*p.z+2.11*t));
    float fade=1.-smoothstep(.042,.58,length(fwidth(p.xz)));
    wave*=.36+.64*fade;
    vec4 limits=p.x<basinEast92.x?basinWest92:basinEast92;
    vec2 edge=min(p.xz-limits.xy,limits.zw-p.xz);
    float rim=pool?smoothstep(.0,.165,min(edge.x,edge.y)):smoothstep(.47,.82,bank);
    vec3 silt=mix(vec3(.179,.231,.192),vec3(.046,.125,.142),rim);
    if(pool)silt=vec3(.045,.078,.081)*(.9+.19*noise56(p.xz*17.));
    silt*=1.-.81*night;
    vec3 horizon=mix(rim28.rgb,cap28.rgb,smoothstep(.0,.89,-dir.y));
    vec3 water=mix(silt,horizon*vec3(.62,.755,.876),.17+.54*glint);
    bool east=pool && p.x>365.;
    float zone=east?5.:(pool?4.:3.);
    if(east){
      vec3 ray=reflect(dir,vec3(0.,1.,0.));
      vec3 scene=localReflection92(p,ray,11,.412,horizon);
      silt=mix(vec3(.156,.211,.224),vec3(.179,.237,.239),wind)*(1.-.84*night);
      water=mix(silt,scene*vec3(.74,.829,.791),.39+.51*glint);
    }
    bool canal=!pool && p.z>91. && p.x> -166.;
    // F880. Deep shade from the IB facade. The same world-registered
    // reflection remains as a fallback at a distance or on a slow device.
    if(canal){
      vec3 ray=reflect(dir,vec3(0.,1.,0.));
      vec3 scene=localReflection92(p,ray,ray.z>.0?9:8,.58,horizon);
      silt=mix(vec3(.127,.185,.164),vec3(.064,.161,.209),rim)*(1.-.83*night);
      water=mix(silt,scene*vec3(.697,.794,.867),.32+.51*glint);
    }
    if(waterMode92.x==zone){
      vec4 clip=waterVP92*vec4(p,1.);
      vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
      float valid=smoothstep(-.012,.008,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      // The main lake is sheltered, but the near water still breaks up
      // reflected edges. Retain the current mirror pass and calmer horizon.
      float drift=(east?.00046+.003*clamp(touch33.w,0.,1.):pool?.00231:canal?.00129:
                   .00052+.00114*fade)*wind+.00155*cloud28.x;
      vec2 q=clamp(uv+wave*vec2(.59,1.)*drift*rim,vec2(.001),vec2(.999));
      vec3 sky=texture(waterImage92,q).rgb;
      if(pool && !east){
        // At grazing angles the fine wavelets soften the reflected
        // base without obscuring the high-contrast vertical joints.
        vec2 step92=vec2(.00031,.00152)*wind*rim;
        vec3 veil=texture(waterImage92,q+step92).rgb+texture(waterImage92,q-step92).rgb;
        sky=.614*sky+.193*veil;
        sky+=vec3(.039,.051,.068)*glint*(1.-night);
      }
      float weight=mix(east?.485:.33,.964,glint)*(pool?1.:.894+.105*rim);
      if(!pool){
        // The still mid-pond image in F1067 has a darker, slightly
        // cooler sky and a continuous reflected shoreline at low angles.
        sky=mix(sky,sky*vec3(.848,.871,.893),smoothstep(.044,.31,-dir.y));
        weight=mix(weight,.956,.51*glint*rim);
      }
      vec3 reflection=mix(silt,sky*vec3(.846,.926,.956),weight);
      water=mix(water,reflection,valid*step(.01,clip.w));
    }
    if(east){
      // F1178/1189. Flush mitres and the smaller rectangle around the
      // nozzles are visible beneath the idle water. No raised obstacle.
      vec2 q=abs((p.xz-vec2(371.594,6.119))/vec2(4.381,4.374));
      float w=clamp(length(fwidth(q)),.001,.089);
      float radius=max(q.x,q.y);
      float seam=min(abs(radius-.381),max(.381-radius,.707*abs(q.x-q.y)));
      float band=1.-smoothstep(.004,.009+w,seam);
      float inactive=1.-.632*clamp(touch33.w,0.,1.);
      // A shallow, light-coloured apron is visible around the
      // nozzle well in F1178. Its corners mirror the skyline. The
      // deeper centre stays clear enough to see the profile above.
      float apron=smoothstep(.36,.408,radius)*inactive;
      vec3 bed=mix(vec3(.393,.421,.39),vec3(.523,.563,.499),glint);
      float shallow=apron*(1.-night)*(.51+.18*(1.-abs(q.y-q.x)));
      water=mix(water,bed+.181*water,shallow);
      water+=vec3(.121,.129,.108)*inactive*(1.-night);
      water*=1.-(.093*(1.-smoothstep(.37,.397,radius))+.689*band)*inactive;
      water+=vec3(.057,.067,.069)*(1.-smoothstep(.002,.004+w,abs(seam-.016)))*(1.-night);
    }
    float spec=pow(max(0.,dot(reflect(dir,normalize(vec3(wave.x*.026,1.,wave.y*.048))),normalize(sun28.xyz))),365.);
    water+=vec3(.67,.54,.36)*spec*(1.-night)*(1.-cloud28.x);
    water+=vec3(.004,.005,.005)*wave.y*(1.-night);
    if(!pool && !canal){
      float glimmer=(.46*wave.x+.54*wave.y)*(.26+.74*fade);
      water+=vec3(.014,.021,.023)*glimmer*rim*(1.-night);
    }
    return mist28(water*(.68+.32*rim),depthJade);
  }
  void main(){
    // IMG_5134. Leave the recessed grate at the foot of the slope.
    // Only the raised northeastern sector obscures the radial brickwork.
    if(profile26.x==24. && profile26.w==2. && coord26.x> -235.93)discard;
    // Cut through only the ground skin. The visible below-grade walls and
    // treads are authored geometry, separate from the unwalkable pit rim.
    if(coord26.y>-.166 && coord26.y<.031 && (profile26.x==0.||profile26.x==1.||profile26.x==11.)){
        vec2 pos=coord26.xz;
        bool opening=(${poolCut}) || bankOpening(pos) || (pos.x>344.35 && pos.x<376.265 && abs(pos.y+54.171)<3.86)
            || (abs(pos.x-369.041)<2.666 && abs(pos.y+69.002)<1.264)
            || (pos.x>370.876 && pos.x<376.914 && pos.y> -205.821 && pos.y< -202.77)
            || (abs(pos.x-382.196)<1.264 && abs(pos.y+124.483)<4.66)
            || (abs(pos.x-268.862)<1.264 && abs(pos.y+71.435)<2.666)
            || (abs(pos.x-278.716)<1.264 && abs(pos.y+217.172)<2.666);
        if(opening)discard;
    }
    if(cameraPosition.y<.607 && coord26.y<.606 && abs(coord26.x+66.)<23. && abs(coord26.z-30.)<68.)discard;
    vec3 dye=pigment26;
    vec2 uv0=profile26.z>.5?detail26:base26;
    if(profile26.y>.5)dye*=.91+.18*fbm56(uv0*2.7);
    vec2 detailUV=(profile26.x==1.0 && profile26.w>.5)||(profile26.x==15.0||profile26.x==18.0||profile26.x==20.0||profile26.x==23.)?detail26:uv0;
    // Low coping and handrails stay below the avatar's torso. Exclude them
    // from the building cutaway so a side-on view never opens a gap.
    vec3 sight=(profile26.x==60. ||
        (profile26.x==26. && coord26.x< -292. && coord26.z>8. && coord26.z<212. && coord26.y<2.8) ||
        (coord26.y<.933 && coord26.x< -151. && coord26.x> -276. && coord26.z< -20. && coord26.z> -87.) ||
        coord26.y<campus_eye26.y-.774)?vec3(0.,0.,-1.):sight26;
    vec4 profile36=profile26;
    if(profile26.x==9. && profile26.y<.5){
        profile36.zw=detail26;
        detailUV=base26;
        if(profile26.y<-.5)detailUV+=profile26.zw;
    }
    if(profile26.x==22.){profile36.x=floor(base26.x+.5);dye=swatch36;}
    vec3 face36=normalize(face26);
    if(profile26.x>=23.){
      dye=pow(max(swatch36,vec3(.0)),vec3(.454545));
      face36=facet36(relative36,face36);
      profile36.x=prop36(dye,profile26.x);
    }
    #ifdef SPORTS_WINDOW
    {
      // Sports hall. The visible columns, recessed luminaires and edge
      // trims are geometry. The old procedural returns hid them entirely.
      vec3 p=coord26;
      vec3 ray=normalize(p-eye28.xyz+vec3(.00001));
      float facing=clamp(abs(dot(face36,ray)),0.,1.);
      vec3 reflected=reflect(ray,face36);
      vec2 plane=vec2(abs(face36.x)>.5?p.z:p.x,p.y);
      float span=max(length(fwidth(plane)),.0005);
      float nearPanel=1.-smoothstep(.025,.162,span);
      float rim=pow(1.-facing,4.);
      float night=cap28.w;
      bool westEnd=p.z< -23.25 && p.z> -47.45 && p.x<229.61 && abs(face36.x)>.87;
      if(profile26.w==68.){
        vec3 sheet=mix(vec3(.249,.26,.273),vec3(.493,.493,.481),smoothstep(.08,.91,facing));
        if(westEnd)sheet*=vec3(.421,.467,.512);
        // IMG_3568. Only the track-facing spandrels of ramp_front
        // share the dark blue-grey finish between window banks.
        if(p.z< -46.2 && abs(face36.z)>.98 && p.x>264.98)
          sheet=mix(vec3(.185,.21,.254),vec3(.222,.256,.301),facing);
        surfaceColor=vec4(mist28(tone36((sheet+.057*(field56(plane*.743).r-.5))*(1.-.75*night)),depthJade),1.);
        return;
      }
      float flash92=.0;
      float upper=smoothstep(9.,17.,p.y);
      bool band=(p.z> -9.12 && p.z< -8.89 && p.x>267.7 && p.x<310. &&
                 ((p.y>4.18 && p.y<4.928)||(p.y>8.15 && p.y<8.97))) ||
                (p.x<229.3 && p.z> -23. && p.z< -19. && ((p.y>5.485 && p.y<6.965)||(p.y>11.68 && p.y<12.916)));
      bool lower=p.x>336.124 || (p.z< -14.378 && p.x>322.964);
      bool top=p.y>13.196 && lower && (p.z< -20. || p.x>381.);
      // 3690/3699. Intersect the reflected sightline with the outer lip
      // of each soffit in hall69. The shadow crosses mullions as one band.
      float soffit=0.;
      if(reflected.z>.01 && abs(face36.z)>.98 && p.z> -15. && p.x<310.01){
        bool arcade=p.z< -12.63;
        bool entry=!arcade && p.y<3.75;
        bool west=p.x<273.176;
        float lip=arcade?3.372:(entry?2.59:(west?3.719:3.377));
        vec2 hit=p.xy+reflected.xy*((lip-9.994-p.z)/reflected.z);
        // Invert the shortening of the western lights at the actual
        // point where the reflection crosses the sloped soffit.
        float station=hit.x-4.8*clamp((247.08-hit.x)/14.88,0.,1.);
        float head=arcade?mix(6.849,3.865,clamp((station-223.584)/44.125,0.,1.)):
                   (entry?3.715:(west?12.321:9.206));
        float blur=.092+span;
        float edge=min(hit.x-(arcade||west?228.384:276.916),(arcade?267.709:(west?273.176:310.007))-hit.x);
        soffit=step(p.y,head)*smoothstep(-blur,blur,min(hit.y-head,edge));
      }
      vec3 mirror=reflected46(p,reflected,nearPanel*.792);
      if(p.z< -46.1 && face36.z<-.83 && abs(p.x-320.3)<39.8)
        mirror=localReflection92(p,reflected,12,.67,mirror);
      else if(p.z> -23.67 && p.x>275. && p.x<372. && face36.z>.77)
        mirror=localReflection92(p,reflected,10,.53,mirror);

      mirror=hallReturn69(p,reflected,mirror,nearPanel*mix(.61,1.,rim),span);
      float sky=smoothstep(-.017,.32,reflected.y);
      // 3665. The lower lights reveal columns through a darker coating.
      // Desaturate only the reflected daylight, keeping the dusk lamps warm.
      float shift=.0025*(mod(floor(base26.y*.5),6.)-2.5);
      float shade=1.-smoothstep(3.71,4.75,p.y);
      if(p.z< -12.63 && p.z> -16. && p.x<267.716)shade=max(shade,.83);
      mirror=mix(mirror,vec3(dot(mirror,vec3(.23,.68,.09))),.27*sky*(1.-night));
      mirror=mix(mirror,vec3(.18,.19,.205)*(1.-.79*night),.86*soffit);
      vec3 ink=mix(vec3(.151,.19,.224),vec3(.033,.059,.071),shade);
      vec3 c=mix(ink*(1.-.72*night),mirror,mix(.71+.123*upper-.19*shade,.969,rim))+shift;
      float opacity=mix(.565+.116*upper+.086*sky-.072*shade-.087*soffit,.967,rim);
      if(band || top){
        vec2 grid=plane*(top?41.:20.);
        float stencil=smoothstep(.18,.38,length(fract(grid)-.5));
        float coverage=mix(.59,stencil,1.-smoothstep(.08,.68,span*(top?41.:20.)));
        c=mix(c,(top?vec3(.723,.781,.822):vec3(.191,.244,.272))*(1.-.72*night),coverage*(top?.395:.611));
        opacity=mix(opacity,.97,.72*coverage);
      }
      // F1178–1227 and the return along the track. Low incidence
      // transmits the dark backing. The reflection moves with the eye,
      // including the small bright return of the sun on the south face.
      if(westEnd){
        // F444/454/467. A continuous dark ribbon runs under the stone
        // fins. Keep the light frames and the lower stair transparent.
        float transom=smoothstep(9.14,9.38,p.y)*(1.-smoothstep(13.13,13.454,p.y));
        float gap=abs(fract((p.z+43.715)/1.842+.5)-.5);
        float cover=1.-smoothstep(.078,.441,gap);
        float wash=(.153+.184*rim+.119*sky)*(1.-.397*cover)*(1.-.321*transom);
        vec3 backing=mix(vec3(.093,.114,.141),vec3(.033,.056,.071),transom);
        vec3 pane=mix(backing,min(mirror,vec3(.458,.526,.572)),wash);
        c=mix(c,pane,(.796+.162*transom)*(1.-night));
        opacity=max(opacity,(.775+.147*transom)*(1.-night));
      }else if(p.z< -44.7 && face36.z<-.77){
        float upperPane=smoothstep(9.36,10.08,p.y);
        float blade=smoothstep(.76,.974,abs(2.*fract((p.x-322.964)/1.49)-1.));
        float wash=smoothstep(.178,.86,reflected.y)*.158;
        vec3 north=mix(vec3(.114,.147,.185),vec3(.193,.23,.266),upperPane);
        vec3 image=mix(north*(1.-.77*night),min(mirror,vec3(.434,.493,.546)),.236+.079*rim+wash);
        if(lower)image+=vec3(.052,.049,.044)*blade*upperPane*(1.-night);
        // Keep the existing columns visible in the concourse. The
        // coated upper windows read as a slightly denser second layer.
        float groove=abs(fract((p.x-322.964)/1.49+.5)-.5)*1.49;
        float rebate=1.-smoothstep(.022,.083+span,groove);
        c=mix(min(c,vec3(.562,.595,.637)),image,.724+.108*upperPane);
        c*=1.-.18*nearPanel*rebate;
        c+=vec3(.017,.025,.026)*(1.-night)*(1.-upperPane);
        opacity=max(opacity,mix(.694,.872,upperPane));
      }else if(p.z> -11.6 && p.x>=318.93 && face36.z>.77){
        vec3 sun=normalize(sun28.xyz);
        float glow=clamp(dot(sun,reflected),0.,1.);
        float fres=.468+.394*rim;
        float day=(1.-cloud28.x)*(1.-night);
        vec3 tint=mix(vec3(.675,.781,.83),vec3(.821,.849,.823),rim);
        vec3 reflectedGlass=mix(vec3(.067,.097,.122)*(1.-.67*night),min(mirror,vec3(.734))*tint,fres);
        if(p.x<336.12 || p.y<9.46)reflectedGlass*=vec3(.652,.61,.541);
        else{
          float selfShade=1.-smoothstep(.149,.214,reflected.y);
          reflectedGlass*=1.-selfShade*.47;
        }
        // Dark glass behind the blades receives only the small strip
        // of sky visible past their noses. Above the pier the glazing
        // is a single, much clearer sheet looking back across 07F.
        bool recess=p.x>349.37 && p.x<370.18 && p.z< -9.72 && p.y<9.14;
        float lit=pow(glow,31.)*.258+pow(glow,218.)*.697+pow(glow,1078.)*1.95;
        vec3 amber=vec3(1.,.723,.328)*day;
        if(recess){
          reflectedGlass=mix(vec3(.059,.073,.083),reflectedGlass,.294);
          reflectedGlass+=amber*lit*.076;
        }else{
          float rim92=smoothstep(.016,.215,reflected.y);
          float shadow=1.-rim92;
          reflectedGlass*=1.-.388*shadow;
          reflectedGlass+=amber*lit*(.405+.595*rim92);
          flash92=pow(glow,2316.)*day*rim92;
          reflectedGlass+=vec3(1.,.933,.761)*flash92*3.1;
          if(p.x>=336.12){
            float pitch=(p.x-336.125)/1.459;
            float side=smoothstep(.461,.499,abs(fract(pitch)-.5));
            reflectedGlass*=.961+.058*hash26(vec2(floor(pitch),.8))+.042*side;
          }
        }
        c=mix(c,reflectedGlass,(1.-night)*(.71+.257*day));
        opacity=max(opacity,.79+.14*day);
      }
      // Fountain elevation, dusk (official view 17) and daylight 3665–73.
      // Project the glow behind the glass to keep the actual louvres,
      // opaque sill panels, piers and perimeter caps in silhouette.
      float evening=max(rim28.w,night);
      if(evening>.001 && p.z> -10.1 && p.z< -8.8 && abs(face36.z)>.98 &&
         p.x>336.12 && p.x<381.38 && !top && ray.z< -.01){
        bool high=p.y>9.47;
        float travel=min(24.,(high?2.836:1.94)/-ray.z);
        vec2 q=p.xy+travel*ray.xy;
        float col=high?min(abs(q.x-348.22),abs(q.x-359.94)):
                        min(min(abs(q.x-350.313),abs(q.x-357.069)),
                            min(abs(q.x-363.767),abs(q.x-368.946)));
        float penumbra=.031+min(.68,span*(1.+travel*.19));
        float clear=smoothstep(.206-penumbra,.257+penumbra,col);
        float ceiling=high?15.03:(p.y>4.98?9.361:4.461);
        float haze=smoothstep(.25,2.87,ceiling-q.y);
        // The upper band catches the last light from the sky. Its
        // ceiling line is recessed, so do not light the spandrel.
        float wash=high?.174:.42;
        float shadow=smoothstep(.09-penumbra,.168+penumbra,abs(q.y-(ceiling-.271)));
        float diffuse=mix(.48,1.,haze)*(.26+.74*clear)*(.35+.65*shadow);
        if(high)diffuse*=.55+.45*smoothstep(.0,.51,ceiling-q.y);
        float aperture=(high?smoothstep(336.21,359.19,p.x):smoothstep(349.46,359.13,p.x));
        vec3 lamp=mix(vec3(.947,.81,.589),vec3(1.,.929,.756),haze);
        vec3 room=mix(vec3(.128,.158,.193),lamp,diffuse*(wash+.51*aperture));
        float transmission=(.49+.34*facing)*(1.-.71*rim);
        float bounce=1.-smoothstep(.09,.24+penumbra,abs(q.y-ceiling+.916));
        room+=lamp*(bounce*.17*clear);
        float shade92=(p.z< -9.72 && p.x>349.3 && p.x<370.24)?.104:.443;
        float lamps=mix(shade92,1.,night);
        c=mix(c,room,evening*transmission*lamps);
        opacity=max(opacity,evening*(high?.774:.811));
      }
      vec3 exposed=mix(tone36(c),vec3(1.,.997,.961),smoothstep(.398,.737,flash92));
      surfaceColor=vec4(mist28(exposed,depthJade),min(opacity+.238*flash92,1.));
      if(starry93>.5)surfaceColor.rgb=paint93(surfaceColor.rgb,p,face36,relative36,9.);
      return;
    }
    #else
    #ifdef DKU_FIRST92
    // The loading and compatibility paths sample the live reflection
    // for the visible basin without evaluating the full parallax model.
    if(waterMode92.x>2.5 && waterMode92.x<5.5 && coord26.y<.3 && abs(face36.y)>.66){
        bool pool=waterMode92.x==4. && profile26.x==42. && abs(coord26.y-.053)<.0006;
        bool sheet=waterMode92.x==5. && profile26.x==21. && abs(coord26.x-371.594)<4.42;
        bool lake=waterMode92.x==3. && profile26.x==21. && coord26.y<-.4 && coord26.x< -70.;
        if(pool||lake||sheet){
            vec4 clip=waterVP92*vec4(coord26,1.);
            vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
            if(clip.w>.1 && all(greaterThan(uv,vec2(.0))) && all(lessThan(uv,vec2(1.)))){
                if(lake){
                    float phase=dot(coord26.xz,vec2(2.39,12.87))+waterMode92.y*1.3;
                    uv.y+=.00123*sin(phase)*(1.-smoothstep(.08,.58,length(fwidth(coord26.xz))));
                }
                surfaceColor=vec4(texture(waterImage92,clamp(uv,vec2(.001),vec2(.999))).rgb*.744+vec3(.031,.059,.064),1.);
                return;
            }
        }
    }
    #else
    // ENVELOPE92_BEGIN
    if(waterMode92.x==9. && profile36.x==9. && abs(face36.z)>.81 && abs(coord26.z-28.34)<.042 &&
       coord26.x>57.27 && coord26.x<126.54 && coord26.y>8.947 && coord26.y<18.67){
        // The return along the north side reflects the actual facade
        // across the lawn. Keep a hint of the room behind each panel.
        vec3 p=coord26;
        vec4 clip=waterVP92*vec4(p,1.);
        vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
        if(clip.w>.1 && all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
            vec2 texel=1./vec2(textureSize(waterImage92,0));
            float bay=floor((126.45-p.x)/1.503);
            float warp=hash26(vec2(bay,36.))-.5;
            vec3 view92=normalize(eye28.xyz-p);
            float fresnel=pow(clamp(1.+view92.z,0.,1.),2.);
            vec2 q=clamp(uv+texel*warp*.81,texel,1.-texel);
            vec3 image=texture(waterImage92,q).rgb;
            vec3 room=vec3(.052,.085,.103)*(.62+.58*(1.-cap28.w));
            // A slim clear layer and the dark backing have different
            // brightnesses. Let the concrete reveals in the opposite
            // wing stay visible even behind the blue-grey tint.
            float light=(1.-cap28.w)*(1.-.83*cloud28.x);
            float low=1.-smoothstep(.196,.411,sun28.y);
            float silver=.487+.305*fresnel+.068*warp;
            vec3 filtered=image*vec3(.954,.993,1.003);
            float warm=smoothstep(.348,.708,dot(image,vec3(.26,.56,.18)));
            filtered=mix(filtered,filtered*(.865+.235*warm),low*light);
            vec3 pane=mix(room,filtered,silver);
            pane+=vec3(.018,.017,.021)*light*(1.-low*.862);
            surfaceColor=vec4(pane,1.);
            return;
        }
    }
    if(waterMode92.x==7. && profile36.x==9. && abs(face36.z)>.83 && coord26.y<6.924 &&
       coord26.z>135.81 && coord26.z<136.24 && coord26.x>211.36 && coord26.x<240.191){
        vec3 p=coord26;
        vec4 clip=waterVP92*vec4(p,1.);
        vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
        float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
        if(clip.w>.1 && border>.001){
            // Small pitch differences between the individually glazed
            // panes soften the sun without distorting the steel frames.
            float window=p.x<218.?(p.x-211.42)/1.59:(p.x-222.826)/1.23571;
            float w=hash26(vec2(floor(window),46.))-.5;
            vec2 texel=1./vec2(textureSize(waterImage92,0));
            vec2 q=clamp(uv+texel*(w*1.35+.21*sin(window*4.91)),texel,1.-texel);
            vec3 image=texture(waterImage92,q).rgb;
            // Aperture of the brushed glazing. Integrate four half-texel
            // samples along the feathered edge of the reflected roof.
            vec2 dx=vec2(.72*texel.x,0.),dy=vec2(0.,.69*texel.y);
            vec3 soft92=texture(waterImage92,q+dx).rgb+texture(waterImage92,q-dx).rgb
                      +texture(waterImage92,q+dy).rgb+texture(waterImage92,q-dy).rgb;
            image=image*.352+.162*soft92;
            vec3 v=normalize(eye28.xyz-p);
            float facing=clamp(v.z,0.,1.);
            float f=pow(1.-facing,3.);
            float corr=smoothstep(4.627,4.745,p.y);
            float daylight=1.-cap28.w;
            vec3 shade=vec3(.044,.051,.053)*(.491+.49*daylight);
            vec3 light=vec3(.127,.099,.064)*(.57+.17*w);
            vec3 room=mix(shade,light,.735*step(135.99,p.z)*smoothstep(.76,2.482,p.y));
            float silver=.598+.331*f+.034*w;
            vec3 pane=mix(room,image*vec3(.923,.928,.954),silver);
            float blind=.013*cos((p.y-p.x*.142)*177.)*(1.-smoothstep(.012,.046,fwidth(p.y)));
            pane=mix(pane,shade*1.33+vec3(blind),corr*.694);
            vec3 ray=reflect(-v,vec3(0.,0.,1.));
            float sun=max(.0,dot(ray,normalize(sun28.xyz)));
            float open92=smoothstep(.294,.816,image.r)*daylight*(1.-cloud28.x);
            float amber=(1.-smoothstep(.196,.503,sun28.y))*(1.-cloud28.x)*daylight;
            pane*=mix(vec3(1.),vec3(1.259,1.167,1.096),amber);
            pane+=vec3(.112,.066,.029)*amber*(1.-corr)*(.347+.59*pow(sun,11.));
            pane+=vec3(1.,.86,.657)*open92*(.513*pow(sun,80.)+1.837*pow(sun,771.));
            surfaceColor=vec4(pane,1.);
            return;
        }
    }
    // ENVELOPE_END92
    if(waterMode92.x==6. && coord26.x>121.58 && coord26.x<126.48 && coord26.z>28.3 &&
       coord26.z<76.82 && abs(coord26.y-8.93)<.004 && face36.y<-.95 && profile36.x==5.){
        // The head reflects the actual courtyard. Break it only at the
        // joints of the folded steel cassettes, never at material slots.
        vec2 p=coord26.xz;
        vec4 clip=waterVP92*vec4(coord26,1.);
        vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
        vec2 panel=(p-vec2(121.59,28.34))/vec2(1.62,1.46833);
        vec2 fr=abs(fract(panel+.5)-.5);
        float seam=(1.-smoothstep(.001,.004+.196*length(fwidth(panel)),min(fr.x,fr.y)));
        float margin=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
        if(clip.w>.1&&margin>.0){
          vec2 texel=1./vec2(textureSize(waterImage92,0));
          // F717 to F745. The folded sheets soften the reflected blades
          // across the direction of the brush. Integrate the sub-pixel
          // projections without blurring the edges of the cassettes.
          vec2 jitter=vec2(noise56(floor(panel)),noise56(floor(panel)+7.1))-.5;
          vec2 bow=(fract(panel)-.5)*jitter;
          vec2 q=clamp(uv+texel*(.72*jitter+.94*bow),texel*1.61,1.-texel*1.61);
          vec2 dr=texel*vec2(.87,.29);
          vec2 dd=texel*vec2(-.23,.59);
          vec3 center=texture(waterImage92,q).rgb;
          vec3 blur=texture(waterImage92,q+dr).rgb+texture(waterImage92,q-dr).rgb
                    +texture(waterImage92,q+dd).rgb+texture(waterImage92,q-dd).rgb;
          vec3 sample92=center*.384+blur*.154;
          float brush=(noise56(vec2(p.x*21.3,p.y*.711))-.5)*.021;
          sample92*=vec3(.976,.839,.724)*(1.-.28*seam+brush);
          vec3 colour=sample92+vec3(.066,.065,.043)*(1.-.773*cap28.w);
          surfaceColor=vec4(colour,1.);
          return;
        }
    }
    // SITE92_BEGIN
    if(era28.z>=0. && profile26.x==21. && abs(coord26.x-371.594)<4.42 && abs(coord26.z-6.119)<4.44){
        surfaceColor=vec4(waterFlight92(coord26,true,1.),1.);
        return;
    }
    if(era28.z>=0. && coord26.y<.15 && coord26.y>-.151 && abs(face36.y)>.67){
        // Keep the dry stone entrance out of both reflection footprints.
        vec4 poolBox=coord26.x<basinEast92.x-.001?basinWest92:basinEast92;
        bool still=profile26.x==42. && abs(coord26.y-.053)<.0006 &&
                   all(greaterThanEqual(coord26.xz,poolBox.xy-.001)) &&
                   all(lessThanEqual(coord26.xz,poolBox.zw+.001));
        bool lake=(profile36.x<=4. || profile36.x==11.) &&
                  ((abs(coord26.x+202.)<73. && abs(coord26.z-11.)<102.) ||
                   (coord26.x> -136. && coord26.x< -70. && abs(coord26.z-101.)<11.));
        if(still||lake){
          float bank=still?1.:bank28(coord26.xz,0.).b;
          if(bank>.59){
            surfaceColor=vec4(waterFlight92(coord26,still,bank),1.);
            return;
          }
        }
    }
    // SITE_END92
    #endif
    bool outdoorFloor=era28.z>=0. && abs(face36.y)>.88;
    // SETTLED_BEGIN
    if(era28.z>=0.)courtPaving(dye,profile36,coord26,face36);
    if(outdoorFloor && profile26.x!=60.)surveyedFlags(dye,profile36,coord26);
    if(outdoorFloor){
      northPaving(dye,profile36,coord26);
      entryPaving(dye,profile36,coord26);
    }
    // SETTLED_END
    vec3 result;
    // The merged lake and IB channel use real recessed sheets. Apply the
    // aerial reflection to those sheets, never to the bridge above them.
    #ifdef DKU_FIRST92
    #else
    // SITE92_BEGIN
    if(era28.z>=0. && profile26.x==21. && coord26.x< -70. && coord26.y<-.4 && abs(face36.y)>.67)
      result=waterFlight92(coord26,false,1.);
    else
    // SITE_END92
    #endif
      result=finish26(dye,coord26,face36,sight,profile36,campus_light26,campus_eye26.w,detailUV);
    if(profile36.x==21. && coord26.y<-.6 && coord26.z>=93. && coord26.z<=109.5){
      // Shade the soffit and the waterline at the two returns.
      float clearance=abs(coord26.x+148.4)-3.8;
      float end=min(coord26.z-93.,109.5-coord26.z);
      result*=mix(.32,1.,smoothstep(-.36,1.04,clearance))*(.72+.28*smoothstep(.5,1.26,end));
    }
    // SETTLED_BEGIN
    if(outdoorFloor){
      result=pathFinish(result,coord26,profile36.x);
      // The full shader relights the north crossing with its own 881 x
      // 441 mm bond. Match that phase also during the lighter entry pass.
      if(profile36.x==28. && abs(coord26.x+211.45)<1.581 &&
         coord26.z> -86.24 && coord26.z< -63.69 && coord26.y>.003 && coord26.y<.219)
        result*=flagPatina(coord26.zx+vec2(86.213,211.45),vec2(.881,.441),length(fwidth(coord26.xz)));
      result=boardWear(result,coord26,profile26.x);
    }
    // SETTLED_END
    if(profile36.x==21. && coord26.y<-.4 && coord26.z<85.){
      vec2 p=coord26.xz;
      // Contact shade below the low beams and the two overhanging docks.
      float span=max(abs(p.x+211.45)-1.56,abs(p.y+55.95)-29.63);
      float crossing=max(abs(p.y+24.02)-2.44,abs(p.x+198.6)-39.7);
      float deck=min(max(abs(p.x+252.55)-14.85,p.y+79.24),
                     max(abs(p.x+167.6)-15.45,p.y+79.96));
      float shade=min(min(span,crossing),deck);
      result*=mix(.31,1.,smoothstep(-.18,1.12,shade));
    }
    surfaceColor=vec4(result,1.);
    // SETTLED_BEGIN
    if(starry93>.5){
      // Select in original linear RGB. The lit sRGB output can look green
      // on wet stone and blue on real leaves, especially at sunset.
      if(border94&&era28.z>=0.&&swatch36.g>max(swatch36.r*1.075,swatch36.b*1.17))
        surfaceColor.rgb=hedge94(surfaceColor.rgb,coord26,swatch36);
      else surfaceColor.rgb=paint93(surfaceColor.rgb,coord26,face36,relative36,profile36.x);
    }
    // SETTLED_END
    #endif
  }
`;

// Use the same procedural fields, footprint and weather on the first
// frame. Keep the full outdoor program out of the critical path.
const arrivalSurface=`// The spawn plaza is in the foreground from the first frame. Keep the stone
// pattern identical when the glass and water finish compiling.
vec3 plaza26(vec3 dye,vec2 coord,vec3 thread,float span,float fade,bool bridge){
    vec2 stone=coord*(bridge?vec2(1.472,2.94):vec2(1.19,2.38));
    float faceTone=hash26(floor(stone+vec2(.5*mod(floor(stone.y),2.),0.)));
    vec3 result=mix(dye,vec3(.825,.805,.739),bridge?.29:.524);
    result+=vec3(.058,.023,-.029)*(faceTone-.5)*fade;
    float mortar=bond26(stone,.007,.5);
    float chip=smoothstep(.12,.32,-thread.r);
    float speckle=.0;
    if(span<.046)speckle=(fbm56(coord.yx*.422)-.5)*(1.-smoothstep(.016,.046,span));
    return result*mortar*(1.0+.236*thread.r+.071*thread.g+.171*speckle-.086*chip);
}
// Short parallax into the reveal, not a second room or transparent
// render pass. In particular keep the story interiors out of the street.
vec3 entryLight(vec3 c,vec3 p,vec3 n,float span){
    bool admin=abs(p.x-211.263)<.17 && abs(p.z-52.78)<3.16;
    bool book=abs(p.x-121.476)<.34 && abs(p.z-51.88)<2.07;
    bool community=abs(p.z+10.574)<.19 && abs(p.x-167.20)<3.23;
    bool mainDoor=admin||book||community;
    bool lecture=abs(p.x+72.39)<1.5 && p.z> -54. && p.z<58. && abs(n.x)>.8;
    bool shop=p.x>210.9 && p.x<249. && abs(p.z-136.2)<.65;
    bool innovation=p.x> -196. && p.x< -71. && p.z>148.93 && p.z<151.67;
    if(!(mainDoor||lecture||shop||innovation)||p.y>(mainDoor?3.36:16.8)||p.y<.12)return c;
    vec3 v=normalize(p-eye28.xyz);
    float front=abs(dot(n,v));
    vec3 back=p+v*(mainDoor?1.48:1.06)/max(.29,front);
    float h=abs(n.x)>.65?back.z:back.x;
    float bay=mainDoor?1.57:3.36;
    float y=mainDoor?back.y:mod(back.y-.21,lecture?4.54:4.235);
    float jamb=abs(fract(h/bay+.5)-.5)*bay;
    float post=1.-smoothstep(.052,.121+span,jamb);
    float gap=abs(y-(mainDoor?2.54:3.72));
    float head=1.-smoothstep(.047,.153+span,gap);
    float floorLight=1.-smoothstep(.07,.53+span,y);
    float day=1.-cap28.w;
    float daylight=smoothstep(.07,.94,front)*day*(1.-.38*cloud28.x);
    vec3 bounce=mix(vec3(.217,.265,.273),vec3(.52,.472,.387),floorLight);
    bounce+=vec3(.273,.246,.184)*head;
    bounce*=1.-.43*post;
    float gain=mainDoor?.43:lecture?.19:.126;
    return mix(c,bounce,gain*daylight*(1.-smoothstep(.18,.44,span)));
}
// Keep the original meshes, field maps, cutaway, light and contact shadows
// while the detailed facade/water program links on the driver. No extra pass.
// Keep only the opaque finishes on the shared lighting path. The real
// glass, self-lit materials and the water have their own light response.
vec3 opaque92(vec3 dye,vec3 p,vec3 n,vec4 light,float radius,vec2 uv,float k,vec2 q,float span,vec3 g){
    vec3 side=abs(n);
    bool outside=era28.z>=0.;
    bool ground=side.y>.67 && p.y<1.49;
    vec3 sun=normalize(sun28.xyz);
    vec4 field=ground&&outside?texture(site57,p.xz*vec2(2.5/2048.,2.5/1536.)+.5):vec4(0.);
    vec3 c=dye;
    if(k==1. && p.y>1.35)k=7.;
    // SITE92_BEGIN
    if(k==1. || k==2.){
        float lawn=k==2.?1.:smoothstep(.47,.53,field.r);
        lawn=groveEdge92(p.xz,span,ibLawn92(p,lawn));
        float road=smoothstep(.48,.54,field.g);
        if(entryLanes && p.z>161.53 && p.z<217.7){
            float flank=abs(p.x-166.1);
            if(p.z>192.06)road*=smoothstep(60.,77.,flank);
            else if(flank<43.8)road=0.;
            if(flank<42.6 && p.z>193.9 && p.z<212.3)lawn=smoothstep(42.4,42.6,flank);
        }
        // Match the grass, local stone coordinates and aggregate on the
        // first draw. Refining reflections must not retile a path in use.
        vec3 stone=paver41(q,vec2(.788,.394),vec3(.731,.737,.716),q,span,g,.5);
        vec3 grass=turf92(q,span,g);
        vec3 asphalt=vec3(.275,.283,.289)*(1.+.186*g.r+.103*g.b+.043*(noise56(q*.117)-.5));
        if(span<.095){
            float grit=hash26(floor(q*98.))-.5;
            asphalt+=(.062*grit+.033*(noise56(q*8.)-.5))*(1.-smoothstep(.016,.095,span));
        }

        vec3 paving=mix(stone*vec3(.799,.799,.825),asphalt,road);
    #ifdef DKU_FIRST92
    #else
        if(ground&&outside)paving=ibApron92(paving,p,road,g.r);
    #endif
        c=mix(groveStone92(p.xz,paving),grass,lawn);
        // A white substrate is the source for the track. Even first-draw and
        // mobile clients need the same markings on top of it (frames 423–580, 2625–2874).
        if(ground && outside && abs(p.x-315.894)<49. && abs(p.z+138.43)<87.)
            c=stadium31(c,p.xz,span,g,g.zyx);
    // SETTLED_BEGIN
    }else if((k==43. || k==52.) && outside && ground && abs(p.x+276.045)<31. && abs(p.z-128.975)<28.){
        // Match field44.court's oblique basis. Only the perimeter
        // surfaces take the bond. Preserve paint, netting and curb tops.
        vec2 d=p.xz-vec2(-276.045,128.975);
        vec2 local=vec2(dot(d,vec2(.9794,-.2018)),dot(d,vec2(.174,.9845)))/.9996;
        if(k==43. && p.y<.056 && (abs(local.x)>17.11 || abs(local.y)>20.54)){
            vec2 grid=abs(local.y)<20.55?local.yx:local;
            c=paver41(grid,vec2(.387,.183),dye,q,span,g,.5);
            c*=.974+.046*(noise56(grid*3.47)-.5);
        }else if(k==52. && p.y<.021){
            float humus=noise56(local*1.871)-.5;
            float mulch=(noise56(local*vec2(14.,32.))-.5)*(1.-smoothstep(.016,.063,span));
            c*=.956+.28*humus+.34*mulch+.17*g.g;
        }
    }else if(k==42. && outside && ground && abs(p.y-.052)<.002 &&
             p.x>193. && p.x<259. && p.z>136. && p.z<154.){
        // Keep the existing VC joint positions. Add filtered grain to
        // the individual slabs without overlaying a second grid.
        c*=.989+.067*g.r+.037*g.b+.041*(noise56(q*1.81)-.5);
    // SETTLED_END
    }else if(k==13. || k==16.){
        c=plaza26(dye,q,g,span,1.-smoothstep(.038,.21,span),k==16.);
    }else if(k==18.){
        c=courtJade(uv,g,span);
    }else
    // SITE_END92
    if(k==23. || k==3.){
        c=k==3.&&outside&&avenue92(p)?path92(p.xz,span):paver41(k==23.?uv.yx*.5+vec2(0.,1.5):q,vec2(.759,.375),k==23.&&dye.r<.689?dye:vec3(.702,.715,.712),q,span,g,.5);
        if(k==23.&&outside)c=groveStone92(p.xz,c);
    }else if(k==4. || k==11.){
        // Long limestone courses and deep narrow reveals. Do not add a
        // second brick bond to the individually cut AD fin geometry.
        bool fins=p.x>206.916 && p.x<209.25 && p.z>25.15 && p.z<84.431;
        bool landing=p.x>210.3 && p.x<250.9 && p.z>121.83 && p.z<137.1;
        bool soffit=n.y<-.67 && p.y>3.;
        if(k==4.&&outside){
            c=mix(c,vec3(.827,.809,.766),.538);
            if(fins)c=mix(vec3(.698,.698,.674),c,.25);
        }
        vec2 joint=q*(landing?vec2(.472,1.93):vec2(.633,1.46));
        if(!soffit && !fins && side.y<.6)c*=mix(1.,bond26(joint,.004,.0),.61);
        float grain=(noise56(q*vec2(1.78,4.351))-.5)*(1.-smoothstep(.056,.178,span));
        c*=1.+.038*grain+.054*g.r+.023*g.b;
        if(soffit && outside)c*=.76;
    }else if(k==5. && outside){
        bool powder=p.x< -56.9 && p.x> -113.7 && p.y>18.04 && abs(p.z-7.8)<65.;
        if(powder && dye.r>.488)c=mix(dye,vec3(.882,.863,.813),.861);
        c*=1.+.035*g.g+.023*g.b;
        if(n.y<-.67)c*=.804;
    }else if(k==6. || k==12.){
        c=mix(c,vec3(.772,.52,.296),k==12.?.29:.18)*bond26(q*vec2(.413,2.45),.004,.5)*(1.+.357*g.g+.07*g.r);
    }else if(k==33.){
        c=vec3(.91,.912,.891);
    }else if(k==51. || k==10. || k==53.){
        // Low planting, woody stems and leaf litter are baked together
        // in the east court beds. Keep the pale granite curbs intact.
        float live=k==53.?smoothstep(.008,.046,c.g-max(c.r,c.b)):1.;
        vec2 branch=p.xz+p.y*vec2(.576,.892);
        float fade=1.-smoothstep(.017,.084,span);
        vec3 foliage=field56(branch*.196)-.5;
        float tips=noise56(branch*6.427)-.5;
        float detail=noise56(branch*22.31)-.5;
        float lightness=.902+.174*smoothstep(.034,.508,p.y);
        c*=1.+live*(lightness-1.+.514*foliage.r+.349*foliage.g+.449*tips+.532*fade*detail);
        if(era28.y==3.)c=mix(c,dot(c,vec3(.271,.677,.052))*vec3(1.211,1.008,.643),live*.578);
        if(era28.y==2.)c*=mix(vec3(1.),vec3(.977,.995,.929),live);
    }else c*=1.+.144*g.r+.068*g.g;
    #ifdef DKU_FIRST92
    #else
    if(outside && ground)c=quadWalk92(p,span,c);
    #endif
    float exposure=1.;
    c*=mix(vec3(.75,.815,.886),vec3(1.052,1.03,.992),.5+.49*dot(n,sun));
    if(ground && k!=12. && k!=14.){
        float projected=max(0.,texture(relief57,p.xz*vec2(3./2560.,3./1920.)+.5).a*2.-1.004);
        float shadow=projected*(1.-smoothstep(.18,1.22,p.y))*.86;
        if(slope92.w<.025 && era28.z==0. && span<.19)shadow=mix(shade28(p,sun),shadow,.204);
        // Filter the field as soon as it arrives, including while glass
        // is still linking. Decoding before interpolation keeps thin posts
        // and canopy densities distinct from opaque building heights.
        if(outside && slope92.w>.01){
            float cast92=projected92(p,.29);
            shadow=mix(shadow,max(cast92,field.b*.15),slope92.w);
        }
        shadow*=1.-.747*cloud28.x;
        exposure=1.-shadow;
        c*=mix(vec3(1.),vec3(.376,.458,.594),shadow*(1.-.84*light.w));
        if(outside)c*=1.-field.b*(1.-smoothstep(.16,.79,p.y))*vec3(.389,.343,.309);
    }
    #ifdef DKU_FIRST92
    #else
    if(outside && !ground && k!=12. && k!=8. && slope92.w>.001){
        // Offset the receiver towards the light-facing surface by less
        // than a texel. At grazing incidence the height-only bias left
        // a diagonal pattern across the flat cheeks between windows.
        float align92=max(.0,dot(n,sun));
        vec3 offset92=n*(.182*float(align92>.014)*(1.-smoothstep(.57,.883,align92)));
        float exposure92=projected92(p+offset92,.323)*slope92.w*(1.-.81*cloud28.x);
        exposure=1.-exposure92;
        c*=mix(vec3(1.),vec3(.57,.642,.759),exposure92);
    }
    #endif
    if(side.y<.6 && k!=12.)c*=.774+.226*smoothstep(.0,1.62,p.y);
    // F1410: red folded returns are present on site. The fast finish
    // used to skip the enamel treatment used by the survey renderer.
    if(k==5. && outside && p.z< -55. && p.z> -232. && p.x>34. && p.x<268. &&
       p.y>.22 && dye.r>.34 && dye.r>1.76*dye.g && dye.r>1.39*dye.b){
        vec2 sheet=q*vec2(.746,1.154);
        float edge=seam26(sheet,.0038);
        float satin=noise56(q*vec2(4.2,1.17))-.5;
        vec3 paint=c*vec3(.745,.953,.939)+vec3(.013,.042,.038);
        c=paint*(1.+.056*satin-.109*edge);
    }
    if(outside && k==5. && p.z>149.3 && p.z<151.7 && p.x> -196. &&
       p.x< -71. && p.y>4.15 && p.y<16.2 && side.z>.74){
        // IB: shallow folded seams, a small variation in coating by bay.
        vec2 panel=(p.xy+vec2(149.177,-4.19))/vec2(1.528,3.941);
        c*=1.+.057*(hash26(floor(panel))-.5)-.098*seam26(panel,.003);
    }
    if(outside && side.y<.67 && k!=10.)c*=mix(vec3(.843,.917,.99),vec3(1.179,1.101,.988),abs(dot(n,sun)));
    c=mix(c,vec3(.72,.794,.861),.041*smoothstep(78.,248.,depthJade))*light.rgb;
    if(outside){
        float low92=(1.-smoothstep(.31,.541,sun.y))*(1.-light.w)*(1.-cloud28.x);
        c*=mix(vec3(1.),mix(vec3(.787,.916,1.106),vec3(1.124,1.059,.943),exposure),low92);
        c=mist28(c*(1.-.152*cloud28.x),depthJade);
    }
    #ifdef DKU_FIRST92
    if(outside)c*=mix(vec3(.893,.936,.989),vec3(1.035,1.008,.97),max(.0,dot(n,sun))*exposure);
    c=tone36(c);
    #else
    c=material36(c,p,n,q,k,span,ground?cloud28.z:0.,exposure);
    if(outside)c=cladding92(c,p,n,k,span);
    #endif
    if(radius>0. && ground && outside && light.w<.5)c*=mix(vec3(1.),vec3(.374,.488,.647),.8*runner28(p,sun)*(1.-.89*cloud28.x));
    return c;
}
vec3 finish26(vec3 dye,vec3 p,vec3 n,vec3 sight,vec4 profile,vec4 light,float radius,vec2 uv){
    float k=profile.x;
    float edge=0.;
    if(radius>0. && k!=12. && p.y>.135 && sight.z>-.035){
        vec2 l=sight.xy*vec2(1.,.875)/radius;
        float d=dot(l,l);
        if(d<1.)discard;
        edge=1.-smoothstep(1.,1.15,d);
    }
    vec3 side=abs(n);
    vec2 q=side.y>.675?p.xz:(side.x>side.z?p.zy:p.xy);
    float span=max(length(dFdx(q)),length(dFdy(q)));
    vec3 g=vec3(0.);
    if(span<.101)g=(field56(q/4.7)-.5)*(1.-smoothstep(.071,.101,span));
    bool outside=era28.z>=0.;
    bool ground=side.y>.67 && p.y<1.49;
    vec3 c=dye;
    vec3 lightwell=vec3(-1.);
    #ifdef DKU_FIRST92
    #else
    // ENVELOPE92_BEGIN
    if(outside && k==5. && abs(p.x+149.177)<7.97)lightwell=lightwell92(p,side,light.w);
    // ENVELOPE_END92
    #endif
    if(outside && (k==21. || (ground && p.y<.148 && (k<=4. || k==11.) && bank28(p.xz,0.).b>.59))){
        float fres=1.-abs(normalize(p-eye28.xyz).y);
        vec3 water=mix(vec3(.135,.31,.351),rim28.rgb,.23+.52*fres*fres)+.051*g.g;
        if(k==21. && p.y<-.15){
          float ripple=noise56(q*vec2(2.2,10.1)+vec2(0.,era28.x*.23))-.5;
          float shade=smoothstep(.16,.58,bank28(q,.0).g);
          vec3 tint=p.x< -285.?vec3(.196,.245,.166):vec3(.162,.261,.263);
          // Retain a blue sky gradient when no mirror target is available.
          vec3 sky=mix(rim28.rgb,cap28.rgb,.29+.54*(1.-fres));
          water=mix(tint,sky,.144+.45*fres*fres+.118*ripple);
          water+=vec3(.018,.033,.037)*ripple*(1.-cap28.w);
          water*=1.-.19*shade+.064*g.b;
        }
        c=mist28(water*light.rgb,depthJade);
    }else if(k==8.){
        vec3 lamp=mix(c,vec3(1.,.84,.49),.47+.25*light.w);
        if(outside)lamp=mix(vec3(.625,.614,.538),lamp,.14+.86*light.w);
        c=tone36(lamp);
    // ENVELOPE92_BEGIN
    }else if(lightwell.r>=.0){
        c=lightwell;
    #ifdef DKU_FIRST92
    #else
    }else if(k==5. && outside && p.x>121.58 && p.x<126.48 && p.z>28.3 && p.z<76.82 &&
             abs(p.y-8.93)<.004 && n.y<-.95){
        c=libraryCeiling92(p,n,span);
    #endif
    }else if(k==9. && outside){
    #ifdef DKU_FIRST92
        vec3 v=normalize(p-eye28.xyz);
        vec3 ray=reflect(v,n);
        float sky=smoothstep(-.061,.243,ray.y);
        vec3 image=mix(vec3(.147,.183,.198),mix(rim28.rgb,cap28.rgb,smoothstep(.06,.68,ray.y)),sky);
        float facing=clamp(abs(dot(n,v)),0.,1.);
        c=mix(vec3(.066,.117,.168)*(1.-.84*cap28.w),image,.713-.41*facing);
        float haze=smoothstep(-.264,.417,ray.y);
        float shade=hash26(floor(vec2((side.x>.65?p.z:p.x)/3.36,p.y/4.24)));
        c+=vec3(.053,.065,.064)*(.29+.47*haze+.29*shade)*(1.-cap28.w);
        c=mist28(c,depthJade);
    #else
        c=facade92(dye,p,n,span);
    #endif
        // SETTLED_BEGIN
        c=entryLight(c,p,n,span);
        // SETTLED_END
        c=mix(c,vec3(.092,.273,.314),edge*.79);
    // ENVELOPE_END92
    }else{
        c=opaque92(dye,p,n,light,radius,uv,k,q,span,g);
        c=mix(c,vec3(.092,.273,.314),edge*.79);
    }
    return c;
}
`;
// Reuse the common GLSL declarations and helpers. Only the general outdoor
// program needs a cheaper finish. Sports glass has a separate fragment path.
const finishStart=shared.indexOf('vec3 finish26(');
const arrivalProgram=finishStart<0?fragmentShader:
  fragmentShader.replace(shared,()=>shared.slice(0,finishStart)+arrivalSurface);

const firstShader=entryShader(arrivalProgram,false,true);
const mobileShader=entryShader(arrivalProgram,false,true,null,true);
const siteShader=entryShader(arrivalProgram,false,false,'SITE');
const envelopeShader=entryShader(arrivalProgram,false,false,'ENVELOPE');
// 22 is the non-ground skyline batch. 38, 44 and 55 carry both
// opaque frames and blue glazing via prop36. Keep them together.
function calibratedShader(kind){
  return kind===9||kind===22||kind===38||kind===44||kind===55?envelopeShader:siteShader;
}
const sportShader=entryShader(fragmentShader,true);

function surfaceProxy(fragmentShader){
  return new T.Mesh(new T.BufferGeometry(),
    new T.RawShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,toneMapped:false,vertexShader,fragmentShader}));
}

// Share the same RawShaderMaterial program key with all entry surfaces.
// Keep the warm-up reference alive until the real scene owns the program.
export function primeArrival(renderer,camera,world,sky,finishes=null,warm=false){
  const started=performance.now();
  const byKind=finishes&&arrivalPrograms(firstShader,finishes);
  const sources=byKind?[...new Set(byKind.values())]:[firstShader];
  const proxies=sources.map(surfaceProxy);
  renderer.compileAsync(sky,camera,world).catch(()=>{});
  const ready=Promise.allSettled(proxies.map(async mesh=>{
    await renderer.compileAsync(mesh,camera,world);
    if(!byKind)return true;
    const gl=renderer.getContext(),program=renderer.properties.get(mesh.material).currentProgram?.program;
    return program&&!gl.isContextLost()&&gl.getProgramParameter(program,gl.LINK_STATUS);
  }));
  const palette=byKind?ready.then(rows=>rows.every(r=>r.status==='fulfilled'&&r.value)?byKind:null):null;
  // On rapid D3D11 reloads, importing cached programs can stall presentation
  // twice during the first turn. Submit while decoding geometry. The time
  // here is only a cache hint. Do not delay entry on the full shader links.
  const exterior=warm&&palette?palette.then(ok=>{
    if(!ok||performance.now()-started>=200)return null;
    const variants=palettePrograms(calibratedShader,finishes);
    if(!variants)return null;
    const pins=[...new Set(variants.values())].map(surfaceProxy);
    // prepare() will acquire each program, validate the link and reflect
    // bindings as usual. No optional work here can publish a material.
    void Promise.allSettled(pins.map(async mesh=>renderer.compileAsync(mesh,camera,world)));
    return {variants,pins};
  }).catch(()=>null):null;
  return {
    palette,exterior,
    release:()=>ready.then(()=>{for(const mesh of proxies){mesh.geometry.dispose();mesh.material.dispose();}})
  };
}

// Read the two per-pane streams without expanding the campus mesh twice.
// The loader retains the original source mesh and primitive on each child.
export function addressPanes46(asset,bytes,expected){
  const byId=new Map();
  const header=new DataView(bytes);
  if(header.getUint32(0,true)!==0x36343046)throw Error('Invalid facade stream');
  for(let p=4;p<bytes.byteLength;){
    const mesh=header.getUint32(p,true),part=header.getUint32(p+4,true);
    const size=header.getUint32(p+8,true)*2;
    const key=mesh+'/'+part;
    if(!size||byId.has(key)||p+12+8*size>bytes.byteLength)throw Error('Invalid pane '+key);
    byId.set(key,[new Float32Array(bytes,p+12,size),new Float32Array(bytes,p+12+4*size,size)]);
    p+=12+8*size;
  }
  if(byId.size!==expected)throw Error('Incomplete facade stream');
  asset.scene.traverse(node=>{
    if(!node.isMesh)return;
    const source=asset.parser.associations.get(node);
    if(!source)return;
    const key=source.meshes+'/'+source.primitives;
    const fields=byId.get(key);
    if(!fields)return;
    const g=node.geometry;
    if(g.getAttribute('position').count*2!==fields[0].length)throw Error('Facade vertex order '+key);
    g.setAttribute('uv',new T.BufferAttribute(fields[0],2));
    g.setAttribute('uv1',new T.BufferAttribute(fields[1],2));
    byId.delete(key);
  });
  if(byId.size)throw Error('Unmatched glass primitives '+byId.size);
}

// Keep the parser and its compressed GLB out of the closure shared by
// every onBeforeRender callback. Only the decoded meshes and palette live
// past binding. The district installer still needs the original associations.
function bindFinishes(asset,data,material,materials){
  function replace(src){
    if(materials.has(src))return materials.get(src);
    const row=data.finishes[asset.parser.associations.get(src)?.materials]||data.finishes.find(r=>r[0]===src.name);
    if(!row)throw Error('Unknown campus material '+src.name);
    if(row[1]<0){
      if(!/water$|pool surface$/i.test(row[0]))return src;
      const next=material([row[0],21,...row.slice(2)]);
      materials.set(src,next);
      return next;
    }
    const next=material(row);
    materials.set(src,next);
    return next;
  }
  asset.scene.traverse(node=>{
    if(!node.isMesh)return;
    const uv=node.geometry.getAttribute('uv1');
    if(uv)node.geometry.setAttribute('detailUv26',uv);
    node.material=Array.isArray(node.material)?node.material.map(replace):replace(node.material);
  });
}

export async function surfaces(world,asset,data,renderer,outdoor,mobile=()=>false,entry=null,settleExterior=null,early=null){
  async function field57(name){
    const file=await art('pack/'+name+'.png');
    if(!file.ok)throw Error(name);
    const pixels=await createImageBitmap(await file.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
    const map=new T.Texture(pixels);
    map.flipY=false;
    map.colorSpace=T.NoColorSpace;
    map.needsUpdate=true;
    return map;
  }
  const [panes,site,relief]=await Promise.all([art('pack/panes46.bin').then(r=>r.arrayBuffer()),field57('site57'),field57('relief57')]);
  addressPanes46(asset,panes,data.facades46.parts);
  const eye={value:new T.Vector4()},light={value:new T.Vector4(1,1,1,0)};
  const materials=new Map();
  // Preserve the authored sample counts, but keep the driver from expanding
  // the nested reflection searches into hundreds of copies at link time.
  const basin=data.flightSurvey?.basin||[142.5,-10.24,172.24,-2.79];
  const basinWest92={value:new T.Vector4().fromArray(basin)};
  const basinEast92={value:new T.Vector4().fromArray(data.flightSurvey?.eastBasin||basin)};
  const reflection={basinWest92,basinEast92,waterImage92:{value:null},waterVP92:{value:new T.Matrix4()},waterMode92:{value:new T.Vector2()}};
  const probes={value:new Int32Array([13,16,5,6])},entryLanes={value:false};
  const query=new URLSearchParams(location.search);
  const parallel=renderer.extensions.has('KHR_parallel_shader_compile');
  const safe=query.get('safe')==='1';
  const coverage=safe?null:depthSurface(world,renderer,vertexShader,firstShader,eye,boundary);
  let ready=false,enhanced=false,pin=null,calibratedByKind=null;
  const lightweight=()=>safe||!parallel||mobile()||outdoor.starry93?.value>.5;
  // Low and Mobile share the settled paving / night shader. On a cold
  // driver it can take seconds to link. Keep drawing the real arrival
  // surface while that happens. Never select an unfinished program in a
  // material callback, even if the player switches presets repeatedly.
  let lightReady=safe||!parallel,lightByKind=null;
  const companions=[],lightPins=[];
  const canSpecialise=()=>/Windows/i.test(navigator.userAgent)&&!matchMedia('(pointer: coarse)').matches&&!query.has('noPalette');
  const initial=entry?await entry:null;
  let staged=early?await early:null;
  // Keep the mainline's per-render dispatch, including mirror passes.
  // Select a ready family once per pass; individual instances can still
  // have different finish IDs. Creation outside render reads current state.
  const arrivalFor=kind=>initial?.get(kind)||firstShader;
  const lightFor=kind=>lightByKind?.get(kind)||mobileShader;
  const detailedFor=kind=>calibratedByKind?.get(kind)||calibratedShader(kind);
  const generalFor=()=>fragmentShader;
  let managed=false;
  function resolveProgram(drawing=false){
    // Standalone renderers may draw the materials without calling update().
    // In that API there is no preparation phase, so retain synchronous preset
    // selection. In-game, update() always precedes the first visible pass.
    const canUseLight=lightReady||(drawing&&!managed);
    if(safe||mobile())return canUseLight?lightFor:arrivalFor;
    if(ready)return generalFor;
    if(enhanced)return detailedFor;
    return canUseLight&&(!parallel||outdoor.starry93?.value>.5)?lightFor:arrivalFor;
  }
  let pass=-1,sharedProgram=arrivalFor;
  function programFor(kind,frame=undefined){
    if(frame===undefined)return resolveProgram()(kind);
    if(frame!==pass){
      pass=frame;sharedProgram=resolveProgram(true);
    }
    return sharedProgram(kind);
  }
  // Reflect each completed program while the others are still compiling.
  // Publish a preset atomically. Drivers that reject a specialised program
  // can still use the original program(s). Retain successful proxies until
  // disposal, so Three can reuse programs across repeated quality changes.
  function unpin(proxies){
    for(const mesh of proxies){mesh.geometry.dispose();mesh.material.dispose();}
    proxies.length=0;
  }
  let resumeExterior=null;
  async function prepare(camera,proxies,sources,driverTail=null){
    const gl=renderer.getContext();
    // Bound simultaneous cold translations in ANGLE's GPU process. Six cold
    // programs at once contend with the game and don't finish sooner.
    let next=0,notBefore=0;
    async function link(fragmentShader){
      const mesh=surfaceProxy(fragmentShader),mat=mesh.material;
      proxies.push(mesh);
      const track=settleExterior&&fragmentShader===driverTail;
      const submitted=track?performance.now():0;
      await renderer.compileAsync(mesh,camera,world);
      if(closed||gl.isContextLost())return false;
      const program=renderer.properties.get(mat).currentProgram?.program;
      if(!program||!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
      reflectBindings(renderer,mesh);
      if(track){
        // On D3D11 a cold mixed-facade program can still stall the GPU
        // process after KHR completion. Count from this program's completion
        // so the other five can cover the tail. Fast links get no hold.
        // See the first-draw traces in the performance study.
        const now=performance.now(),cost=now-submitted;
        if(cost>1000)notBefore=now+Math.min(settleExterior.limit,cost*settleExterior.fraction);
      }
      return true;
    }
    // On a small D3D11 CPU pool simultaneous links can starve input for
    // over a second. Only bound the six complete exterior programs.
    // On NVIDIA the longest program gets a head start during the busy
    // first visit. Paving, retries and other drivers retain their policy.
    const cores=driverTail&&settleExterior?globalThis.navigator?.hardwareConcurrency:0;
    const limited=Number.isInteger(cores)&&cores>0&&cores<=settleExterior?.twoUpTo;
    const width=limited?(cores<=2?1:2):4;
    if(width===2&&cores<=settleExterior.firstSoloUpTo&&sources.length){
      if(closed||gl.isContextLost()||!await link(sources[next++]).catch(()=>false))return false;
    }
    const pending=Array.from({length:Math.min(sources.length-next,width)},async()=>{
      while(next<sources.length){
        if(closed||gl.isContextLost()||!await link(sources[next++]))return false;
      }
      return true;
    });
    const results=await Promise.allSettled(pending);
    if(closed||gl.isContextLost()||!results.every(r=>r.status==='fulfilled'&&r.value))return false;
    const remain=notBefore&&notBefore-performance.now();
    if(remain>0){
      // Only the optional material swap waits. The real campus, weather,
      // input, area loading and simulation keep running on the entry shader.
      await new Promise(resolve=>{
        const timer=setTimeout(finish,remain);
        function finish(){clearTimeout(timer);resumeExterior=null;resolve(true);}
        resumeExterior=finish;
      });
    }
    return !closed&&!gl.isContextLost();
  }
  async function prepareLight(camera){
    if(canSpecialise())lightByKind=pavingPrograms(mobileShader,data.finishes);
    if(lightByKind){
      lightReady=await prepare(camera,lightPins,[...new Set(lightByKind.values())]);
      if(lightReady||closed||renderer.getContext().isContextLost())return;
      unpin(lightPins);lightByKind=null;
      console.warn('Retrying with the general paving program');
    }
    lightReady=await prepare(camera,lightPins,[mobileShader]);
    if(!lightReady&&!closed&&!renderer.getContext().isContextLost())console.warn('Keeping the arrival surface for this preset');
  }
  async function enrich(camera){
    if(closed||safe||!parallel||ready||companions.length)return false;
    const gl=renderer.getContext();
    if(gl.isContextLost())return false;
    if(canSpecialise())calibratedByKind=staged?.variants||palettePrograms(calibratedShader,data.finishes);
    if(calibratedByKind){
      // Start the two longest programs (mixed facades and ornaments)
      // first. Retain all programs if a future palette adds groups.
      const order=[22,7,0,5,1,9].map(k=>calibratedByKind.get(k)).filter(Boolean);
      enhanced=await prepare(camera,companions,[...new Set([...order,...calibratedByKind.values()])],
        calibratedByKind.get(22));
      if(staged){unpin(staged.pins);staged=null;}
      if(enhanced||closed||gl.isContextLost())return enhanced;
      unpin(companions);calibratedByKind=null;
      console.warn('Retrying with the general exterior materials');
    }
    enhanced=await prepare(camera,companions,[siteShader,envelopeShader]);
    if(!enhanced&&!closed&&!gl.isContextLost())console.warn('Keeping first-frame outdoor materials');
    return enhanced;
  }
  let closed=false;
  async function primeMaps(letters=null){
    for(const map of letters?[site,relief,letters]:[site,relief]){
      if(closed||renderer.getContext().isContextLost())return;
      renderer.initTexture(map);
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }
  // Compile one proxy for the shared program across all palette rows.
  // Never query a pending program during a visible draw. Retain the proxy
  // until disposal so Three.js cannot release its program between frames.
  async function refine(camera){
    if(closed||safe||!parallel||ready||pin)return false;
    const gl=renderer.getContext();
    if(gl.isContextLost())return false;
    const mat=material(['CampusDetail',0,0,0,0,1,1,1],true);
    pin=new T.Mesh(new T.BufferGeometry(),mat);
    await renderer.compileAsync(pin,camera,world);
    if(closed||gl.isContextLost())return false;
    const program=renderer.properties.get(mat).currentProgram?.program;
    ready=!!program&&!!gl.getProgramParameter(program,gl.LINK_STATUS);
    return ready;
  }
  function selectInstances(renderer,scene,camera,geometry,object){
    if(!this.defines.SPORTS_WINDOW){
      // Re-enter the light shader even after a high-detail visit.
      const program=programFor(this.uniforms.profile26.value.x,renderer.info?.render?.frame);
      if(this.fragmentShader!==program){
        this.fragmentShader=program;
        this.needsUpdate=true;
      }
    }
    const flag=this.uniforms.instanced26, instanced=!!object.isInstancedMesh;
    if(flag.value!==instanced){
      flag.value=instanced;
      this.uniformsNeedUpdate=true;
    }
  }
  function material(row,prime=false){
    const sports=row[0].startsWith('SC | pane ')||row[0]==='SC | blue spandrel';
    const detail=prime||(ready&&!mobile())||(sports&&!safe);
    const mat=new T.RawShaderMaterial({name:row[0],glslVersion:T.GLSL3,side:T.DoubleSide,toneMapped:false,vertexShader,fragmentShader:detail?(sports?sportShader:fragmentShader):programFor(row[1]),
      uniforms:{
        instanced26:{value:false},border94:{value:false},shore26:{value:boundary},probeCounts28:probes,octaves56:{value:4},entryLanes,
        ...outdoor,...reflection,site57:{value:site},relief57:{value:relief},
        campus_eye26:eye,campus_light26:light,
        profile26:{value:new T.Vector4().fromArray(row,1)},pigment26:{value:new T.Vector3().fromArray(row,5)}
      }
    });
    if(sports){
      const glass=row[0]!=='SC | blue spandrel';
      if(detail)mat.defines.SPORTS_WINDOW=1;
      mat.uniforms.profile26.value.w=glass?69:68;
      mat.transparent=glass;
      mat.depthWrite=!glass;
      mat.forceSinglePass=true;
    }
    mat.onBeforeRender=selectInstances;
    mat.vertexColors=row[1]>=22;
    mat.defaultAttributeValues.detailUv26=[0,0];
    return mat;
  }
  bindFinishes(asset,data,material,materials);
  function furnishing(color,interior){
    if(!interior && ['617986','496472','768e98'].includes(color)){
      const tag=color==='617986'?4:color==='768e98'?10:0;
      return material([color,9,-1,tag,16,.46,.557,.616]);
    }
    const kind=({adb6b8:5,"707f85":5,"2f3e45":5,d0d6d3:5,e4e0d4:4,c6c3b9:3,a0a3a0:5,ebdabc:12,bdc3ae:13,ad684b:6,ffcb7b:8,"638c89":15,c5c1af:16,"526e6a":17,d4cebc:18,"966648":19,"879f92":2,"264947":20})[color]??(interior?14:0);
    return material([color,kind,0,0,0,...color.match(/../g).map(x=>parseInt(x,16)/255)]);
  }
  const locator=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 here;void main(){here=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 here;void main(){
      vec2 p=vec2(abs(here.x),here.y);
      vec2 v=vec2(.281,.174);
      vec2 w=p+vec2(.0,.125);
      float d=length(w-v*clamp(dot(w,v)/dot(v,v),.0,1.));
      vec3 color=mix(vec3(1.,.847,.438),vec3(.029,.159,.196),smoothstep(.047,.083,d));
      gl_FragColor=vec4(color,1.-smoothstep(.108,.145,d));
    }`
  }));
  locator.renderOrder=998;
  world.add(locator);
  const anchor=new T.Vector3();
  function update(x,y,z,cam,h,mode,studio,closeup,half){
    managed=true;
    if(!closed&&!lightReady&&!lightPins.length&&lightweight()&&!renderer.getContext().isContextLost())
      prepareLight(cam).catch(e=>{if(!closed)console.warn('Keeping the arrival surface for this preset',e);});
    const lens=2*half,units=lens/h;
    eye.value.set(x,y+.94,z,studio?0:Math.min(7.5,Math.max(1.42,1.22+lens*.113)));
    light.value.fromArray(palette[mode]||palette.neutral);
    locator.visible=!closeup&&units>1/32;
    if(locator.visible){
      locator.quaternion.copy(cam.quaternion);
      locator.position.set(0,14*units,0).applyQuaternion(cam.quaternion).add(anchor.set(x,y+1.96,z));
      locator.scale.setScalar(32*units);
    }
  }
  function dispose(){
    closed=true;
    resumeExterior?.();
    if(pin){pin.geometry.dispose();pin.material.dispose();}
    unpin(lightPins);unpin(companions);
    if(staged){unpin(staged.pins);staged=null;}
    for(const map of [site,relief]){map.dispose();map.image.close();}
    for(const src of materials.keys())src.dispose();
  }
  return {update,reflection,furnishing,primeMaps,enrich,get enhanced(){return enhanced||ready;},get legacyReady(){return ready;},refine,dispose,eye,light,entryLanes,coverage,relief57:{value:relief},relief:(n,variant=0,planted=false)=>{
    const finish=material(["Relief",n,0,0,variant,1,1,1]);
    finish.uniforms.border94.value=planted;
    // Each regular relief placement stays within the fixed survey pad.
    finish.userData.affine120=!(n===24&&variant<0);
    return finish;
  },block:()=>material(["Distant",22,0,0,0,1,1,1]),basin:()=>material(['Fountain basin',21,0,0,0,.2,.3,.4])};
}
