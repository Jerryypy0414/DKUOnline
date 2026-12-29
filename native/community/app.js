
const CAMPUS_IMAGES = {"0":"community/0.jpg","g01":"community/g01.jpg","g02":"community/g02.jpg","g03":"community/g03.jpg","g04":"community/g04.jpg","g05":"community/g05.jpg","g06":"community/g06.jpg","g07":"community/g07.jpg","g08":"community/g08.jpg","g09":"community/g09.jpg","g10":"community/g10.jpg","g11":"community/g11.jpg","g12":"community/g12.jpg","g13":"community/g13.jpg","g14":"community/g14.jpg","g15":"community/g15.jpg","g16":"community/g16.jpg","g17":"community/g17.jpg","g18":"community/g18.jpg","g19":"community/g19.jpg","g20":"community/g20.jpg","atlas":"community/atlas.jpg","library":"community/library.jpg","pavilion":"community/pavilion.jpg"};
(function dkuApp(){
// The same source still works as a standalone prototype. The packaged
// entry uses the native save/target handlers, without copying profile data.
const search112=(...values)=>values.map(v=>String(v??"")+" "+(window.communityZH?.[v]||"")).join(" ").toLowerCase();
const ui112=s=>window.DKU112?.translate(s)??s;
const originalPages={"space": "social.html?tab=space", "forum": "social.html?tab=posts", "channels": "rooms.html", "profile": "profile.html", "world": "world.html"};
const projectsOnly=document.documentElement.hasAttribute('data-projects-only');
const integrated=!!originalPages&&location.pathname.endsWith('/native/community.html');
const campusTargets={gate:'place:south-gate',academic:'place:academic-building',tower:'point:tower',
  innovation:'place:innovation-building',library:'place:library',water:'place:water-pavilion',
  sports:'place:sports-complex',residence:'place:residence-hall'};
function campusLink(id='',tour=false){
  const url=new URL('./',location.href);
  const params=new URLSearchParams(location.search);
  if(params.get('safe')==='1')url.searchParams.set('safe','1');
  if(params.get('cast')==='classic')url.searchParams.set('cast','classic');
  if(tour)url.searchParams.set('ab','visit');
  else if(Object.hasOwn(campusTargets,id))url.searchParams.set('target',campusTargets[id]);
  return url.href;
}
if(integrated)document.documentElement.classList.add('local-community');
const $=(q,el=document)=>el.querySelector(q), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths={projects:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 11h18m-11 0v2h4v-2"/>',professors:'<path d="M4 20h16M6 17v-4m6 4V5m6 12V9"/><path d="M9.5 5h5M3.5 13h5m7-4h5"/>',events:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 4v4m8-4v4m-8 6h.01m4 0h.01m4 0h.01"/>',back:'<path d="m15 6-6 6 6 6"/>',reply:'<path d="M10 7 5 12l5 5m-5-5h9a4 4 0 0 1 4 4v2"/>',home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',create:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8m-4-4h8"/>',messages:'<path d="M20.5 11.4a8.5 8.5 0 0 1-8.6 8.4 9.5 9.5 0 0 1-3.3-.6L4 21l1.4-4.3a8 8 0 0 1-2-5.2 8.6 8.6 0 0 1 17.1 0Z"/><path d="M8 12h.01m4 0h.01m4 0h.01"/>',profile:'<circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2"/>',services:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',world:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/>',brand:'<path d="M4 20h16M7 20V9l5-5 5 5v11M10 20v-5h4v5M7 10h10"/>',heart:'<path d="M12 20s-8-5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10Z"/>',save:'<path d="M6 4h12v17l-6-4-6 4z"/>',share:'<path d="m3 4 18 7-8 3-3 7-2-7zM8 14l13-3"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',book:'<path d="M4 4h12a4 4 0 0 1 4 4v12H7a3 3 0 0 1-3-3zM4 16h16"/>',clinic:'<path d="M4 5h16v14H4zM12 8v8m-4-4h8"/>',dining:'<path d="M5 4v8a2 2 0 0 0 4 0V4M7 4v16m11-16c-3 3-3 6-3 9h3v7"/>',support:'<circle cx="12" cy="12" r="8"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/>'};
const ico=(n,fill=false)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${fill?' class="solid"':''}>${paths[n]??paths.pin}</svg>`;
/* Campus configuration: replace branding, service descriptions, and the optional World URL to adapt this prototype. */
const campus={name:"DKU Online",short:"DKU",full:"Duke Kunshan University",world:"",services:[
["Dining","dining","Find campus venues, meal information, and dining updates."],["Library","book","Find study spaces, library resources, and support."],["Clinic","clinic","Find campus health resources and appointment information."],["Campus Map","pin","Find buildings and view the campus directory."],["Student Support","support","Find student affairs, accessibility, and support resources."]]};
const people=[{id:"photo",name:"DKU Photo Society",user:"@dkuphoto",color:"#dce9fb",icon:"PS",about:"Campus through student lenses.",type:"Club",story:"Bring your camera or just your phone. Our next photo walk starts on Main Avenue."},{id:"makers",name:"DKU Makers",user:"@dkumakers",color:"#e1eee8",icon:"MK",about:"A student group for building and making.",type:"Club",story:"We’re trying a new paper prototype at the next studio session."},{id:"leah",name:"Leah Chen",user:"@leahc",color:"#ffe9da",icon:"LC",about:"First-year · photography and design.",type:"Student",story:"Quiet mornings are my favorite time to walk across campus."},{id:"court",name:"Campus Table Tennis",user:"@dkutabletennis",color:"#eae5fb",icon:"TT",about:"Casual rallies and student meetups.",type:"Club",story:"New players are always welcome at our sample open session."},{id:"kai",name:"Kai Zhang",user:"@kaiz",color:"#d9edf0",icon:"KZ",about:"Student · 3D art and games.",type:"Student",story:"Working on a little campus environment study this week."}];
const starter=[
{id:"walk",p:"photo",cat:"Events",when:"2 h",place:"Main Avenue",title:"Golden hour photo walk",body:"Bring a camera or a phone. We’ll meet on Main Avenue, then walk down to the lake and share our favorite shots.",img:0,likes:24,event:"Sat 4:30 pm",lat:"Main Avenue"},
{id:"map",p:"makers",cat:"Projects",when:"4 h",place:"Innovation Building",title:"Help build a better campus map",body:"We’re sketching a map of favorite study spots. Try the paper prototype and tell us which places you’d add.",img:1,likes:18},
{id:"rally",p:"court",cat:"Clubs",when:"Yesterday",place:"Sports Complex",title:"Drop-in table tennis",body:"A friendly session for beginners and regulars. Bring a friend or come on your own.",likes:11,event:"Tue 6:30 pm",lat:"Sports Complex"},
{id:"light",p:"leah",cat:"Friends",when:"Yesterday",place:"Main Avenue",title:"A quiet morning on campus",body:"Took the long way to class today. Worth it for the light along the main avenue.",img:2,likes:15}];
const me={id:"me",name:"Alex Lin",user:"@alexlin",icon:"AL",color:"#dce6ff",about:"Student at DKU · campus walks and creative projects."};
const allPeople=[...people,me], person=id=>allPeople.find(x=>x.id===id)||me;
const defaults={liked:{},saved:{},join:{},comments:{},following:{},posts:[],msgs:{leah:[["them","Hey! Are you going to the photo walk?"],["them","I’m bringing my little film camera."]],photo:[["them","Welcome! This is our photo walk group chat."]]},world:"",name:""};
function cache(){try{return JSON.parse(localStorage.getItem("dku-social-v3"))||{}}catch{return {}}}
let initialSocial=cache();
let state={...defaults,...initialSocial}, screen="home", filter="All", query="", filterExplore="Posts", chatId="leah", editing="", homeY=0, profileTab="Posts", publicProfile="me", timer, trigger;
const main=$("#main"), aside=$("#aside"), modal=$("#modal"), toast=$("#toast"), icons={home:"Home",search:"Explore",events:"Events",projects:"Projects",messages:"Messages",professors:"Professor Leaderboard",profile:"Profile"};
const ava=(p)=>`<span class="av" style="background:${esc(p.color)}" aria-hidden="true">${esc(p.icon)}</span>`;
const profileName=p=>p.id==="me"&&state.name?state.name:p.name;
const act=(key,arg="",attrs="")=>`data-action="${key}" data-id="${esc(arg)}" ${attrs}`;
const group=(name,icon,text,key,id="")=>`<button class="${name}" ${act(key,id)}>${ico(icon)}${text}</button>`;
const title=(k,t,d)=>`<p class="eyebrow">${esc(k)}</p><h1 class="title" tabindex="-1">${esc(t)}</h1><p class="lede">${esc(d)}</p>`;
const avatarRow=(p, sub=p.about,tag="")=>`<button class="mini" ${act("person",p.id)}>${ava(p)}<span><b ${p.id==="me"?"data-user-text":""}>${esc(profileName(p))}</b><small>${esc(sub)}</small></span></button>${tag}`;
const defaultPostImportance=1;
const exampleImportance={map:3,walk:2,motion:2,waterline:2};
const postImportance=v=>[1,2,3].includes(Number(v))?Number(v):defaultPostImportance;
const dataset=()=>[...state.posts,...starter,...studentPosts,...posts6].map(p=>({
 ...p,photo:p.photo||postPhotos.get(p.photoKey),importance:postImportance(p.importance??exampleImportance[p.id])
}));
function persist(changes){
 try{
   localStorage.setItem("dku-social-v3",JSON.stringify(changes?{...state,...changes}:state));
   if(changes)Object.assign(state,changes);
   return true;
 }catch{info("Changes are available in this tab only.");return false}
}
// The feed, including attachment references, is part of the shared community state.
// Keep image bytes out of localStorage. Existing inline v3 photos still render.
const postPhotos=new Map();
function photoStore(mode,work,legacy=false){
 return new Promise((resolve,reject)=>{
   const open=indexedDB.open(legacy?'dku-social-posts-v1':'dku-social-photos');
   open.onupgradeneeded=()=>{
     // No old database on this device. Abort instead of creating one.
     if(legacy){open.transaction.abort();resolve([]);return}
     open.result.createObjectStore('photos');
   };
   open.onerror=()=>reject(open.error);
   open.onsuccess=()=>{
     const db=open.result;
     try{
       const tx=db.transaction(legacy?'posts':'photos',mode);
       const requests=work(tx.objectStore(legacy?'posts':'photos'));
       tx.oncomplete=()=>resolve(requests.map(req=>req.result));
       tx.onabort=()=>reject(tx.error);
     }catch(err){reject(err)}
     finally{db.close()}
   };
 });
}
function migrateNotes(){
 if(state.importedNotesV1)return;
 let old;
 try{old=JSON.parse(localStorage.getItem('dku-runway-v1'))}catch{return}
 if(!Array.isArray(old?.notes)||!old.notes.length)return;
 const existing=new Set(dataset().map(p=>p.id)), liked={...state.liked}, comments={...state.comments}, posts=[...state.posts];
 for(const note of old.notes){
   if(typeof note?.text!=='string'||typeof note.id!=='string'||!note.id||existing.has(note.id)||Object.hasOwn(Object.prototype,note.id))continue;
   const {id,text,by,tag}=note;
   const created=Number(id.replace(/^my/,''))||Date.now();
   posts.push({id,title:Array.from(text.split('\n')[0]).slice(0,60).join(''),body:text,author:by,created,
     when:new Date(created).toLocaleDateString(),cat:tag==='Projects'?'Projects':'Friends',p:'me',likes:0});
   existing.add(id);
   if(old.liked?.[id])liked[id]=true;
   if(Array.isArray(old.replies?.[id]))comments[id]=old.replies[id].map(r=>r?.text).filter(Boolean);
 }
 if(!persist({posts,liked,comments,importedNotesV1:true}))throw Error();
 return true;
}
async function migratePosts(){
 if(state.importedPostsV1||!window.indexedDB)return;
 if(indexedDB.databases&&!(await indexedDB.databases()).some(db=>db.name==='dku-social-posts-v1'))return;
 const [old]=await photoStore('readonly',store=>[store.getAll()],true);
 if(!old?.length)return;
 let hearts={};
 try{hearts=JSON.parse(localStorage.getItem('dku-social-hearts-v1'))||{}}catch{}
 const records=old.filter(p=>typeof p?.id==='string'&&p.id&&typeof p.title==='string').sort((a,b)=>b.created-a.created);
 const photos=records.filter(p=>p.photo instanceof Blob);
 if(photos.length)await photoStore('readwrite',store=>photos.map(p=>store.put(p.photo,'v1-'+p.id)));
 // Another window may have completed the copy while IndexedDB was busy. Commit
 // the marker alongside the records, so edits and deletions survive reopening.
 Object.assign(state,cache());
 if(state.importedPostsV1)return;
 const existing=new Set(dataset().map(p=>p.id)), liked={...state.liked};
 const imported=[];
 for(const {id,title,body,author,owner,circle,created,photo} of records){
   if(existing.has(id)||Object.hasOwn(Object.prototype,id))continue;
   if(hearts[id])liked[id]=true;
   imported.push({id,title,body:body||'',author,owner,circle,created,p:'me',likes:0,
     cat:circle?'Clubs':'Friends',when:new Date(created).toLocaleDateString(),
     photoKey:photo instanceof Blob?'v1-'+id:null});
 }
 if(!persist({posts:[...state.posts,...imported],liked,importedPostsV1:true}))throw Error();
 return true;
}
async function loadPostPhotos(){
 const wanted=new Set(state.posts.map(p=>p.photoKey).filter(Boolean));
 for(const [key,url] of postPhotos)if(!wanted.has(key)){
   URL.revokeObjectURL(url);postPhotos.delete(key);
 }
 const keys=[...wanted].filter(key=>!postPhotos.has(key));
 if(!keys.length)return;
 const photos=await photoStore('readonly',store=>keys.map(key=>store.get(key)));
 photos.forEach((blob,i)=>{
   if(blob&&!postPhotos.has(keys[i]))postPhotos.set(keys[i],URL.createObjectURL(blob));
 });
 return true;
}
function refreshPosts(){
 if(screen==='search')matches();
 if(screen==='profile')profile();
 const commenting=modal.querySelector('#commentForm')?.dataset.post;
 if(commenting&&!dataset().some(p=>p.id===commenting)){modal.close();return}
 const reader=modal.querySelector('[data-post-id]');
 if(reader){
   const id=reader.dataset.postId;
   if(!dataset().some(p=>p.id===id)){modal.close();return}
   const typing=document.activeElement?.closest('#commentForm');
   openExplorePost(id);
   if(typing)$('#commentForm input')?.focus({preventScroll:true});
 }
}
async function updatePosts(importOld=false){
 if(tabletApp&&!['search','profile'].includes(screen))return;
 try{
   const notes=importOld&&migrateNotes();
   const migrated=importOld&&await migratePosts();
   const loaded=await loadPostPhotos();
   if(notes||migrated||loaded||!importOld)refreshPosts();
 }catch{
   refreshPosts();
   info('Could not load local posts. Check browser storage and try again.');
 }
}
function info(t){toast.textContent=t;toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2600)}
function nav(el){el.innerHTML=Object.entries(icons).map(([key,label])=>`<button ${act("nav",key)} ${screen===key?'aria-current="page"':''}>${key==="profile"?ico("profile"):ico(key)}<span>${key==="professors"&&el.id==="bottom"?'Professors':label}</span></button>`).join("");}
function brand(){return `<img class="dku-appmark" src="data:image/png;base64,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" alt=""><span>${esc(campus.name)}</span>`}
function shell(){if(tabletApp||projectsOnly)return;nav($("#nav"));nav($("#bottom"));$("#bottom").classList.add("v11");$("#brand").innerHTML=brand();$("#mobileBrand").innerHTML=brand();$("#station").innerHTML=`${ico("pin")}${esc(campus.full)}`;$("#self").innerHTML=`${ava(me)}<span>${esc(profileName(me))}<br><small>Demo account</small></span>`}
function post(p){const author=person(p.p), liked=!!state.liked[p.id], saved=!!state.saved[p.id], joined=!!state.join[p.id], img=p.photo||(tabletApp&&CAMPUS_IMAGES[p.id==='map'?'g09':coverMap[p.id]?.[0]])||CAMPUS_IMAGES[p.img]||"", c=(state.comments[p.id]||[]).length;
return `<article class="post" id="post-${esc(p.id)}"><div class="postHead">${avatarRow(author,[p.author,p.place,p.when].filter(Boolean).join(" · "))}<span class="tag">${esc(p.cat)}</span></div>${img?`<div class="postStage"><img class="postImg" src="${esc(img)}" alt="${esc(p.photo?'Photo attached to post':p.place+' campus view')}">${p.place?`<span>${esc(p.place)}</span>`:""}</div>`:""}<div class="postBody"><div class="actions"><button aria-label="${liked?"Unlike":"Like"}" aria-pressed="${liked}" ${act("like",p.id,liked?'class="red"':"")}>${ico("heart",liked)}</button><button aria-label="Comments" ${act("comments",p.id)}>${ico("messages")}</button><button aria-label="Share post" ${act("share",p.id)}>${ico("share")}</button><button aria-label="${saved?"Unsave":"Save"}" aria-pressed="${saved}" ${act("save",p.id)}>${ico("save",saved)}</button></div><b class="small">${(p.likes||0)+Number(liked)} likes</b><h2 ${p.p==="me"?"data-user-text":""}>${esc(p.title)}</h2><p class="caption" ${p.p==="me"?"data-user-text":""}>${esc(p.body)}</p><div class="inline">${p.event?`<button class="btn${joined?"":" primary"}" ${act("join",p.id)} aria-pressed="${joined}">${joined?"Going · Undo":"Join event"}</button><span class="muted small">${esc(p.event)} · Demo event</span>`:""}</div><button class="textButton small" ${act("comments",p.id)}>${c?`View ${c} comment${c===1?"":"s"}`:"Add a comment"}</button>${postControls(p)}</div></article>`;}
const coverInfo={walk:["GOLDEN\nHOUR","Photo walk","#f5d79d","#a15438",190,0],map:["MAP\nTHE CAMPUS","Group project","#c8e8dc","#20645c",170],rally:["OPEN\nTABLE","Table tennis","#d1d5f3","#4c4f8f",135],light:["SLOW\nMORNINGS","Campus notes","#cee8f9","#285a79",180,0],motion:["WALK\nCYCLE","Student project","#e4d5fa","#5e4381",155],study:["QUIET\nCORNERS","Campus notes","#f3d7c2","#825239",140],together:["SKETCH\nTOGETHER","Meetup","#dbe7bf","#44663b",172],orientation:["CAMPUS\nTOUR","Campus event","#d8e8ff","#234b8a",145],research:["RESEARCH\nSHOWCASE","Volunteer crew","#e3d8f4","#634880",184],library:["RESEARCH\nWORKSHOP","Library event","#e9ddc2","#72572f",158]};
function lineArt(kind){
const m={walk:'<path d="M-16 125 26 76l16 17 28-33 42 54M16 125l35-31 21 12 31-44"/><circle cx="84" cy="47" r="18"/><path d="M12 128h100"/>',map:'<path d="m16 50 29-12 25 11 26-11v65l-26 11-25-11-29 12zM45 38v65m25-54v65M30 77l22-15 19 17 13-17"/><circle cx="84" cy="63" r="4"/>',rally:'<path d="M35 83c-7-10-3-24 7-31 13-8 30-4 35 8 6 14-3 25-18 28l-11 19-12-6 11-14z"/><circle cx="87" cy="48" r="6"/><path d="m66 110 30-4M21 59l6 4m-5 9 7 2"/>',light:'<path d="M9 118h100M46 114l14-65 14 65m-23-24h18M16 105V80h24v24m40 0V71h20v35"/><circle cx="89" cy="45" r="10"/>',motion:'<circle cx="63" cy="42" r="7"/><path d="m59 50-12 20 17 10 10-21 15 6M63 80 51 99l-15 9m28-28 14 16 15 8M33 72l10-7m-18 24 11-7m22-32 10 4"/>',study:'<path d="M18 51c18-7 32-5 45 6 11-11 26-13 44-6v52c-17-6-33-5-44 3-13-8-27-10-45-4zM63 57v49M29 66l20 4m-20 7 20 4m26-11 21-5m-21 15 21-5"/>',together:'<rect x="21" y="43" width="60" height="67" rx="4"/><path d="M30 57h39m-39 12h28m-28 12h19m13 14 7-17 24-27 10 9-25 28z"/>',orientation:'<path d="M20 108h86M28 108V60h67v48M24 60l38-23 38 23M43 68v26m17-26v26m18-26v26M41 108V98h45v10"/>',research:'<path d="M22 104h83M27 94V81h12v13m10 0V66h12v28m10 0V51h12v43m10 0V40h12v54"/><path d="m30 66 26-16 17 4 24-22"/>',library:'<path d="M19 103h88M26 53v46h16V50H27zm19 1v45h17V55zm22-5 14-5 19 49-14 5zM30 61h8m10 8h10"/>',fallback:'<path d="M25 48h72v46H25zM33 84l16-19 13 8 11-16 16 27"/><circle cx="40" cy="59" r="4"/>'};
return `<svg viewBox="0 0 120 135" focusable="false" aria-hidden="true" fill="none">${m[kind]||m.fallback}</svg>`;
}
function cover(p){
 const item=coverMap[p.id], src=p.photo||CAMPUS_IMAGES[item?.[0]]||CAMPUS_IMAGES[p.img];
 if(src)return '<span class="rn-cover cover-photo" style="--cover-height:185px"><img alt="" src="'+esc(src)+'"></span>';
 return coverFallback(p);
}
function coverFallback(p){
const [label,kicker,bg,ink,h,img]=coverInfo[p.id]||["CAMPUS\nNOTE",p.cat||"Campus", "#e0eafa","#31578b",133];
const image=p.photo||CAMPUS_IMAGES[img]||"";
return `<span class="rn-cover ${image?"cover-photo":""}" style="--cover-bg:${bg};--cover-ink:${ink};--cover-height:${h}px">
${image?`<img alt="" src="${esc(image)}">`:`<span class="rn-cover-art">${lineArt(p.id)}</span>`}
${p.photo?"":`<span class="rn-cover-label"><small>${esc(kicker)}</small><b>${esc(label).replace("\n","<br>")}</b></span>`}</span>`;
}
function noteTile(p){
const author=person(p.p), liked=!!state.liked[p.id];
return `<button class="rn-tile" ${act("explore-post",p.id)}><span class="rn-cover-wrap" style="--ratio:${coverMap[p.id]?.[1]||1.12}">${cover(p)}<span class="rn-marker">${esc(p.cat)}</span></span><span class="rn-copy"><strong ${p.p==="me"?"data-user-text":""}>${esc(p.title)}</strong><span class="rn-byline">${ava(author)}<span class="rn-name">${esc(profileName(author))}</span><span class="rn-likes">${ico("heart",liked)} ${(p.likes||0)+Number(liked)}</span></span></span></button>`;
}
function eventTile(o){
const reserved=!!state.join[o.id];
return `<button class="rn-tile" ${act("event-detail",o.id)}><span class="rn-cover-wrap" style="--ratio:${coverMap[o.id]?.[1]||1.12}">${cover(o)}<span class="rn-marker ${reserved?"rn-mark-reserved":""}">${esc(reserved?"Reserved":o.type)}</span></span><span class="rn-copy"><strong ${o.id.startsWith("student-event-")?"data-user-text":""}>${esc(o.name)}</strong><span class="rn-event-time">${ico('events')}${esc(o.when)}</span><span class="rn-event-time">${ico('pin')}${esc(o.place)}</span><span class="rn-event-host"><span class="dku-event-source" data-scope="${o.scope==='Official'?'official':'personal'}">${o.scope==='Official'?'University-led':'Student-led'}</span> ${esc(o.host)}</span></span></button>`;
}
function eventDetails(id){
const o=opportunitiesFor(id);if(!o)return;
modal.dataset.event=id;
show(o.name,`<div class="rn-detail-cover">${cover(o)}</div><p class="eyebrow" style="margin-top:12px">${esc(o.scope)} · ${esc(o.type)}</p><p ${o.id.startsWith("student-event-")?"data-user-text":""}>${esc(o.desc)}</p><p class="muted">${esc(o.when)} · ${esc(o.place)}<br>${esc(o.host)}</p><button class="btn ${state.join[id]?"":"primary"}" ${act("reserve",id)}>${state.join[id]?"Manage reservation":"Reserve a spot"}</button>
 ${tabletApp?`<div class="event-links">${screen!=='calendar'?'<button class="btn" '+act('open-calendar',o.date)+'>View in Calendar</button>':'<button class="btn" '+act('open-event',id)+'>Open Events</button>'}
 ${o.building&&screen!=='home'?'<button class="btn" '+act('show-building',o.building)+'>Campus Map</button>':''}</div>`:''}`);
}

const themes = [["glass", "Glasswater", "Airy blue glass", "light", "#eaf6ff", "#ffffff", "#dceffe", "#10324b", "#47647a", "#12618e", "#b9dce9", "#073d64", "#28a99e", 19, "system-ui"], ["paper", "Quad Journal", "Warm paper and editorial type", "light", "#f5f0e7", "#fffaf0", "#eee6d8", "#32291d", "#655849", "#8c4e28", "#d9cbbb", "#644133", "#c88648", 3, "Georgia,serif"], ["night", "Night Atlas", "Midnight navy with periwinkle", "dark", "#111a2f", "#182440", "#253459", "#eff4ff", "#bacbe8", "#a7bbff", "#35476b", "#292e71", "#4d8fe7", 15, "system-ui"], ["green", "Greenhouse", "Sage, cream and botanical accents", "light", "#e9f1e7", "#fbfff8", "#e0eddf", "#203525", "#48604d", "#356e42", "#bbd5bf", "#254d3a", "#72aa7f", 20, "system-ui"], ["terminal", "Campus Terminal", "Monospace, emerald and graphite", "dark", "#101e1b", "#172923", "#20392f", "#e7fff1", "#a5cabc", "#85e1b3", "#395549", "#10372e", "#2a775f", 2, "ui-monospace,monospace"], ["studio", "Crimson Studio", "High contrast and bold borders", "light", "#fff0ed", "#fffaf8", "#ffe2dc", "#2f1e22", "#6f4e52", "#a72540", "#e5b0b4", "#831e3c", "#d96d5d", 4, "system-ui"], ["porcelain", "Porcelain", "Minimal porcelain and cobalt", "light", "#f3f5fb", "#ffffff", "#e8edfb", "#17284b", "#4f6184", "#244caa", "#cad5ef", "#183985", "#5373cf", 8, "system-ui"], ["lantern", "Lantern Court", "Peach, bronze and warm evening tones", "light", "#fff0dd", "#fff9ed", "#f9e4cb", "#482b21", "#6a5548", "#9c4326", "#e5c6a8", "#853e2d", "#d99743", 14, "system-ui"], ["blueprint", "Blueprint", "Deep teal and drafting lines", "dark", "#102833", "#153644", "#204757", "#edfaff", "#a8ced8", "#8ddcf0", "#406273", "#0d4c65", "#1d8c9b", 5, "ui-monospace,monospace"], ["orchid", "Orchid Hour", "Plum and lilac with soft edges", "light", "#f6eef9", "#fffbff", "#efe1f7", "#392646", "#695477", "#704192", "#d9c6e6", "#50316c", "#a464b0", 24, "system-ui"]];
const classic=['classic','Classic','Original Frontend V1.0','light','#ffffff','#ffffff','#edf3ff','#192233','#626c7b','#1755a2','#dce7f0','#152c4e','#205481',12,'system-ui'];
const allThemes=[classic,...themes];
let activeTheme='classic';
try{const stored=localStorage.getItem('dku-frontend-style');if(allThemes.some(t=>t[0]===stored))activeTheme=stored}catch{}
function setTheme(id){
 if(!allThemes.some(t=>t[0]===id))return false;
 activeTheme=id;
 if(id==='classic')delete document.documentElement.dataset.skin;else document.documentElement.dataset.skin=id;
 try{localStorage.setItem('dku-frontend-style',id);}catch{}
 return true;
}
function themeStudio(){
 const current=allThemes.find(t=>t[0]===activeTheme);
 return `<section class="theme-studio" aria-label="Appearance"><div class="theme-intro"><div><div class="c-section-label">Profile · Appearance</div><h2>Theme Studio</h2><p>Pick a style to change the whole app. Your choice is saved on this device.</p></div><div class="theme-sample"><button class="btn" ${act('nav','home')}>Preview Home</button><button class="btn" ${act('nav','events')}>Preview Events</button></div></div>
 <div class="theme-choices">${allThemes.map(([id,note,desc,mode,bg,paper,soft,ink,muted,accent,line,hero,tone])=>`<button class="theme-card" aria-pressed="${id===activeTheme}" ${act('theme-switch',id)} style="--card-bg:${bg};--card-paper:${paper};--card-accent:${accent};--card-on:${mode==='dark'?'#152341':'#fff'};--card-line:${line};--card-hero:${hero};--card-tone:${tone}"><span class="theme-thumb" aria-hidden="true"><b></b><i></i></span>${id===activeTheme?'<span class="theme-selected" aria-hidden="true">✓</span>':''}<span>${esc(note)}<small>${esc(desc)}</small></span></button>`).join('')}</div><p class="muted" id="activeThemeLabel" aria-live="polite" style="margin:8px 0 0;font-size:11px">Current style: ${esc(current[1])}</p></section>`;
}
setTheme(activeTheme);

const profileTopics=['Game dev','Study groups','Table tennis','Photography','Design','Music'];
function migrateProfile(){
 // Once saved, even an intentionally blank bio or empty selection wins.
 if(state.bio!==undefined||state.interests!==undefined)return;
 let old;
 try{old=JSON.parse(localStorage.getItem('dku-profile-v1'))}catch{return}
 if(!old||typeof old!=='object')return;
 const name=state.name||(typeof old.name==='string'?old.name.trim():'');
 const bio=typeof old.bio==='string'?old.bio:'';
 const interests=profileTopics.filter(t=>Array.isArray(old.interests)&&old.interests.includes(t));
 persist({name,bio,interests});
}
migrateProfile();
function profileEditor(){
 show('Edit profile',`<form class="stack" id="profileForm">
   <label>Display name<input class="field" name="name" autocomplete="nickname" required maxlength="48" value="${esc(profileName(me))}"></label>
   <label>About me<textarea class="field" name="bio" maxlength="180" rows="3" placeholder="What are you into?">${esc(state.bio)}</textarea></label>
   <fieldset><legend>My interests</legend><div class="profile-topics">${profileTopics.map(t=>
     `<label><input type="checkbox" name="interests" value="${t}" ${state.interests?.includes(t)?'checked':''}> ${t}</label>`).join('')}</div></fieldset>
   <small role="alert"></small><button class="btn primary">Save profile</button>
 </form>`);
}
// The four old sample plans only contained a weekday, never a calendar date.
// Preserve those selections without inventing upcoming appointments.
function savedActivities(){
 const samples={lib:'Prototype playtest',gym:'Friday Rally Club',water:'Sketch by the water',community:'Calculus sprint'};
 try{
   const joined=JSON.parse(localStorage.getItem('dku-runway-v1'))?.joined;
   const plans=Object.entries(samples).filter(([key])=>Array.isArray(joined)&&joined.includes(key));
   if(plans.length)return `<details class="profile-themes"><summary>Previous demo plans</summary>
     <ul>${plans.map(([,title])=>`<li>${title}</li>`).join('')}</ul></details>`;
 }catch{}
 return '';
}
function profileIntro(p){
 if(p.id!=='me'||state.bio===undefined)return `<p>${esc(p.about)}</p>`;
 const tags=profileTopics.filter(t=>state.interests?.includes(t));
 return (state.bio?`<p data-user-text>${esc(state.bio)}</p>`:'')+
   (tags.length?`<div class="profile-topics">${tags.map(t=>`<span>${t}</span>`).join('')}</div>`:'');
}
let showThemes=false;
document.addEventListener('toggle',e=>{if(e.target.matches?.('.profile-themes')&&e.target.isConnected)showThemes=e.target.open;},true);
function profile(){const p=person(publicProfile),own=p.id==="me";const selected=own&&profileTab==="Saved"?dataset().filter(x=>state.saved[x.id]):dataset().filter(x=>x.p===p.id);const empty=own&&tabletApp?`<section class="profile-empty">${ico(profileTab==="Saved"?"save":"create")}<h2>${profileTab==="Saved"?"Save posts for later":"Share your first post"}</h2><p>${profileTab==="Saved"?"Tap the bookmark on a post to keep it here.":"Your campus photos and notes will appear here."}</p><button class="btn primary" ${profileTab==="Saved"?act('nav','search'):act('create-post')}>${profileTab==="Saved"?"Explore posts":"Create post"}</button></section>`:'';
 const stats=tabletApp&&own?`<div class="profile-stats"><span><b>${state.posts.length}</b> Posts</span><span><b>${Object.values(state.following).filter(Boolean).length}</b> Following</span><span><b>${Object.values(state.saved).filter(Boolean).length}</b> Saved</span></div>`:'';
 main.innerHTML=title(own?"Your account":p.type,"Profile",own?"Your campus presence.":"Meet the people behind the posts.")+`<div class="box withPad" style="margin-bottom:14px"><div class="profileHero">${ava(p)}<div><b ${p.id==="me"?"data-user-text":""}>${esc(profileName(p))}</b><br><small class="muted">${esc(p.user)}</small>${profileIntro(p)}${stats}</div></div><div class="inline">${own?`<button class="btn" ${act("edit-profile")}>Edit profile</button>${state.posts.length?'<button class="textButton" '+act('export-posts')+'>Export posts</button>':''}`:`${tabletApp?'<button class="btn" '+act('nav','profile')+'>My profile</button>':''}<button class="btn primary" ${act("follow",p.id)}>${state.following[p.id]?"Following":"Follow"}</button><button class="btn" ${act("message",p.id)}>${ico("messages")} Message</button>`}</div></div>${own?savedActivities():''}${own?tabletApp?`<details class="profile-themes" ${showThemes?'open':''}><summary>Appearance <span>${esc(allThemes.find(t=>t[0]===activeTheme)?.[1]||'Classic')}</span></summary>${themeStudio()}</details>`:themeStudio():''}${own?`<div class="filters">${["Posts","Saved"].map(x=>`<button class="chip ${profileTab===x?"active":""}" ${act("profile-tab",x)} aria-pressed="${profileTab===x}">${x}</button>`).join("")}</div>`:""}${selected.map(post).join("")||empty||`<div class="box empty">${profileTab==="Saved"?"No saved posts yet.":"No posts here yet."}</div>`}`;}
function render(){renderPage();
 if(integrated&&!tabletApp&&!document.querySelector('.shell>.demo-note')){
   const note=document.createElement('div');note.className='demo-note';
   note.innerHTML=`<span>社区预览 · 仅本机示例<span class="long-note">　No messages are sent</span></span><span class="bridges"><a href="../hub/index.html">校园服务</a><a href="${esc(campusLink())}">返回 3D 校园 ↗</a></span>`;
   if(projectsOnly||new URLSearchParams(location.search).get('from')==='hub'){
     const link=document.createElement('a');
     link.href='../hub/index.html#forums';link.className='campus-return';
     const update=()=>{link.textContent=window.DKU112?.lang==='zh'?'← 返回论坛导航':'← Back to forums';};
     update();window.addEventListener('dku112-change',update);
     if(projectsOnly)note.querySelector('.bridges').replaceChildren(link);
     else note.querySelector('.bridges').prepend(link);
   }
   document.querySelector('.shell>.layout').before(note);
 }
}
function renderPage(){releaseMap?.();main.classList.toggle("project-full",screen==="projects");shell();rail();({home,search:explore,messages,profile,events,calendar,professors:professorBoard,projects:projectPage}[screen]||home)();searchBar();queueCards();}
function visit(screen,context={}){
 parent.postMessage({type:'dku:navigate',screen,context},location.origin);
}
function go(to,published=false){
 if(projectsOnly&&to!=='projects')return;
 if(tabletApp && to!==screen && Object.hasOwn(icons,to)){
   visit(to,{publicProfile,chatId,query,published});
   return;
 }
 if(to==="create"){composer();return}if(screen==="home"&&to!=="home")homeY=window.scrollY;const was=screen;screen=to;render();if(was!==to){window.scrollTo(0,0);$("h1",main)?.focus({preventScroll:true});if(to==="home")window.scrollTo(0,homeY)}}
function show(name,body){if(!modal.open)trigger=document.activeElement;modal.innerHTML=`<div class="modalTop"><h2 id="dialogTitle" ${state.posts.some(p=>p.title===name)||state.communityEvents?.some(o=>o.name===name)?"data-user-text":""}>${esc(name)}</h2><button class="close" aria-label="Close dialog" ${act("close")}>${ico("close")}</button></div>${body}`;if(!modal.open)modal.showModal();}
modal.addEventListener("close",()=>{if(!modal.open)delete modal.dataset.event;if(trigger?.isConnected)trigger.focus();trigger=null});
function postControls(p){
 if(p.p!=='me')return '';
 return `<div class="inline"><button class="textButton" ${act('edit-post',p.id)}>Edit post</button>
 <button class="textButton" ${act('delete-post',p.id)}>Delete post</button></div>`;
}
function composer(id=''){
 const p=state.posts.find(item=>item.id===id&&item.p==='me');
 if(id&&!p)return;
 show(p?'Edit post':'Create a post',`<form id="postForm" data-post="${esc(id)}" class="stack">
  <label>Title<input name="title" class="field" maxlength="100" placeholder="What’s happening?" required value="${esc(p?.title)}"></label>
  <label>Post<textarea class="field" name="body" rows="4" maxlength="3000" placeholder="Share a campus update" ${p&&!p.body?'':'required'}>${esc(p?.body)}</textarea></label>
  <label>Category<select class="field" name="cat">${['Friends','Clubs','Projects','Events'].map(v=>`<option value="${v}" ${p?.cat===v?'selected':''}>${v}</option>`).join('')}</select></label>
  <label>Card size<select class="field" name="importance">${['Standard (default)','Emphasized','Priority'].map((v,i)=>`<option value="${i+1}" ${postImportance(p?.importance)===i+1?'selected':''}>${v}</option>`).join('')}</select>
  <small class="muted">Changes how tall the post appears in Explore, not its position in the feed.</small></label>
  <label class="fileLabel">Photo (optional, up to 1 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
  ${p?.photo||p?.photoKey?'<label><input type="checkbox" name="remove"> Remove current photo</label>':''}
  <small role="alert"></small><button class="btn primary">${p?'Save changes':'Publish locally'}</button>
  <small class="muted">Demo only. Your post stays in this browser.</small>
 </form>`);
}
function discardPhoto(key){
 if(!key)return;
 if(postPhotos.has(key)){URL.revokeObjectURL(postPhotos.get(key));postPhotos.delete(key)}
 photoStore('readwrite',store=>[store.delete(key)]).catch(()=>info('Could not remove the photo from browser storage.'));
}
function readPhoto(blob){
 return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=reject;
   reader.readAsDataURL(blob);
 });
}
async function savePost(form,get){
 const id=form.dataset.post, title=get('title'), body=get('body'), file=form.elements.photo.files[0];
 const submit=$('button',form), problem=$('[role=alert]',form);
 if(!title||(!body&&form.elements.body.required)||submit.disabled)return;
 if(file&&(file.size>1e6||!/^image\/(?:jpeg|png|webp)$/.test(file.type))){
   problem.textContent='Choose a JPEG, PNG, or WebP under 1 MB.';return;
 }
 submit.disabled=true;
 let photoKey,inline,original,post;
 try{
   if(file){
     if(window.indexedDB){
       photoKey=crypto.randomUUID?.()||String(Date.now());
       await photoStore('readwrite',store=>[store.put(file,photoKey)]);
     }else inline=await readPhoto(file);
   }
   Object.assign(state,cache());
   original=state.posts.find(p=>p.id===id&&p.p==='me');
   if(!form.isConnected||!modal.open){discardPhoto(photoKey);return}
   if(id&&!original){discardPhoto(photoKey);modal.close();return}
   post={...(original||{id:crypto.randomUUID?.()||String(Date.now()),p:'me',created:Date.now(),when:'Now',likes:0}),
     title,body,cat:get('cat'),importance:postImportance(get('importance'))};
   if(file||get('remove')){post.photo=inline;post.photoKey=photoKey}
   const posts=original?state.posts.map(p=>p.id===id?post:p):[post,...state.posts];
   if(!persist({posts}))throw Error();
 }catch{
   discardPhoto(photoKey);
   problem.textContent='Could not save this post. Check browser storage and try again.';
   submit.disabled=false;
   return;
 }
 if(photoKey)postPhotos.set(photoKey,URL.createObjectURL(file));
 if(original?.photoKey!==post.photoKey)discardPhoto(original?.photoKey);
 modal.close();
 if(original){refreshPosts();info('Post updated.');return}
 filterExplore='Posts';fieldTopic='All';query='';
 if(screen==='profile')profile();
 go('search',true);window.scrollTo(0,0);info('Published to your local feed.');
}
function deletePost(id,confirmed=false){
 const post=state.posts.find(p=>p.id===id&&p.p==='me');
 if(!post)return;
 if(!confirmed){
   show('Delete post?',`<p data-user-text>${esc(post.title)}</p><p>This removes the post and its comments from this browser.</p>
     <div class="inline"><button class="btn" ${act('close')}>Cancel</button><button class="btn primary" ${act('confirm-delete-post',id)}>Delete post</button></div>`);
   return;
 }
 const changes={posts:state.posts.filter(p=>p.id!==id)};
 for(const key of ['liked','saved','comments']){
   changes[key]={...state[key]};delete changes[key][id];
 }
 if(!persist(changes))return;
 commentDrafts.delete(id);discardPhoto(post.photoKey);
 modal.close();refreshPosts();info('Post deleted.');
}
// Preserve the existing private Journal archive format and upload limits.
async function archivePhoto(p){
 let src=p.photo;
 if(p.photoKey){
   const [blob]=await photoStore('readonly',store=>[store.get(p.photoKey)]);
   src=await readPhoto(blob);
 }
 const image=new Image();image.src=src;await image.decode();
 const size=Math.max(image.naturalWidth,image.naturalHeight);
 // The Journal importer accepts only PNG and JPEG up to 4096 pixels per side.
 if(size<=4096&&/^data:image\/(png|jpeg);/.test(src))return src.split(',')[1];
 const scale=Math.min(1,1800/size),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
 canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(image,0,0,canvas.width,canvas.height);
 return canvas.toDataURL('image/jpeg',.85).split(',')[1];
}
async function exportPosts(button){
 button.disabled=true;
 let batch=[],part=0,bytes=0;
 const download=()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify({format:'dku-orbital-archive-v1',posts:batch})],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='dku-posts-'+(++part)+'.json';a.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);batch=[];bytes=0;
 };
 try{
   for(const p of state.posts){
     const created=p.created||Number(p.id);
     // Early community and runway posts used millisecond timestamps as IDs.
     const id=/^(my)?\d+$/.test(p.id)?'00000000-0000-4000-8000-'+created.toString(16).padStart(12,'0'):p.id;
     const item={id,created,title:p.title,body:p.body,author:p.author||profileName(me),owner:p.owner,circle:p.circle,favorite:!!state.liked[p.id]};
     if(p.photoKey||p.photo)item.image=await archivePhoto(p);
     const size=new Blob([JSON.stringify(item)]).size+1;
     if(size>4100000)throw Error();
     if(batch.length===500||bytes+size>4100000)download();
     batch.push(item);bytes+=size;
   }
   if(batch.length)download();
 }catch{info('Could not export all posts. Check browser storage and try again.')}
 finally{button.disabled=false}
}
function comments(id){const p=dataset().find(x=>x.id===id);if(!p)return;show("Comments",`<p><b ${p.p==="me"?"data-user-text":""}>${esc(p.title)}</b></p><div class="stack">${(state.comments[id]||[]).map(t=>`<div class="row">${ava(me)}<span><b data-user-text>${esc(profileName(me))}</b><br><span data-user-text>${esc(t)}</span></span></div>`).join("")||'<p class="muted">Start the conversation.</p>'}</div><form id="commentForm" class="chatForm" style="margin-top:12px" data-post="${esc(id)}"><input aria-label="Comment" name="text" class="field" maxlength="400" required placeholder="Write a comment…"><button class="btn primary">Post</button></form>`);}
function services(){show(campus.short+" Services",`<p class="muted">Student services at a glance. This prototype doesn’t show live hours or bookings.</p><input class="field" id="serviceQuery" type="search" aria-label="Search services" placeholder="Find a service"><div id="serviceResults"></div>`);serviceResults("");}
function serviceResults(q){$("#serviceResults").innerHTML=campus.services.filter(([n,,d])=>search112(n,d).includes(q.toLowerCase())).map(([n,i,d])=>`<button class="row" type="button" ${act("service",n)}>${ico(i)}<span><b>${esc(n)}</b><br><small class="muted">${esc(d)}</small></span></button>`).join("")||'<p class="empty">No matching services.</p>';}
function safeUrl(raw){try{const u=new URL(raw);return /^https?:$/.test(u.protocol)?u.href:""}catch{return ""}}
function world(){if(integrated){location.assign(campusLink());return;}const url=safeUrl(state.world||campus.world);show(campus.short+" World",`<p class="muted">The existing 3D campus runs separately. ${url?"Open it in a new tab and return here when you’re done.":"Add the URL of your running campus build to connect this button."}</p>${url?`<p><a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener">Open campus world</a></p>`:""}<form id="worldForm" class="stack"><label>Campus build URL<input name="url" class="field" type="url" placeholder="http://127.0.0.1:4173/native/" value="${esc(url)}"></label><button class="btn">Save link</button></form>`);}
const studentPosts=[
{id:"motion",p:"kai",cat:"Projects",when:"Today",place:"Innovation Building",title:"A little campus animation test",body:"I’m playing with a walk cycle for our campus game. Which reads better in motion: a shorter stride or a slower pace?",likes:9},
{id:"study",p:"leah",cat:"Friends",when:"Today",place:"Library",title:"Favorite quiet corners",body:"Trying to make a list of quieter places to read between classes. Where do you go when the main hall is busy?",likes:13},
{id:"together",p:"kai",cat:"Friends",when:"Yesterday",place:"Academic Building",title:"Anyone up for a sketch session?",body:"Bring a notebook and pick a corner of campus to draw. No skill level required.",likes:7}];
const opportunities=[
{id:"walk",scope:"Personal",type:"Event",name:"Golden hour photo walk",host:"DKU Photo Society",when:"Saturday · 4:30 pm",place:"Main Avenue",desc:"A student-led photo walk. Bring a phone or camera."},
{id:"rally",scope:"Personal",type:"Event",name:"Drop-in table tennis",host:"Campus Table Tennis",when:"Tuesday · 6:30 pm",place:"Sports Complex",desc:"Casual doubles and open practice for all levels."},
{id:"map",scope:"Personal",type:"Group project",name:"Campus Mapping Lab",host:"DKU Makers",when:"Wednesday · 5:00 pm",place:"Innovation Building",desc:"Join a student team mapping quiet study spaces and accessible routes."},
{id:"orientation",scope:"Official",type:"Event",name:"New student campus tour",host:"Student Affairs · Demo organizer",when:"Monday · 3:00 pm",place:"South Gate",desc:"A sample orientation walk introducing key campus spaces."},
{id:"research",scope:"Official",type:"Group project",name:"Student Research Showcase crew",host:"Academic Programs · Demo organizer",when:"Thursday · 4:00 pm",place:"Academic Building",desc:"Reserve a volunteer shift for the sample research showcase."},
{id:"library",scope:"Official",type:"Event",name:"Library research workshop",host:"Library · Demo organizer",when:"Friday · 3:30 pm",place:"Library",desc:"A sample workshop on campus research and library tools."}];
const opportunitiesFor=id=>opportunities.find(x=>x.id===id);
function reservation(id){
const o=opportunitiesFor(id);if(!o)return;const had=!!state.join[id];
if(screen==='events'&&o.date.slice(0,7)!==agendaDate.slice(0,7)){agendaDate=o.date;schedule?.refresh()}
show(had?"Manage reservation":"Reserve a spot",`<p class="eyebrow">${esc(o.scope)} · ${esc(o.type)}</p><p><b>${esc(o.name)}</b><br>${esc(o.when)} · ${esc(o.place)}</p><p class="muted">${had?"This demo reservation is in your timetable.":"Adds this event to your timetable. No real booking is sent."}</p>${had?"":conflictNotice(o)}<div class="inline"><button class="btn ${had?"":"primary"}" ${act("reserve-confirm",id)}>${had?"Cancel reservation":conflicts(o).length?"Reserve despite conflict":"Confirm & add to timetable"}</button><button class="btn" ${act("close")}>${had?"Keep reservation":"Back"}</button></div>`);
}
// Keep the reading order scoped to the active search and category.
const commentDrafts=new Map();
function postActions(p,full=false){
 const likes=!!state.liked[p.id],saved=!!state.saved[p.id];
 const reaction=(action,label,icon,pressed,count='')=>`<button ${act(action,p.id)} aria-label="${label}" ${pressed===null?'':'aria-pressed="'+pressed+'"'}>${ico(icon,pressed)}<span>${count}</span></button>`;
 return `<div class="note-actions">${reaction('field-like',likes?'Unlike':'Like','heart',likes,(p.likes||0)+Number(likes))}
 ${full?reaction('comments','Comments','messages',null,state.comments[p.id]?.length||0)+reaction('share','Share post','share',null):''}
 ${reaction('field-save',saved?'Unsave':'Save','save',saved)}</div>`;
}
function postAuthor(p,full=false){
 const author=person(p.p);
 return `<button class="note-author" ${author.id==="me"?"data-user-text":""} ${act('person',author.id)}>${ava(author)}<span>${esc(p.author||profileName(author))}${full?'<small>'+esc([p.place,p.when].filter(Boolean).join(' · '))+'</small>':''}</span></button>`;
}
function openExplorePost(id){
 const p=dataset().find(x=>x.id===id);
 if(!p)return;
 if(!tabletApp){show(p.title,`<div class="explore-post-dialog">${fieldTile(p,true)}</div>`);return}
 const posts=[...main.querySelectorAll('[data-post-id]')].map(el=>el.dataset.postId);
 const index=posts.indexOf(id);
 const step=(dir,label)=>`<button aria-label="${label} post" ${act('explore-post',posts[index+dir]||'')} ${posts[index+dir]?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg></button>`;
 show(p.title,`<article class="note-reader" data-post-id="${esc(id)}">
  <div class="note-stage">${fieldCover(p,true)}
   ${posts.length>1&&index>=0?`<div class="note-pages">${step(-1,'Previous')}<span>${index+1} / ${posts.length}</span>${step(1,'Next')}</div>`:''}
  </div>
  <div class="note-side">
    ${postAuthor(p,true)}
    <div class="note-story">
     <small>${esc(p.cat)}</small><h2 ${p.p==="me"?"data-user-text":""}>${esc(p.title)}</h2><p ${p.p==="me"?"data-user-text":""}>${esc(p.body)}</p>${postControls(p)}
     <h3>Comments</h3>
     ${(state.comments[id]||[]).map(t=>`<div class="note-comment" data-user-text>${ava(me)}<div><b>${esc(profileName(me))}</b><p>${esc(t)}</p></div></div>`).join('')||'<p class="muted">Be the first to comment.</p>'}
    </div>
    ${postActions(p,true)}
    <form id="commentForm" data-post="${esc(id)}"><input name="text" value="${esc(commentDrafts.get(id)||'')}" aria-label="Comment" maxlength="400" required placeholder="Add a comment…"><button>Post</button></form>
  </div>
 </article>`);
 const input=$('#commentForm input');
 input.oninput=()=>commentDrafts.set(id,input.value);
}
modal.addEventListener('keydown',e=>{
 if(!modal.querySelector('.note-reader')||e.target.matches('input,textarea')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  modal.querySelector(e.key==='ArrowLeft'?'[aria-label="Previous post"]':'[aria-label="Next post"]')?.click();
 }
});
function rail(){aside.hidden=true;aside.innerHTML="";$(".layout").classList.add("without-calendar");$(".wrap").classList.toggle("is-inbox",screen==="messages");}
let dmFilter="All", dmSearch="", mobileChat=false, replyQuote="", eventMode="Personal";
state.unread={photo:true,'project:mapping:general':true,court:false,...state.unread};
state.pinned=state.pinned||{};
if(!state.msgs.court)state.msgs.court=[["them","We’re doing a few casual doubles rounds after class."],["them","New players welcome. Reply here if you need a paddle."]];
if(!initialSocial.msgs){
state.msgs.leah.push(["me","Yes! I’ll meet you on Main Avenue."],["them","Perfect. I’ll be by the tower about ten minutes early."]);
state.msgs.photo.push(["me","Do we need a camera, or is a phone okay?"],["them","A phone is perfect. We’ll compare shots at the end!"]);
}
initialSocial=null;
const miniIcon=(name,art,key,id="",extra="")=>`<button class="dm-icon ${extra}" type="button" aria-label="${esc(name)}" title="${esc(name)}" ${act(key,id)}>${ico(art)}</button>`;
const inboxLabels=['Direct','Clubs','Projects'];
// A project conversation is a link and a live preview of one workspace room.
// Its messages never get copied back into the Direct / Clubs store.
const projectKey=(id,room='general')=>'project:'+id+':'+room;
const oldRooms=new Map([
 ['campus-map',projectKey('mapping')],['orbit-photo','photo'],['rally','court'],
 ['showcase',projectKey('rocket')],['orbit-sound',projectKey('sound')]
]);
const oldNames=new Map(Object.entries({
 alex:'Alex Chen',mei:'Mei Chen',sam:'Sam Wang',lin:'Lin Qiao',jamie:'Jamie Wu',
 general:'Campus commons',announcements:'Announcements',introductions:'Introductions',events:'Clubs & events',
 'study-buddies':'Study buddies',playtesting:'Game Studio','find-teammates':'Find teammates','study-lounge':'Study Hall',
 'math-help':'Math help',outdoors:'Outdoors','orbit-film':'Film Club','orbit-table':'Table Seven',
 'orbit-night':'Night Walkers','orbit-sketch':'Sketch Circle','orbit-coffee':'Coffee Break'
}));
function oldContact(id){
 if(oldNames.has(id))return oldNames.get(id);
 // The former contact list assigned stable names to friend-01 through friend-95.
 const i=Number(id.slice(7))-1;
 if(!/^friend-\d\d$/.test(id)||i<0||i>=95)return '';
 const first='Avery Yue Mina Rui Hana Ethan Yiran Noah Anika Jun Elena Kai Sora Yifan Lena Jia Nico Rachel Ren'.split(' ');
 const last='Zhang Liu Park Li Singh Kim Zhao Mori Wen Tan Khan Xu Diaz He Lu Sun Patel Zhou Song'.split(' ');
 return first[i%19]+' '+last[(i%19*7+Math.floor(i/19)*3)%19];
}
function conversationId(id){
 if(id==='makers')return projectKey('mapping');
 if(id.startsWith('dm-'))id='quad:'+id;
 return id.startsWith('quad:')?oldRooms.get(id.slice(5))||id:id;
}
function contact(id){
 if(!id.startsWith('quad:'))return person(id);
 const key=id.slice(5),dm=key.startsWith('dm-');
 const name=oldContact(dm?key.slice(3):key)||key;
 return {id,name,type:dm?'Student':'Club',user:'Saved on device',about:'',color:'#dce9fb',
   icon:name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase()};
}
if(!state.msgs.kai)state.msgs.kai=[['them','Can you check the pins for the campus map before our meeting?']];
function inboxRows(){
 const rows=Object.keys(state.msgs).map(id=>{
   const p=contact(id),[who,text,,time]=state.msgs[id].at(-1)||[];
   return {id,p,who,text,time,kind:p.type==='Club'?'Clubs':'Direct'};
 });
 for(const project of projectSamples)for(const room of prRooms(project)){
   const id=projectKey(project.id,room),saved=prData(project).posts[room]?.at(-1);
   if(!saved&&room!=='general'&&dmFilter!=='Projects'&&!dmSearch&&!state.unread[id]&&!state.pinned[id])continue;
   const last=saved||projectExamples(project,room).at(-1);
   const p={name:project.name,user:project.group,icon:'#',color:'#e2e2fb'};
   rows.push({id,p,room,text:last?.text,time:saved?.time,who:last?.by==='Alex Lin'?'me':'them',kind:'Projects'});
 }
 const q=dmSearch.trim().toLowerCase();
 return rows.filter(({id,p,kind,room,text})=>
   (dmFilter==='All'||dmFilter==='Unread'&&state.unread[id]||kind===dmFilter)
   &&search112(p.name,p.user,text,kind,room&&'#'+room).includes(q)
 ).sort((a,b)=>Number(!!state.unread[b.id])-Number(!!state.unread[a.id]));
}
function dmResults(){
 const target=$('#dmThreads');if(!target)return;
 const rows=inboxRows(),grouped=dmFilter==='Projects';
 const lanes=grouped
   ?projectSamples.map(p=>[p.name,rows.filter(row=>row.p.name===p.name)])
   :['Pinned',...inboxLabels].map(label=>[label,rows.filter(row=>(state.pinned[row.id]?'Pinned':row.kind)===label)]);
 target.innerHTML=`<div class="dm-lanes">${lanes.filter(([,arr])=>arr.length).map(([label,arr])=>`<section class="dm-lane" aria-label="${label}"><div class="dm-lane-label"><span>${label==='Direct'?'Direct messages':label}</span><small>${arr.length}</small></div>${arr.map(({id,p,room,who,text,time})=>{
 const name=p.name+(room?' #'+room:'');
 const preview=(who==='me'?'You: ':'')+(text||'');
 return `<button class="dm-row" ${act('thread',id)} aria-current="${id===chatId}" aria-label="${esc(name)}${state.unread[id]?', unread':''}">
  ${ava(p)}<span class="dm-preview"><b>${grouped?'# '+esc(room):esc(p.name)}</b><small>${room&&!grouped?'<strong>#'+esc(room)+'</strong>'+(preview?' · ':''):''}${time?'<span data-user-text>'+esc(preview)+'</span>':esc(text||(grouped?'Open in Projects':room?'':'Start a conversation'))}</small></span>
  <span class="dm-meta">${room?'↗':state.pinned[id]?'Pinned':esc(time||'Today')}</span>${state.unread[id]?'<span class="dm-unread" aria-label="Unread"></span>':''}</button>`;
 }).join('')}</section>`).join('')||'<p class="empty">No matching conversations.</p>'}</div>`;
}

const dmDrafts=new Map();
document.addEventListener('input',e=>{
 if(e.target.matches('#chatForm input'))dmDrafts.set(chatId,e.target.value);
});
function messages(){
const p=contact(chatId), list=state.msgs[chatId]||[];
main.innerHTML=`<div class="dm ${mobileChat?"conversation-open":""} ${dmFilter==='Projects'?'dm-projects':''}"><section class="dm-list" aria-label="Inbox"><div class="dm-list-head"><div class="dm-between"><h1 tabindex="-1">Messages</h1><button class="dm-live" hidden ${act('live-channels')}>Live channels ↗</button>${miniIcon("New message","create","new-chat")}</div><label class="dm-search">${ico("search")}<input id="dmSearch" type="search" aria-label="Search messages" placeholder="Search messages" value="${esc(dmSearch)}"></label><div class="dm-tagbar">${["All","Unread",...inboxLabels].map(k=>`<button ${act("dm-filter",k)} aria-pressed="${dmFilter===k}">${k}</button>`).join("")}</div></div><div id="dmThreads" class="dm-scroller"></div></section>
<section class="dm-panel" aria-label="Conversation with ${esc(p.name)}"><header class="dm-head dm-between"><div class="dm-head-info">${miniIcon("Back to inbox","back","dm-back","","dm-back")}${ava(p)}<span><b>${esc(p.name)}</b><small>${p.type==="Club"?"Group chat":"Direct message"} · ${esc(p.user)}</small></span></div>${miniIcon("Conversation details","support","dm-details")}</header><div class="dm-body" role="log" aria-label="Conversation history"><div class="dm-contact">${ava(p)}<br><b>${esc(p.name)}</b><p>${esc(p.about)}</p>${p.id.startsWith('quad:')?'':'<button class="btn" '+act('person',p.id)+'>View profile</button>'}</div><div class="dm-date">${p.type==="Club"?"Campus group":"Direct message"}</div>${list.map(([who,t,quoted,timestamp],i)=>`<div class="dm-line ${who==="me"?"mine":""}">${who==="me"?"":ava(p)}<div class="dm-bubble" ${timestamp?"data-user-text":""}>${quoted?`<span class="dm-reply-quote">${esc(quoted)}</span>`:""}${esc(t)}</div>${miniIcon("Reply to message "+(i+1),"reply","dm-reply",i,"dm-reply")}<time class="dm-meta">${esc(timestamp||["16:20","16:21","16:24","16:25"][i%4])}</time></div>`).join("")||'<p class="dm-blank">Send your first message.</p>'}</div><div class="dm-composer">${replyQuote?`<div class="dm-quote-bar"><span><b>Replying to:</b> ${esc(replyQuote)}</span>${miniIcon("Cancel reply","close","cancel-reply")}</div>`:""}<form class="dm-compose" id="chatForm"><input name="text" maxlength="500" required aria-label="Message" placeholder="Message…"><button class="dm-send" type="submit">Send</button></form><p>Local demo · Messages stay on this device.</p></div></section></div>`;
syncLiveChannels();dmResults();$('#chatForm input').value=dmDrafts.get(chatId)||'';const body=$(".dm-body");body.scrollTop=body.scrollHeight;
}
function syncLiveChannels(){
 const link=$('.dm-live');
 if(link)link.hidden=!tabletApp||window.frameElement?.dataset.live!=='true';
}
function viewProject(project,room,task){
 const p=projectSamples.find(p=>p.id===project);
 if(!p)return;
 if(modal.open&&modal.querySelector('form')){info('Finish your project draft first.');return}
 projectViews.set(currentProject,projectView);
 currentProject=project;
 projectView=task?'tasks':'room:'+(prRooms(p).includes(room)?room:'general');
 if(screen==='projects')projectPage();else go('projects');
 if(task){
   const box=[...main.querySelectorAll('[data-pr-task]')].find(t=>t.dataset.prTask===task);
   box?.scrollIntoView({block:'center'});box?.focus({preventScroll:true});
 }
}
function useThread(raw){
 if(typeof raw!=='string')return;
 const id=conversationId(raw);
 if(id.startsWith('project:')){
   const [,project,room]=id.split(':');
   if(!projectSamples.some(p=>p.id===project&&prRooms(p).includes(room)))return;
   if(tabletApp)visit('projects',{project,room});
   else viewProject(project,room);
   return;
 }
 if(!people.some(p=>p.id===id)&&!Object.hasOwn(state.msgs,id)&&
   !(id.startsWith('quad:')&&oldContact(id.slice(id.startsWith('quad:dm-')?8:5))))return;
 if(tabletApp&&screen!=='messages'){visit('messages',{chatId:id});return}
 if(dmFilter==='Projects'){dmFilter='All';dmSearch=''}
 chatId=id;mobileChat=true;replyQuote='';
 state.unread[id]=false;state.msgs[id]??=[];persist();
 go('messages');
 if(matchMedia('(max-width:650px)').matches)$('#chatForm input')?.focus({preventScroll:true});
}
function chatPeople(){
 const recipients=[...people.filter(p=>p.id!=='makers'),...Object.keys(state.msgs).filter(id=>id.startsWith('quad:')).map(contact)];
 show('New message',`<p class="muted">Choose a person or a campus group.</p><div class="stack">${recipients.map(p=>`<button class="row" ${act('start-chat',p.id)}>${ava(p)}<span><b>${esc(p.name)}</b><br><small class="muted">${esc(p.type)}</small></span></button>`).join('')}</div>`);
}
function chatInfo(){const p=contact(chatId);show("Conversation details",`<div class="inline">${ava(p)}<div><b>${esc(p.name)}</b><br><small class="muted">${p.type==="Club"?"Group chat":"Direct message"}</small></div></div><button class="btn dm-details-pin" ${act("dm-pin")}>${state.pinned[chatId]?"Unpin chat":"Pin to inbox"}</button>`);}

const coverMap={
 walk:["g08",.86],map:["atlas",1.25],rally:["g15",1.12],light:["g07",1.18],motion:["g04",1.30],study:["library",.86],together:["g17",1.08],
 waterline:["pavilion",1.22],reflection:["g01",.87],entry:["g13",1.08],latewalk:["g16",.92],quietpath:["g20",1.29],workbench:["g11",1.11],morningrun:["g14",.89],between:["g02",1.12],silhouette:["g06",.85],reading:["g10",1.1],terrace:["g19",.92],sunset:["g05",1.14],
 orientation:["g09",1.15],research:["g12",.88],library:["library",1.18],sketch:["g18",.95],evening:["g05",1.07],practice:["g14",.94],photolab:["g10",.92],welcome:["g03",1.08],paths:["g02",.96],workshop:["g11",.92],clinic:["g12",1.12],rsvpclub:["g17",.87]};
const morePosts=[
["reflection","leah","Friends","Water Pavilion","The lake after class","I walked by at the last bit of sunset. The whole building looked like it was floating.",22],
["quietpath","kai","Friends","Campus lake","A quieter route to class","I’ve been taking the lake route when I need ten quiet minutes. What’s your favorite detour?",17],
["morningrun","leah","Friends","Sports Complex","First lap before breakfast","Starting slowly and trying to make this a habit. One lap is still a lap.",28],
["workbench","kai","Projects","Innovation Building","A better test for our campus game","We’re looking for one confusing spot in the walking route. If you’ve tried the demo, tell us where you stopped.",19],
["latewalk","leah","Friends","Residence Hall","Campus, after dark","The lights came on one floor at a time while I was walking back.",32],
["waterline","leah","Friends","Water Pavilion","Three views of the pavilion","This is the view I’d save for a friend visiting campus for the first time.",41],
["entry","kai","Friends","Water court","A new spot to sketch","The orange trees and water made this a better drawing spot than I expected.",21],
["between","leah","Friends","Campus paths","Places to sit between classes","This corner has shade and a good view. I’m collecting a few more suggestions.",15],
["terrace","kai","Friends","Campus terrace","Our group finally found a meeting spot","We wanted somewhere outdoors where everyone could sit around one table.",13],
["silhouette","kai","Projects","Campus garden","Testing warm light and cool shadows","I’m comparing two lighting setups for our scene. The darker one makes the shapes easier to read.",26],
["reading","leah","Friends","Campus study spaces","A slow afternoon with a book","I left my laptop closed for half an hour. It was the best part of the afternoon.",18],
["sunset","kai","Friends","Campus walkway","The light shifted in five minutes","Worth waiting on the path instead of heading straight inside.",23]];
const posts6=morePosts.map(([id,p,cat,place,title,body,likes])=>({id,p,cat,place,title,body,likes,when:"Demo post",img:coverMap[id][0]}));
for(const p of [...starter,...studentPosts]) if(coverMap[p.id])p.img=coverMap[p.id][0];
opportunities.push(
{id:"sketch",scope:"Personal",type:"Event",name:"Campus sketch meetup",host:"Student-hosted demo",when:"Saturday · 11:00 am",place:"Garden bridge",desc:"A relaxed outdoor sketch session."},
{id:"evening",scope:"Personal",type:"Group project",name:"Campus photo archive",host:"Student-hosted demo",when:"Thursday · 5:30 pm",place:"Water court",desc:"Help curate a collection of campus viewpoints."},
{id:"practice",scope:"Personal",type:"Event",name:"Easy laps with friends",host:"Student-hosted demo",when:"Sunday · 9:00 am",place:"Sports Complex",desc:"Walk or run at your own pace."},
{id:"photolab",scope:"Personal",type:"Group project",name:"Campus lighting study",host:"Student-hosted demo",when:"Tuesday · 5:00 pm",place:"Campus study spaces",desc:"Compare morning and evening reference angles for our project."},
{id:"rsvpclub",scope:"Personal",type:"Event",name:"Welcome-back garden walk",host:"Student-hosted demo",when:"Friday · 4:00 pm",place:"Garden bridge",desc:"Meet other students and walk through the garden."},
{id:"welcome",scope:"Official",type:"Event",name:"Residence welcome session",host:"Residence Life · Demo organizer",when:"Monday · 4:00 pm",place:"Residence Hall",desc:"A sample introduction for new residents."},
{id:"paths",scope:"Official",type:"Group project",name:"Accessible paths audit",host:"Campus Services · Demo organizer",when:"Tuesday · 3:30 pm",place:"Main Avenue",desc:"Reserve a place on a sample campus route review."},
{id:"workshop",scope:"Official",type:"Event",name:"Innovation studio open house",host:"Academic Programs · Demo organizer",when:"Wednesday · 2:30 pm",place:"Innovation Building",desc:"Tour the studio and see sample student work."},
{id:"clinic",scope:"Official",type:"Event",name:"New student services Q&A",host:"Student Affairs · Demo organizer",when:"Friday · 2:00 pm",place:"Academic Building",desc:"A sample drop-in introduction to campus resources."},
{id:"orientation2",scope:"Official",type:"Group project",name:"Campus tour volunteer signup",host:"Student Affairs · Demo organizer",when:"Saturday · 10:30 am",place:"South Gate",desc:"Reserve a sample shift supporting campus tours."}
);coverMap.orientation2=["g08",.9];
let homeSearch="",eventsSearch="";
const CN='Asia/Shanghai', DAY=86400000;
const dayKey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:CN,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const shifted=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+DAY*n).toISOString().slice(0,10);
const namedDay=(s,opt)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...opt}).format(new Date(s+'T00:00:00Z'));
const dayLabel=d=>namedDay(d,{weekday:'short',month:'short',day:'numeric'});
const timeLabel=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const today=dayKey(), dateFmt=(date,a,b)=>dayLabel(date)+' · '+timeLabel(a)+'–'+timeLabel(b);
const demoBase=/^\d{4}-\d\d-\d\d$/.test(state.demoBase||'')?state.demoBase:today;
state.demoBase=demoBase; state.agenda=state.agenda||{}; state.scheduleAdded=state.scheduleAdded||{};
const slotsByEvent={walk:[0,990,1065],rally:[0,1020,1110],map:[1,840,930],orientation:[0,600,660],research:[2,960,1050],library:[0,810,885],sketch:[-1,660,720],evening:[3,1050,1140],practice:[1,540,600],photolab:[4,1020,1080],rsvpclub:[5,960,1020],welcome:[1,960,1020],paths:[2,930,990],workshop:[1,870,960],clinic:[4,840,900],orientation2:[6,630,690]};
const bldOf={'Main Avenue':'tower','Sports Complex':'sports','Innovation Building':'innovation','South Gate':'gate','Academic Building':'academic','Library':'library','Garden bridge':'water','Water court':'water','Campus study spaces':'library','Residence Hall':'residence'};
for(const o of opportunities){
 const [offset,start,end]=slotsByEvent[o.id]||[7,720,780];
 Object.assign(o,{date:shifted(demoBase,offset),start,end,building:bldOf[o.place]||'tower'});
 o.when=dateFmt(o.date,start,end);
}
state.communityEvents=Array.isArray(state.communityEvents)?state.communityEvents:[];
opportunities.unshift(...state.communityEvents);
const needsAgendaSetup=!state.initialAgenda8;
if(needsAgendaSetup){
 state.initialAgenda8=true;
 if(!opportunities.some(o=>state.join[o.id])) {state.join.walk=true;state.join.orientation=true;}
 state.agenda['sample-1']={id:'sample-1',date:shifted(demoBase,-1),start:900,end:960,name:'Study group',place:'Library',savedAt:0};
 state.agenda['sample-2']={id:'sample-2',date:shifted(demoBase,1),start:660,end:720,name:'Project check-in',place:'Innovation Building',savedAt:0};
}
const entries=()=>[...opportunities.filter(o=>state.join[o.id]).map(o=>({...o,enrolled:true,savedAt:state.scheduleAdded[o.id]||0})),...Object.values(state.agenda)];
const conflicts=(candidate,items=[...entries(),...(schedule?.rooms()||[]),...(schedule?.records()||[])])=>items.filter(o=>o.id!==candidate.id&&o.date===candidate.date&&o.start<candidate.end&&candidate.start<o.end);
function conflictNotice(o){const clash=conflicts(o);return clash.length?`<p class="conflict-note" role="status"><b>Time conflict</b><br>${clash.map(x=>esc(x.name)+' · '+timeLabel(x.start)+'–'+timeLabel(x.end)).join('<br>')}</p>`:"";}
let agendaDate=today;
function agendaBody(){
 const all=entries(), items=all.filter(o=>o.date===agendaDate).sort((a,b)=>a.start-b.start||a.end-b.end||a.name.localeCompare(b.name));
 const latest=[...all.filter(x=>x.enrolled)].sort((a,b)=>b.savedAt-a.savedAt||a.date.localeCompare(b.date)||a.start-b.start)[0];
 const weekday=new Date(agendaDate+'T00:00:00Z').getUTCDay(), monday=shifted(agendaDate,-(weekday+6)%7);
 const days=Array.from({length:7},(_,i)=>shifted(monday,i)), weekTitle=namedDay(days[0],{month:'short',day:'numeric'})+' – '+namedDay(days[6],{month:'short',day:'numeric'});
 return `<div class="agenda-inner"><div class="agenda-head"><div class="c-section-label">Your week</div><div class="agenda-title"><h2>My timetable</h2><button class="btn primary" ${act('agenda-add')}>+ Add</button></div>
 <div class="week-title"><b>${esc(weekTitle)}</b><button class="btn today-mini" ${act('agenda-today')}>Today</button></div>
 <div class="week-strip" role="group" aria-label="Week of ${esc(dayLabel(monday))}">${days.map(d=>{const n=all.filter(o=>o.date===d).length;return `<button class="week-day ${d===today?'is-today':''}" ${act('agenda-date',d)} aria-pressed="${d===agendaDate}" aria-label="${esc(dayLabel(d)+(d===today?', today':'')+', '+n+' scheduled')}" title="${esc(dayLabel(d))}"><span>${namedDay(d,{weekday:'short'})}</span><b>${Number(d.slice(-2))}</b><i class="${n?'has-entry':''}"></i></button>`}).join('')}</div></div>
 <div class="agenda-day-panel"><button class="agenda-step" ${act('agenda-day','-1')} aria-label="Previous day, ${esc(dayLabel(shifted(agendaDate,-1)))}"><span aria-hidden="true">↑</span> Previous day</button>
 <h3 id="agendaDayLabel" aria-live="polite">${esc(dayLabel(agendaDate))}${agendaDate===today?' <small>Today</small>':''}</h3>
 ${items.length?`<ul class="daily-entries">${items.map(o=>{const c=conflicts(o,items).length;return `<li><button class="daily-entry ${o.enrolled?"is-enrolled":""} ${c?'has-conflict':''}" ${act(o.enrolled?'event-detail':'agenda-edit',o.id)}><span class="daily-name"><b>${esc(o.name)}</b><small>${o.enrolled?'Enrolled':esc(o.place||'Personal')}${c?' · Time conflict':''}</small></span><span class="daily-time">${timeLabel(o.start)}–${timeLabel(o.end)}</span></button></li>`;}).join('')}</ul>`:'<p class="daily-empty">Nothing scheduled.</p>'}
 <button class="agenda-step" ${act('agenda-day','1')} aria-label="Next day, ${esc(dayLabel(shifted(agendaDate,1)))}"><span aria-hidden="true">↓</span> Next day</button></div>
 ${latest?`<div class="agenda-latest"><span>Latest enrolled</span><b title="${esc(latest.name)}">${esc(latest.name)}</b></div>`:''}
 <div class="agenda-footer">China time · Saved on this device</div></div>`;
}
function agendaJump(date){
 agendaDate=date;
 const agenda=$('.agenda');if(!agenda)return;
 const active=document.activeElement;
 const focus=agenda.contains(active)?[active.dataset.action,active.dataset.id]:null;
 agenda.innerHTML=agendaBody();measureAgenda();
 if(focus?.[0]){
  const target=[...agenda.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focus[0]&&el.dataset.id===focus[1]);
  if(target)target.focus({preventScroll:true});
 }
}
let agendaObserver=null;
function measureAgenda(){const panel=$('.agenda');if(panel)panel.classList.toggle('agenda-tall',panel.offsetHeight>window.innerHeight-96);}
function agendaMount(){agendaObserver?.disconnect();const panel=$('.agenda');if(!panel)return;measureAgenda();agendaObserver=new ResizeObserver(measureAgenda);agendaObserver.observe(panel);}
window.addEventListener('resize',measureAgenda,{passive:true});

const readTime=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
function scheduleForm(id=''){
 const o=state.agenda[id];show(o?'Edit schedule item':'Add to my timetable',`<form id="agendaForm" data-id="${esc(id)}" class="stack"><label>Event name<input class="field" name="name" maxlength="90" required value="${esc(o?.name||'')}"></label><label>Day<input class="field" name="date" type="date" required value="${esc(o?.date||agendaDate)}"></label><div class="clock-pair"><label>Starts<input class="field" name="start" type="time" required value="${timeLabel(o?.start??900)}"></label><label>Ends<input class="field" name="end" type="time" required value="${timeLabel(o?.end??960)}"></label></div><label>Location (optional)<input class="field" name="place" maxlength="80" value="${esc(o?.place||'')}"></label><div id="agendaWarning" aria-live="polite"></div><div class="inline"><button class="btn primary" id="agendaSave">Save to timetable</button>${o?`<button class="btn" type="button" ${act('agenda-remove',id)}>Remove</button>`:''}</div></form>`);
 const f=$('#agendaForm'); const check=()=>{const d=new FormData(f), start=readTime(String(d.get('start'))),end=readTime(String(d.get('end')));const x={id,date:String(d.get('date')),start,end};const invalid=f.elements.start.value!==''&&f.elements.end.value!==''&&end<=start;$('#agendaWarning').innerHTML=invalid?'<p class="conflict-note">End time must be after start time.</p>':conflictNotice(x);$('#agendaSave').disabled=invalid;$('#agendaSave').textContent=conflicts(x).length?'Save despite conflict':'Save to timetable';}; f.addEventListener('input',check);check();
}
function saveAgenda(f){const d=new FormData(f),name=String(d.get('name')).trim(),date=String(d.get('date')),start=readTime(String(d.get('start'))),end=readTime(String(d.get('end')));if(!name||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return;
 const id=f.dataset.id||'custom-'+Date.now().toString(36);state.agenda[id]={id,name,date,start,end,place:String(d.get('place')).trim(),savedAt:Date.now()}; const has=conflicts(state.agenda[id]).length;persist();modal.close();agendaDate=date;if(screen==='calendar'){calendar();schedule.refresh()}else go('events');info(has?'Saved with a time conflict.':'Added to your timetable.');
}

// The renderer only needs a list of footprint volumes and named anchors.
// A production campus renderer can keep these IDs and replace this scene.
const campusMesh=window.campusMesh;
const campusBuildings=[
 {id:'gate',name:'South Gate',tag:'ARRIVAL',x:39.28,z:53.43,w:6.11,d:3.05,h:0.70,nx:0,ny:0,desc:'Meet by the south entrance before heading up Main Avenue.'},
 {id:'academic',name:'Academic Building',tag:'LEARNING',x:-28.99,z:-1.68,w:20.68,d:25.61,h:5.03,nx:-13,ny:-7,desc:'A campus landmark for classes, showcases, and student programs.'},
 {id:'tower',name:'Main Avenue',tag:'CAMPUS SPINE',x:39.28,z:33.33,w:2.82,d:3.05,h:6.53,nx:7,ny:0,desc:'The central pedestrian route connects the south entrance, academic spaces, and the lakeside.'},
 {id:'innovation',name:'Innovation Building',tag:'PROJECTS',x:-30.54,z:31.10,w:26.79,d:8.93,h:5.29,nx:10,ny:-11,desc:'Find student projects, studio demos, and maker meetups here.'},
 {id:'library',name:'Library',tag:'STUDY',x:19.00,z:12.18,w:19.97,d:11.51,h:6.06,nx:-12,ny:-11,desc:'A place to study, meet a group, or join a research workshop.'},
 {id:'water',name:'Water Pavilion',tag:'LAKESIDE',x:-46.80,z:-4.44,w:5.40,d:3.52,h:1.46,nx:12,ny:-11,desc:'A lakeside landmark near the garden paths and bridge.'},
 {id:'sports',name:'Sports Complex',tag:'RECREATION',x:71.22,z:-5.91,w:34.78,d:11.51,h:6.23,nx:-5,ny:-8,desc:'Meet for recreational sports and student-led practice sessions.'},
 {id:'residence',name:'Residence Hall',tag:'STUDENT LIFE',x:-49.81,z:-28.54,w:29.38,d:11.04,h:2.82,nx:5,ny:-12,desc:'Find residence programs and student meetups in the campus neighborhood.'}
];
const fromId=id=>campusBuildings.find(b=>b.id===id);
const buildingEvents=b=>opportunities.filter(o=>o.building===b.id&&o.date>=today).sort((a,c)=>a.date.localeCompare(c.date)||a.start-c.start);
let releaseMap=null,dragPreview=null,selectedBuilding='',placing=false,viewport={x:0,z:0,zoom:1},mapRender=null,mapControls=null;
const miniPos=(x,z)=>[50+x*.475,45+z*.65];
function miniSvg(){const p=state.avatarAtV11,xy=p?miniPos(p.x,p.z):[0,0];return `<svg viewBox="0 0 100 90" aria-hidden="true"><image width="100" height="90" href="data:image/webp;base64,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"/>${p?`<circle cx="${xy[0]}" cy="${xy[1]}" r="3" fill="#ee8047" stroke="white"/>`:''}<text x="91" y="12" text-anchor="middle" fill="#335a70" font-size="8" font-weight="700">N</text></svg>`;}
function campusContext(){
 const node=$('#campusContext');if(!node)return;
 const b=fromId(selectedBuilding);
 node.hidden=!b;
 if(!b){node.innerHTML='';return}
 const picks=buildingEvents(b).slice(0,4);
 node.innerHTML=`<div class="map-detail-head"><div><div class="map-overline">${esc(b.tag)}</div><h2>${esc(b.name)}</h2></div><button class="map-icon" ${act('map-dismiss')} aria-label="Close building activities">×</button></div>
 ${integrated&&Object.hasOwn(campusTargets,b.id)?`<div class="native-links"><a class="btn primary" data-campus-place="${esc(b.id)}" href="${esc(campusLink(b.id))}">${b.id==='tower'?'Tower viewpoint':'View in 3D'} ↗</a>${b.id==='academic'?`<a class="btn" data-ab-visit href="${esc(campusLink('',true))}">Tour AB · 3 floors</a>`:''}</div>`:''}
 <div class="map-detail-list">${picks.map(o=>`<button ${act('event-detail',o.id)}><span class="map-event-dot" aria-hidden="true"></span><span><b>${esc(o.name)}</b><small>${esc(dayLabel(o.date))} · ${timeLabel(o.start)}</small></span><span aria-hidden="true">›</span></button>`).join('')||'<p>No upcoming activities at this building.</p>'}</div>
 ${picks.length?'<div class="map-detail-note">Upcoming activities · Demo listings</div>':''}`;
}
function closeMapActivity(refocus=false){
 const id=selectedBuilding;selectedBuilding='';campusContext();if(mapRender)mapRender();
 if(refocus)($('#pin-'+id)||$('#campusCanvas'))?.focus({preventScroll:true});
}
function campusHome(){
 releaseMap?.();
 main.innerHTML=`<section class="map-stage campus-worldview" id="mapStage" aria-label="DKU campus map">
 <canvas id="campusCanvas" aria-label="Interactive 3D map of Duke Kunshan University"></canvas>
 <div class="map-overlay" id="mapPins">${campusBuildings.map((b,i)=>{const n=buildingEvents(b).length;return n?`<button class="map-pin activity-bubble" style="--pop-delay:${i*38}ms" id="pin-${b.id}" title="${esc(b.name)}" aria-controls="campusContext" aria-expanded="false" aria-label="${esc(b.name+', '+n+' upcoming demo '+(n===1?'activity':'activities'))}" ${act('map-building',b.id)}><span class="map-bubble-leading" aria-hidden="true">${ico('events')}</span><span class="map-bubble-name">${esc(b.name)}</span><i>${n}</i></button>`:''}).join('')}</div>
 <div class="map-hud"><div class="map-floating-title"><h1 tabindex="-1">Campus map</h1><div class="way-map-legend"><span></span> Buildings with activities</div></div><div class="map-controls" role="group" aria-label="Map view controls"><button class="map-icon" aria-label="Zoom out" ${act('map-zoom','-1')}>−</button><button class="map-icon" aria-label="Zoom in" ${act('map-zoom','1')}>+</button><button class="map-icon" ${act('map-reset')}>Reset view</button></div></div>
 <section class="map-detail-panel" id="campusContext" aria-label="Selected building activities" aria-live="polite" hidden></section>
 <button class="mini-map" id="miniMap" aria-label="Mini map, return to full campus" ${act('map-reset')}>${miniSvg()}<span>Campus overview</span></button>
 <span class="avatar-drop-ring" aria-hidden="true" hidden></span><div class="map-character-dock"><button class="map-pill map-avatar" id="mapAvatar" draggable="false" aria-pressed="false" ${act('map-place')}><span class="avatar-dot">${esc(me.icon)}</span><span>Place character<small>Drag onto campus or click to place</small></span></button><div class="map-pill map-key" id="mapHint" role="status"><span>Drag to pan</span> · Select an activity bubble</div></div></section>`;
 campusContext();mountCampus();
}


function mountCampus(){
 const canvas=$('#campusCanvas'),stage=$('#mapStage'),ctx=canvas.getContext('2d'),pins=campusBuildings.map(b=>$('#pin-'+b.id));
 let W=0,H=0,center={...viewport}, frame=0, drag=null,moved=false,scale=1;
 const theta=.18,c=Math.cos(theta),s=Math.sin(theta), tilt=.64;
 function project(x,z,y=0){const u=x-center.x,v=z-center.z;return [W*.5+(u*c-v*s)*scale,H*.50+((u*s+v*c)*tilt-y*.86)*scale]}
 function unproject(x,y){const u=(x-W*.5)/scale,v=(y-H*.50)/scale/tilt;return {x:center.x+u*c+v*s,z:center.z-u*s+v*c}}
 const {pts,inds,colors,palette}=campusMesh;
 const vertices=Array.from({length:pts.length/3},(_,i)=>pts.slice(i*3,i*3+3));

 const raisedFootprints=[];
 for(let j=0;j<inds.length;j+=3){
  const v=[vertices[inds[j]],vertices[inds[j+1]],vertices[inds[j+2]]];
  if(Math.min(...v.map(q=>q[1]))<.72)continue;
  const xx=v.map(q=>q[0]), zz=v.map(q=>q[2]);
  const area=(xx[1]-xx[0])*(zz[2]-zz[0])-(xx[2]-xx[0])*(zz[1]-zz[0]);
  if(Math.abs(area)<.06)continue;
  raisedFootprints.push([Math.min(...xx),Math.max(...xx),Math.min(...zz),Math.max(...zz),v.map(q=>[q[0],q[2]])]);
 }
 // Pan and zoom don't change the camera angle. Compute the projected bounds
 // once and keep the entire mesh available for exact native-density redraws.
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const [x,y,z] of vertices){
   const u=x*c-z*s,v=(x*s+z*c)*tilt-y*.86;
   left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
 }
 const projected=new Float32Array(vertices.length*2);
 const faces=Array.from({length:colors.length},(_,i)=>{
 const a=inds[i*3],b=inds[i*3+1],k=inds[i*3+2],A=vertices[a],B=vertices[b],C=vertices[k],x=(A[0]+B[0]+C[0])/3,y=(A[1]+B[1]+C[1])/3,z=(A[2]+B[2]+C[2])/3;
 // Ground layers use elevation order; raised faces use camera-space depth.
 const key=Math.max(A[1],B[1],C[1])<.19?-1000+y*130:x*s+z*c+y*.64;
 return [a,b,k,palette[colors[i]],key];
 }).sort((a,b)=>a[4]-b[4]);
 function paintMesh(ctx,clip){
 for(let i=0;i<vertices.length;i++){
  const [x,y,z]=vertices[i],u=x-center.x,v=z-center.z;
  projected[i*2]=W*.5+(u*c-v*s)*scale;projected[i*2+1]=H*.50+((u*s+v*c)*tilt-y*.86)*scale;
 }
 ctx.lineWidth=.46;
 for(const [j,k,l,col] of faces){
  const a=j*2,b=k*2,d=l*2,x=projected[a],y=projected[a+1],X=projected[b],Y=projected[b+1],u=projected[d],v=projected[d+1];
  if(clip&&(Math.max(x,X,u)<-3||Math.min(x,X,u)>W+3||Math.max(y,Y,v)<-3||Math.min(y,Y,v)>H+3))continue;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineTo(u,v);ctx.closePath();ctx.fillStyle=col;ctx.fill();
  ctx.strokeStyle=col;ctx.stroke();
 }
 }
 // Keep one transparent map layer up to 16 MiB. The grid, avatar and pins
 // stay live. While zooming, reuse the previous layer and redraw at the
 // exact target scale on settle. Huge displays fall back to the vector path.
 let layer=null;
 function releaseLayer(){
  if(!layer)return;
  layer.canvas.width=0;layer.canvas.height=0;layer=null;
 }
 function landscape(D,moving){
  const pixelScale=scale*D;
  const originX=D*W*.5-(center.x*c-center.z*s)*pixelScale;
  const originY=D*H*.5-(center.x*s+center.z*c)*tilt*pixelScale;
  if(layer&&layer.ctx.isContextLost?.())releaseLayer();
  if(!layer||(!moving&&(layer.pixelScale!==pixelScale||layer.dpr!==D))){
   const pad=2,px=Math.floor(originX+left*pixelScale)-pad,py=Math.floor(originY+top*pixelScale)-pad;
   const width=Math.ceil((right-left)*pixelScale)+2*pad+1;
   const height=Math.ceil((bottom-top)*pixelScale)+2*pad+1;
   if(width*height>4194304||width>8192||height>8192){
    paintMesh(ctx,true);
    return;
   }
   releaseLayer();
   const bitmap=document.createElement('canvas');
   bitmap.width=width;bitmap.height=height;
   const surface=bitmap.getContext('2d');
   if(!surface){paintMesh(ctx,true);return;}
   surface.setTransform(D,0,0,D,-px,-py);
   paintMesh(surface,false);
   layer={canvas:bitmap,ctx:surface,pixelScale,dpr:D,dx:originX-px,dy:originY-py};
  }
  const ratio=pixelScale/layer.pixelScale;
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  // Whole-pixel panning avoids filtering textural edges at a stable zoom.
  ctx.drawImage(layer.canvas,Math.round(originX-layer.dx*ratio),Math.round(originY-layer.dy*ratio),
    layer.canvas.width*ratio,layer.canvas.height*ratio);
  ctx.restore();
 }
 function draw(moving=false){
 if(!canvas.isConnected||window.frameElement?.inert)return;
 const rect=canvas.getBoundingClientRect(),D=Math.min(devicePixelRatio,2);W=rect.width;H=rect.height;if(!W||!H)return;
 if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);}
 ctx.setTransform(D,0,0,D,0,0);
 scale=Math.min(W/(W<540?222:221),H/105)*center.zoom;
 const g=ctx.createLinearGradient(0,0,W,H);const skin=getComputedStyle(document.documentElement);g.addColorStop(0,skin.getPropertyValue('--dku-map-paper').trim()||skin.getPropertyValue('--skin-soft').trim()||'#eff5ee');g.addColorStop(1,skin.getPropertyValue('--dku-map-wash').trim()||skin.getPropertyValue('--skin-line').trim()||'#cce2e6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.strokeStyle='#29534411';ctx.lineWidth=1;ctx.beginPath();
 for(let x=0;x<W;x+=48){ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,H);}
 for(let y=0;y<H;y+=48){ctx.moveTo(0,y+.5);ctx.lineTo(W,y+.5);}
 ctx.stroke();ctx.restore();

 landscape(D,moving);
 ctx.lineWidth=.46;
 if(state.avatarAtV11){const p=state.avatarAtV11,[x,y]=project(p.x,p.z);ctx.beginPath();ctx.ellipse(x,y,6,3,0,0,Math.PI*2);ctx.fillStyle='#19417b55';ctx.fill();ctx.fillStyle='#e77c45';ctx.fillRect(x-4,y-13,8,12);ctx.beginPath();ctx.arc(x,y-17,5,0,Math.PI*2);ctx.fillStyle='#fff0cf';ctx.fill();ctx.strokeStyle='#384f68';ctx.stroke();}
 if(dragPreview){const [x,y]=project(dragPreview.x,dragPreview.z);ctx.save();ctx.strokeStyle=dragPreview.ok?'#006f3f':'#a93131';ctx.fillStyle=dragPreview.ok?'#cef1d4b5':'#ffd6d6bf';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,15,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 // Batch the dimensions before moving any pin. Interleaving offsets and
 // style changes forced a layout pass for each successive building.
 const sizes=pins.map(p=>p&&[p.offsetWidth||86,p.offsetHeight||22]);
 const placed=[];
 campusBuildings.map((b,i)=>[b,i]).sort(([a],[b])=>Number(b.id===selectedBuilding)-Number(a.id===selectedBuilding)).forEach(([b,i])=>{
  const [x,y]=project(b.x,b.z,b.h+2.5),p=pins[i];if(!p)return;const [w,h]=sizes[i];

  p.setAttribute('aria-expanded',String(selectedBuilding===b.id));
  if(x<14||x>W-14||y<36||y>H-16){p.style.visibility='hidden';return;}
  const sx=Math.max(w/2+4,Math.min(W-w/2-4,x+b.nx));let sy=y+b.ny;
  for(let n=0;n<5;n++){
   const prior=placed.find(r=>Math.abs(sx-r.x)<(w+r.w)/2+5&&sy>r.y-r.h-4&&sy-h<r.y+4);
   if(!prior)break;
   sy=prior.y-prior.h-5;
  }
  sy=Math.max(82,sy);p.style.visibility='visible';p.style.left=sx+'px';p.style.top=sy+'px';
  p.style.setProperty('--pin-lead',Math.max(8,Math.round(y-sy+9))+'px');placed.push({x:sx,y:sy,w,h});
 });
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function animate(){
  frame=0;
  if(!canvas.isConnected||window.frameElement?.inert)return;
  let change=0;
  if(drag||reduced.matches)center={...viewport};
  else for(const k of ['x','z','zoom']){
   const d=viewport[k]-center[k];
   change+=Math.abs(d);center[k]+=Math.abs(d)<.008?d:d*.20;
  }
  const moving=change>.025;
  if(!moving)center={...viewport};
  draw(moving||!!drag);
  if(moving)frame=requestAnimationFrame(animate);
 }
 mapRender=()=>{if(!frame&&!window.frameElement?.inert)frame=requestAnimationFrame(animate);};
 function pointerPosition(e){const r=canvas.getBoundingClientRect(),raw=unproject(e.clientX-r.left,e.clientY-r.top);
 const outside=Math.abs(raw.x)>94||Math.abs(raw.z)>60;
 const occupied=campusBuildings.some(b=>Math.abs(raw.x-b.x)<b.w/2&&Math.abs(raw.z-b.z)<b.d/2)||raisedFootprints.some(f=>raw.x>=f[0]&&raw.x<=f[1]&&raw.z>=f[2]&&raw.z<=f[3]&&inside(raw.x,raw.z,f[4]));
 return {...raw,ok:!outside&&!occupied,outside};}
 mapControls={place:(e)=>{const raw=pointerPosition(e);dragPreview=null;draw();
 if(!raw.ok){info(raw.outside?'Drop your character inside the campus grounds.':'Choose an open path or lawn.');return;}
 storeAvatar({x:raw.x,z:raw.z});}};
 function suspendMap(){
   cancelAnimationFrame(frame);frame=0;drag=null;
   releaseLayer();
 }
 const ro=new ResizeObserver(()=>{
   if(!canvas.isConnected){ro.disconnect();return;}
   mapRender();
 });
 releaseMap=()=>{
   ro.disconnect();suspendMap();
   window.removeEventListener('tablet-pause',suspendMap);
   releaseMap=mapRender=mapControls=null;
 };
 window.addEventListener('tablet-pause',suspendMap);
 ro.observe(canvas);
 draw();
 const avatar=$('#mapAvatar');
 let avatarDrag=null, suppressAvatarClick=false;
 const preview=stage.querySelector('.avatar-drop-ring');
 function clearAvatarDrag(){avatarDrag=null;preview.hidden=true;stage.classList.remove('avatar-dragging');}
 avatar.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;
 avatarDrag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};avatar.setPointerCapture(e.pointerId);});
 avatar.addEventListener('pointermove',e=>{if(avatarDrag?.id!==e.pointerId)return;
 if(!avatarDrag.moved&&Math.hypot(e.clientX-avatarDrag.x,e.clientY-avatarDrag.y)<7)return;
 avatarDrag.moved=true;stage.classList.add('avatar-dragging');
 const raw=pointerPosition(e), r=stage.getBoundingClientRect();
 preview.hidden=false;preview.style.left=(e.clientX-r.left)+'px';preview.style.top=(e.clientY-r.top)+'px';preview.dataset.status=raw.ok?'valid':'invalid';});
 avatar.addEventListener('pointerup',e=>{if(avatarDrag?.id!==e.pointerId)return;
 const place=avatarDrag.moved;clearAvatarDrag();if(!place)return;
 suppressAvatarClick=true;setTimeout(()=>{suppressAvatarClick=false;},300);mapControls.place(e);});
 avatar.addEventListener('pointercancel',clearAvatarDrag);
 avatar.addEventListener('lostpointercapture',clearAvatarDrag);
 avatar.addEventListener('click',e=>{if(suppressAvatarClick){e.preventDefault();e.stopImmediatePropagation();suppressAvatarClick=false;}},true);
 canvas.addEventListener('pointerdown',e=>{moved=false;if(e.button!==0||placing)return;drag={x:e.clientX,y:e.clientY,ox:viewport.x,oz:viewport.z};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;moved=true;const u=(drag.x-e.clientX)/scale,v=(drag.y-e.clientY)/scale/tilt;viewport.x=Math.max(-95,Math.min(95,drag.ox+u*c+v*s));viewport.z=Math.max(-120,Math.min(120,drag.oz-u*s+v*c));center={...viewport};mapRender();});
 for(const kind of ['pointerup','pointercancel'])canvas.addEventListener(kind,()=>{drag=null;if(moved)mapRender();});
 function inside(x,y,pts){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[c,d]=pts[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;}
 canvas.addEventListener('click',e=>{if(placing){mapControls.place(e);return}if(moved)return;
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const ordered=[...campusBuildings].sort((a,b)=>(b.x-a.x)*s+(b.z-a.z)*c);
 const b=ordered.find(b=>{const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,h=b.h+(['sports','residence','water'].includes(b.id)?0:2);
 const faces=[[[x0,z0,h],[x1,z0,h],[x1,z1,h],[x0,z1,h]],[[x0,z1,0],[x1,z1,0],[x1,z1,h],[x0,z1,h]],[[x1,z0,0],[x1,z1,0],[x1,z1,h],[x1,z0,h]]];return faces.some(q=>inside(x,y,q.map(([xx,zz,yy])=>project(xx,zz,yy))));});
 if(b)mapSelect(b.id);
 });canvas.tabIndex=0;
 canvas.addEventListener('keydown',e=>{if(e.key==='Escape'){if(placing)mapPlace(false);else closeMapActivity();return}if(placing&&['Enter',' '].includes(e.key)){e.preventDefault();const b=fromId(selectedBuilding);storeAvatar({x:b?.x??0,z:b?b.z+b.d/2+3:38});}});
}
function storeAvatar(p){state.avatarAtV11=p;persist();mapPlace(false);$('#miniMap').innerHTML=miniSvg();mapRender();info('Character placed on the campus map.');}
function mapPlace(on){placing=on;const stage=$('#mapStage');stage.classList.toggle('placing',on);$('#mapAvatar').setAttribute('aria-pressed',String(on));$('#mapHint').textContent=on?'Choose an open spot on campus. Keyboard: focus map, then Enter.':'Drag to pan · Select an activity bubble';if(on)$('#campusCanvas').focus({preventScroll:true});}
function mapSelect(id){
 const b=fromId(id);if(!b)return;selectedBuilding=id;campusContext();$('#miniMap').innerHTML=miniSvg();mapRender();
}
function mapReset(){selectedBuilding='';viewport={x:0,z:0,zoom:1};mapPlace(false);campusContext();$('#miniMap').innerHTML=miniSvg();mapRender();}

function searchBar(){const el=$("#globalSearch");el.value=screen==="home"?"":screen==="events"?eventsSearch:query;el.placeholder=screen==="events"?"Search events":screen==="search"?(filterExplore==="Posts"?"Search all posts":"Search "+filterExplore.toLowerCase()):"Search campus notes";}
function denseTabs(keys,current,key){return `<div class="dense-tabs" aria-label="Categories">${keys.map(x=>`<button class="chip ${x===current?"active":""}" ${act(key,x)} aria-pressed="${x===current}">${x}</button>`).join("")}</div>`;}
function compactCalendar(){return `<details class="calendar-compact"><summary>${ico("events")} Campus calendar</summary><div class="box"><strong>Coming up</strong>${opportunities.filter(o=>o.type==="Event").slice(0,2).map(o=>`<button class="row" ${act("event-detail",o.id)}><span><b>${esc(o.name)}</b><br><small class="muted">${esc(o.when)} · ${esc(o.place)}</small></span></button>`).join("")}</div></details>`;}
function stream(items,tile,empty){return items.length?items.map(p=>`<div class="mcell">${tile(p)}</div>`).join(""):`<p class="empty">${esc(empty)}</p>`;}
let queuedCards=false;
function queueCards(){
 if(queuedCards||window.frameElement?.inert||!document.querySelector('.mcell'))return;
 queuedCards=true;
 requestAnimationFrame(()=>{
  queuedCards=false;
  if(window.frameElement?.inert)return;
  const measurements=Array.from(document.querySelectorAll('.mcell'),cell=>{
   const height=cell.firstElementChild?.getBoundingClientRect().height;
   const gap=parseFloat(getComputedStyle(cell).getPropertyValue('--row-space'))||12;
   return [cell,height?'span '+Math.ceil((height+gap)/4):''];
  });
  for(const [cell,span] of measurements)if(span&&cell.style.gridRowEnd!==span)cell.style.gridRowEnd=span;
 });
}
window.addEventListener("resize",queueCards);
function home(){placing=false;campusHome();}
function feed(){}
const projectSamples=[
 {id:'mapping',name:'Campus Mapping Lab',group:'DKU Makers',chat:'makers',intro:'Build a student guide to study spaces and accessible routes.',members:['Alex Lin','Kai Zhang','Leah Chen'],tasks:[['survey','Check the library study spots','Alex Lin',1],['pins','Review the first map pins','Kai Zhang',2],['walk','Walk the proposed accessible route','Leah Chen',3],['review','Review the draft guide','Everyone',5]]},
 {id:'photos',name:'Campus Photo Archive',group:'DKU Photo Society',chat:'photo',intro:'Collect and organize photos from around campus.',members:['Alex Lin','Leah Chen'],tasks:[['select','Choose five campus photos','Leah Chen',1],['captions','Write location captions','Alex Lin',2],['share','Review the draft gallery','Everyone',4]]}
];
let currentProject='mapping', projectView='tasks';
state.projectDone=state.projectDone||{};
state.workspaces=state.workspaces||{};
const projectNow=()=>projectSamples.find(p=>p.id===currentProject)||projectSamples[0];
const prData=(p=projectNow())=>state.workspaces[p.id]??={assign:{},tasks:[],rooms:[],posts:{},files:[]};
// Retire the old on-device conversation store without touching live Journal
// sessions. The import marker and histories are saved together, never in a
// second write. We keep the old keys as a backup if storage is unavailable.
function importConversations(){
 if(state.conversationsImported)return;
 const read=key=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
 const quad=read('quad-channels-v1'),runway=read('dku-runway-v1');
 const threads=new Map();
 function add(raw,entry){
   const id=conversationId(raw);
   if(!threads.has(id))threads.set(id,[]);
   threads.get(id).push(entry);
 }
 const eventNames=new Map([['lib','Prototype playtest'],['gym','Friday Rally Club'],['water','Sketch by the water'],['community','Calculus sprint']]);
 for(const [key,log] of Object.entries(runway.messages||{})){
   const event=eventNames.get(key);
   if(!Array.isArray(log)||!event&&!oldContact(key))continue;
   for(const text of log)if(typeof text==='string')add(event?'quad:events':'dm-'+key,['me',event?event+' · '+text:text,'','Earlier']);
 }
 for(const [room,log] of Object.entries(quad.log||{})){
   if(!/^[a-z0-9-]+$/.test(room)||!Array.isArray(log))continue;
   const replies=new Map(log.filter(m=>m?.id&&typeof m.body==='string').map(m=>[m.id,m.body]));
   for(const m of log)if(typeof m?.body==='string'){
     add('quad:'+room,[m.student==='me'?'me':'them',m.body,replies.get(m.reply)||'',m.time||'Earlier']);
   }
   if(room.startsWith('dm-')&&quad.unreadDM?.[room.slice(3)]>0&&log.length)state.unread['quad:'+room]=true;
 }
 // 'makers' was a second copy of the Mapping project discussion.
 if(Array.isArray(state.msgs.makers))for(const m of state.msgs.makers){
   if(Array.isArray(m)&&typeof m[1]==='string')add('makers',m);
 }
 delete state.msgs.makers;
 for(const flags of [state.pinned,state.unread])if(Object.hasOwn(flags,'makers')){
   flags[projectKey('mapping')]=!!flags.makers;
   delete flags.makers;
 }
 for(const [id,log] of threads){
   if(id.startsWith('project:')){
     const project=id.split(':')[1],w=prData({id:project});
     const posts=log.map(([who,text,quote,time])=>({by:who==='me'?'Alex Lin':project==='mapping'?'DKU Makers':'Member',text,quote,time:time||'Earlier'}));
     w.posts.general=[...posts,...(w.posts.general||[])];
   }else state.msgs[id]=[...log,...(state.msgs[id]||[])];
 }
 state.conversationsImported=true;
 return true;
}
if(importConversations()||needsAgendaSetup)persist();
// Old projects only need a workspace if this browser has their history.
for(const [id,name] of [['rocket','Rocket Builder'],['sound','Sound Archive']]){
 if(state.workspaces[id])projectSamples.push({id,name,group:'Saved on device',intro:'',members:['Alex Lin'],tasks:[],imported:true});
}
const prRooms=p=>['general','planning',...(p.imported?[]:[p.id==='mapping'?'field-notes':'photo-review']),...prData(p).rooms];
const prTasks=p=>[...p.tasks.map(([id,title,owner,days])=>({id,title,owner,due:shifted(demoBase,days)})),...prData(p).tasks].map(t=>({...t,owner:prData(p).assign[t.id]??t.owner,done:!!state.projectDone[p.id+'-'+t.id]}));
const prOwner=n=>n==='Alex Lin'?profileName(me):n;
const prPerson=n=>n==='Alex Lin'?me:allPeople.find(x=>x.name===n)||{name:n,icon:n.split(' ').map(v=>v[0]).slice(0,2).join(''),color:'#dbe9f6'};
const prDate=d=>d?new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z')):'No due date';
function prOptions(p,selected='Alex Lin'){return [...p.members,'Everyone','Unassigned'].map(n=>`<option value="${esc(n)}" ${selected===n?'selected':''}>${esc(prOwner(n))}</option>`).join('')}
function prFilesDb(mode,op){
 return new Promise((ok,fail)=>{const req=indexedDB.open('dku-project-file-library',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('files');
 req.onerror=()=>fail(req.error);req.onblocked=()=>fail(Error('Close other DKU tabs, then try again.'));
 req.onsuccess=()=>{const db=req.result;try{const tx=db.transaction('files',mode),result=op(tx.objectStore('files'));tx.oncomplete=()=>{db.close();ok(result.result)};tx.onabort=()=>{db.close();fail(tx.error||Error('File operation failed.'))}}catch(e){db.close();fail(e)}}
 })
}
function projectExamples(p,room){
 if(p.imported)return [];
 if(room==='planning')return [{by:p.members[1],time:'9:25 AM',text:'Use this room for deadlines and decisions. The task list is in the sidebar.'}];
 if(room!=='general')return [];
 const map=p.id==='mapping';
 return [
   {by:p.members[1],time:'9:15 AM',text:map?'I’ve marked the first few quiet study spots. Can someone double-check the library pins?':'Let’s group the photos by building so we can find them later.'},
   {by:'Alex Lin',time:'9:24 AM',text:map?'I’ll check the library after class and add notes to the task.':'I’ll start the captions today. Drop any building names in photo-review.'},
   {by:p.members.at(-1),time:'9:31 AM',text:map?'Great. I’ll walk the accessible route and post any detours in #field-notes.':'Sounds good. I’ll sort the first batch after lunch.'}
 ];
}
function prPanel(p){
 const w=prData(p),tasks=prTasks(p), done=tasks.filter(t=>t.done).length;
 if(projectView==='tasks')return `<div class="prk-summary"><b>${done} of ${tasks.length} done</b><progress aria-label="Team task completion" max="${Math.max(1,tasks.length)}" value="${done}"></progress><span class="prk-muted">Team progress</span></div><div role="group" aria-label="Project tasks">${tasks.map(t=>`<div class="prk-task"><input type="checkbox" aria-label="Complete ${esc(t.title)}" data-pr-task="${esc(t.id)}" ${t.done?'checked':''}><div><b ${w.tasks.some(x=>x.id===t.id)?"data-user-text":""}>${esc(t.title)}</b><br><small>${t.done?'Done':'Open'}</small></div><select aria-label="Assign ${esc(t.title)} to" data-pr-owner="${esc(t.id)}">${prOptions(p,t.owner)}</select><time class="prk-muted">${prDate(t.due)}</time></div>`).join('')}</div>`;
 if(projectView==='members')return `<p class="prk-muted">${p.members.length} members in ${esc(p.group)}. Assignment counts update when you divide the work.</p><div class="prk-people">${p.members.map((n,i)=>{const own=tasks.filter(t=>t.owner===n),done=own.filter(t=>t.done).length;return `<div class="prk-member">${ava(prPerson(n))}<div><b>${esc(prOwner(n))}${i===0?' · You':''}</b><small>${i===0?'Project lead':'Member'} · ${done} of ${own.length} assigned tasks done</small></div></div>`}).join('')}</div>`;
 if(projectView==='files')return `<p class="prk-muted">Attach and download actual files in this browser. They aren’t shared with other members in this prototype.</p><div class="prk-files">${w.files.map(f=>`<div class="prk-file">${ico('book')}<div><b>${esc(f.name)}</b><small class="prk-muted">${(f.size/1024).toFixed(1)} KB · saved on this device</small></div><button type="button" class="btn" ${act('pr-download',f.id)}>Download</button></div>`).join('')||'<div class="prk-empty prk-muted">No files attached yet. Use Attach files to add one.</div>'}</div>`;
 const room=projectView.slice(5), first=projectExamples(p,room);
 const posts=[...first,...(w.posts[room]||[])];
 return `<p class="prk-muted">Text room · ${esc(p.name)} · local demo</p><div class="prk-chat" aria-live="polite">${posts.map(m=>`<div class="prk-chat-line" data-member="${p.members.indexOf(m.by)}">${ava(prPerson(m.by))}<div><b>${esc(prOwner(m.by))}</b> <time>${esc(m.time)}</time><p ${first.includes(m)?"":"data-user-text"}>${m.quote?'<span class="dm-reply-quote">'+esc(m.quote)+'</span>':''}${esc(m.text)}</p></div></div>`).join('')||'<p class="prk-empty prk-muted">No messages yet. Start the conversation.</p>'}</div><form id="prChat" class="prk-compose"><input class="field" name="message" aria-label="Message" maxlength="1000" required placeholder="Message #${esc(room)}"><button type="submit" class="btn primary">Send</button></form>`;
}
const projectDrafts=new Map(),projectViews=new Map();
function projectPage(){
 const p=projectNow(), sections={tasks:['Tasks','Divide the work and check off assignments.'],members:['Members','See who’s doing what.'],files:['Files','Keep project documents together.']};
 if(projectView.startsWith('room:')){
   const key=projectKey(p.id,projectView.slice(5));
   if(state.unread[key]){state.unread[key]=false;persist();}
 }
 const title=sections[projectView]?.[0]||'# '+projectView.slice(5), subtitle=sections[projectView]?.[1]||'Room conversation';
 const tab=(id,label,type)=>`<button type="button" ${act('pr-view',id)} ${projectView===id?'aria-current="page"':''}>${type==='hash'?'<span class="prk-hash" aria-hidden="true">#</span>':ico(type)}<span>${esc(label)}</span></button>`;
 const action=projectView==='tasks'?`<button type="button" class="btn primary" ${act('pr-new-task')}>+ Add task</button>`:projectView==='files'?`<button type="button" class="btn primary" ${act('pr-files')}>Attach files</button><input hidden id="prUpload" type="file" multiple>`:'';
 if(tabletApp){
  const chat=projectView.startsWith('room:');
  const pinned=chat&&state.pinned[projectKey(p.id,projectView.slice(5))];
  const tasks=prTasks(p),done=tasks.filter(t=>t.done).length;
  const spaces=projectSamples.map((r,i)=>`<button ${act('pr-space',r.id)} aria-label="${esc(r.name)}" title="${esc(r.name)}" aria-pressed="${r.id===p.id}" style="--project-image:url(${new URL(CAMPUS_IMAGES[i?'g01':'g09'],document.baseURI).href})">${esc(r.name.split(' ').map(w=>w[0]).join(''))}</button>`).join('');
  const roster=p.members.map((n,i)=>`<div class="project-person">${ava(prPerson(n))}<span>${esc(prOwner(n))}<small>${i?'Member':'Project lead'}</small></span></div>`).join('');
  main.innerHTML=`<div class="prk project-space">
   <nav class="project-icons" aria-label="Your projects">${spaces}</nav>
   <aside class="prk-side" aria-label="Project navigation">
    <div class="project-name"><strong>${esc(p.name)}</strong><small>${esc(p.group)}</small></div>
    <nav aria-label="Project sections">
     <div class="prk-group"><h2>Workspace</h2>${tab('tasks','Tasks','projects')}${tab('files','Files','book')}${tab('members','Members','profile')}<button type="button" ${act('pr-inbox')}>${ico('messages')}<span>Messages</span></button></div>
     <div class="prk-group"><div class="prk-room-head"><h2>Text channels</h2><button ${act('pr-new-room')} aria-label="Add chat room" title="Create channel">+</button></div>${prRooms(p).map(n=>tab('room:'+n,n,'hash')).join('')}</div>
    </nav>
    <div class="project-self">${ava(me)}<span>${esc(profileName(me))}<small>Saved on device</small></span></div>
   </aside>
   <section class="prk-content">
    <header class="prk-top"><h1 tabindex="-1">${esc(title)}</h1>${chat?`<button class="prk-pin" ${act('pr-pin')} aria-pressed="${!!pinned}" aria-label="${pinned?'Unpin chat':'Pin to inbox'}" title="${pinned?'Unpin chat':'Pin to inbox'}">${ico('save',pinned)}</button>`:''}${action||(chat?`<button class="btn" ${act('pr-new-task')}>+ Add task</button>`:'')}</header>
    <div class="prk-inner">${chat?`<div class="project-about" style="--channel-art:url(${new URL(CAMPUS_IMAGES[p.id==='mapping'?'g09':'g01'],document.baseURI).href})"><h2>${esc(p.name)}</h2><p>${esc(p.intro)}</p></div>`:''}${prPanel(p)}</div>
   </section>
   <aside class="project-roster"><h2>Members · ${p.members.length}</h2>${roster}
    <button ${act('pr-view','tasks')}><strong>Tasks · ${done}/${tasks.length}</strong><progress max="${tasks.length||1}" value="${done}"></progress></button>
    <div class="roster-tasks">${tasks.filter(t=>!t.done).slice(0,3).map(t=>`<button ${act('pr-view','tasks')}><span>${esc(t.title)}</span><small>${esc(prOwner(t.owner))}</small></button>`).join('')}</div>
   </aside></div>`;
 }else{
 main.innerHTML=`<div class="prk"><aside class="prk-side" aria-label="Project workspace"><h2>Your projects</h2><select id="prProject" aria-label="Switch project">${projectSamples.map(r=>`<option value="${esc(r.id)}" ${r.id===p.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select>
 <nav aria-label="Project sections"><div class="prk-group"><h2>Workspace</h2>${tab('tasks','Tasks','projects')}${tab('members','Members','profile')}${tab('files','Files','book')}</div>
 <div class="prk-group"><div class="prk-room-head"><h2>Chat rooms</h2><button type="button" ${act('pr-new-room')} aria-label="Add chat room">+</button></div>${prRooms(p).map(n=>tab('room:'+n,n,'hash')).join('')}</div></nav><p class="prk-side-note">Saved in this browser</p></aside>
 <section class="prk-content"><header class="prk-top"><div><div class="prk-kicker">${esc(p.name)}</div><h1 tabindex="-1">${esc(title)}</h1><p class="prk-subtitle">${esc(subtitle)}</p></div>${action}</header><div class="prk-inner">${prPanel(p)}</div></section></div>`;
 }
 const message=$('#prChat input');
 if(message){
   const draftKey=p.id+'/'+projectView;
   message.value=projectDrafts.get(draftKey)||'';
   message.oninput=()=>projectDrafts.set(draftKey,message.value);
   const list=$('.prk-chat');list.scrollTop=list.scrollHeight;
 }
}
function prHandle(action,id){
 const p=projectNow();
 switch(action){
 case 'pr-space':
  if(projectSamples.some(r=>r.id===id)){
   projectViews.set(p.id,projectView);
   currentProject=id;projectView=projectViews.get(id)||'room:general';
   projectPage();
  }
  break;
 case 'pr-view':if(['tasks','members','files',...prRooms(p).map(n=>'room:'+n)].includes(id)){projectView=id;projectPage();main.querySelector('h1')?.focus({preventScroll:true});}break;
 case 'pr-new-task':show('Add project task',`<form id="prNewTask" class="stack"><label>Task<input class="field" name="title" required maxlength="100"></label><label>Assign to<select class="field" name="owner">${prOptions(p)}</select></label><label>Due date<input class="field" type="date" name="due"></label><button class="btn primary" type="submit">Add task</button></form>`);break;
 case 'pr-new-room':show('Add chat room',`<form id="prNewRoom" class="stack"><label>Room name<input class="field" name="room" maxlength="32" required placeholder="e.g. visual-review"></label><small>Use letters, numbers, spaces or hyphens.</small><p id="prRoomError" class="muted" aria-live="polite"></p><button class="btn primary" type="submit">Create room</button></form>`);break;
 case 'pr-files':$('#prUpload')?.click();break;
 case 'pr-download':{const f=prData(p).files.find(x=>x.id===id);if(f)prFilesDb('readonly',s=>s.get(id)).then(blob=>{if(!blob){info('This file is not on this device.');return}const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}).catch(()=>info('Could not open the local file.'));break;}
 }
}
document.addEventListener('change',async e=>{
 const t=e.target;if(screen!=='projects')return;
 if(t.id==='prProject'){if(projectSamples.some(r=>r.id===t.value)){currentProject=t.value;projectView='tasks';projectPage();$('#prProject')?.focus();}return}
 const p=projectNow(),w=prData(p),task=prTasks(p).find(x=>x.id===(t.dataset.prTask||t.dataset.prOwner));
 if(task){
  if(t.dataset.prTask)state.projectDone[p.id+'-'+task.id]=t.checked;
  else if([...p.members,'Everyone','Unassigned'].includes(t.value))w.assign[task.id]=t.value;
  persist();const attr=t.dataset.prTask?'pr-task':'pr-owner';projectPage();main.querySelector('[data-'+attr+'="'+task.id+'"]')?.focus({preventScroll:true});return;
 }
 if(t.id==='prUpload'){
  let done=0,miss=0;
  for(const f of [...t.files]){
   if(f.size>12*1024*1024||w.files.length>=20){miss++;continue}
   const id=crypto.randomUUID();
   try{await prFilesDb('readwrite',s=>s.put(f,id));w.files.push({id,name:f.name,size:f.size});done++;}catch{miss++}
  }
  persist();if(screen==='projects'&&projectNow().id===p.id&&projectView==='files')projectPage();
  info(done?(done+' saved locally'+(miss?'; '+miss+' skipped.':'.')):'No files saved. Try files under 12 MB.');
 }
});
document.addEventListener('submit',e=>{
 const form=e.target;if(!['prNewTask','prNewRoom','prChat'].includes(form.id))return;
 e.preventDefault();const p=projectNow(),w=prData(p),d=new FormData(form),get=k=>String(d.get(k)||'').trim();
 if(form.id==='prNewTask'){
  const title=get('title'),due=get('due');if(!title||![...p.members,'Everyone','Unassigned'].includes(get('owner')))return;
  w.tasks.push({id:crypto.randomUUID(),title,owner:get('owner'),due});projectView='tasks';persist();modal.close();projectPage();
 }else if(form.id==='prNewRoom'){
  const n=get('room').toLowerCase().replace(/\s+/g,'-');
  if(!/^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/.test(n)||Object.hasOwn(Object.prototype,n)||prRooms(p).includes(n)){$('#prRoomError').textContent='Choose a valid, new room name.';return}
  w.rooms.push(n);persist();projectView='room:'+n;modal.close();projectPage();$('#prChat input')?.focus();
 }else if(projectView.startsWith('room:')&&get('message')){
  projectDrafts.delete(p.id+'/'+projectView);
  (w.posts[projectView.slice(5)]??=[]).push({by:'Alex Lin',text:get('message'),time:new Intl.DateTimeFormat('en',{hour:'numeric',minute:'2-digit'}).format(new Date())});persist();projectPage();const chat=$('.prk-chat');if(chat)chat.scrollTop=chat.scrollHeight;$('#prChat input')?.focus({preventScroll:true});
 }
});


const facultySeed=window.facultySeed;
const scoreLabels={workload:'Workload manageability',accessibility:'Approachability & access',grading:'Grading clarity & fairness'};
let facultyRows=facultySeed,facReady=false,facLoad=null,profSort='ai',profTerm='',profPage=1,chosenDiscipline='';
const offline=integrated||location.protocol==='file:';
function loadFaculty(){
 if(offline||facLoad)return facLoad;
 facLoad=fetch('/api/professors',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!Array.isArray(data.faculty))throw Error();
 const byId=new Map(data.faculty.filter(r=>r&&typeof r.id==='string').map(r=>[r.id,r]));
 facultyRows=facultySeed.map(seed=>{
   const row=byId.get(seed.id),published=row?.ai;
   const ai=validRating(published?.overall)&&published?.status==='published'&&typeof published.summary==='string'&&published.summary.trim()
     ?{...published,course:published.course||published.sources?.[0]?.course||'',url:safeUrl(published.url||published.sources?.[0]?.url||''),sourceCount:published.sources?.length||1}
     :seed.publicAssessment;
   return {...seed,publicAssessment:ai,student:row?.student??null};
 });
 facReady=true;}).catch(()=>{facReady=false;}).finally(()=>{facLoad=null;if(screen==='professors')paintFaculty()});
 return facLoad;
}
const facultyBy=id=>facultyRows.find(x=>x.id===id);
const validRating=n=>typeof n==='number'&&Number.isFinite(n)&&n>=1&&n<=5;
const ratingNumber=n=>n.toFixed(Number.isInteger(n)?0:1);
const stars=n=>`<span class="prof-stars" style="--filled:${Math.max(0,Math.min(100,20*n))}%" aria-label="${ratingNumber(n)} out of 5">★★★★★</span><b>${ratingNumber(n)}</b><small>/ 5</small>`;
const assessment=r=>r.publicAssessment;
const studentRating=r=>validRating(r.student?.overall)&&Number.isInteger(r.student?.count)&&r.student.count>0?r.student:null;
const evidenceLabel=a=>`Based on ${a.sourceCount||1} firsthand ${(a.sourceCount||1)===1?'account':'accounts'}`;
function studentCell(r){
 const h=studentRating(r);
 return `<div class="prof-score-cell prof-student" aria-label="Student rating">${h?`<span class="prof-rating">${stars(h.overall)}</span><small>${h.count} approved ${h.count===1?'reviewer':'reviewers'}</small>`:`<span class="prof-unrated">${facReady?'Not yet rated':'Not available offline'}</span>`}</div>`;
}
function facultyTip(r){
 const a=assessment(r);
 return `<span class="prof-tip" id="tip-${esc(r.id)}" role="tooltip"><strong>${a?'AI summary · provisional':'No rating yet'}</strong><span>${esc(a?.summary||'No firsthand DKU course review verified for this edition.')}</span>${a?`<small>${esc(a.course)} · ${esc(evidenceLabel(a))}</small>`:''}</span>`;
}
function aiCell(r){
 const a=assessment(r);
 return `<div class="prof-score-cell prof-ai-score" aria-label="AI rating">${a?`<button class="prof-rating" ${act('faculty-ai',r.id)} aria-describedby="tip-${esc(r.id)}">${stars(a.overall)}</button><small>Provisional</small>`:'<span class="prof-unrated">Not yet rated</span>'}</div>`;
}
function availableDisciplines(){
 const counts=new Map();for(const r of facultyRows)for(const d of r.disciplines||[])counts.set(d,(counts.get(d)||0)+1);
 return [...counts.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
}
let showRatingNotes=false;
function professorBoard(){
 main.innerHTML=`<header class="rank-hero"><div><h1 tabindex="-1">Professor Leaderboard</h1><p>Compare AI summaries with ratings from students. Select a name to see the evidence.</p></div><div class="atlas-coverage"><strong id="atlasRatingCount"></strong><small>AI rated</small></div></header>
 <div class="prof-guide"><strong>About these ratings</strong><span>One firsthand DKU account can support a provisional AI score. 4 / 5 means the source describes a clearly positive course experience with a course-specific reason or recommendation. DKU-published stories and faculty-selected testimonials may skew positive; forum posters are not independently verified. Student ratings use approved submissions only. Neither score is used to fill the other.</span><a href="https://faculty.dukekunshan.edu.cn/" target="_blank" rel="noopener noreferrer">Official faculty directory ↗</a></div>
 <div class="prof-toolbar"><label>Find faculty<input class="field" id="profFind" placeholder="Search by name or teaching area" value="${esc(profTerm)}"></label><label>Discipline<select class="field" id="profDiscipline"><option value="">All disciplines</option>${availableDisciplines().map(([d,n])=>`<option value="${esc(d)}" ${d===chosenDiscipline?'selected':''}>${esc(d)} (${n})</option>`).join('')}</select></label><label>Sort by<select class="field" id="profOrder"><option value="ai" ${profSort==='ai'?'selected':''}>AI rating</option><option value="student" ${profSort==='student'?'selected':''}>Student rating</option><option value="name" ${profSort==='name'?'selected':''}>Name A–Z</option></select></label></div>
 <div id="profResults"></div>`;
 if(tabletApp){
  const guide=main.querySelector('.prof-guide');
  const notes=document.createElement('details');
  notes.className='rating-notes';
  notes.innerHTML='<summary>About these ratings</summary>';
  notes.open=showRatingNotes;
  notes.ontoggle=()=>{showRatingNotes=notes.open};
  guide.replaceWith(notes);notes.append(guide);
 }
 paintFaculty();if(!facReady&&!offline)loadFaculty();
}
function paintFaculty(){
 const target=$('#profResults');if(!target)return;
 const q=profTerm.trim().toLowerCase(), amount=16;
 const sorter=(a,b)=>a.name.localeCompare(b.name,'en');
 const matching=facultyRows.filter(x=>search112(x.name,x.title,...(x.disciplines||[])).includes(q)&&(!chosenDiscipline||x.disciplines?.includes(chosenDiscipline)));
 const rating=x=>(profSort==='ai'?assessment(x):studentRating(x))?.overall??null;
 matching.sort((a,b)=>profSort==='name'?sorter(a,b):(rating(b)??-1)-(rating(a)??-1)||sorter(a,b));
 const pages=Math.max(1,Math.ceil(matching.length/amount));profPage=Math.min(profPage,pages);
 const start=(profPage-1)*amount;
 const rated=facultyRows.filter(x=>typeof assessment(x)?.overall==='number').length;
 const evidenceCounter=$('#atlasRatingCount');if(evidenceCounter)evidenceCounter.textContent=rated+' / '+facultyRows.length;
 target.innerHTML=`<div class="prof-meta" aria-live="polite">${matching.length} faculty overviews · ${rated} AI rated${facReady?' · '+facultyRows.filter(studentRating).length+' student rated':''}${!facReady?' · Directory snapshot; review service not connected':''}</div>
 <div class="prof-table"><div class="prof-head"><span>Faculty</span><span>AI rating</span><span>Student rating</span><span></span></div>
 ${matching.slice(start,start+amount).map((r,i)=>{return `<article class="prof-row"><div class="prof-name"><span class="atlas-avatar" aria-hidden="true">${esc(r.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</span><div><button class="prof-name-button" ${act('faculty-ai',r.id)} aria-describedby="tip-${esc(r.id)}">${esc(r.name)}</button>${facultyTip(r)}<small>${esc(r.title)}</small><div class="prof-disciplines">${(r.disciplines||[]).map(d=>`<button ${act('faculty-discipline',d)}>${esc(d)}</button>`).join('')}</div></div></div>${aiCell(r)}${studentCell(r)}<button class="btn prof-write" ${act('faculty-review',r.id)}>Write review</button></article>`;}).join('')||'<p class="empty">No faculty match this search.</p>'}</div>
 <div class="prof-pages"><button class="btn" ${act('faculty-page',-1)} ${profPage<=1?'disabled':''}>Previous</button><span>Page ${profPage} of ${pages}</span><button class="btn" ${act('faculty-page',1)} ${profPage>=pages?'disabled':''}>Next</button></div>`;
}
function teachingContext(r){return r.teachingContext?.length?`<hr><h3>Public teaching context · not scored</h3><ul class="prof-evidence">${r.teachingContext.map(x=>`<li><b>${esc(x.kind)}</b><p>${esc(x.note)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Read source ↗</a></li>`).join('')}</ul>`:'';}
function profileOverview(r){
 return `<section class="prof-profile"><strong>Faculty overview · DKU directory</strong><p>${esc(r.title)}</p><p><b>Disciplines:</b> ${esc((r.disciplines||[]).join(' · '))}</p><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Official DKU profile ↗</a><p class="muted">Faculty information is separate from student experience and does not count toward a rating.</p></section>`;
}
function facultyAI(id){
 const r=facultyBy(id);if(!r)return;const a=assessment(r);
 show(r.name,profileOverview(r)+`<div class="prof-rating-pair"><div><b>AI rating</b>${a?`<span class="prof-rating">${stars(a.overall)}</span>`:'<span class="prof-unrated">Not yet rated</span>'}</div><div><b>Student rating</b>${studentCell(r)}</div></div>`+(a?`<h3>Provisional AI summary</h3><p>${esc(a.summary)}</p><p class="muted">${esc(a.course)} · ${esc(evidenceLabel(a))}. This is not a representative student survey or an official score.</p>${a.url?`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">Read the firsthand source ↗</a>`:''}`:'<p>No firsthand DKU course review verified for this edition.</p>')+teachingContext(r));
}
function reviewForm(id){
 const r=facultyBy(id);if(!r)return;
 if(!facReady){show('Write a review',`<p>The directory preview is read-only. Start the local backend to submit and moderate reviews.</p>`);return}
 show('Review '+r.name,`<form id="facultyReviewForm" data-id="${esc(id)}" class="stack"><p class="muted">Describe your own course experience. Do not include student names, grades, private messages, or other identifying information. Submissions stay pending until moderated.</p><label>Course code<input name="course" class="field" maxlength="60" placeholder="STATS 102" required></label><label>Term<input name="term" class="field" maxlength="30" placeholder="Fall 2026" required></label>${Object.entries(scoreLabels).map(([key,title])=>`<label>${esc(title)}<select class="field" name="${key}" required><option value="">Choose 1 to 5</option>${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>`).join('')}<label>Optional comment for moderators<textarea name="comment" class="field" maxlength="460" rows="3"></textarea></label><label><input name="attest" type="checkbox" required> I took this course with this instructor.</label><p id="facultyReviewError" role="status" hidden></p><button class="btn primary" type="submit">Submit for moderation</button></form>`);
}
async function submitFacultyReview(f){
 if(offline||!facReady){info('Directory preview is read-only.');return}
 const d=new FormData(f),button=f.querySelector('button[type=submit]'), status=$('#facultyReviewError');button.disabled=true;status.hidden=true;
 try{
  const b={faculty:f.dataset.id,course:d.get('course'),term:d.get('term'),scores:Object.fromEntries(Object.keys(scoreLabels).map(k=>[k,Number(d.get(k))])),comment:d.get('comment'),attest:d.has('attest')};
  const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const data=await r.json();
  if(!r.ok)throw Error(data.error||'Could not save the review.');
  if(f.isConnected)show('Review submitted','<p>Your review was saved for moderation. Nothing has been added to the public rating yet.</p>');
 }catch(e){status.textContent=e.message;status.hidden=false;button.disabled=false;}
}
document.addEventListener('input',e=>{if(e.target.id==='profFind'){profTerm=e.target.value;profPage=1;paintFaculty();}});
document.addEventListener('change',e=>{if(e.target.id==='profDiscipline'){chosenDiscipline=e.target.value;profPage=1;paintFaculty();}
 if(e.target.id==='profOrder'){profSort=e.target.value;profPage=1;paintFaculty();}});

function contextualCreate(label,key){
 return `<button class="btn primary context-create" ${act(key)}>${ico('create')}<span>${esc(label)}</span></button>`;
}
function eventComposer(){
 show('Create an event',`<form id="createEventForm" class="stack"><p class="muted" style="margin:0">Creates a student listing under Personal on this device. It won’t notify anyone or appear under Official.</p>
 <label>Title<input class="field" name="name" maxlength="80" required placeholder="What are you organizing?"></label>
 <div class="clock-pair"><label>Type<select class="field" name="type"><option value="Event">Event</option><option value="Group project">Group project</option></select></label><label>Date<input class="field" type="date" name="date" min="${today}" value="${agendaDate>=today?agendaDate:today}" required></label></div>
 <div class="clock-pair"><label>Starts<input class="field" name="start" type="time" value="16:00" required></label><label>Ends<input class="field" name="end" type="time" value="17:00" required></label></div>
 <label>Location<select class="field" name="building"><option value="">Other location</option>${campusBuildings.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></label>
 <label id="eventOtherPlace">Location name<input class="field" name="place" maxlength="72" placeholder="e.g. Student center" required></label>
 <label>Details<textarea class="field" name="desc" rows="3" required maxlength="450" placeholder="Tell students what to expect."></textarea></label>
 <div class="conflict-note" id="createEventError" role="status" hidden></div><button class="btn primary" type="submit">Create student event</button></form>`);
 const f=$('#createEventForm'), place=f.elements.place;
 f.elements.building.addEventListener('change',()=>{const other=!f.elements.building.value;$('#eventOtherPlace').hidden=!other;place.required=other;place.disabled=!other;});
 f.addEventListener('input',()=>$('#createEventError').hidden=true);
}
function publishEvent(f){
 const d=new FormData(f), get=k=>String(d.get(k)||'').trim();
 const name=get('name'),desc=get('desc'),date=get('date'),start=readTime(get('start')),end=readTime(get('end')),b=fromId(get('building')),place=b?.name||get('place');
 const error=$('#createEventError');
 if(!name||!desc||!place||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today||!Number.isFinite(start)||!Number.isFinite(end)||start>=end){error.textContent='Enter a title, location, date, and an end time after the start.';error.hidden=false;return;}
 const o={id:'student-event-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),name,desc,date,start,end,scope:'Personal',type:get('type')==='Group project'?'Group project':'Event',host:profileName(me),building:b?.id||'',place,when:dateFmt(date,start,end)};
 state.communityEvents.unshift(o);opportunities.unshift(o);const saved=persist();modal.close();eventMode='Personal';eventsSearch='';go('events');window.scrollTo(0,0);info(saved?'Event created under Personal.':'Event created in this tab only.');
}
document.addEventListener('change',e=>{
 if(e.target.id==='profSubject'&&subjects.includes(e.target.value)){subject=e.target.value;professorBoard();$('#profSubject').focus();}
 if(e.target.id==='profMetric'&&Object.hasOwn(profMetrics,e.target.value)){metric=e.target.value;professorBoard();$('#profMetric').focus();}
});


let fieldTopic='All',fieldObserver,photoGrid=true;
function sizeFieldCards(root){
 fieldObserver?.disconnect();
 const grid=root.querySelector('.field-grid');
 if(!grid)return;
 fieldObserver=new ResizeObserver(()=>{if(!grid.isConnected){fieldObserver.disconnect();return;}queueCards();});
 grid.querySelectorAll('.field-card').forEach(card=>fieldObserver.observe(card));
 grid.querySelectorAll('img[data-uploaded-cover]').forEach(img=>{
   const measure=()=>{if(!img.naturalWidth||!img.naturalHeight)return;
     img.closest('.field-cover').style.setProperty('--field-shape',Math.round(Math.max(-1,Math.min(1,(1.42-img.naturalWidth/img.naturalHeight)*2))*12)+'px');
     queueCards();};
   if(img.complete)measure();else img.addEventListener('load',measure,{once:true});
 });
 queueCards();
}
const fieldTopics=['All','Friends','Clubs','Projects','Events','Saved'];
function explore(){
 if(tabletApp){
  const options=(items,value)=>items.map(v=>
    `<option value="${v}" ${v===value?'selected':''}>${v==='All'?'All topics':v}</option>`).join('');
  main.innerHTML=`<section class="field-explore" aria-label="Explore">
   <div class="photo-tools">
    <div class="photo-scope">
     <select id="exploreScope" aria-label="Search in">${options(['Posts','Students','Clubs'],filterExplore)}</select>
     ${filterExplore==='Posts'?`<select id="exploreTopic" aria-label="Post categories">${options(fieldTopics,fieldTopic)}</select>`:''}
    </div>
    <div class="photo-actions">
     ${filterExplore==='Posts'?`<button class="view-style" ${act('photo-layout')} aria-label="${photoGrid?'Show detailed cards':'Show photo grid'}" title="${photoGrid?'Detailed cards':'Photo grid'}"><svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="${photoGrid?'M1 1h8v11H1zM11 1h8v6h-8zM1 14h8v5H1zM11 9h8v10h-8z':'M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z'}"/></svg></button>`:''}
     ${contextualCreate('Create post','create-post')}
    </div>
   </div><div id="results"></div></section>`;
  $('#exploreScope').onchange=e=>{
    filterExplore=e.target.value;
    explore();
    $('#exploreScope').focus({preventScroll:true});
  };
  if($('#exploreTopic'))$('#exploreTopic').onchange=e=>{fieldTopic=e.target.value;matches()};
  searchBar();matches();return;
 }
 main.innerHTML=`<section class="field-explore" aria-label="Explore DKU Online"><header class="field-masthead"><div class="field-intro"><h1 tabindex="-1">Explore</h1><p>Posts from DKU students and clubs.</p>${contextualCreate('Create post','create-post')}</div><figure class="field-feature-image"><img src="${CAMPUS_IMAGES.g01}" alt="Rendered view of the DKU Water Pavilion at dusk"><figcaption><strong>Water Pavilion</strong></figcaption></figure></header>
 <div class="field-bar"><div class="field-tabs" role="group" aria-label="Explore views">${['Posts','Students','Clubs'].map(v=>`<button ${act('explore-filter',v)} aria-pressed="${filterExplore===v}">${v}</button>`).join('')}</div><span>Student-led · Browser preview</span></div><div id="results"></div></section>`;
 matches();
}
function fieldCover(p,detail){
 const src=p.photo||CAMPUS_IMAGES[p.id==='map'?'g09':coverMap[p.id]?.[0]]||CAMPUS_IMAGES[p.img];
 const place=p.place||'Campus post';
 const ratio=Math.max(.76,Math.min(1.92,(coverMap[p.id]?.[1]||1.18)*1.23));
 const shape=Math.round(Math.max(-1,Math.min(1,(1.42-ratio)*2))*12);
 const bits=`${src?`<img ${detail?'':'loading="lazy"'}${p.photo?' data-uploaded-cover':''} src="${esc(src)}" alt="${esc(p.photo?'Image attached to '+p.title:'Campus view for '+p.title)}">`:tabletApp?`<span class="note-text">${esc(detail?p.title:p.body)}</span>`:'<span class="field-note-mark" aria-hidden="true">“</span>'}<span class="field-meta">${esc(p.cat||'Campus')}</span><span class="field-place">${ico('pin')}${esc(place)}</span>`;
 return detail?`<div class="field-cover ${src?'':'field-text-cover'}">${bits}</div>`:`<button class="field-cover ${src?'':'field-text-cover'}" style="--field-shape:${shape}px" ${act('explore-post',p.id)} aria-label="Open ${esc(p.title)}">${bits}</button>`;
}
function fieldTile(p,detail=false){
 const author=person(p.p),liked=!!state.liked[p.id],saved=!!state.saved[p.id],n=(state.comments[p.id]||[]).length;
 return `<article class="field-card ${detail?'field-detail':''}" data-post-id="${esc(p.id)}" data-importance="${p.importance}">${fieldCover(p,detail)}
 <div class="field-card-copy" ${p.p==="me"?"data-user-text":""}>${detail?'':`<button class="field-post-title" ${p.p==="me"?"data-user-text":""} ${act('explore-post',p.id)}>${esc(p.title)}</button>`}<p>${esc(p.body)}</p></div>${detail?postControls(p):""}
 <div class="field-card-end"><span class="field-author" title="${esc(p.author||profileName(author))}">${ava(author)}<span ${author.id==="me"?"data-user-text":""}>${esc(p.author||profileName(author))}</span></span>
 <div class="field-reactions"><button ${act('field-like',p.id)} aria-pressed="${liked}" aria-label="${liked?'Unlike':'Like'}">${ico('heart',liked)}<span>${(p.likes||0)+Number(liked)}</span></button><button ${act('comments',p.id)} aria-label="Comments">${ico('messages')}<span>${n}</span></button><button ${act('field-save',p.id)} aria-pressed="${saved}" aria-label="${saved?'Unsave':'Save'}">${ico('save',saved)}</button>${detail?`<button ${act('share',p.id)} aria-label="Share post">${ico('share')}</button>`:''}</div></div></article>`;
}
function photoTile(p){
 return `<article class="photo-cell" data-post-id="${esc(p.id)}">
   ${fieldCover(p,false)}
   <button class="field-post-title" ${p.p==="me"?"data-user-text":""} ${act('explore-post',p.id)}>${esc(p.title)}</button>
   <div class="note-line">${postAuthor(p)}${postActions(p)}</div>
  </article>`;
}
function matches(){
 const q=query.trim().toLowerCase(),has=(...x)=>search112(...x).includes(q),target=$('#results');
 if(!target)return;
 if(filterExplore==='Posts'){
  const all=Array.from(new Map(dataset().map(p=>[p.id,p])).values());
  const ps=all.filter(p=>(fieldTopic==='All'||(fieldTopic==='Saved'?state.saved[p.id]:p.cat===fieldTopic))&&has(p.title,p.body,p.cat,p.place,p.author,profileName(person(p.p))));
  if(tabletApp){
   fieldObserver?.disconnect();
   target.innerHTML=`<small class="photo-count" aria-live="polite">${ps.length} ${ps.length===1?'post':'posts'}</small>
    ${ps.length?photoGrid?`<div class="photo-grid">${ps.map(photoTile).join('')}</div>`:`<div class="field-grid" aria-label="Campus posts">${ps.map(p=>`<div class="field-cell mcell">${fieldTile(p)}</div>`).join('')}</div>`:'<p class="empty">No posts match this view.</p>'}`;
   if(!photoGrid)sizeFieldCards(target);
   return;
  }
  target.innerHTML=`<div class="field-feed-head"><div><h2>${fieldTopic==='Saved'?'Saved posts':fieldTopic==='All'?'All posts':esc(fieldTopic)+' posts'}</h2><small>${ps.length} ${ps.length===1?'post':'posts'}${q?' matching your search':''}</small></div>
   <div class="field-filters" role="group" aria-label="Post categories">${fieldTopics.map(v=>`<button ${act('field-topic',v)} aria-pressed="${fieldTopic===v}">${v}</button>`).join('')}</div></div>${ps.length?`<div class="field-grid" aria-label="Campus posts">${ps.map(p=>`<div class="field-cell mcell">${fieldTile(p)}</div>`).join('')}</div>`:'<p class="empty">No posts match this view.</p>'}`;
  sizeFieldCards(target);
  return;
 }
 fieldObserver?.disconnect();
 const ps=people.filter(p=>p.type===(filterExplore==='Students'?'Student':'Club')&&has(p.name,p.user,p.type,p.about));
 target.innerHTML=`<div class="field-feed-head"><div><h2>${esc(filterExplore)}</h2><small>${ps.length} in the directory</small></div></div>`+(ps.length?`<div class="box withPad">${ps.map(p=>`<div class="row">${avatarRow(p,p.type+' · '+p.user)}<button class="btn" ${act('message',p.id)} aria-label="Message ${esc(p.name)}">${ico('messages')}</button></div>`).join('')}</div>`:'<p class="empty">No matches. Try another name.</p>');
}
function fieldReact(action,id,button){
 const key=action==='field-like'?'liked':'saved', p=dataset().find(x=>x.id===id);
 if(!p)return;
 state[key][id]=!state[key][id];persist();
 if(tabletApp){
   // Patch reactions in place to avoid decoding the grid and losing reader focus.
   for(const row of document.querySelectorAll('[data-post-id="'+CSS.escape(id)+'"]')){
     const control=row.querySelector('[data-action="'+action+'"]');
     if(!control)continue;
     const on=!!state[key][id],like=key==='liked';
     control.setAttribute('aria-pressed',String(on));
     control.setAttribute('aria-label',like?(on?'Unlike':'Like'):(on?'Unsave':'Save'));
     control.innerHTML=ico(like?'heart':'save',on)+(like?'<span>'+((p.likes||0)+Number(on))+'</span>':'');
   }
   if(fieldTopic==='Saved'&&key==='saved')matches();
   return;
 }
 const detail=!!button.closest('dialog');matches();
 if(detail){openExplorePost(id);modal.querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true});}
 else document.querySelector('#results [data-action="'+action+'"][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
}


function deadlines(){
 return projectSamples.flatMap(p=>prTasks(p).filter(t=>t.due&&!t.done).map(t=>({
   id:'task:'+p.id+':'+t.id,project:p.id,task:t.id,source:'task',date:t.due,name:t.title,place:p.name+' · '+prOwner(t.owner)
 })));
}
const schedule=window.createCampusSchedule?.({
 main,esc,act,dayKey,shifted,namedDay,dayLabel,timeLabel,
 getDate:()=>agendaDate,setDate:d=>agendaDate=d,local:entries,tasks:deadlines,
 visit,edit:scheduleForm,details:eventDetails
});
function calendar(){
 if(!main.querySelector('.calendar-app'))main.innerHTML='<div class="calendar-app"></div>';
 schedule.render();
}
function events(){
 if(tabletApp){
  main.innerHTML=`<header class="dku-events-banner">
    <div class="event-filters">${denseTabs(['Personal','Official','Reserved'],eventMode,'event-mode')}</div>
    <div class="event-actions"><button class="calendar-link" ${act('open-calendar')}>${ico('events')} Calendar</button>${contextualCreate('Create event','create-event')}</div>
   </header>
   <section class="event-browse"><div class="event-intro"><h2>${eventMode==='Reserved'?'My reservations':eventMode==='Personal'?'Student events':'University events'}</h2>
   <span>Local listings · Kunshan time</span>
   <button class="calendar-link" data-action="live-events" ${window.frameElement?.dataset.live==='true'?'':'hidden'}>Live campus events ↗</button></div><div id="eventFeed" class="rn-stream"></div></section>`;
  eventFeed();return;
 }
 main.innerHTML=`<header class="planner-banner dku-events-banner"><div><h1 tabindex="-1">Events</h1><p>Find a campus event and add it to your timetable.</p></div>${contextualCreate("Create event","create-event")}</header><div class="event-layout"><section class="event-browse">${denseTabs(["Personal","Official"],eventMode,"event-mode")}<p class="dense-under">${eventMode==="Personal"?"Student-led events and group projects":"Campus-organized events and group projects"} · Demo listings</p><div id="eventFeed" class="rn-stream"></div></section><aside class="agenda v9" aria-label="Campus calendar">${agendaBody()}</aside></div>`;eventFeed();agendaMount();}
function eventFeed(){const q=eventsSearch.trim().toLowerCase();$("#eventFeed").innerHTML=stream(opportunities.filter(o=>(eventMode==='Reserved'?state.join[o.id]:o.scope===eventMode)&&search112(o.name,o.type,o.place,o.host).includes(q)),eventTile,"No matching events.");queueCards();}
function ingestSearch(e){const v=e.target.value;
if(screen==="home"){query=v;go("search");$("#globalSearch").focus();}
else if(screen==="events"){eventsSearch=v;eventFeed();}
else if(screen==="search"){query=v;matches();}
else{query=v;go("search");$("#globalSearch").focus();}}

document.addEventListener("input",e=>{if(e.target.id==="query"){query=e.target.value;matches()}if(e.target.id==="serviceQuery")serviceResults(e.target.value);if(e.target.id==="dmSearch"){dmSearch=e.target.value;dmResults()}if(e.target.id==="globalSearch")ingestSearch(e)});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-action]");if(!b)return;const k=b.dataset.action,id=b.dataset.id||"";
if(k.startsWith('cal-')&&screen==='calendar'){schedule.select(k,id);return}
switch(k){
case "pr-space":case "pr-view":case "pr-new-task":case "pr-new-room":case "pr-files":case "pr-download":prHandle(k,id);break;
case "faculty-discipline":chosenDiscipline=id;profPage=1;$("#profDiscipline").value=id;paintFaculty();$("#profDiscipline").focus({preventScroll:true});break;
case "faculty-ai":facultyAI(id);break;
case "faculty-review":reviewForm(id);break;
case "faculty-page":profPage=Math.max(1,profPage+Number(id));paintFaculty();$('#profFind').focus({preventScroll:true});break;
case "create-post":composer();break;
case "edit-post":composer(id);break;
case "delete-post":deletePost(id);break;
case "confirm-delete-post":deletePost(id,true);break;
case "export-posts":await exportPosts(b);break;
case "create-event":eventComposer();break;
case "nav":if(id==="messages"&&screen!=="messages")mobileChat=false;if(id==="profile"){publicProfile="me";profileTab="Posts"}go(id);break;
case "person":if(modal.open&&screen==='profile')modal.close();publicProfile=id;profileTab="Posts";go("profile");break;
case "story":{const p=person(id);show(p.name,`<div class="inline">${ava(p)}<p>${esc(p.story)}</p></div><button class="btn" ${act("story-profile",id)}>View profile</button>`);break;}
case "story-profile":modal.close();publicProfile=id;profileTab="Posts";go("profile");break;
case "filter":filter=id;home();[...main.querySelectorAll('[data-action="filter"]')].find(x=>x.dataset.id===id)?.focus();break;
case "photo-layout":photoGrid=!photoGrid;try{localStorage.setItem('dku.explore.view',photoGrid?'photos':'cards')}catch{}explore();$('.view-style')?.focus({preventScroll:true});break;
case "explore-filter":filterExplore=id;explore();[...main.querySelectorAll('[data-action="explore-filter"]')].find(x=>x.dataset.id===id)?.focus();break;
case "like":case "save":case "join":{
 const key={like:'liked',save:'saved',join:'join'}[k];
 state[key][id]=!state[key][id];persist();
 if(screen==='profile'){profile();document.getElementById('post-'+id)?.querySelector('[data-action="'+k+'"]')?.focus({preventScroll:true})}
 else if(screen==='search')matches();
 break;
}
case "jump":filter="All";go("home");document.getElementById("post-"+id)?.scrollIntoView({block:"center"});break;
case "comments":
 if(tabletApp&&screen==='search'){
   if(!modal.open)openExplorePost(id);
   $('#commentForm input')?.focus();
 }else comments(id);
 break;
case "share":{const p=dataset().find(x=>x.id===id);if(!p)break;show("Share post",`<p class="muted">Copy the post as text. Demo posts don’t have public links.</p><textarea id="shareText" class="field" rows="4" readonly>${esc(p.p==="me"?p.title+"\n"+p.body:ui112(p.title)+"\n"+ui112(p.body))}</textarea><button class="btn primary" ${act("copy")}>Copy text</button>`);break;}
case "copy":{let t=$("#shareText");try{await navigator.clipboard.writeText(t.value);info("Post text copied.");}catch{t.focus();t.select();if(document.execCommand("copy"))info("Post text copied.");else info("Text selected. Use your copy shortcut.");}break;}

case "message":useThread(id);break;
case "explore-post":openExplorePost(id);break;
case "field-topic":if(fieldTopics.includes(id)){fieldTopic=id;matches();[...main.querySelectorAll('[data-action="field-topic"]')].find(x=>x.dataset.id===id)?.focus({preventScroll:true});}break;
case "field-like":case "field-save":fieldReact(k,id,b);break;
case "event-detail":eventDetails(id);break;
case "event-mode":eventMode=id;events();[...main.querySelectorAll('[data-action="event-mode"]')].find(x=>x.dataset.id===id)?.focus();break;
case "reserve":reservation(id);break;
case "reserve-confirm":{const o=opportunitiesFor(id);if(!o)return;const adding=!state.join[id];state.join[id]=adding;if(adding){state.scheduleAdded[id]=Date.now();agendaDate=o.date}else{delete state.scheduleAdded[id];}const ok=persist();modal.close();render();info(ok?(adding?(conflicts(o).length?"Added to the timetable with a conflict.":"Reserved and added to your timetable."):"Reservation canceled and removed."):"Reservation changed in this tab only.");break;}
case "agenda-add":scheduleForm();break;
case "agenda-edit":scheduleForm(id);break;
case "agenda-remove":delete state.agenda[id];persist();modal.close();render();info("Removed from your timetable.");break;
case "agenda-day":agendaJump(shifted(agendaDate,Number(id)));break;
case "agenda-date":agendaJump(id);break;
case "agenda-today":if(screen==='calendar')schedule.jump(dayKey());else agendaJump(today);break;
case "live-events":visit('hub',{path:'activities'});break;
case "open-calendar":if(modal.open)modal.close();visit('calendar',{date:id||agendaDate});break;
case "show-building":modal.close();visit('home',{building:id});break;
case "open-event":modal.close();visit('events',{event:id});break;
case "map-zoom":viewport.zoom=Math.max(.64,Math.min(2.8,viewport.zoom*(Number(id)>0?1.24:.806)));mapRender();break;
case "map-place":mapPlace(!placing);break;
case "map-building":mapSelect(id);break;
case "map-dismiss":closeMapActivity(true);break;
case "map-reset":mapReset();break;
case 'pr-pin':{
 if(!projectView.startsWith('room:'))return;
 const id=projectKey(currentProject,projectView.slice(5));
 state.pinned[id]=!state.pinned[id];persist();projectPage();
 $('.prk-pin')?.focus({preventScroll:true});
 break;
}
case 'pr-inbox':visit('messages',{filter:'Projects'});break;
case 'live-channels':if(tabletApp&&window.frameElement?.dataset.live==='true')visit('journal',{path:'channels'});break;
case "dm-filter":dmFilter=id;messages();[...main.querySelectorAll('[data-action="dm-filter"]')].find(x=>x.dataset.id===id)?.focus({preventScroll:true});break;
case "new-chat":chatPeople();break;
case "start-chat":{
 const shared=modal.querySelector('.shared-message')?.textContent;
 if(shared){
   const draft=dmDrafts.get(id)||'';
   const merged=draft?draft+'\n'+shared:shared;
   if(merged.length>500){info('Finish the existing message draft first.');break}
   dmDrafts.set(id,merged);
 }
 modal.close();useThread(id);break;
}
case "dm-details":chatInfo();break;
case "dm-pin":state.pinned[chatId]=!state.pinned[chatId];persist();modal.close();dmResults();info(state.pinned[chatId]?"Chat pinned.":"Chat unpinned.");break;
case "dm-back":mobileChat=false;replyQuote="";messages();$("#dmSearch")?.focus({preventScroll:true});break;
case "dm-reply":replyQuote=state.msgs[chatId]?.[Number(id)]?.[1]||"";messages();$("#chatForm input")?.focus({preventScroll:true});break;
case "cancel-reply":replyQuote="";messages();$("#chatForm input")?.focus({preventScroll:true});break;
case "thread":useThread(id);break;
case "follow":state.following[id]=!state.following[id];persist();profile();break;
case "theme-switch":if(setTheme(id)){showThemes=true;profile();[...main.querySelectorAll('[data-action="theme-switch"]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true});}break;
case "profile-tab":profileTab=id;profile();break;
case "edit-profile":profileEditor();break;
case "services":services();break;
case "service":{const d=campus.services.find(x=>x[0]===id);if(d)show(d[0],`<p>${esc(d[2])}</p><p class="muted">No live ${esc(d[0].toLowerCase())} data is connected in this prototype.</p><button class="btn" ${act("services")}>All services</button>`);break;}
case "world":world();break;
case "close":modal.close();break;}}
);
document.addEventListener("submit",async e=>{const f=e.target; if(f.id==="facultyReviewForm"){e.preventDefault();submitFacultyReview(f);return} if(f.id==="createEventForm"){e.preventDefault();publishEvent(f);return} if(f.id==="agendaForm"){e.preventDefault();saveAgenda(f);return} if(!["chatForm","commentForm","postForm","profileForm","worldForm"].includes(f.id))return;e.preventDefault();const d=new FormData(f),get=n=>String(d.get(n)||"").trim();
switch(f.id){
case "chatForm":if(!get("text"))return;dmDrafts.delete(chatId);(state.msgs[chatId]??=[]).push(["me",get("text"),replyQuote,new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())]);replyQuote="";persist();messages();$("#chatForm input")?.focus({preventScroll:true});break;
case "commentForm":if(!get("text"))return;(state.comments[f.dataset.post]??=[]).push(get("text"));persist();
 if(f.closest('.note-reader')){
   commentDrafts.delete(f.dataset.post);
   matches();openExplorePost(f.dataset.post);
   const story=modal.querySelector('.note-story');story.scrollTop=story.scrollHeight;
   $('#commentForm input').focus();break;
 }
 comments(f.dataset.post);if(screen==="search")matches();else if(screen==="profile")profile();$("#commentForm input")?.focus();break;
case "postForm":await savePost(f,get);break;
case "profileForm":{
 const name=get('name');if(!name)return;
 if(!persist({name,bio:get('bio'),interests:d.getAll('interests')})){
   $('[role=alert]',f).textContent='Could not save your profile. Check browser storage and try again.';return;
 }
 modal.close();render();info('Profile saved on this device.');break;
}
case "worldForm":if(get("url")&&!safeUrl(get("url"))){info("Use an HTTP or HTTPS campus URL.");return}state.world=safeUrl(get("url"));persist();world();break;
}});
// Scoped entry for the packaged launcher. Standalone previews keep their own navigation.
const requested=new URLSearchParams(location.search).get('app');
const tabletApp=integrated&&!projectsOnly&&parent!==window&&(requested==='calendar'||Object.hasOwn(icons,requested));
if(projectsOnly)screen='projects';
else if(!tabletApp&&Object.hasOwn(icons,requested))screen=requested;
if(tabletApp){
 if(requested==='search')document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!modal.open){
   e.preventDefault();$('#globalSearch').select();
  }
 });
 screen=requested;
 try{photoGrid=localStorage.getItem('dku.explore.view')!=='cards'}catch{}
 if(screen==='projects')projectView='room:general';
 document.documentElement.dataset.tablet=screen;
}
// Standalone Explore and the tablet share one feed, including across open windows.
 const samples=opportunities.slice(state.communityEvents.length);
 let dirty=false,stale=false;
 window.addEventListener('storage',e=>{
   if(e.key==='dku-frontend-style'){
     activeTheme=allThemes.find(t=>t[0]===e.newValue)?.[0]||'classic';
     if(activeTheme==='classic')delete document.documentElement.dataset.skin;
     else document.documentElement.dataset.skin=activeTheme;
   }
   if(schedule&&(e.key==='dku.agenda15.guest'||e.key==='dku.hub.roomPlans.v1'||e.key?.startsWith('dku.hub.roomPlans.v1.'))){
     dirty=true;
     if(!window.frameElement?.inert)schedule.refresh();
   }
   if(e.key!=='dku-social-v3'||!e.newValue)return;
   // Photo posts can be megabytes. A dormant tab only needs the latest state
   // on resume, not every intermediate edit from the foreground document.
   if(window.frameElement?.inert){stale=true;return;}
   syncSocial();
 });
 function syncSocial(resuming=false){
   stale=false;
   const next=cache();
   const relevant={
     home:['communityEvents','join'],search:['name','posts','liked','saved','comments','following'],
     profile:['name','bio','interests','posts','liked','saved','following','join','comments'],messages:['name','unread','msgs','pinned','workspaces'],
     calendar:['join','agenda','communityEvents','scheduleAdded','workspaces','projectDone','name'],
     events:['join','agenda','communityEvents','scheduleAdded'],projects:['workspaces','projectDone','name','pinned']
   };
   dirty ||= relevant[screen]?.some(key=>JSON.stringify(state[key])!==JSON.stringify(next[key]));
   Object.assign(state,next);
   opportunities.splice(0,opportunities.length,...state.communityEvents,...samples);
   if(dirty&&['search','profile'].includes(screen)){dirty=false;updatePosts()}
   else if(!tabletApp&&!['search','profile'].includes(screen))updatePosts();
   if(!resuming&&dirty&&['messages','projects'].includes(screen)){
     const selector=['#chatForm input','#prChat input','#dmSearch'].find(s=>document.activeElement?.matches(s));
     const caret=document.activeElement?.selectionStart;
     dirty=false;
     render();
     if(selector){
       const field=$(selector);
       field?.focus({preventScroll:true});
       field?.setSelectionRange(caret,caret);
     }
   }
   if(screen==='calendar'&&!window.frameElement?.inert&&!resuming)schedule.render();
 }
if(tabletApp){
 window.addEventListener('tablet-pause',()=>{schedule?.clear()});
 window.addEventListener('tablet-resume',()=>{
   if(stale)syncSocial(true);
   const liveEvents=$('[data-action="live-events"]');
   if(liveEvents)liveEvents.hidden=window.frameElement?.dataset.live!=='true';
   if(schedule)schedule.refresh(window.frameElement?.dataset.live==='true');
   if(dirty){
     dirty=false;
     const y=scrollY;
     if(screen==='home')campusHome();
     else if(screen==='messages')messages();
     else render();
     if(modal.open&&modal.dataset.event&&['home','events','calendar'].includes(screen))eventDetails(modal.dataset.event);
     scrollTo(0,y);
   }
   if(screen==='messages')syncLiveChannels();
   if(screen==='home')mapRender?.();
   queueCards();
 });
 window.addEventListener('message',e=>{
   if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='dku:context')return;
   const ctx=e.data.context||{};
   if(typeof ctx.shared==='string'){
     if(modal.open&&modal.querySelector('form')){info('Finish the open draft before sharing here.');return}
     let field;
     if(screen==='messages'){
       chatPeople();
       const preview=document.createElement('p');preview.className='shared-message';preview.dataset.userText='';preview.textContent=ctx.shared;
       modal.querySelector('.stack').before(preview);return;
     }
     if(screen==='calendar'){scheduleForm();field=$('#agendaForm [name=name]')}
     if(screen==='projects'){prHandle('pr-new-task');field=$('#prNewTask [name=title]')}
     if(screen==='events'){eventComposer();field=$('#createEventForm [name=name]')}
     if(screen==='search'){composer();field=$('#postForm [name=body]')}
     if(field){
       field.value=ctx.shared.slice(0,field.maxLength);field.focus();
       if(field.value.length<ctx.shared.length)info('The title was shortened to fit. Review before saving.');
     }
     return;
   }
   if(screen==='calendar'&&ctx.date){
     if(modal.dataset.event&&modal.open)modal.close();
     schedule.jump(ctx.date);
   }
   if(screen==='home'&&ctx.building){if(modal.open)modal.close();mapSelect(ctx.building)}
   if(screen==='events'&&ctx.event&&opportunitiesFor(ctx.event))eventDetails(ctx.event);
   if(screen==='projects'&&ctx.project)viewProject(ctx.project,ctx.room,ctx.task);
   if(screen==='messages'){
     if(ctx.filter==='Projects'){dmFilter='Projects';dmSearch='';mobileChat=false;messages()}
     else if(ctx.chatId)useThread(ctx.chatId);
   }
   if(screen==='profile'&&allPeople.some(p=>p.id===ctx.publicProfile)){
     if(modal.open)modal.close();
     publicProfile=ctx.publicProfile;profileTab='Posts';profile();
   }
   if(screen==='search'){
      query=ctx.query||'';
      if(ctx.published){filterExplore='Posts';fieldTopic='All';query='';if(modal.open)modal.close();scrollTo(0,0);}
      render();
    }
 });
}
$("#services").innerHTML=ico("services")+`<span><span class="desktopText">${esc(campus.short)} </span>Services</span>`;$("#world").innerHTML=ico("world")+`<span><span class="desktopText">Enter ${esc(campus.short)} </span>World</span>`;$("#searchMark").innerHTML=ico("search");render();
updatePosts(true);
})();
