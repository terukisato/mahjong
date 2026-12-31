// 3D TABLE — draws a table view (buildTableView in script.js) with
// three.js, seen from the player's own seat. Loaded on demand by script.js
// only when the 3D table setting is on (the default) and the screen is
// landscape, so nobody else downloads it. Knows nothing about the game's rules or messages: it is handed plain
// data and reports taps back through onTile.
//
// Every tile is matched by id from one state to the next, so a discard, a
// call or a kita is simply "this tile now belongs somewhere else" and it
// flies there. Nothing renders unless something changed.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/vendor/three-0.169.0/RoundedBoxGeometry.js';

// ── Dimensions, in tile widths ──
const W=1,H=1.38,D=0.78,R=0.085,GAP=0.03;
const FELT=11.6, PANEL=3.35, PANEL_Y=D*.3;   // panel: half-size, height = 30% of a flat tile
// Ponds stand POND_GAP clear of the panel: a tile is taller than the panel, so
// a closer first row would hide your own score behind it. This gap keeps the
// whole panel in view. HAND_Z leaves room for a fourth pond row in front of the
// opponents' hands.
const POND_GAP=.72, POND_Z0=PANEL+POND_GAP+H/2, ROW=H+.05;
// Each pond starts at its owner's left edge of the panel. Tiles are taller than
// the panel, so the leaning view would show them off that edge: POND_IN moves
// each pond in from it.
const POND_IN={b:.1,r:0,t:0,l:.6};
const HAND_Z=10.4, MELD_EDGE=FELT-.18;
// Every player's calls start in their own right-hand corner of the mat, always:
// the camera leaves room for those corners beside the page's panels.
const MELD_R=MELD_EDGE;
// Mine lie beside my hand, and a row too long to fit there shrinks toward the
// corner. My Norths lie above them, further up (MY_KITA_Z2) where my discards
// would run into them.
const MY_KITA_Z=7.3, MY_KITA_Z2=4.6;
// Each player's banked Norths: in front of their hand, four of them midway
// between their pond and the next player's tiles.
const KITA_X=4.6, KITA_Z=8.2;
const RACK_A=.5;            // close-up rack: how far it leans back, so flat melds still read as 3D
// My hand stands along the mat's near edge and never leaves it. A full one,
// drawn tile included, starts HAND_LEFT along the edge (the player on my left
// has their calls in that corner) and takes HAND_CLOTH of it, or up to HAND_MOST
// where its tiles would be narrower than HAND_TAP pixels, to stay easy to tap.
// Never more than HAND_SIZE of the screen.
const HAND_CLOTH=.774, HAND_MOST=.85, HAND_LEFT=.12, HAND_SIZE=.7, HAND_TAP=28;
const DRAWN_GAP=.35, HAND_FULL=13*(W+GAP)-GAP+DRAWN_GAP+W;
// Camera: PITCH above the table, 44° of lean toward my seat, through a long lens
// so near and far tiles are close to one size.
const PITCH=(90-44)*Math.PI/180;
const FOV=27.2;
const ANG={b:0,r:Math.PI/2,t:Math.PI,l:-Math.PI/2};
const WIND=['東','南','西','北'];
const CALL_COLOR={pon:'#e3b84a',chi:'#4fbf72',kan:'#a77be0',kita:'#2bb3c4'};   // same as .cg-* in style.css
const CORNER=5;
// Longer rows of calls, in tiles, to find out how far it can step back.
const LONG_ROWS=[CORNER,9,13,18];
const FLY_MS=380, SHIFT_MS=200, LIFT_MS=110, GLIDE_MS=650;
// How densely to draw, in canvas dots per CSS pixel. A discard is only about
// 30px wide, so its fine lines need more dots than the screen has: at least 2,
// up to 3 on phones that have them. MAX_DOTS keeps big screens from paying for
// it; there it eases off, but never below the screen's own density (up to 2).
const MAX_DOTS=6e6;
const density=(w,h)=>{
  const dpr=devicePixelRatio||1;
  return Math.max(Math.min(dpr,2),Math.min(3,Math.max(dpr,2),Math.sqrt(MAX_DOTS/(w*h))));
};
const FACE_BIAS=-.6;        // picks a sharper copy of the tile art than the default
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const ease=k=>1-Math.pow(1-k,3);
const easeIO=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

// host: the element the canvas fills. tiles: window.JanshinTiles.
// onTile(id): one of my tiles was tapped. onLayout(info): where things ended
// up on screen (see report). blocks(): the page's own panels lying over the
// canvas, as {left,right,top,bottom} in canvas pixels; the camera keeps every
// call and North clear of them. onLost(): the graphics context died.
export async function createTable3D({host,tiles,onTile,onLayout,blocks,onLost}){
  const canvas=document.createElement('canvas');
  canvas.className='t3-canvas';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Mahjong table, seen from your seat');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.autoClear=false;
  const maxAniso=renderer.capabilities.getMaxAnisotropy();
  const canvasTex=c=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; return t; };

  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#0b100d');
  const camera=new THREE.PerspectiveCamera(FOV,1,.5,600);
  // My hand lives in its own scene, parented to the camera and drawn after a
  // depth clear, so the table can never poke through it.
  const handScene=new THREE.Scene(), rack=new THREE.Group();
  handScene.add(camera); camera.add(rack);
  handScene.add(new THREE.HemisphereLight(0xfff3dc,0x16261d,1.25));
  { const l=new THREE.DirectionalLight(0xfff0d6,2.45); l.position.set(-6,8.1,22.8); camera.add(l,l.target); }
  scene.add(new THREE.HemisphereLight(0xfff3dc,0x16261d,1.25));
  const sun=new THREE.DirectionalLight(0xfff0d6,2);
  sun.position.set(-6,22,10); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:2,far:50});
  sun.shadow.bias=-.0004; sun.shadow.normalBias=.03;
  scene.add(sun);

  // What polished surfaces (tiles, gold, sticks) reflect: a dim room with a
  // soft lamp over the table and the glow of windows behind my seat. Baked once.
  const envMap=(()=>{
    const room=new THREE.Scene(), box=new THREE.BoxGeometry(1,1,1);
    const add=(color,k,x,y,z,w,h,d,side)=>{
      const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(k),side:side??THREE.FrontSide}));
      m.position.set(x,y,z); m.scale.set(w,h,d); room.add(m);
    };
    add('#8d8a80',1,0,0,0,40,24,40,THREE.BackSide);
    add('#fff4e0',7,-3,10,3,13,.5,9);
    add('#fff1dc',5,0,2,19,26,9,.5); add('#ffe9c8',2.5,-18,3,12,.5,9,12); add('#dfe8ff',1.6,18,3,10,.5,8,12);
    const gen=new THREE.PMREMGenerator(renderer), tex=gen.fromScene(room,.03).texture;
    gen.dispose(); return tex;
  })();
  const gloss=(color,roughness,o)=>new THREE.MeshStandardMaterial({color,roughness,envMap,...o});

  // ── Felt and rim ──
  {
    const c=document.createElement('canvas'); c.width=c.height=1024; const g=c.getContext('2d');
    const grd=g.createRadialGradient(512,512,60,512,512,760);
    grd.addColorStop(0,'#246a4b'); grd.addColorStop(1,'#113a29');
    g.fillStyle=grd; g.fillRect(0,0,1024,1024);
    const img=g.getImageData(0,0,1024,1024), d=img.data;
    for(let i=0;i<d.length;i+=4){ const n=(Math.random()-.5)*12; d[i]+=n; d[i+1]+=n; d[i+2]+=n; }
    g.putImageData(img,0,0);
    g.strokeStyle='rgba(201,168,76,.22)'; g.lineWidth=3; g.strokeRect(30,30,964,964);
    const felt=new THREE.Mesh(new THREE.PlaneGeometry(FELT*2,FELT*2),new THREE.MeshStandardMaterial({map:canvasTex(c),roughness:.97}));
    felt.rotation.x=-Math.PI/2; felt.receiveShadow=true; scene.add(felt);
    const wood=new THREE.MeshStandardMaterial({color:'#3a2315',roughness:.5}), RIM=1.4, RH=.55;
    for(const [x,z,w,d2] of [[0,-(FELT+RIM/2),FELT*2+RIM*2,RIM],[0,FELT+RIM/2,FELT*2+RIM*2,RIM],[-(FELT+RIM/2),0,RIM,FELT*2],[FELT+RIM/2,0,RIM,FELT*2]]){
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,RH,d2),wood); m.position.set(x,RH/2-.05,z); m.receiveShadow=true; scene.add(m);
    }
  }

  // ── Centre panel: a low black block, its art drawn on a canvas ──
  // Straight walls with just the top edge eased, so it catches the light.
  const PANEL_FACE=PANEL-.06, PX=1536;   // half-size of the drawn face; canvas dots
  const panelCanvas=document.createElement('canvas'); panelCanvas.width=panelCanvas.height=PX;
  const panelTex=canvasTex(panelCanvas);
  {
    const block=new THREE.Mesh(new RoundedBoxGeometry(PANEL*2,PANEL_Y*2,PANEL*2,3,.05),gloss('#1d1d1d',.35,{envMapIntensity:.5}));
    block.castShadow=block.receiveShadow=true; scene.add(block);   // its lower half is under the felt
    const top=new THREE.Mesh(new THREE.PlaneGeometry(PANEL_FACE*2,PANEL_FACE*2),new THREE.MeshStandardMaterial({map:panelTex,roughness:.95}));
    top.rotation.x=-Math.PI/2; top.position.y=PANEL_Y+.002; top.receiveShadow=true; scene.add(top);
  }

  // ── Glows ──
  // Turn cue: the active seat's whole section of the panel lights up, from the
  // gold inlay in to the wall gauge and between the seat dividers (static, no
  // pulse, so nothing keeps rendering). INLAY, NOTCH: the inlay drawn in drawPanel.
  // The panel from its centre out: the wall gauge's ring (radius GAUGE) round the
  // hand and tiles left, then each seat's riichi stick and score.
  const GAUGE=1.66, STICK_Z=2.14, SCORE_Z=2.73;
  const INLAY=PANEL_FACE-.13, NOTCH=.2;
  const sectionTexture=()=>{
    const F=PANEL_FACE, u=170, c=document.createElement('canvas'); c.width=Math.round(2*F*u); c.height=Math.round(F*u);
    const g=c.getContext('2d'); g.scale(u,u); g.translate(F,0);   // the panel's centre is top middle, its edge the bottom
    const e=INLAY-.03, k=INLAY-NOTCH-.05, R=GAUGE+.12, a=Math.asin(.05/R);
    g.beginPath(); g.moveTo(-k,k+.05); g.lineTo(-k,e); g.lineTo(k,e); g.lineTo(k,k+.05);
    g.arc(0,0,R,Math.PI/4+a,Math.PI*3/4-a); g.closePath();
    const lit=g.createRadialGradient(0,0,R,0,0,F*1.15);
    lit.addColorStop(0,'rgba(240,196,88,.2)'); lit.addColorStop(1,'rgba(240,196,88,.5)');
    g.fillStyle=lit; g.fill();
    g.shadowColor='rgba(240,200,96,1)'; g.shadowBlur=22; g.lineJoin='round'; g.strokeStyle='rgba(255,224,140,.95)'; g.lineWidth=.035; g.stroke();
    return canvasTex(c);
  };
  // A soft gold pad: lights the ron tile.
  const padTexture=(pw,pd,fill)=>{
    const c=document.createElement('canvas'); c.width=768; c.height=Math.round(768*pd/pw); const g=c.getContext('2d');
    g.beginPath(); g.roundRect(60,60,c.width-120,c.height-120,30);
    g.shadowColor='rgba(240,200,96,1)'; g.shadowBlur=52; g.fillStyle=`rgba(240,200,96,${fill})`; g.fill();
    g.shadowBlur=18; g.strokeStyle='rgba(255,224,140,.95)'; g.lineWidth=5; g.stroke();
    return canvasTex(c);
  };
  const glowMat=(map,color)=>new THREE.MeshBasicMaterial({map,color:color||'#ffffff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  const seatMat=glowMat(sectionTexture()), padMat=glowMat(padTexture(4.4,1.8,.32));
  // Call cue: the caller's edge of the felt, fading toward the centre.
  const edgeTex=(()=>{
    const c=document.createElement('canvas'); c.width=4; c.height=128; const g=c.getContext('2d');
    const grd=g.createLinearGradient(0,128,0,0); grd.addColorStop(0,'#ffffff'); grd.addColorStop(1,'#000000');
    g.fillStyle=grd; g.fillRect(0,0,4,128); return canvasTex(c);
  })();

  // ── Per-seat fixtures: turn glow and riichi stick ──
  const fixtures={};
  for(const id of ['b','r','t','l']){
    const g=new THREE.Group(); g.rotation.y=ANG[id];
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(PANEL_FACE*2,PANEL_FACE),seatMat);
    glow.rotation.x=-Math.PI/2; glow.position.set(0,PANEL_Y+.006,PANEL_FACE/2); glow.visible=false;
    const stick=new THREE.Group();
    const bar=new THREE.Mesh(new RoundedBoxGeometry(2.1,.09,.2,3,.035),gloss('#cdc7ba',.35));
    const dot=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.092,24),gloss('#a81616',.4));
    dot.position.y=.002; bar.castShadow=true; stick.add(bar,dot);
    stick.position.set(0,PANEL_Y+.04,STICK_Z); stick.visible=false;
    g.add(glow,stick); scene.add(g);
    fixtures[id]={g,glow,stick};
  }

  // ── Tiles ──
  // Body: one rounded box, ivory front / blue back split by depth in the
  // shader. Face: a plane on the front carrying the game's own tile art; it
  // reaches a hair into the rounded edge, so the art keeps its size.
  const FACE_BG='#f8f1e2', FM=.07;
  const bodyGeo=new RoundedBoxGeometry(W,H,D,4,R), faceGeo=new THREE.PlaneGeometry(W-2*FM,H-2*FM);
  const BASE=new THREE.Color(.53,.565,.66);   // evens out the warm lamps and leaves headroom, so lit faces stay ivory instead of burning out
  const FACE=BASE.clone().multiplyScalar(1.44);
  const bodyMat=gloss(BASE,.3,{envMapIntensity:.5});
  bodyMat.onBeforeCompile=sh=>{
    sh.uniforms.uIvory={value:new THREE.Color(FACE_BG)};
    sh.uniforms.uBack={value:new THREE.Color('#2b4c91')};
    sh.uniforms.uSplit={value:-D/2+D*.36};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vLz;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLz=position.z;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLz;uniform vec3 uIvory;uniform vec3 uBack;uniform float uSplit;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );',
        // The join is blended over one screen dot (a hard step would be jagged)
        // with a fine shaded groove on its ivory side.
        `float jw=max(fwidth(vLz),.004), ivory=smoothstep(uSplit-jw,uSplit+jw,vLz);
        float groove=1.-smoothstep(.0,.03+jw,abs(vLz-uSplit-.012));
        vec3 tcol=mix(uBack,uIvory,ivory)*(1.-.3*groove); vec4 diffuseColor = vec4( diffuse*tcol, opacity );`);
  };
  const sharpFace=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',
    `diffuseColor*=texture2D(map,vMapUv,${FACE_BIAS.toFixed(2)});`); };
  const CW=256, CH=Math.round(CW*(H-2*FM)/(W-2*FM)), faceMats=new Map();
  // The art's shared shapes live in a <defs> sprite on the page, which an
  // <img> can't see, so each face carries its own copy of them.
  await Promise.all(tiles.keys.map(async key=>{
    const t={v:+key[0],s:key[1],red:key[2]==='r'};
    const svg=tiles.svg(t,CW,CH).replace('>','><defs>'+document.querySelector('#jt-defs defs').innerHTML+'</defs>');
    const c=document.createElement('canvas'); c.width=CW; c.height=CH; const g=c.getContext('2d');
    g.fillStyle=FACE_BG; g.fillRect(0,0,CW,CH);
    const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await img.decode();
    // Carved, not printed: the far lip of every cut catches the light.
    const lip=document.createElement('canvas'); lip.width=CW; lip.height=CH; const l=lip.getContext('2d');
    l.drawImage(img,0,0); l.globalCompositeOperation='source-in'; l.fillStyle='#ffffff'; l.fillRect(0,0,CW,CH);
    g.drawImage(lip,1.6,2); g.drawImage(img,0,0);
    // Duller than the body: a reflection would grey the ink.
    const mat=gloss(FACE,.85,{map:canvasTex(c),envMapIntensity:.12});
    mat.onBeforeCompile=sharpFace; faceMats.set(key,mat);
  }));
  function makeTile(t){
    const grp=new THREE.Group(), body=new THREE.Mesh(bodyGeo,bodyMat);
    body.castShadow=body.receiveShadow=true; grp.add(body);
    const mat=t&&(faceMats.get(t.v+t.s+(t.red?'r':''))||faceMats.get(t.v+t.s));
    if(mat){ const f=new THREE.Mesh(faceGeo,mat); f.position.z=D/2+.002; f.receiveShadow=true; grp.add(f); }
    return grp;
  }

  // Where a tile meets the felt: a soft dark rim under every resting tile, all
  // drawn in one go. Tiles in flight have none.
  const SHADE=.17, shades=(()=>{
    const c=document.createElement('canvas'); c.width=128; c.height=160; const g=c.getContext('2d');
    g.shadowColor='#000'; g.shadowBlur=20; g.shadowOffsetX=400; g.fillStyle='#000'; g.fillRect(20-400,20,88,120);
    const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
      new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.6,depthWrite:false}),200);
    m.frustumCulled=false; m.count=0; scene.add(m); return m;
  })();
  const shM=new THREE.Matrix4(), shQ=new THREE.Quaternion(), shP=new THREE.Vector3(), shS=new THREE.Vector3(), LIE=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
  function placeShades(){
    let n=0;
    for(const e of entries.values()){
      if(e.tw||e.pose.at!=='table'||n>=200) continue;
      const {pos,quat,size}=e.pose, lying=pos.y<H/2-.01;
      // A lying tile's own axes already run along the felt; a standing one is turned down onto it.
      shQ.copy(quat); if(!lying) shQ.multiply(LIE);
      if(lying&&shP.set(0,0,1).applyQuaternion(quat).y<0) shQ.multiply(FLIP);
      shades.setMatrixAt(n++,shM.compose(shP.set(pos.x,.006,pos.z),shQ,shS.set(W*size+SHADE*2,(lying?H:D)*size+SHADE*2,1)));
    }
    shades.count=n; shades.instanceMatrix.needsUpdate=true;
  }
  const FLIP=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);

  // ── Poses ──
  // A pose is {at:'table'|'rack',pos,quat,size}: table poses are in world space,
  // rack poses in my rack's own space.
  const UP=new THREE.Vector3(0,1,0), eu=new THREE.Euler();
  const seatPose=(id,x,y,z,rx,rz)=>{
    const q=new THREE.Quaternion().setFromAxisAngle(UP,ANG[id]);
    return {at:'table',size:1,pos:new THREE.Vector3(x,y,z).applyQuaternion(q),
      quat:q.multiply(new THREE.Quaternion().setFromEuler(eu.set(rx,0,rz)))};
  };
  const flat=(id,x,z,rz=0,down=false)=>seatPose(id,x,D/2,z,down?Math.PI/2:-Math.PI/2,rz);
  // Hinged at the tile's back-bottom edge, leaning back toward the camera.
  const rackQuat=new THREE.Quaternion().setFromEuler(eu.set(-RACK_A,0,0));
  const LIFT=.22;   // how far the selected tile stands up
  const rackPose=(x,lift=0)=>({at:'rack',size:1,quat:rackQuat.clone(),
    pos:new THREE.Vector3(0,H/2+lift,D/2).applyQuaternion(rackQuat).add(new THREE.Vector3(x,0,HAND_Z-D/2))});

  // ── Layout: view → every tile's pose ──
  // The tiles of a meld from the owner's left to right, the called one turned
  // sideways and placed by who it came from — the same order as renderMeld in
  // script.js: left end = from the player on the left, right end = right.
  function meldSlots(meld,seat,n){
    const ts=meld.tiles, slot=(tile,o)=>({tile,...o});
    if(meld.type==='kan'&&meld.kanType==='ankan') return ts.map((t,i)=>slot(t,{down:i===0||i===3}));
    const kakan=meld.type==='kan'&&meld.kanType==='kakan';
    const last={chi:0,pon:2,kan:3}[meld.type]??0;
    const called=kakan?ts[2]:ts.find(t=>t.id===meld.calledTileId)||ts[last];
    const own=(kakan?ts.slice(0,2):ts.filter(t=>t!==called)).map(t=>slot(t));
    const side=slot(called,{side:true,added:kakan?ts[3]:null});
    if(meld.type==='chi') return [side,...own];
    const from=meld.fromSeat, right=from===undefined||from===(seat+1)%n, left=from===(seat-1+n)%n;
    if(right) return [...own,side];
    if(left) return [side,...own];
    return [own[0],side,...own.slice(1)];
  }
  // Lays melds out from the owner's right corner leftward, the first outermost.
  function layMelds(s,n,put){
    let xr=MELD_R;
    for(const {meld,isNew,addedTile} of s.melds){
      const slots=meldSlots(meld,s.abs,n);
      for(let k=slots.length-1;k>=0;k--){
        const {tile,side,down,added}=slots[k], f=side?H:W, dep=side?W:H;
        put(tile,xr-f/2,MELD_EDGE-dep/2,side?Math.PI/2:0,down,isNew);
        if(added) put(added,xr-f/2,MELD_EDGE-dep-GAP-W/2,Math.PI/2,false,isNew||addedTile);
        xr-=f+GAP;
      }
      xr-=.3;
    }
    return xr;   // left end of the melds, less a gap
  }
  const pondLeft=id=>-PANEL+POND_IN[id];
  function pondPose(id,list,i){
    // Rows of six; the last one runs on. Mine is the third, as my hand stands
    // where a fourth would lie.
    const row=Math.min(id==='b'?2:3,Math.floor(i/6));
    let x=pondLeft(id);
    for(let k=row*6;k<i;k++) x+=(list[k].tile.riichi?H:W)+GAP;
    const ri=list[i].tile.riichi, f=ri?H:W, dep=ri?W:H;
    return flat(id,x+f/2,POND_Z0-H/2+row*ROW+dep/2,ri?Math.PI/2:0);
  }
  const kitaPose=(id,k)=>flat(id,KITA_X+W/2+k*(W+GAP),id!=='b'?KITA_Z:longPond?MY_KITA_Z2:MY_KITA_Z);
  let longPond=false;   // my discards reach my Norths
  // How much my calls shrink to stay right of my hand on screen, counting the
  // drawn tile's place. scr (measured by fitCamera) is the screen width of one
  // unit at the row's far and near edge, and of my hand.
  let scr=null;
  function fitMyCalls(s,n){
    const calls=s.melds.length; if(!scr||!calls) return 1;
    const end=scr.left+((13-3*calls)*(W+GAP)-GAP+DRAWN_GAP+W+.3)*scr.hand;
    const row=-.3-GAP+s.melds.reduce((a,{meld})=>a+.3+meldSlots(meld,s.abs,n).reduce((w,o)=>w+(o.side?H:W)+GAP,0),0);
    return Math.min(1,(MELD_R-Math.max(end/scr.far,end/scr.near))/row);
  }
  let myMelds=[], handEnd={};
  let shown=[];   // poses of every call and North on the table, which must stay in view
  function layout(v){
    const out=new Map(), n=v.seats.length;
    const add=(key,item)=>{ if(!out.has(key)) out.set(key,item); };
    myMelds=[]; handEnd={}; shown=[];
    const show=pose=>{ shown.push(pose); return pose; };
    for(const s of v.seats){
      const {id}=s;
      if(s.isMe){
        const {tiles:hand,drawTile}=v.hand, drawn=drawTile&&v.myTurn?drawTile:null;
        const marks=v.hand.marks||{}, lift=t=>t.id===selId||marks[t.id]?LIFT:t.id===hoverId?.08:0;
        // Clickable exactly when the 2D table's tiles are.
        hand.forEach((t,i)=>add('t'+t.id,{tile:t,pose:rackPose(i*(W+GAP)+W/2,lift(t)),click:v.hand.interactive,mark:marks[t.id]}));
        const drawnX=hand.length*(W+GAP)-GAP+DRAWN_GAP+W/2;
        handEnd.b=rackPose(drawnX);
        if(drawn) add('t'+drawn.id,{tile:drawn,pose:rackPose(drawnX,lift(drawn)),click:true,mark:marks[drawn.id],from:v.hand.drawnNew?rackPose(drawnX,1.1):null});
        const size=fitMyCalls(s,n);
        layMelds(s,n,(tile,x,z,rz,down)=>{   // shrunk toward the corner
          const p=flat('b',MELD_R-(MELD_R-x)*size,MELD_EDGE-(MELD_EDGE-z)*size,rz,down);
          p.size=size; p.pos.y*=size; myMelds.push(p); add('t'+tile.id,{tile,pose:p});
        });
        longPond=s.discards.length>19;
        s.kita.forEach(({tile},k)=>add('t'+tile.id,{tile,pose:show(kitaPose('b',k))}));
      }else{
        // Anchored on the 13-tile count, so a draw adds a tile at the owner's
        // right without shifting the row.
        const cnt=Math.min(s.handSize||0,16), base=cnt%3===2?cnt-1:cnt, hw=base*(W+GAP)-GAP;
        // Calls from the owner's right corner, the hand left of them.
        const room=.5+hw+DRAWN_GAP+W, flats=[];
        const xl=layMelds(s,n,(tile,x,z,rz,down,isNew)=>flats.push({tile,x,z,rz,down,isNew}));
        const x0=Math.min(-hw/2,xl-room);
        const up=x=>seatPose(id,x,H/2,HAND_Z,0,0);
        // An open hand (replays) lies face up in the row of the calls.
        const open=x=>flat(id,x,MELD_EDGE-H/2);
        const endX=x0+hw+DRAWN_GAP+W/2; handEnd[id]=s.open?open(endX):up(endX);
        for(let i=0;i<cnt;i++){
          const extra=i>=base, x=extra?endX:x0+i*(W+GAP)+W/2, t=s.open?.[i];
          const p=t?show(open(x)):up(x), from=extra&&s.drew?(t?open(endX):up(endX)):null;
          if(from) from.pos.y+=1.1;
          add(t?'t'+t.id:'h'+id+i,{tile:t||null,pose:p,from});
        }
        for(const f of flats) add('t'+f.tile.id,{tile:f.tile,pose:show(flat(id,f.x,f.z,f.rz,f.down)),from:f.isNew?handEnd[id]:null});
        s.kita.forEach(({tile,isNew},k)=>add('t'+tile.id,{tile,from:isNew?handEnd[id]:null,pose:show(kitaPose(id,k))}));
      }
      s.discards.forEach(({tile,isNew},i)=>add('t'+tile.id,{tile,pose:pondPose(id,s.discards,i),from:isNew?handEnd[id]:null}));
    }
    return out;
  }

  // ── Animation (render on demand) ──
  const tweens=new Set();
  let raf=0, active=false;
  function invalidate(){ if(active&&!raf) raf=requestAnimationFrame(frame); }
  function tween(ms,fn,done){ const tw={t0:performance.now(),ms:reduce.matches?1:ms,fn,done}; tweens.add(tw); invalidate(); return tw; }
  function frame(now){
    raf=0; if(!active) return;
    for(const tw of [...tweens]){
      const k=Math.min(1,Math.max(0,(now-tw.t0)/tw.ms)); tw.fn(k);
      if(k>=1){ tweens.delete(tw); tw.done?.(); }
    }
    draw();
    if(tweens.size) invalidate();
  }
  function draw(){
    placeShades();
    camera.updateMatrixWorld(true);   // it has a parent, so render() won't
    renderer.clear(); renderer.render(scene,camera);
    renderer.clearDepth(); renderer.render(handScene,camera);
  }

  // ── Tiles on the table, by key ──
  const entries=new Map();
  const holder=at=>at==='rack'?rack:scene;
  // A replay's verdict on a tile of mine: a coloured frame with a label on top.
  const MARK={you:['#e86060','You'],best:['#7fd18b','Best']}, MARK_TOP=.34, markMats={};
  const markGeo=new THREE.PlaneGeometry(W+.06,H+.06+MARK_TOP).translate(0,MARK_TOP/2,D/2+.02);
  function markMat(kind){
    if(markMats[kind]) return markMats[kind];
    const [ink,text]=MARK[kind], k=200, c=document.createElement('canvas'); c.width=(W+.06)*k; c.height=(H+.06+MARK_TOP)*k;
    const g=c.getContext('2d'), top=MARK_TOP*k, b=.06*k;
    g.strokeStyle=g.fillStyle=ink; g.lineWidth=b;
    g.beginPath(); g.roundRect(b/2,top+b/2,c.width-b,c.height-top-b,R*k); g.stroke();
    g.beginPath(); g.roundRect(0,0,c.width,top+b,[R*k,R*k,0,0]); g.fill();
    g.fillStyle='#111'; g.font=`700 ${top*.86}px 'Noto Sans JP',sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,c.width/2,top*.56);
    return markMats[kind]=new THREE.MeshBasicMaterial({map:canvasTex(c),transparent:true});
  }
  function setMark(e,kind){
    if(e.mark===kind) return;
    e.mark=kind; e.markMesh?.removeFromParent(); e.markMesh=null;
    if(kind) e.mesh.add(e.markMesh=new THREE.Mesh(markGeo,markMat(kind)));
  }
  function settle(e){ tweens.delete(e.tw); e.tw=null; e.mesh.position.copy(e.pose.pos); e.mesh.quaternion.copy(e.pose.quat); e.mesh.scale.setScalar(e.pose.size); }
  // Moves a mesh from wherever it is now to `pose`. A move to another part of
  // the table is thrown in an arc; one along the same row just slides.
  function moveTo(mesh,pose,ms,arc,done){
    const h=holder(pose.at);
    if(mesh.parent!==h){ camera.updateMatrixWorld(true); h.attach(mesh); }
    const p0=mesh.position.clone(), q0=mesh.quaternion.clone(), s0=mesh.scale.x;
    return tween(ms,k=>{
      const e=ease(k);
      mesh.position.lerpVectors(p0,pose.pos,e); mesh.position.y+=Math.sin(Math.PI*k)*arc;
      mesh.quaternion.slerpQuaternions(q0,pose.quat,e); mesh.scale.setScalar(s0+(pose.size-s0)*e);
    },done);
  }
  const same=(a,b)=>a.at===b.at&&Math.abs(a.size-b.size)<1e-4&&a.pos.distanceToSquared(b.pos)<1e-6&&Math.abs(a.quat.dot(b.quat))>1-1e-6;
  function place(items,snap){
    for(const [key,e] of entries) if(!items.has(key)){ tweens.delete(e.tw); e.mesh.removeFromParent(); entries.delete(key); }
    for(const [key,it] of items){
      let e=entries.get(key);
      if(!e){
        e={key,tile:it.tile,id:it.tile?.id,click:!!it.click,mesh:makeTile(it.tile),pose:it.pose,tw:null}; entries.set(key,e);
        e.mesh.userData.entry=e; setMark(e,it.mark);
        const from=!snap&&it.from;
        holder(it.pose.at).add(e.mesh);
        if(!from){ settle(e); continue; }
        holder(from.at).add(e.mesh); e.mesh.position.copy(from.pos); e.mesh.quaternion.copy(from.quat);
        e.tw=moveTo(e.mesh,it.pose,FLY_MS,from.quat.equals(it.pose.quat)?0:.9,()=>{ e.tw=null; });
        continue;
      }
      e.click=!!it.click; setMark(e,it.mark);
      if(same(e.pose,it.pose)){ if(snap&&e.tw) settle(e); continue; }
      const old=e.pose; e.pose=it.pose; tweens.delete(e.tw);
      if(snap){ holder(it.pose.at).add(e.mesh); settle(e); continue; }
      const slide=old.at===it.pose.at&&Math.abs(old.quat.dot(it.pose.quat))>1-1e-6;
      e.tw=moveTo(e.mesh,it.pose,slide?(old.pos.x===it.pose.pos.x?LIFT_MS:SHIFT_MS):FLY_MS,slide?0:.9,()=>{ e.tw=null; });
    }
  }

  // ── Centre panel art ──
  let panelSig='';
  function drawPanel(v,force){
    const seats=v.seats.map(s=>[s.id,s.score===undefined?'':String(s.score)]);
    const sig=JSON.stringify([v.wind,v.round,v.wall,v.wallMax,seats]);
    if(sig===panelSig&&!force) return;
    panelSig=sig;
    // Drawn in tile widths, centred on the panel.
    const g=panelCanvas.getContext('2d'), u=PX/2/PANEL_FACE, F=PANEL_FACE;
    const font=(w,size,f)=>{ g.font=`${w} ${size}px '${f}'`; };
    g.setTransform(u,0,0,u,PX/2,PX/2);
    const bg=g.createRadialGradient(0,0,.4,0,0,F*1.3);
    bg.addColorStop(0,'#232323'); bg.addColorStop(1,'#151515');
    g.fillStyle=bg; g.fillRect(-F,-F,F*2,F*2);
    // A fine gold inlay with notched corners.
    const e=INLAY, n=NOTCH;
    g.beginPath(); g.moveTo(-e+n,-e);
    for(const [a,b] of [[1,-1],[1,1],[-1,1],[-1,-1]]){
      const flip=a*b<0;   // which side of the corner the line arrives on
      g.lineTo(flip?a*(e-n):a*e,flip?b*e:b*(e-n)); g.lineTo(a*(e-n),b*(e-n)); g.lineTo(flip?a*e:a*(e-n),flip?b*(e-n):b*e);
    }
    g.closePath(); g.lineJoin='miter'; g.strokeStyle='rgba(217,182,92,.8)'; g.lineWidth=.028; g.stroke();
    // Seat dividers, from the corners in to the gauge.
    g.strokeStyle='rgba(217,182,92,.3)'; g.lineWidth=.022; g.beginPath();
    for(const a of [1,3,5,7]){ const c=Math.cos(a*Math.PI/4), q=Math.sin(a*Math.PI/4); g.moveTo(c*(GAUGE+.18),q*(GAUGE+.18)); g.lineTo(c*(e-n)*Math.SQRT2,q*(e-n)*Math.SQRT2); }
    g.stroke();
    // The wall gauge: a gold ring in a sunken track, draining as the wall runs down.
    const RG=GAUGE, p=v.wallMax?Math.min(1,v.wall/v.wallMax):0, from=-Math.PI/2;
    g.lineCap='round';
    g.strokeStyle='#0a0a0a'; g.lineWidth=.13; g.beginPath(); g.arc(0,0,RG,0,7); g.stroke();
    g.strokeStyle='rgba(255,255,255,.07)'; g.lineWidth=.014; g.beginPath(); g.arc(0,0,RG+.072,0,7); g.stroke();
    if(p>0){
      const lit=g.createLinearGradient(0,-RG,0,RG); lit.addColorStop(0,'#f3d98c'); lit.addColorStop(1,'#b98f34');
      g.strokeStyle=lit; g.lineWidth=.075; g.beginPath(); g.arc(0,0,RG,from,from+p*2*Math.PI); g.stroke();
    }
    // Round (東₁) over the tiles left, worded as on the 2D table.
    g.textBaseline='alphabetic'; g.textAlign='left';
    const wind=WIND[v.wind-1]||'', no=String(v.round);
    g.save(); g.scale(RG/1.24,RG/1.24);
    font(900,1.02,'Noto Serif JP'); const ww=g.measureText(wind).width;
    font(700,.56,'Noto Serif JP'); const nw=g.measureText(no).width, x0=-(ww+.05+nw)/2;
    g.fillStyle='#f0d080'; g.fillText(no,x0+ww+.05,.24);
    font(900,1.02,'Noto Serif JP'); g.fillText(wind,x0,.18);
    const left=String(v.wall);
    font(700,.46,'Noto Sans JP'); const lw=g.measureText(left).width;
    font(400,.27,'Noto Sans JP'); const tw=g.measureText('tiles').width, x1=-(lw+.09+tw)/2;
    g.fillStyle='rgba(239,230,207,.75)'; g.fillText('tiles',x1+lw+.09,.78);
    font(700,.46,'Noto Sans JP'); g.fillStyle='#efe6cf'; g.fillText(left,x1,.78);
    g.restore();
    // Scores fill the row between the stick's slot and the edge, all one size;
    // a very long one brings them all down to fit. Seat winds are on the plates.
    font(700,1,'Noto Sans JP');
    const size=Math.min(.72,2.8/Math.max(1,...seats.map(([,pts])=>g.measureText(pts).width)));
    for(const [id,pts] of seats){
      g.save(); g.rotate(-ANG[id]);
      // The riichi stick's slot, always there.
      g.beginPath(); g.roundRect(-1.1,STICK_Z-.13,2.2,.26,.06);
      g.fillStyle='#0c0c0c'; g.fill(); g.strokeStyle='rgba(217,182,92,.22)'; g.lineWidth=.016; g.stroke();
      font(700,size,'Noto Sans JP'); g.textBaseline='alphabetic'; g.fillStyle='#f5eeda';
      g.fillText(pts,-g.measureText(pts).width/2,SCORE_Z+size*.367);   // digits are .73 tall
      g.restore();
    }
    panelTex.needsUpdate=true;
  }

  // ── Camera: fixed pitch; distance and aim solved so every seat's tiles fit
  // above my rack, with every call and North clear of the page's own panels ──
  const tmp=new THREE.Vector3();
  let vw=0, vh=0, rackTop=0, fitSig='', base=null, camTw=null;
  const tileCorners=p=>{
    const out=[]; for(const x of [-W/2,W/2]) for(const y of [-H/2,H/2]) for(const z of [-D/2,D/2])
      out.push(new THREE.Vector3(x,y,z).multiplyScalar(p.size).applyQuaternion(p.quat).add(p.pos));
    return out;
  };
  // Sizes my rack so a full hand takes `size` of the canvas width (capped by
  // height), its left end and bottom edge at the given NDC. Returns its top edge
  // and the width of one of its units. Perspective makes the near edge wider
  // than the anchor's depth predicts, so the projected rack is measured and
  // corrected a few times.
  function placeRack(left,bottom,size){
    const hand=[W/2,HAND_FULL-W/2].flatMap(x=>tileCorners(rackPose(x)));
    const dist=12, ph=2*dist*Math.tan(camera.fov*Math.PI/360), pw=ph*camera.aspect, cap=ph*.27*HAND_SIZE/H;
    let s=Math.min(pw*size/HAND_FULL,cap), offX=0, offY=0, box;
    const measure=()=>{
      camera.updateMatrixWorld(true);
      box={l:Infinity,r:-Infinity,b:Infinity,t:-Infinity};
      for(const q of hand){
        tmp.copy(q).applyMatrix4(rack.matrixWorld).project(camera);
        box.l=Math.min(box.l,tmp.x); box.r=Math.max(box.r,tmp.x); box.b=Math.min(box.b,tmp.y); box.t=Math.max(box.t,tmp.y);
      }
    };
    rack.rotation.set(RACK_A,0,0);
    for(let i=0;i<6;i++){
      rack.scale.setScalar(s);
      const a=new THREE.Vector3(HAND_FULL/2,0,HAND_Z).multiplyScalar(s).applyEuler(rack.rotation);
      rack.position.set(-a.x+offX,-ph/2-a.y+offY,-dist-a.z);
      measure();
      offX+=(left-box.l)/2*pw; offY+=(bottom-box.b)/2*ph;
      if(i<4) s=Math.min(s*2*size/(box.r-box.l),cap);   // the last rounds only settle its place
    }
    return {top:box.t,unit:(box.r-box.l)/HAND_FULL};
  }
  // My hand for the camera as it stands, on the line my calls stand on. `most`
  // is its full size; sizes are in NDC units per tile.
  function handSpot(most){
    const l=tmp.set(-MELD_EDGE,0,MELD_EDGE).project(camera).x, edge=tmp.set(MELD_EDGE,0,MELD_EDGE).project(camera).x-l;
    const unit=Math.min(most,edge*HAND_MOST/HAND_FULL,Math.max(2*HAND_TAP/vw,edge*HAND_CLOTH/HAND_FULL));
    return {unit,bottom:tmp.y,left:l+edge*HAND_LEFT};
  }
  function fitPoints(ids){
    const pts=[];
    const at=(id,x,y,z)=>pts.push(new THREE.Vector3(x,y,z).applyAxisAngle(UP,ANG[id]));
    for(const x of [pondLeft('b')-.1,pondLeft('b')+6.3]) for(const z of [POND_Z0-H/2,POND_Z0-H/2+3*ROW]) at('b',x,0,z);
    for(const id of ids){
      if(id==='b') continue;
      for(const x of [-6.8,6.8]) for(const y of [0,H]) for(const z of [HAND_Z-D/2,HAND_Z+D/2]) at(id,x,y,z);
      if(id!=='l') for(const y of [0,D]) for(const z of [MELD_EDGE,MELD_EDGE-H]) at(id,MELD_R,y,z);
    }
    return pts;
  }
  // The top of a flat tile (face up or down), and the box it takes up on screen.
  const faceCorners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{
    const q=new THREE.Vector3(x*W/2,y*H/2,0).applyQuaternion(p.quat).add(p.pos); q.y+=D/2; return q;
  });
  function screenBox(pts){
    const b={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
    for(const q of pts){
      tmp.copy(q).project(camera); const x=(tmp.x+1)/2*vw, y=(1-tmp.y)/2*vh;
      b.left=Math.min(b.left,x); b.right=Math.max(b.right,x); b.top=Math.min(b.top,y); b.bottom=Math.max(b.bottom,y);
    }
    return b;
  }
  function fitCamera(v,glide){
    if(!vw||!vh) return;
    // A panel that grows a hair (another digit in the honba count) must not move
    // the camera or the nameplates, so small changes are ignored.
    const PAD=6, near=(a,b)=>['left','right','top','bottom'].every(k=>Math.abs(a[k]-b[k])<=PAD);
    let walls=(blocks?.()||[]).map(b=>({left:b.left-PAD,right:b.right+PAD,top:b.top-PAD,bottom:b.bottom+PAD}));
    if(base?.walls.length===walls.length&&walls.every((w,i)=>near(w,base.walls[i]))) walls=base.walls;
    const key=[vw,vh,v.seats.length,...walls.flatMap(b=>[b.left,b.right,b.top,b.bottom].map(Math.round))].join();
    const sig=()=>key+[...shown,...myMelds].flatMap(p=>[p.pos.x.toFixed(1),p.pos.z.toFixed(1)]).join();
    if(sig()===fitSig) return;
    const first=!fitSig;
    if(camTw){ tweens.delete(camTw); camTw=null; }
    const from={pos:camera.position.clone(),quat:camera.quaternion.clone(),rp:rack.position.clone(),rs:rack.scale.x};
    camera.aspect=vw/vh; camera.updateProjectionMatrix();
    const dir=new THREE.Vector3(0,Math.sin(PITCH),Math.cos(PITCH));
    const aim=(tz,d)=>{ camera.position.set(0,0,tz).addScaledVector(dir,d); camera.lookAt(0,0,tz); camera.updateMatrixWorld(); };
    aim(0,30);
    const {top:t0,unit:most}=placeRack(-1,-1,HAND_SIZE), tall=(t0+1)/most;   // its height per unit of size
    const corner=[0,D].map(y=>new THREE.Vector3(MELD_R,y,MELD_EDGE));   // where my calls start, kept on screen beside my hand
    const low0=-1+2*6/vh, top=1-2*10/vh, side=1-2*6/vw;
    let faces=[], pts=[], wide=HAND_FULL;   // my hand's width, in its own units
    const fits=(tz,d)=>{
      aim(tz,d);
      const my=handSpot(most), bot=my.bottom+tall*my.unit+.02, handL=my.left-2/vw, handR=my.left+my.unit*wide+2/vw;
      for(const q of pts){
        tmp.copy(q).applyMatrix4(camera.matrixWorldInverse); if(tmp.z>-.5) return false;
        tmp.applyMatrix4(camera.projectionMatrix);
        // Above my hand, or in the free space beside it.
        if(Math.abs(tmp.x)>side||tmp.y>top||tmp.y<(tmp.x<handL||tmp.x>handR?-top:bot)) return false;
      }
      for(const q of corner){ tmp.copy(q).project(camera); if(tmp.x>side||tmp.y<low0) return false; }
      if(walls.length) for(const f of faces){
        const s=screenBox(f);
        if(walls.some(w=>s.left<w.right&&s.right>w.left&&s.top<w.bottom&&s.bottom>w.top)) return false;
      }
      return true;
    };
    // The closest fitting distance. Further back isn't always fine: the table
    // shrinks behind a hand that doesn't. So step out to the first that fits.
    const FAR=400, minD=tz=>{
      let hi=16; while(hi<90&&!fits(tz,hi)) hi*=1.05;
      if(hi>=90) return FAR;
      let lo=hi/1.05; for(let i=0;i<11;i++){ const m=(lo+hi)/2; fits(tz,m)?hi=m:lo=m; }
      return hi;
    };
    // The aim point that lets the camera sit closest: a coarse scan (the panels
    // can make more than one dip), then a golden-section search around the best.
    const closest=()=>{
      let best=0, bestD=FAR;
      for(let z=-14;z<=16;z+=2){ const m=minD(z); if(m<bestD){ bestD=m; best=z; } }
      if(bestD===FAR) return null;
      let a=best-2,b=best+2; const g=.618; let c=b-g*(b-a),d=a+g*(b-a),fc=minD(c),fd=minD(d);
      for(let i=0;i<14;i++){
        if(fc<fd){ b=d; d=c; fd=fc; c=b-g*(b-a); fc=minD(c); }
        else{ a=c; c=d; fc=fd; d=a+g*(b-a); fd=minD(d); }
        if(Math.min(fc,fd)<bestD){ bestD=Math.min(fc,fd); best=fc<fd?c:d; }
      }
      return {tz:best,dist:bestD};
    };
    // On squarer screens the width decides the distance, which would leave the
    // table high up with nothing below it: lower it until its rim reaches the
    // bottom, stepping back a little (LOWER at most) to keep the corners in view.
    const LOWER=1.09, gapBelow=(tz,d)=>{ aim(tz,d); return tmp.set(0,-.4,FELT+1.4).project(camera).y>-1; };
    const solve=()=>{
      const spot=closest()||{tz:0,dist:FAR}; let {tz,dist}=spot;
      for(let i=0;i<40&&gapBelow(tz,dist);i++){
        const d=minD(tz-.25); if(d>spot.dist*LOWER) break;
        tz-=.25; dist=d;
      }
      return {tz,dist:dist*1.001};
    };
    // The camera's usual view keeps every corner clear for the calls that start
    // there (CORNER tiles of them), so it doesn't move when somebody calls. Only
    // a longer row or a North that would be hidden there makes it step back.
    const look=(ids,calls,view)=>{
      faces=calls; pts=[...fitPoints(ids),...calls.flat()];
      return view&&fits(view.tz,view.dist)?view:solve();
    };
    // Boxes half a tile apart, each long enough for a sideways tile that starts
    // anywhere up to the next one: a tile sticking out of them by a hair would
    // move the camera, and my hand with it.
    const rows=(ids,n)=>ids.slice(1).flatMap(id=>Array.from({length:n*2},(_,k)=>
      [MELD_R-k/2,MELD_R-k/2-H-.5].flatMap(x=>[MELD_EDGE,MELD_EDGE-W*2-GAP].map(z=>new THREE.Vector3(x,D,z).applyAxisAngle(UP,ANG[id])))));
    // Stepping back also moves my hand up the screen. How high it gets then, in
    // pixels, with a selected tile standing up: my nameplate stays above that.
    const usual=ids=>{
      const view=look(ids,rows(ids,CORNER));
      const norths=ids.length===3?ids.slice(1).flatMap(id=>[0,1,2,3].map(k=>faceCorners(kitaPose(id,k)))):[];
      const hand=Math.max(...LONG_ROWS.map(n=>{
        const {tz,dist}=look(ids,[...rows(ids,n),...norths],view); aim(tz,dist);
        const my=handSpot(most);
        return (my.bottom+tall*my.unit+1)/2*vh+LIFT*my.unit/2*vw;
      }));
      return {...view,hand};
    };
    const ids=v.seats.map(s=>s.id);
    if(base?.key!==key) base={key,walls,...usual(ids),other:usual(ids.length===3?['b','r','t','l']:['b','r','l'])};
    fixPlates(ids.length,walls);
    layout(v);
    wide=HAND_FULL-3*v.seats[0].melds.length*(W+GAP);
    const best=look(ids,shown.map(faceCorners),base);
    const {tz,dist}=best;
    aim(tz,dist);
    const my=handSpot(most);
    const hand=placeRack(my.left,my.bottom,my.unit*HAND_FULL/2);
    rackTop=hand.top;
    const unit=(y,z)=>tmp.set(1,y,z).project(camera).x;
    scr={far:unit(0,MELD_EDGE-H),near:unit(D,MELD_EDGE),hand:hand.unit,left:my.left};
    layout(v);
    fitSig=sig();
    report();
    if(!glide||first||(from.pos.distanceTo(camera.position)<.02&&Math.abs(from.rs-rack.scale.x)<.001&&from.rp.distanceTo(rack.position)<.01)) return;
    const to={pos:camera.position.clone(),quat:camera.quaternion.clone(),rp:rack.position.clone(),rs:rack.scale.x};
    const pose=e=>{
      camera.position.lerpVectors(from.pos,to.pos,e); camera.quaternion.slerpQuaternions(from.quat,to.quat,e);
      rack.position.lerpVectors(from.rp,to.rp,e); rack.scale.setScalar(from.rs+(to.rs-from.rs)*e);
    };
    pose(0);
    camTw=tween(GLIDE_MS,k=>pose(easeIO(k)),()=>{ camTw=null; });
  }
  // Where the nameplates go, in canvas pixels. They never move during a game:
  // the spots come from the view of a table without calls, and are worked out
  // again only for another screen size or number of players. Mine ends to
  // the left of my discards, the across one starts to the right of theirs and hangs
  // just below their hand (top), both with a gap of .6 of a tile so they don't
  // crowd the discards, or less (down to near) where they would cover a call past
  // room; the side ones start at the rim, level with the panel. other holds the spots with 3
  // players in a 4-player game and the other way round, so the plates can be the
  // same size in both.
  let plates=null;
  function fixPlates(seats,walls){
    const key=[vw,vh,seats,...walls.flatMap(b=>[b.left,b.right,b.top,b.bottom].map(Math.round))].join();
    if(plates?.key!==key) plates={key,...plateSpots(base,seats),other:plateSpots(base.other,7-seats)};
  }
  function plateSpots({tz,dist,hand},seats){
    camera.position.set(0,Math.sin(PITCH)*dist,tz+Math.cos(PITCH)*dist); camera.lookAt(0,0,tz); camera.updateMatrixWorld();
    const at=(x,y,z)=>{ tmp.set(x,y,z).project(camera); return {x:(tmp.x+1)/2*vw,y:(1-tmp.y)/2*vh}; };
    const rim=FELT+.3;
    const mine=gap=>{ const x=pondLeft('b')-gap; return Math.min(at(x,0,8.35).x,at(x,D,8.35).x,at(x,D,6).x); };
    const theirs=gap=>{ const x=-pondLeft('t')+gap; return Math.max(at(x,D,-5).x,at(x,D,-9).x); };
    // On squarer screens they have to lie on the table: over the end of a hand
    // away from that player's calls, past the end of their discards.
    const square=vw<vh*1.6, [sideR,sideL]=square?[5,-5]:[-1.9,-1.9];
    // A side player's discards: how far out they reach, and their far and near ends.
    const out=POND_Z0-H/2+ROW*4+.15, pond=(x,far,near)=>({x:at(x,D,PANEL+.2).x,top:at(x,D,far).y,bottom:at(x,0,near).y});
    // The outer (row) and inner side of the row a side player's hand and calls
    // lie in: two lines each (foot and top of the tiles), far end to near end.
    const row=x=>[0,D].map(y=>[at(x,y,-MELD_R),at(x,y,MELD_R)]);
    const pondR=pond(out,-pondLeft('r')-6.8,-pondLeft('r')+.1);
    return {
      b:{end:mine(.6),near:mine(.3),room:at(-9.6,D,8.1).x,y:at(0,.5,8.1).y,hand},
      ...seats===4&&{t:{start:theirs(.6),near:theirs(.08),room:at(10,D,-8.2).x,top:at(0,0,-9.6).y,bottom:at(4.2,D,pondLeft('r')+.1).y}},
      r:{start:at(rim,.5,sideR).x,y:at(rim,.5,sideR).y,row:row(MELD_EDGE),inner:row(MELD_EDGE-H),pond:pondR,...square&&{top:pondR.bottom+4}},
      l:{end:at(-rim,.5,sideL).x,y:at(-rim,.5,sideL).y,row:row(-MELD_EDGE),inner:row(H-MELD_EDGE),pond:pond(-out,pondLeft('l')-.1,pondLeft('l')+6.8)}};
  }
  function report(){
    // lift: how far a selected tile stands up, for the action buttons
    onLayout?.({width:vw,height:vh,rackHeight:(rackTop+1)/2*vh,plates,lift:LIFT*scr.hand/2*vw});
  }

  // ── Input ──
  let selId=null, hoverId=null, view=null;
  const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
  function tileAt(ev){
    const r=canvas.getBoundingClientRect(); if(!r.width) return null;
    ndc.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);
    camera.updateMatrixWorld(true); ray.setFromCamera(ndc,camera);
    let o=ray.intersectObjects(rack.children,true)[0]?.object;
    while(o&&!o.userData.entry) o=o.parent;
    return o?.userData.entry.click?o.userData.entry.id:null;
  }
  canvas.addEventListener('click',ev=>{ const id=tileAt(ev); if(id!=null) onTile(id); });
  const hover=id=>{ canvas.style.cursor=id!=null?'pointer':''; if(id===hoverId) return; hoverId=id; if(view){ place(layout(view),false); invalidate(); } };
  canvas.addEventListener('pointermove',ev=>{ if(ev.pointerType==='mouse') hover(tileAt(ev)); });
  canvas.addEventListener('pointerleave',()=>hover(null));
  canvas.addEventListener('webglcontextlost',ev=>{ ev.preventDefault(); active=false; onLost?.(); });

  // ── Winning tile and call cues ──
  const extras=new Set();
  const addExtra=o=>{ extras.add(o); return o; };
  function dropExtras(){ for(const o of extras) o.removeFromParent(); extras.clear(); }

  host.appendChild(canvas);
  new ResizeObserver(()=>{ if(active) api.resize(); }).observe(host);
  // The panel's lettering, redrawn once its fonts have arrived.
  Promise.all([document.fonts.load("900 64px 'Noto Serif JP'",'東南西北'),document.fonts.load("700 64px 'Noto Serif JP'",'東南西北1234'),
    document.fonts.load("700 64px 'Noto Sans JP'",'0123456789,-'),document.fonts.load("400 64px 'Noto Sans JP'",'tiles')])
    .then(()=>{ if(view){ drawPanel(view,true); invalidate(); } }).catch(()=>{});

  // False while the game screen is hidden (no size yet).
  let dots=0;
  function measure(){
    const w=host.clientWidth, h=host.clientHeight; if(!w||!h) return false;
    const k=density(w,h);
    if(w!==vw||h!==vh||k!==dots){ vw=w; vh=h; dots=k; renderer.setPixelRatio(k); renderer.setSize(w,h,false); }
    return true;
  }
  let handSig='';
  const api={
    // Draws a view. snap: put everything straight in place (first state after
    // a reconnect, a resize, once it has loaded) instead of animating.
    render(v,{snap=false,sel=null}={}){
      const sig=[v.wind,v.round,v.honba,v.seats.length].join();
      if(sig!==handSig){ api.clear(); handSig=sig; }
      view=v; selId=sel; measure();
      layout(v); fitCamera(v,!snap);
      place(layout(v),snap);
      drawPanel(v);
      for(const id in fixtures){
        const f=fixtures[id], s=v.seats.find(x=>x.id===id);
        f.glow.visible=!!s?.active;
        const on=!!s?.riichi;
        if(on&&!f.stick.visible&&!snap){ const y=PANEL_Y+.04; tween(300,k=>{ f.stick.position.y=y+1.6*(1-ease(k)); }); }
        f.stick.visible=on;
      }
      invalidate();
    },
    // Which of my tiles is picked up (null = none).
    select(id){ if(selId===id) return; selId=id; if(view){ place(layout(view),false); invalidate(); } },
    // Empties the table for a new hand.
    clear(){
      tweens.clear(); camTw=null; fitSig=''; dropExtras();
      for(const e of entries.values()) e.mesh.removeFromParent();
      entries.clear(); view=null; handSig=''; selId=hoverId=null; canvas.style.cursor='';
      for(const id in fixtures){ fixtures[id].glow.visible=fixtures[id].stick.visible=false; fixtures[id].stick.position.y=PANEL_Y+.04; }
      invalidate();
    },
    resize(){
      if(!measure()) return;
      if(view){ fitCamera(view,false); place(layout(view),true); if(active) draw(); }
    },
    // How long a tile thrown to another part of the table takes to land, in ms.
    flightMs(){ return reduce.matches?0:FLY_MS; },
    // Only an active table renders; the canvas itself is shown by the page.
    setActive(on){ active=on; if(on){ api.resize(); invalidate(); } else { cancelAnimationFrame(raf); raf=0; } },
    // An opponent's pon/chi/kan/kita: their edge of the felt lights up.
    callGlow(id,type){
      const f=fixtures[id], depth=3.4; if(!f) return;
      const mat=glowMat(edgeTex,CALL_COLOR[type]||'#e3b84a');
      const m=addExtra(new THREE.Mesh(new THREE.PlaneGeometry(FELT*2,depth),mat));
      m.rotation.x=-Math.PI/2; m.position.set(0,.012,FELT-depth/2); f.g.add(m);
      tween(1500,k=>{ mat.opacity=k<.15?k/.15*.7:k<.75?.7-(k-.15)/.6*.2:.5*(1-k)/.25; },
        ()=>{ m.removeFromParent(); m.geometry.dispose(); mat.dispose(); extras.delete(m); invalidate(); });
    },
    // The ron tile lifts out of the pond (lift ms), then flies to each
    // winner's hand (fly ms).
    snatch(tileId,winners,lift,fly){
      const e=entries.get('t'+tileId); if(!e) return;
      if(e.tw) settle(e);
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(W*1.9,H*1.6),padMat); glow.position.z=-D/2+.01; e.mesh.add(glow);
      const y0=e.mesh.position.y;
      tween(lift,k=>{ e.mesh.position.y=y0+.5*ease(k); },()=>{
        glow.removeFromParent(); glow.geometry.dispose();
        for(const id of winners){
          const to=handEnd[id]; if(!to) continue;
          const c=addExtra(makeTile(e.tile));
          scene.add(c); c.position.copy(e.mesh.position); c.quaternion.copy(e.mesh.quaternion);
          moveTo(c,to,fly,1.6);
        }
        e.mesh.removeFromParent(); entries.delete(e.key); invalidate();
      });
    },
    endSnatch(){ dropExtras(); invalidate(); },
    // The outline of every tile in a seat's hand (viewport pixels), for the
    // effects around it (handfx.js).
    handTiles(id){
      const r=canvas.getBoundingClientRect(), out=[]; if(!r.width) return out;
      camera.updateMatrixWorld(true); scene.updateMatrixWorld(true);
      for(const e of entries.values()){
        if(id==='b'?e.pose.at!=='rack':!e.key.startsWith('h'+id)) continue;
        const ps=[];
        for(const x of [-W/2,W/2]) for(const y of [-H/2,H/2]) for(const z of [-D/2,D/2]){
          e.mesh.localToWorld(tmp.set(x,y,z)).project(camera); ps.push({x:r.left+(tmp.x+1)/2*r.width,y:r.top+(1-tmp.y)/2*r.height});
        }
        // Their convex hull, going round one way.
        ps.sort((a,b)=>a.x-b.x||a.y-b.y);
        const half=l=>{ const h=[]; for(const p of l){ while(h.length>1&&(h.at(-1).x-h.at(-2).x)*(p.y-h.at(-2).y)-(h.at(-1).y-h.at(-2).y)*(p.x-h.at(-2).x)<=0) h.pop(); h.push(p); } h.pop(); return h; };
        out.push([...half(ps),...half(ps.slice().reverse())]);
      }
      return out;
    },
  };
  return api;
}
