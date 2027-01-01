// SVG TILE RENDERER
// Draws each tile (man/pin/sou/honours) as inline SVG
// Pixel-faithful recreation of authentic Japanese riichi mahjong tiles.

function tsvg(t,w,h){
  if(!t) return '';
  // Tile artwork from public/tiles.js (traced/redrawn tile set). The
  // hand-drawn renderers below stay as a fallback if that file is missing.
  const art=window.JanshinTiles&&window.JanshinTiles.svg(t,w,h);
  if(art) return art;
  const s=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">`;
  const e='</svg>';
  const red=!!t.red;
  if(t.s==='m') return s+svgMan(t.v,w,h,red)+e;
  if(t.s==='p') return s+svgPin(t.v,w,h,red)+e;
  if(t.s==='s') return s+svgSou(t.v,w,h,red)+e;
  if(t.s==='z') return s+svgHon(t.v,w,h)+e;
  return '';
}

// MAN (マンズ) — Characters
// Numeral: black by default, red only for aka dora (red:true)
// 萬: always red
const MAN_K=['','一','二','三','四','伍','六','七','八','九'];
function svgMan(v,w,h,red=false){
  const fs=Math.round(h*.45);
  const numColor=red?'#c52626':'#1a1a1a';
  const base=Math.min(w,h);
  // Red dotted marker in the top-left corner (5-man)
  const marker=red?`<circle cx="${w*.18}" cy="${h*.15}" r="${base*.06}" fill="#c82020" opacity="0.9"/>`:'';
  return (
    `<text x="${w*.5}" y="${h*.25}" text-anchor="middle" dominant-baseline="central" `+
    `font-family="'Yuji Syuku',serif" font-size="${fs}px" font-weight="570" fill="${numColor}">`+
    MAN_K[v]+`</text>`+
    `<text x="${w*.5}" y="${h*.70}" text-anchor="middle" dominant-baseline="central" `+
    `font-family="'Yuji Syuku',serif" font-size="${fs}px" font-weight="570
    " fill="#c82020">萬</text>`+marker
  );
}

// PIN (ピンズ) — Circles
// From image: thick dark navy outer ring, white gap, thinner inner ring, white centre with flower
// 1-pin: large decorative circle (bigger rings, inner flower)
// 5-pin: red circles instead of navy
// PIN (ピンズ) — Circles with flower/petal design from image
// Each circle: outer ring, 6-petal inner ring, small centre dot
// Colours: 1=red outer+blue inner, 2-4=blue, 5=red, 6-9=blue with red accent
function svgPin(v,w,h,red=false){
  const pos=pinPos(v,w,h);
  const base=Math.min(w,h);
  const rMap={1:.44,2:.29,3:.22,4:.22,5:.22,6:.20,7:.18,8:.17,9:.17};
  const r=base*(rMap[v]||.11);
  const hasRedOuter=red;
  const hasRedInner=(v===1);
  const circles=pos.map(([cx,cy,forceRed])=>pinCircle(cx,cy,r,red,hasRedOuter,hasRedInner,forceRed)).join('');
  // Red dotted marker to the right of the middle circle (5-pin)
  let marker='';
  if(red){
    const mid=pos.find(([,,forceRed])=>forceRed) || [w/2,h/2];
    const[mcx,mcy]=mid;
    marker=`<circle cx="${mcx+r+base*.1}" cy="${mcy}" r="${base*.06}" fill="#c82020" opacity="0.9"/>`;
  }
  return circles+marker;
}

function pinCircle(cx,cy,r,isRed,hasRedOuter,hasRedInner,forceRedInner){
  const ringCol=(isRed||hasRedInner||forceRedInner)?'#c82020':'#1a1a1a';
  const outerCol=hasRedOuter?'#c82020':'#1a1a1a';
  const outerSW=Math.max(1.2,r*.25);
  const petalR=r*.60;
  const petalCount=6;
  let petals='';
  for(let i=0;i<petalCount;i++){
    const angle=(i/petalCount)*Math.PI*2 - Math.PI/2;
    const px=cx+Math.cos(angle)*petalR*.52;
    const py=cy+Math.sin(angle)*petalR*.52;
    const pr=petalR*.38;
    petals+=`<circle cx="${px}" cy="${py}" r="${pr}" fill="${ringCol}" opacity="0.85"/>`;
  }
  return (
    // White background
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff"/>`+
    // Outer ring
    `<circle cx="${cx}" cy="${cy}" r="${r-outerSW*.5}" fill="none" stroke="${outerCol}" stroke-width="${outerSW}"/>`+
    // Petal circles
    petals+
    // Centre dot
    `<circle cx="${cx}" cy="${cy}" r="${r*.18}" fill="${ringCol}"/>`+
    // White centre hole
    `<circle cx="${cx}" cy="${cy}" r="${r*.10}" fill="#ffffff"/>`
  );
}

function pinPos(v,w,h){
  const pw=w*.84, ph=h*.88;
  const ox=(w-pw)/2, oy=(h-ph)/2;
  const cx=w/2, cy=h/2;

  function col1(n){
    if(n===1) return [[cx,cy]];
    const step=ph/(n-0.1);
    return Array.from({length:n},(_,i)=>([cx, oy+step*(i+0.45)]));
  }
  function col2(nL,nR,colGap,rowGap){
    const gx=colGap!=null?colGap:.23;
    const lx=ox+pw*(.5-gx), rx=ox+pw*(.5+gx);
    function colYs(n,gap){
      if(n===2){
        const g=(gap!=null?gap:.4)*ph;
        return [cy-g/2, cy+g/2];
      }
      const step=ph/(n+(gap!=null?gap:0.4));
      return Array.from({length:n},(_,i)=>oy+step*(i+0.55));
    }
    const L=colYs(nL,rowGap).map(y=>[lx,y]);
    const R=colYs(nR,rowGap).map(y=>[rx,y]);
    return [...L,...R];
  }
  function col3(n){
    const lx=ox+pw*.13, mx=cx, rx=ox+pw*.86;
    const step=ph/(n - 0.15);
    const midRow=Math.floor(n/2);
    const pts=[];
    for(let i=0;i<n;i++) for(const x of[lx,mx,rx]) pts.push([x,oy+step*(i+0.45),i===midRow]);
    return pts;
  }

  if(v===1) return [[cx,cy]];
  if(v===2) return col1(2);
  if(v===3){
    // Diagonal: top-left, centre (red), bottom-right
    const offX=Math.min(pw,ph)*.28;
    const offY=Math.min(pw,ph)*.48;
    return [[cx-offX,cy-offY,false],[cx,cy,true],[cx+offX,cy+offY,false]];
  }
  if(v===4) return col2(2,2,.28,0.66);
  if(v===5){ const g=col2(2,2,.28,0.66); g.push([cx,cy,true]); return g; }
  if(v===6){
    const gx=.23;
    const lx=ox+pw*(.5-gx), rx=ox+pw*(.5+gx);
    const gapTop=0.40;   // gap between the top blue pair and the red 2x2 grid — ADJUST THIS
    const gapGrid=0.30;  // gap between the two rows inside the red 2x2 grid
    const totalSpan=(gapTop+gapGrid)*ph;
    const yTop=cy-totalSpan/2;
    const yMid=yTop+gapTop*ph;
    const yBot=yMid+gapGrid*ph;
    return [
      [lx,yTop,false],[rx,yTop,false],
      [lx,yMid,true],[rx,yMid,true],
      [lx,yBot,true],[rx,yBot,true],
    ];
  }
  if(v===7){
    const gx=.20;
    const lx=ox+pw*(.5-gx), rx=ox+pw*(.5+gx);
    const diagSpan=0.20; // vertical span of the diagonal-3 cluster above the grid
    const gapTop=0.26;   // gap between the diagonal-3 and the red 2x2 grid below — ADJUST THIS
    const gapGrid=0.28;  // gap between the two rows inside the red 2x2 grid
    const totalSpan=(diagSpan+gapTop+gapGrid)*ph;
    const yDiagTop=cy-totalSpan/2;
    const yDiagBot=yDiagTop+diagSpan*ph;
    const yDiagMid=(yDiagTop+yDiagBot)/2;
    const yMid=yDiagBot+gapTop*ph;
    const yBot=yMid+gapGrid*ph;
    const diagOffX=pw*.34; // horizontal spread of the diagonal-3 — wide enough to avoid overlap
    return [
      [cx-diagOffX,yDiagTop,false],[cx,yDiagMid,false],[cx+diagOffX,yDiagBot,false],
      [lx,yMid,true],[rx,yMid,true],
      [lx,yBot,true],[rx,yBot,true],
    ];
  }
  if(v===8) return col2(4,4,.20,0.14);
  if(v===9) return col3(3);
  return [];
}

// SOU (ソウズ) — Bamboo hourglass/bobbin sticks
// From image: wider top+bottom, narrow waist — like a bobbin/spool
// Green with red band at waist. 5-sou centre = red.
// 1-sou: kiwi bird, drawn in the reference set's peacock style — white body
// with a green outline, cross-hatched mantle, red beak, eye and feet. Faces
// left. Authored in its own local units (body ~x 5–40, y 3–29, beak tip
// ~(-6,24), toes ~y 37) and fitted onto the tile by souBird().
const KIWI_BODY='M11,4.6 C7.4,4.6 5.2,7.4 5.6,10.6 C6,14 8.2,17.4 11.4,21 C15,25.8 20.4,28.8 26.4,28.8 C34.6,28.8 40,23.4 40,16.4 C40,8.6 33.6,3.4 25.6,3.4 C21.4,3.4 18.6,6.6 16,6.8 C14.4,5.4 13,4.6 11,4.6 Z';
const KIWI_BEAK='M6,9.4 C1.5,11.5 -3,16.5 -6.2,23.2 C-6.5,23.9 -5.6,24.2 -5.2,23.6 C-2,17.8 2.2,13.8 6.4,12.6 Z';
const KIWI_MANTLE='M16,7.2 C21,3.2 33,2.6 39,10.5 C40.6,16 39,21.5 34.6,24.5 C28,20.5 21.5,14.6 16,7.2 Z';
// Static detail strokes, built once. The mantle's cross-hatch is clipped
// against the mantle outline here in JS rather than with an SVG <clipPath>:
// tile SVG strings get cached and repeated across the page, and duplicate
// clip ids resolve to whichever copy comes first in the document.
const KIWI_DETAIL=(()=>{
  const f=n=>n.toFixed(2);
  // Mantle outline as a polygon (its three cubics, sampled).
  const segs=[[[16,7.2],[21,3.2],[33,2.6],[39,10.5]],[[39,10.5],[40.6,16],[39,21.5],[34.6,24.5]],[[34.6,24.5],[28,20.5],[21.5,14.6],[16,7.2]]];
  const poly=[];
  for(const [a,b,c,d] of segs) for(let i=0;i<12;i++){
    const t=i/12,u=1-t;
    poly.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]));
  }
  // Keep the parts of segment p→q that fall inside the polygon (even-odd).
  function clip(p,q){
    const ts=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const rx=q[0]-p[0],ry=q[1]-p[1],sx=b[0]-a[0],sy=b[1]-a[1],den=rx*sy-ry*sx;
      if(!den) continue;
      const t=((a[0]-p[0])*sy-(a[1]-p[1])*sx)/den, v=((a[0]-p[0])*ry-(a[1]-p[1])*rx)/den;
      if(t>=0&&t<=1&&v>=0&&v<1) ts.push(t);
    }
    ts.sort((x,y)=>x-y);
    let d='';
    for(let i=0;i+1<ts.length;i+=2){
      const P=t=>f(p[0]+(q[0]-p[0])*t)+','+f(p[1]+(q[1]-p[1])*t);
      d+=`M${P(ts[i])}L${P(ts[i+1])}`;
    }
    return d;
  }
  let hatch='';
  for(let i=0;i<14;i++) hatch+=clip([8+i*3,30],[20+i*3,0])+clip([8+i*3,0],[20+i*3,30]);
  // Shaggy belly plumage: short curved strokes leaning back, seeded so the
  // tile looks the same every render.
  let seed=7, ticks='';
  const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  for(let i=0;i<8;i++){
    const th=rnd()*Math.PI*2,m=Math.sqrt(rnd()),x=21+Math.cos(th)*6.5*m,y=22.5+Math.sin(th)*3.2*m;
    const a=(62+(rnd()-.5)*24)*Math.PI/180,l=2.2*(.7+rnd()*.6),c=Math.cos(a),s=Math.sin(a);
    ticks+=`M${f(x)},${f(y)}q${f(c*l*.5+s*l*.15)},${f(s*l*.5-c*l*.15)} ${f(c*l)},${f(s*l)}`;
  }
  return {hatch,ticks};
})();
// Behind the kiwi: one large tree-fern frond rising from its back and
// arching over to the right. Drawn bipinnate like the real plant — each
// pinna (leaflet) is itself a small frond of pinnules — so it holds up at
// full size and still reads as one fern shape in the pond. Built once, in a
// fixed 60x84 tile frame that souBird() scales onto the tile.
const SOU1_FERN=(()=>{
  const G='#1f7a3a', GD='#145c2a', f=n=>+n.toFixed(1);
  const bez=(p0,p1,p2,p3,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;
    return [0,1].map(k=>u*u*u*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t*t*t*p3[k]);});
  // Walks a polyline by arc length: at(s) → [x,y,heading].
  function walker(pts){
    const L=[0]; for(let i=1;i<pts.length;i++) L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const at=s=>{let i=1; while(i<L.length-1&&L[i]<s) i++;
      const a=pts[i-1],b=pts[i],q=(s-L[i-1])/((L[i]-L[i-1])||1);
      return [a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q, Math.atan2(b[1]-a[1],b[0]-a[0])];};
    return {at,total:L[L.length-1]};
  }
  const poly=pts=>'M'+pts.map(p=>f(p[0])+','+f(p[1])).join('L');
  // Pointed leaf from (x,y) along angle a: widest near the base, long taper.
  function leaf(x,y,len,a,wid){
    const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,P=(t,o)=>f(x+dx*len*t+nx*o)+','+f(y+dy*len*t+ny*o);
    return `M${f(x)},${f(y)} C${P(.15,wid*.55)} ${P(.6,wid*.55)} ${P(1,0)} C${P(.6,-wid*.55)} ${P(.15,-wid*.55)} ${f(x)},${f(y)}Z`;
  }
  // One pinna: pinnules along its stem, leaning toward its tip, longest a
  // quarter of the way out.
  function pinna(pts,n,len,fill,fill2){
    const {at,total}=walker(pts), side={1:'',[-1]:''};
    for(let i=1;i<=n;i++){
      const t=i/(n+1), [x,y,th]=at(t*total), l=len*(t<.25?.6+.4*t/.25:1-.9*(t-.25)/.75);
      for(const s of [1,-1]) side[s]+=leaf(x,y,l,th+s*60*Math.PI/180,l*.44);
    }
    return `<path d="${side[-1]}" fill="${fill2}"/><path d="${side[1]}" fill="${fill}"/>`+
      `<path d="${poly(pts)}" fill="none" stroke="${GD}" stroke-width=".45" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const rachis=bez([27,57],[17,35],[21,13],[46,6],40), {at,total}=walker(rachis), n=14, max=20, ang=74*Math.PI/180, lift=.12;
  let out='';
  for(let i=1;i<=n;i++){
    const t=i/(n+1); if(t<.06) continue;
    const [x,y,th]=at(t*total), l=max*(t<.22?.72+.28*t/.22:1-.9*(t-.22)/.78), tx=Math.cos(th), ty=Math.sin(th);
    for(const sd of [1,-1]){
      const dx=Math.cos(th+sd*ang), dy=Math.sin(th+sd*ang);
      // Each pinna bows gently back toward the frond's tip.
      const pp=bez([x,y],[x+dx*l*.35,y+dy*l*.35],[x+dx*l*.7+tx*l*lift*.5,y+dy*l*.7+ty*l*lift*.5],[x+dx*l+tx*l*lift,y+dy*l+ty*l*lift],14);
      out+=pinna(pp,Math.max(4,Math.round(l*.95)),Math.min(2.9,.14*l+.8),sd>0?G:GD,sd>0?GD:G);
    }
  }
  return out+`<path d="${poly(rachis)}" fill="none" stroke="${GD}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`;
})();
function souBird(w,h){
  // Fern and kiwi share the 60x84 frame, fitted onto the tile and centred.
  const s=Math.min(w/60,h/84);
  return `<g transform="translate(${(w-60*s)/2},${(h-84*s)/2}) scale(${s})">${SOU1_FERN}`+
    `<g transform="translate(3,36)">${souKiwi(54,43)}</g></g>`;
}
// The kiwi alone, fitted into a bw x bh box.
function souKiwi(w,h){
  const G='#1c7530', R='#c82020';
  // Fit the kiwi's local bounding box (x -6.6..40.7, y 2.7..37.3) onto the
  // box, centred.
  const k=Math.min(w*.9/47.3, h*.8/34.6);
  const tx=w/2-17*k, ty=h/2-20*k;
  // Three forward toes and a short hind toe off each ankle.
  const toes=(x,y)=>`M${x},${y}l-4.8,1.4M${x},${y}l-3.8,2.9M${x},${y}l-1,3.3M${x},${y}l2.1,.9`;
  return `<g transform="translate(${tx},${ty}) scale(${k})">`+
    // Cream halo so the green outline stays clear of the fern behind it.
    `<path d="${KIWI_BODY}" fill="#fffaf0" stroke="#fffaf0" stroke-width="3.4" stroke-linejoin="round"/>`+
    `<path d="${KIWI_BODY}" fill="#fff"/>`+
    `<path d="${KIWI_DETAIL.hatch}" stroke="${G}" stroke-width=".7" fill="none"/>`+
    `<path d="${KIWI_MANTLE}" fill="none" stroke="${G}" stroke-width="1"/>`+
    `<path d="${KIWI_DETAIL.ticks}" stroke="${G}" stroke-width=".6" stroke-linecap="round" fill="none"/>`+
    `<path d="${KIWI_BODY}" fill="none" stroke="${G}" stroke-width="1.4" stroke-linejoin="round"/>`+
    `<path d="${KIWI_BEAK}" fill="${R}"/>`+
    // Whiskers at the base of the beak
    `<path d="M6.4,11 L1.8,8.6 M6.6,11.6 L1.6,11.2 M6.8,12.2 L2.6,14" stroke="${G}" stroke-width=".35" stroke-linecap="round"/>`+
    `<circle cx="9.8" cy="8.4" r="1.45" fill="${R}"/><circle cx="9.8" cy="8.4" r=".55" fill="#fff"/>`+
    `<path d="M20.5,27 L19.6,33.6 M28.6,27.4 L28.8,33.8" stroke="${R}" stroke-width="1.7" stroke-linecap="round"/>`+
    `<path d="${toes(19.6,33.6)}${toes(28.8,33.8)}" stroke="${R}" stroke-width="1.05" stroke-linecap="round" fill="none"/>`+
    `</g>`;
}

function svgSou(v,w,h,red=false){
  const base=Math.min(w,h);
  let marker='';
  let sticks;
  if(v===1) sticks=souBird(w,h);
  else if(v===8) sticks=souWM(w,h);
  else{
    const layout=souLayout(v,w,h,red);
    sticks=layout.map(([cx,cy,sw,sh,isRed,centerSquareSh])=>souStick(cx,cy,sw,sh,isRed,false,false,false,centerSquareSh)).join('');
    if(red){
      // Red dotted marker just above the centre bamboo (5-sou). col2 always
      // pushes the centre stick last, so grab it by position rather than by
      // "is it red" — now that aka dora reddens every stick, that search
      // would just match the first (outer) one instead.
      const centreStick=layout[layout.length-1];
      if(centreStick){
        const[cx,cy,,sh]=centreStick;
        marker=`<circle cx="${cx}" cy="${cy-sh/2-base*.10}" r="${base*.06}" fill="#c82020" opacity="0.9"/>`;
      }
    }
  }
  return sticks+marker;
}

// 8-sou: a "W" (top) and a mirrored "M" (bottom), each built from 2 upright
// bamboo canes (outer legs) + 2 canes leaning in from the sides that meet at
// a point in the middle, with a short white "joint" rod smoothing the seam
// where the two leaning canes meet. Hand-tuned on a fixed 220x300 reference
// canvas per motif (600 tall for W+M together), then scaled onto the tile.
function souMMotif(caneW){
  const stickLen=145.6;
  const leftX=30, rightX=190, topY=150-stickLen/2;
  const leanLeftX=25, leanRightX=195, leanY=154, leanPivotY=topY+4;
  const leanAngle=38;
  const leanLeftBody=`<g transform="rotate(${-leanAngle},${leanLeftX},${leanPivotY})">${souStick(leanLeftX, leanY, caneW, stickLen, false, true, false, true)}</g>`;
  const leanLeftTip=`<g transform="rotate(${-leanAngle},${leanLeftX},${leanPivotY})">${souStickBottomCap(leanLeftX, leanY, caneW, stickLen, false)}</g>`;
  const leanRightBody=`<g transform="rotate(${leanAngle},${leanRightX},${leanPivotY})">${souStick(leanRightX, leanY, caneW, stickLen, false, true, false, true)}</g>`;
  const leanRightTip=`<g transform="rotate(${leanAngle},${leanRightX},${leanPivotY})">${souStickBottomCap(leanRightX, leanY, caneW, stickLen, false)}</g>`;
  const jointRod=`<rect x="105" y="185" width="10" height="13" rx="5.5" fill="#ffffff"/>`;
  return leanLeftTip+leanRightTip+leanLeftBody+leanRightBody+jointRod+
    souStick(leftX, 150, caneW, stickLen, false)+souStick(rightX, 150, caneW, stickLen, false);
}
function souWM(w,h){
  // Tweak these to reshape the W/M design (all within the fixed 220x600
  // reference frame, before it gets fit onto the actual tile size):
  const glyphScaleX=0.8;  // width of each W/M glyph
  const glyphScaleY=1.63;  // height of each W/M glyph
  const gap=-250;         // vertical gap between the W and the M
  const topY=18;           // extra vertical offset for the W (top) piece
  const bottomY=45;        // extra vertical offset for the M (bottom) piece

  // Match 2-sou's rendered stick width. 2-sou's stick is uw*.40*0.7*0.9 wide
  // (uw = 0.86*w, since souLayout's pad = w*.07) and its visible rod is 60%
  // of that; solving backwards through this glyph's scale(glyphScaleX,...)
  // and the final scale(w/220,...) below gives the reference-frame cane
  // width that renders at the same final pixel width.
  const caneW=(0.86*.40*0.7*0.9*220)/glyphScaleX;

  const refCx=110, refCy=150;
  const m=souMMotif(caneW);
  const resized=`<g transform="translate(${refCx},${refCy}) scale(${glyphScaleX},${glyphScaleY}) translate(${-refCx},${-refCy})">${m}</g>`;
  const wTop=`<g transform="translate(0,${topY}) rotate(180,${refCx},${refCy})">${resized}</g>`;
  const mBottom=`<g transform="translate(0,${300*glyphScaleY+gap+bottomY})">${resized}</g>`;
  return `<g transform="scale(${w/220},${h/600})">${wTop}${mBottom}</g>`;
}

// Bamboo stick built from 6 flat shapes, hand-tuned at a 220x840 reference
// canvas (rendered bbox: x 20-220, y 90.948-738.012) and reproduced here by
// wrapping that exact template in a transform that maps its bbox onto the
// (cx,cy,sw,sh) slot given by souLayout.
const SOU_STICK_CAP_PATH='M54.72,45 L165.28,45 Q179.28,45 190.90,52.81 A100,70 0 1 1 29.10,52.81 Q40.72,45 54.72,45 Z';
function souStick(cx,cy,sw,sh,isRed,hideTopCap=false,bottomCapOnTop=false,hideBottomCap=false,centerSquareSh=null){
  const fill=isRed?'#c8262a':'#1c7530';
  const scaleX=sw/200, scaleY=sh/647.064;
  const outer=`translate(${cx-sw/2},${cy-sh/2}) scale(${scaleX},${scaleY}) translate(-20,-90.948)`;
  // Centre square and both end caps normally get squished by the same
  // scaleY as the rest of the stick, but when centerSquareSh is given (e.g.
  // matching a different value's stick length) they're each rescaled about
  // their own centre so they render at the same absolute size as that
  // reference stick's — only the straight rod actually gets shorter.
  const sizeCompensation=centerSquareSh?centerSquareSh/sh:1;
  const topCapShape=`<path d="${SOU_STICK_CAP_PATH}" fill="${fill}" transform="translate(10,10)"/>`;
  const topCap=hideTopCap?'':(sizeCompensation===1?topCapShape:
    `<g transform="translate(0,114.48) scale(1,${sizeCompensation}) translate(0,-114.48)">${topCapShape}</g>`);
  const bottomCapShape=`<path d="${SOU_STICK_CAP_PATH}" fill="${fill}" transform="translate(10,610) rotate(180,110,104.48)"/>`;
  const bottomCap=hideBottomCap?'':(sizeCompensation===1?bottomCapShape:
    `<g transform="translate(0,714.48) scale(1,${sizeCompensation}) translate(0,-714.48)">${bottomCapShape}</g>`);
  const rod=`<rect x="60" y="140" width="120" height="548.96" fill="${fill}"/>`+
    `<rect x="97.4" y="86" width="45.2" height="656.96" rx="22.6" fill="#ffffff"/>`;
  const squareShape=`<rect x="20" y="353.48" width="200" height="122" rx="50" fill="${fill}"/>`+
    `<rect x="58.8" y="385.648" width="122.4" height="57.664" rx="30.6" fill="#ffffff"/>`;
  const square=sizeCompensation===1?squareShape:
    `<g transform="translate(0,414.48) scale(1,${sizeCompensation}) translate(0,-414.48)">${squareShape}</g>`;
  const body=rod+square;
  const inner=bottomCapOnTop?(topCap+body+bottomCap):(topCap+bottomCap+body);
  return `<g transform="${outer}"><g transform="translate(0,41.448) scale(1,0.9)">${inner}</g></g>`;
}

// Just the bottom cap alone, positioned/scaled exactly as it would be inside
// souStick — for pulling a cane's tip out to render as a separate top layer.
function souStickBottomCap(cx,cy,sw,sh,isRed){
  const fill=isRed?'#c8262a':'#1c7530';
  const scaleX=sw/200, scaleY=sh/647.064;
  const outer=`translate(${cx-sw/2},${cy-sh/2}) scale(${scaleX},${scaleY}) translate(-20,-90.948)`;
  return `<g transform="${outer}"><g transform="translate(0,41.448) scale(1,0.9)">`+
    `<path d="${SOU_STICK_CAP_PATH}" fill="${fill}" transform="translate(10,610) rotate(180,110,104.48)"/>`+
    `</g></g>`;
}

function souLayout(v,w,h,red=false){
  const pad=w*.07;
  const uw=w-pad*2, uh=h-pad*2;
  const midX=w/2;
  const out=[];

  // GAP_RATIO: fraction of slot height that is empty gap between sticks
  const GAP=0.28;

  function placeCol(x, n, sw, startY, totalH, hMult=1, allRed=false, shOverride=null, centerSquareSh=null){
    // Divide totalH into n equal slots, place stick in centre of each slot with gap
    const slot=totalH/n;
    const sh=shOverride ?? (slot*(1-GAP)*hMult);
    for(let i=0;i<n;i++){
      const cy=startY+slot*(i+0.5);
      out.push([x, cy, sw, sh, allRed, centerSquareSh]);
    }
  }

  function col1(n, hMult=1, wMult=1){
    const sw=uw*.40*wMult;
    placeCol(midX, n, sw, pad, uh, hMult);
  }

  function col2(nL,nR,redCentre=false,swOverride=null,shOverride=null,xOffset=uw*.25,allRed=false){
    const sw=swOverride ?? uw*.33;
    const lx=midX-xOffset, rx=midX+xOffset;
    placeCol(lx, nL, sw, pad, uh, 1, allRed, shOverride);
    placeCol(rx, nR, sw, pad, uh, 1, allRed, shOverride);
    if(redCentre){
      // Centre stick: always red — this is the traditional single red pip
      // that a normal (non-bonus) 5-sou tile has. When allRed is also set
      // (the aka dora / bonus red-5 tile), every OTHER stick is red too
      // (via placeCol above), matching how the red flag turns every pip/
      // numeral red on the man/pin tiles.
      const slot=uh/nL;
      const sh=shOverride ?? (slot*(1-GAP));
      out.push([midX, h/2, sw, sh, true]);
    }
  }

  function col3(n, redCol=-1, swOverride=null, centerSquareSh=null){
    const sw=swOverride ?? uw*.23*0.9;
    const xs=[midX-uw*.35, midX, midX+uw*.35];
    xs.forEach((x,i)=>placeCol(x, n, sw, pad, uh, 1, i===redCol, null, centerSquareSh));
  }

  function triangle3(swOverride=null, shOverride=null){
    // One stick on top, two side-by-side below it — triangular arrangement
    const sw=swOverride ?? uw*.30;
    const rowH=uh/2;
    const sh=shOverride ?? (rowH*(1-GAP));
    const topCy=pad+rowH*0.5;
    const botCy=pad+rowH*1.5;
    const offsetX=uw*.35;
    out.push([midX, topCy, sw, sh, false]);
    out.push([midX-offsetX, botCy, sw, sh, false]);
    out.push([midX+offsetX, botCy, sw, sh, false]);
  }

  function grid3x2(shOverride=null,swOverride=null){
    // 3 columns x 2 rows — width kept narrower than the 2-sou stick since
    // three of them must fit side-by-side without overflowing the tile
    const sw=swOverride ?? uw*.30;
    const xs=[midX-uw*.35, midX, midX+uw*.35];
    const rowH=uh/2;
    const sh=shOverride ?? (rowH*(1-GAP));
    for(const x of xs){
      out.push([x, pad+rowH*0.5, sw, sh, false]);
      out.push([x, pad+rowH*1.5, sw, sh, false]);
    }
  }

  function oneOnTopOf3x2(swOverride=null,centerSquareSh=null){
    // One stick on top, then two rows of three side-by-side below it (7 total)
    const sw=swOverride ?? uw*.23;
    const rowH=uh/3;
    const sh=rowH*(1-GAP);
    const xs=[midX-uw*.35, midX, midX+uw*.35];
    out.push([midX, pad+rowH*0.5, sw, sh, true, centerSquareSh]); // top stick is red
    for(const x of xs) out.push([x, pad+rowH*1.5, sw, sh, false, centerSquareSh]);
    for(const x of xs) out.push([x, pad+rowH*2.5, sw, sh, false, centerSquareSh]);
  }

  // 2-sou's per-stick size (col1's sw*wMult, sh*hMult with n=2) — 3-6 sou match this exactly
  const stick2W=uw*.40*0.7*0.9;
  const stick2H=(uh/2)*(1-GAP)*1.2;
  // Horizontal distance from centre to each pair of bamboos — tweak these for 4s/5s
  const pairXOffset4=uw*.25;
  const pairXOffset5=uw*.35;
  // 6-sou's stick width — 7-sou and 9-sou reuse this (scaled down further)
  // so their sticks (and their centre squares) match each other, just
  // narrower and shorter than 6-sou's.
  const stick6W=uw*.30*0.9;
  const stick79W=stick6W*0.9;

  if(v===2) col1(2, 1.2, 0.7*0.9);
  else if(v===3) triangle3(stick2W, stick2H);
  else if(v===4) col2(2,2,false,stick2W,stick2H,pairXOffset4);
  else if(v===5) col2(2,2,true,stick2W,stick2H,pairXOffset5,red);
  else if(v===6) grid3x2(stick2H,stick6W);
  else if(v===7) oneOnTopOf3x2(stick79W, stick2H);
  else if(v===9) col3(3, 1, stick79W, stick2H);
  return out;
}

// HONOURS (字牌)
// Winds (東南西北): large near-black kanji, fills ~55% height
// Haku (白): plain white fill — no markings
// Hatsu (發): green kanji
// Chun (中): red kanji
function svgHon(v,w,h){
  if(v===5){
    return '';
  }
  const fs=Math.round(h*.65);
  const scaleY=1.2; // vertical stretch factor
  const COLORS={1:'#1a1a1a',2:'#1a1a1a',3:'#1a1a1a',4:'#1a1a1a',6:'#1a7a30',7:'#c82020'};
  const CHARS ={1:'東',2:'南',3:'西',4:'北',6:'發',7:'中'};
  const cy=h*.56;
  return (
    `<g transform="translate(${w*.5},${cy}) scale(1,${scaleY}) translate(-${w*.5},-${cy})">`+
    `<text x="${w*.5}" y="${cy}" text-anchor="middle" dominant-baseline="middle" `+
    `font-family="'Yuji Syuku',serif" font-size="${fs}px" font-weight="400" fill="${COLORS[v]}">${CHARS[v]}</text>`+
    `</g>`
  );
}

// APP STATE
// Table layout: every seat-indexed value from the server (scores, discards,
// melds, riichi flags, ...) is in ABSOLUTE seat order (0..numSeats-1, stable
// for the whole game). To place a player at a screen position, rotate by
// your own seat: abs=(mySeat+i)%numSeats, id=P[i] — i.e. P[0]='b' is always
// mySeat itself (bottom), P[1]='r' is mySeat+1 (your shimocha / next
// player, drawn on your right per real mahjong table convention), P[2]='t'
// is across (toimen, 4-player only — sanma has no seat directly across, so
// P drops it), and the last entry is your kamicha (previous player, on
// your left). This exact `abs=(mySeat+i)%numSeats, id=P[i]` pattern repeats
// throughout this file (renderState, onRoundStart, etc.) — keep it
// consistent if you touch it, a mismatch here silently shows the wrong
// player's info in the wrong seat. numSeats/P are set once per game, from
// game_start's numPlayers field (see startGame) — 3 for sanma, 4 otherwise.
let numSeats=4;
let P=['b','r','t','l'];

// Core client state — mostly set by onMsg's handlers below. `lastState` is
// the previous game_state message, kept around so renderState can diff
// against it (e.g. "did a new pon just happen" for sound effects).
let ws=null, mySeat=-1, inGame=false, selId=null, lastState=null, isReady=false, discarding=false, pendingGameOver=null;
// Session-resume (see connect()/visibilitychange/onMsg 'resume_result').
// activeGameResume = {roomId, seat, token} — stashed at game_start, mirrored
// into sessionStorage so it survives a full reload (a suspended mobile tab
// keeps the in-memory copy; a killed-and-reopened one doesn't), cleared at
// game_over / leaving. Reconnecting is silent: no overlay, no bot ever takes
// the seat — the game just carries on for the bots and waits at this seat
// until the socket is back. lastHiddenAt tracks how long the tab was
// backgrounded so a brief app-switch doesn't force an unnecessary reconnect.
let myRoomId=null, activeGameResume=null, lastHiddenAt=0;
function loadResume(){
  if(activeGameResume) return activeGameResume;
  try{ const r=JSON.parse(sessionStorage.getItem('mj-resume')||'null');
    if(r&&r.roomId!=null&&r.seat!=null&&r.token) activeGameResume=r; }catch(e){}
  return activeGameResume;
}
function setResume(r){
  activeGameResume=r;
  try{ r?sessionStorage.setItem('mj-resume',JSON.stringify(r)):sessionStorage.removeItem('mj-resume'); }catch(e){}
}
// Play Again (same-room rematch) state — isPrivateRoomGame/isRoomHost come
// from 'joined' (see onMsg below: quick_match never sets isHost and marks
// itself with `instant`, so both stay false there, keeping the whole
// feature a no-op for quick_match same as Room.playAgain/hostStartPlayAgain
// on the server). playAgainSeats/lastGameOverNames are set fresh by every
// game_over/play_again_status, and only ever rendered while #s-end shows
// the game-over buttons (bplay-again/bplay-again-start).
let isPrivateRoomGame=false, isRoomHost=false, playAgainSeats=[], lastGameOverNames=null;
// Last 'round_end' message shown on the results screen — kept around
// purely so a resize (see scheduleTileRedraw) can redraw its tile artwork
// at the new size, the same reason lastState is kept for the live board.
// Deliberately never reset back to null when that screen is left — the
// resize handler only ever acts on it while #s-end is actually visible, so
// a stale reference just sits here unused rather than needing to be
// cleared from every path that can dismiss that screen.
let lastEndState=null;
// Which entry of lastEndState.winners is currently showing on the results
// panel (see renderWinnerNav/renderWinnerInfo) — only ever >0 when a
// double/triple ron's prev/next arrows have stepped past the first winner.
// Reset to 0 at the top of every onEnd(), same "stale reference is harmless, just
// unused" reasoning as lastEndState above for everything in between.
let currentEndWinnerIdx=0;
// Theme ids unlocked for the currently-entered name, refreshed whenever a
// 'stats' response arrives (see onMsg) — gates the locked/unlocked styling
// in renderVoiceThemes. 'Default' is always available even before any
// stats round-trip has happened.
let unlockedThemes=['Default'];

// True for exactly as long as the round-start card (.rs-layer.blocking) OR
// the game-start roll call (.gs-layer.blocking, see gameStartIntro) is
// visible — see roundStartBanner and onMsg's deferred-game_state handling
// just above it. Both cards share this one gate rather than each having
// their own, since the deferral behavior they need is identical.
// pendingBannerGameState holds the latest game_state that arrived during
// that window (only the latest matters — nothing in between was ever
// shown), applied the instant the card clears.
let roundStartBannerActive=false, pendingBannerGameState=null;

// game_start payload waiting for the game to actually finish loading (its
// first real game_state) before gameStartIntro() fires — see startGame and
// the game_state branch in onMsg. null whenever no roll call is pending.
let pendingGameStartIntro=null;

// Pending playNameplateSfx() timers, one per roll-call row (see
// gameStartIntro) — tracked so clearActiveBanners can cancel any not yet
// fired if the player leaves mid-animation, instead of a chime playing
// into whatever screen they've navigated to since.
let gsChimeTimers=[];

// Showing 's-end' deliberately leaves 's-game' un-hidden underneath, so the
// final board state shows through the darkened round-end/game-over overlay
// (see #s-end in style.css) instead of a blank screen. Every other target
// screen still hides all three others as normal.
function show(id){['s-start','s-lobby','s-game','s-end'].forEach(s=>{
  if(id==='s-end'&&s==='s-game') return;
  $(s).classList.toggle('hidden',s!==id);
});}
function $(id){return document.getElementById(id);}


// WEBSOCKET — connection + message dispatch. Auto-reconnects on close/error
// with a flat 2s retry (no backoff) — fine for a small self-hosted game, not
// meant to survive a real network partition gracefully.
function connect(){
  if(!location.host){
    console.warn('No server host — open via http://localhost:3000');
    return;
  }
  const url=(location.protocol==='https:'?'wss':'ws')+'://'+location.host;
  try{ ws=new WebSocket(url); } catch(e){ setTimeout(connect,3000); return; }
  // Silent "stay logged in" auto-unlock — fires once per (re)connect, using
  // whatever token onProfileUnlocked stashed the last time this profile was
  // unlocked with "Remember me" checked (see submitLobbyLogin).
  // The `silent:true` echoed back in the response is what tells
  // onProfileUnlocked not to treat a failure here as a wrong-code error.
  ws.onopen=()=>{
    try{
      const name=localStorage.getItem('mj-remember-name');
      const token=localStorage.getItem('mj-remember-token');
      if(name&&token) wss({type:'unlock_profile_token',name,token});
    }catch(e){}
    // Silently reconnect straight back into a game this client was dropped
    // from (see activeGameResume). `warm` = we still have the game in memory
    // (a tab suspend, not a reload), so the server just re-sends game_state
    // and it re-renders in place. The server either restores the seat or, if
    // the game's gone, replies resume_result{ok:false} (see onMsg).
    const r=loadResume();
    if(r) wss({type:'resume',roomId:r.roomId,seat:r.seat,token:r.token,warm:inGame&&!!lastState});
  };
  ws.onmessage=e=>{try{onMsg(JSON.parse(e.data));}catch(ex){console.error(ex);}};
  ws.onclose=()=>{setTimeout(connect,2000);};
  ws.onerror=()=>{try{ws.close();}catch{}};
}
function wss(d){if(ws&&ws.readyState===1)ws.send(JSON.stringify(d));}

// Mobile browsers suspend a backgrounded tab and often silently kill its
// WebSocket; `readyState` can still read OPEN for a while after. When the
// player comes back mid-game, verify the socket is actually alive and
// rebuild it if not (the rebuild then silently auto-resumes via connect()'s
// ws.onopen) rather than waiting for the next doomed send to fail. A long
// absence almost certainly means a dead socket, so skip straight to the
// rebuild; a short one gets an app-level ping and only rebuilds if no pong
// comes back — see probeConnection. (The old "leave anything under 8s
// alone" shortcut is gone: even a 2-3s app switch is enough for a mobile OS
// to suspend the tab and quietly drop the socket while readyState still
// reads OPEN, which is exactly the case that stranded the player.)
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden'){ lastHiddenAt=Date.now(); return; }
  if(!inGame||!loadResume()) return;
  const dead=!ws||ws.readyState===2||ws.readyState===3;
  if(dead||Date.now()-lastHiddenAt>8000) reconnectNow();
  else probeConnection();
});

// App-level liveness probe. The browser WebSocket API can't send protocol
// pings or observe pongs, and a mobile-suspended socket keeps reporting
// readyState OPEN long after the OS silently killed it (see the server's
// own heartbeat comment in index.js) — so an otherwise-dead socket is only
// noticed ~30-60s later, when the server's ping sweep terminates it and the
// client finally gets a close event. This sends {type:'ping'} and, if no
// {type:'pong'} (handled in onMsg) comes back fast, rebuilds the socket.
// Fired on return-to-foreground mid-game and right after every table action
// (see act()) — the two moments a wedged socket actually strands the player.
let pingProbeTimer=null;
function probeConnection(){
  if(!inGame||!loadResume()) return;
  if(!ws||ws.readyState===2||ws.readyState===3){ reconnectNow(); return; }
  if(ws.readyState===0) return; // still opening — its own onopen will resume
  clearTimeout(pingProbeTimer);
  pingProbeTimer=setTimeout(()=>{ pingProbeTimer=null; reconnectNow(); },2500);
  wss({type:'ping'});
}

// Detach the current socket and open a fresh one exactly once (connect()'s
// ws.onopen then re-runs profile unlock + game resume). Null the old
// handlers first so its own onclose can't also schedule a second connect().
function reconnectNow(){
  // Cancel any in-flight probe timer so its own fallback can't fire a
  // second reconnect on top of the fresh socket that's now opening.
  clearTimeout(pingProbeTimer); pingProbeTimer=null;
  // A discard was in flight when the socket went — have the post-resume
  // game_state re-send it if it never actually reached the server.
  if(pendingDiscardTileId!=null) discardRetryArmed=true;
  const old=ws;
  if(old){ old.onopen=old.onmessage=old.onclose=old.onerror=null; try{ old.close(); }catch(e){} }
  ws=null;
  connect();
}

// Piggybacks a liveness probe on every table action (turn plays and
// reactions alike). If the socket died while backgrounded the send just
// vanishes and the player is left tapping a button that does nothing until
// the server's 30s heartbeat notices — the probe catches that in ~2.5s and
// rebuilds instead. The action itself is NOT replayed: resume re-sends the
// authoritative game_state, so either the action already landed (state
// reflects it) or it didn't (buttons are back) and the player taps again.
// Discards opt out — they have their own richer optimistic/rollback
// watchdog (see sendDiscardAction).
function act(action){ wss({type:'action',action}); probeConnection(); }

// Server -> client message router. Lobby/lifecycle messages (joined,
// room_update, game_start, round_start/end, game_over, ready_status) are
// handled regardless of state; the `if(!inGame) return;` gate below that
// means the remaining message types (game_state, riichi, kan, chat) are
// only meaningful — and only processed — once actually seated at a table.
function onMsg(m){
  if(m.type==='hello') return;
  // Answer to probeConnection()'s app-level ping — the socket is alive, so
  // stand down the fallback reconnect it armed.
  if(m.type==='pong'){ clearTimeout(pingProbeTimer); pingProbeTimer=null; return; }
  // Reconnect handshake (see connect()'s ws.onopen). ok → a game_state
  // (warm) or game_start(resumed)+game_state (cold reload) follows and the
  // board picks up where it left off; not ok → the game's gone (ended /
  // server restarted / stale token), so drop the stale resume state and,
  // if we were sitting on a now-dead board, return to the lobby.
  if(m.type==='resume_result'){
    if(m.ok){
      // Clear any mid-animation state frozen from when the tab was
      // suspended so the incoming game_state renders straight away.
      if(m.warm){ roundStartBannerActive=false; pendingBannerGameState=null; discarding=false; clearActiveBanners(); }
    } else {
      setResume(null);
      if(inGame){ inGame=false; toast('This game has ended.'); resetLobby(); }
    }
    return;
  }
  // `instant` marks a quick_match reply — the server starts that game in
  // the same tick (see server/index.js), so 'game_start' is right behind
  // this message; skip the waiting-room screen entirely rather than flash
  // "Looking for players..." for a single frame before it's replaced.
  if(m.type==='joined'){
    mySeat=m.seat;myRoomId=m.roomId??myRoomId;currentRoomRules=m.rules||null;currentRoomMode=m.gameMode||null;currentRoomNumPlayers=m.numPlayers||null;isPrivateRoomGame=!m.instant;isRoomHost=!!m.isHost;
    if(!m.instant)showWaiting();
    // Fire off any invites picked in the Create Room flow (see
    // rulesSelectedInvites/openCreateRoomRules) now that the room this
    // connection just created actually exists — invite_player needs a real
    // roomId to invite into, which doesn't exist until this very message.
    // isHost-gated so a join_room's own 'joined' (isHost always false)
    // never accidentally replays a stale pick from the last room this
    // connection created.
    if(m.isHost&&rulesSelectedInvites.size){
      for(const name of rulesSelectedInvites) wss({type:'invite_player',name});
      rulesSelectedInvites=new Set();
    }
    return;
  }
  if(m.type==='room_update'){updateSlots(m.seats);return;}
  // Table seating is reshuffled server-side on every game_start (see
  // Room.start in room.js) — the lobby-join seat from 'joined' is only a
  // starting guess, this personalized message's `seat` is the real one.
  if(m.type==='game_start'){
    if(rp) closeReplay(); // a replay on the table would be sharing the board with this game
    if(Number.isInteger(m.seat))mySeat=m.seat;
    if(m.roomId!=null)myRoomId=m.roomId;
    // Stash what a later reconnect needs to slot straight back into this
    // seat (see connect()/loadResume). Re-sent on a resume too (harmless —
    // same token), so it stays fresh across a Play Again rematch.
    if(m.resumeToken&&myRoomId!=null) setResume({roomId:myRoomId,seat:mySeat,token:m.resumeToken});
    // A resume can land mid-anything — wipe any frozen banner/intro state
    // left over from when the tab was suspended so the rebuilt board isn't
    // gated behind a stale round-start card that will never clear.
    if(m.resumed) clearActiveBanners();
    startGame(m);
    return;
  }
  if(m.type==='round_start'){onRoundStart(m);return;}
  if(m.type==='round_end'){onEnd(m);return;}
  if(m.type==='game_over'){
    pendingGameOver=m;
    // Game's finished — the seat can't be resumed any more (a Play Again
    // rematch issues a fresh token via its own game_start).
    setResume(null);
    const btn=$('bview-results'); if(btn) btn.style.display='';
    return;
  }
  if(m.type==='ready_status'){onReadyStatus(m);return;}
  if(m.type==='typing_status'){onTypingStatus(m);return;}
  if(m.type==='player_left'){onPlayerLeft(m);return;}
  if(m.type==='play_again_status'){onPlayAgainStatus(m);return;}
  if(m.type==='play_again_left_behind'){onPlayAgainLeftBehind();return;}
  if(m.type==='stats'){
    renderStats(m);
    // Also refreshes theme/title-lock state (see renderVoiceThemes/
    // renderTitles) — 'stats' is requested both by the My Stats modal and
    // by opening Settings, so whichever one triggered this response still
    // keeps unlockedThemes/unlockedTitles current.
    unlockedThemes=m.stats?.unlockedThemes||['Default'];
    renderVoiceThemes();
    unlockedTitles=(m.stats?.unlockedTitles||['Beginner']).concat(m.ownedCosmetics?.titles||[]);
    renderTitles();
    unlockedTracks=m.stats?.unlockedTracks||['tea'];
    renderGameMusicList();
    renderAchievements(m.stats?.achievementsInfo);
    // Shop ownership — same "refresh my unlocked-everything" round-trip as
    // unlockedThemes/unlockedTitles above, just for bought (not earned)
    // cosmetics (see cosmetics.getOwned in server/index.js's get_stats
    // handler). Always includes the free defaults even before login.
    ownedCosmetics=m.ownedCosmetics||{icons:playerIcons.map(i=>i.id),nameplates:['default'],callStyles:['default']};
    if(!ownedCosmetics.callStyles) ownedCosmetics.callStyles=['default'];
    renderPlayerIcons();renderNameplateSkins();renderShopIcons();renderShopNameplates();renderShopCallStyles();renderCallStyles();
    // Combined wins (both variants — the nameplate is one identity, not
    // split by mode) drive the User Profile hub's nameplate tier — see
    // updateNameplateTier. m.stats.yonma/sanma.gamesWon are lifetime
    // totals (see server/stats.js's getStats — only the nested `windowed`
    // sub-object is capped to the last 100 rounds), same numbers
    // 'the_diamond'/'century_club' in achievements.js check.
    updateNameplateTier((m.stats?.yonma?.gamesWon||0)+(m.stats?.sanma?.gamesWon||0));
    return;
  }
  if(m.type==='game_history'){renderPlayHistory(m.games);return;}
  if(m.type==='game_history_detail'){onGameHistoryDetail(m);return;}
  if(m.type==='game_replay'){onGameReplay(m);return;}
  if(m.type==='leaderboard'){renderLeaderboard(m);return;}
  if(m.type==='period_leaderboard'){renderLeaderboard(m);return;}
  if(m.type==='player_stats'){
    if(pendingPlayerCardKind==='popover') renderPlayerPopover(m);
    else renderPlayerCard(m);
    return;
  }
  if(m.type==='room_list'){renderRoomList(m);return;}
  if(m.type==='join_room_result'){if(!m.ok) toast(m.error||'Could not join that room.');return;}
  // Reply to the shared Invite Players window's fetch (see
  // openInviteModal) — renderInvitePlayers itself reads onlineProfilesTarget
  // to decide what a click does (send immediately vs. stage a pick).
  if(m.type==='online_profiles'){renderInvitePlayers(m.profiles);return;}
  if(m.type==='invite_result'){onInviteResult(m);return;}
  if(m.type==='room_invite'){showRoomInvite(m);return;}
  // ── Friends ──
  if(m.type==='friends'){renderFriends(m);return;}
  if(m.type==='recent_players'){renderRecentPlayers(m);return;}
  if(m.type==='online_friends'){renderOnlineFriends(m);return;}
  if(m.type==='notifications'){renderNotifications(m);updateNotifBadge(m.unread||0);return;}
  if(m.type==='notifications_read'){updateNotifBadge(0);return;}
  if(m.type==='friend_request_result'){
    // Came from the in-game nameplate popover's ＋ button — report the
    // outcome on the button itself, no toast (see addFriendFromPopover).
    if(popoverRequestPending){
      popoverRequestPending=false;
      const b=$('pp-addfriend');
      if(b){
        b.disabled=true;
        b.textContent=m.ok?(m.autoAccepted?'Friend added':'Friend request sent'):(m.error||'Request failed');
      }
      if(m.ok&&$('friends-modal').classList.contains('visible')) wss({type:'get_friends'});
      return;
    }
    // Came from a Recently Played row's Add Friend button — stay on that tab
    // and just refresh it in place (the row's control flips to Pending/
    // Friends), rather than the jump-to-list behaviour the add-by-ID form
    // wants below.
    if(recentRequestPending){
      recentRequestPending=false;
      if(!m.ok) toast(m.error||'Could not send that request.');
      if($('friends-modal').classList.contains('visible')){ wss({type:'get_recent_players'}); wss({type:'get_friends'}); }
      return;
    }
    if(m.ok){
      $('friend-add-error').textContent='';
      const inp=$('friend-id-input'); if(inp) inp.value='';
      toast(m.autoAccepted?'Friend added.':'Friend request sent.');
      if($('friends-modal').classList.contains('visible')){
        // Drop back to the list so the new friend / pending "Sent" row is
        // visible right away, rather than leaving them on the empty add form.
        setFriendsTab('list');
        wss({type:'get_friends'});
      }
    } else {
      const err=m.error||'Could not send that request.';
      if($('friends-modal').classList.contains('visible')) $('friend-add-error').textContent=err;
      else toast(err);
    }
    return;
  }
  // Something changed our friends/requests (an accept/decline/remove we or
  // the other party did) — refresh whatever friend UI is open, and always
  // the notification badge.
  if(m.type==='friend_action_done'){
    if($('friends-modal').classList.contains('visible')){
      wss({type:'get_friends'});
      if(friendsActiveTab==='recent') wss({type:'get_recent_players'});
    }
    wss({type:'get_notifications'});
    return;
  }
  // Live badge bump while we're sitting in the lobby (see pushFriendBadge in
  // server/index.js) — a friend request or acceptance just landed.
  if(m.type==='friend_notification'){
    // If the panel's already open, the new item counts as read on arrival.
    if($('notifications-modal').classList.contains('visible')){
      wss({type:'get_notifications'});
      wss({type:'mark_notifications_read'});
      updateNotifBadge(0);
    } else {
      updateNotifBadge(m.unread||0);
    }
    // A request/acceptance involving us just landed — if we're looking at
    // the Friends panel, refresh it so a new incoming request or a
    // just-confirmed friend shows without reopening.
    if($('friends-modal').classList.contains('visible')){
      wss({type:'get_friends'});
      if(friendsActiveTab==='recent') wss({type:'get_recent_players'});
    }
    return;
  }
  // End-of-game coin payout (unicast, see _finishGame in server/room.js).
  // The game-over standings panel shows it as a summary line IF the player
  // opens "View Results" (see showCoinReward, called from onGameOver).
  if(m.type==='coins'){
    updateCoins(m.balance);
    // Shop purchase result (see buyCosmetic) — a different shape from the
    // end-of-game payout below (ok/error/itemId instead of delta), reusing
    // this same message type rather than inventing a new one since both are
    // ultimately just "here's your new balance".
    if(m.reason==='purchase'){
      if(m.ok){
        const type=ICON_CATALOG.some(i=>i.id===m.itemId)?'icons':(CALLSTYLE_CATALOG.some(c=>c.id===m.itemId)?'callStyles':'nameplates');
        if(!ownedCosmetics[type]) ownedCosmetics[type]=['default'];
        if(!ownedCosmetics[type].includes(m.itemId)) ownedCosmetics[type].push(m.itemId);
        renderShopIcons();renderShopNameplates();renderShopCallStyles();renderPlayerIcons();renderNameplateSkins();renderCallStyles();
        // If the preview modal is still open on the item that was just
        // bought, refresh it in place too (Buy -> Equip) — it was closed
        // out from under the confirm dialog otherwise stayed open on stale
        // "Buy" state until the player closed and reopened it.
        if(shopPreviewItem?.item?.id===m.itemId) renderShopPreview();
      } else {
        toast(m.error||'Could not buy that.');
      }
      return;
    }
    if(m.delta>0){
      pendingCoinReward=m;
      // If the game-over results are already on screen (fast "View Results"
      // click beat this message), paint the line now too.
      if($('bend-menu')?.style.display!=='none'&&!$('s-end').classList.contains('hidden')) showCoinReward();
    }
    return;
  }
  // Generic server-side rejection (currently just quick_match/create_room
  // refusing a profile that's already seated in another room — see
  // isProfileSeatedElsewhere in server/index.js; join_room reuses
  // 'join_room_result' above instead since it already has an error toast).
  if(m.type==='error'){
    toast(m.error||'Something went wrong.');
    // findMatch() disables #bfind before sending 'quick_match' and normally
    // only resetLobby() (after a real game starts) re-enables it — a
    // rejected quick_match never reaches that point, so without this the
    // button would stay stuck disabled.
    if(m.context==='quick_match'){ const b=$('bfind'); if(b) b.disabled=false; }
    return;
  }
  if(m.type==='achievements_unlocked'){
    // Merge any newly-unlocked title/voice theme into the client's own
    // gating arrays immediately — without this, unlockedTitles/
    // unlockedThemes stayed stale until something else happened to
    // request fresh 'stats' (opening the gear-icon Settings panel or My
    // Stats), so a new unlock wouldn't show up in User Profile > Title or
    // > Voice Theme (which just render whatever's already in these arrays,
    // see toggleTitleModal/toggleVoiceThemeModal) until a full page
    // refresh forced a fresh fetch. Re-rendering both here is harmless
    // even when neither picker is currently open.
    for(const a of (m.achievements||[])){
      if(a.unlocksTitle && !unlockedTitles.includes(a.unlocksTitle)) unlockedTitles.push(a.unlocksTitle);
      if(a.unlocksTheme && !unlockedThemes.includes(a.unlocksTheme)) unlockedThemes.push(a.unlocksTheme);
    }
    renderTitles();
    renderVoiceThemes();
    showAchievementUnlock(m.achievements);
    return;
  }
  if(m.type==='profiles'){renderProfileList(m);return;}
  if(m.type==='profile_unlocked'){onProfileUnlocked(m);return;}
  if(m.type==='signup_result'){onSignupResult(m);return;}
  if(m.type==='guest_selected'){onGuestSelected();return;}
  if(m.type==='dev_key_result'){onDevKeyResult(m);return;}
  if(m.type==='create_profile_result'){onCreateProfileResult(m);return;}
  if(m.type==='delete_profile_result'){onDeleteProfileResult(m);return;}
  if(m.type==='clear_all_history_result'){onClearAllHistoryResult(m);return;}
  if(m.type==='submit_feedback_result'){onSubmitFeedbackResult(m);return;}
  if(m.type==='feedback_list'){renderFeedbackList(m);return;}
  if(m.type==='change_username_result'){onChangeUsernameResult(m);return;}
  if(m.type==='change_code_result'){onChangeCodeResult(m);return;}
  if(m.type==='advice'){renderAdvice(m);return;}
  if(!inGame) return;
  // While the round-start card ("東2局") is up, the board underneath is
  // already click-blocked (see .rs-layer.blocking / roundStartBanner), but
  // the game itself is NOT paused server-side — bots keep acting on their
  // own timers underneath it. Without this, a bot's kita/discard/etc during
  // that window would silently update the board (or pop a call banner)
  // while the player is still looking at last round's-end state, then the
  // card disappears onto an already-advanced board — looking like the
  // round "started" before they could see it. Game-state-affecting
  // messages are deferred here (queued, latest-wins) and only ever
  // rendered once the card actually clears — see roundStartBanner's timer.
  if(roundStartBannerActive && m.type==='game_state'){ pendingBannerGameState=m; return; }
  if(roundStartBannerActive && (m.type==='riichi'||m.type==='kan'||m.type==='pon'||m.type==='chi'||m.type==='kita')) return;
  if(m.type==='game_state'){
    const prev=lastState;lastState=m;discarding=false;renderState(m,prev);
    // The game has now actually finished loading (this is the first real
    // state of a fresh game) — show the roll call now, on top of the
    // just-rendered (fully dealt) board, rather than back at game_start
    // when the board was still a "dealing tiles" placeholder.
    if(pendingGameStartIntro){const gm=pendingGameStartIntro;pendingGameStartIntro=null;gameStartIntro(gm);}
    // Pending-discard reconciliation (see sendDiscardAction). Tile now gone
    // from the hand → the discard landed, stop tracking. Still in hand and
    // it's our turn again after a reconnect → the original send was lost,
    // re-send it exactly once. Anything else → drop it.
    if(pendingDiscardTileId!=null){
      const stillHeld=(m.myHand||[]).some(t=>t.id===pendingDiscardTileId)
        ||(m.drawTile&&m.drawTile.id===pendingDiscardTileId);
      if(!stillHeld){ pendingDiscardTileId=null; discardRetryArmed=false; }
      else if(discardRetryArmed&&m.turn===mySeat&&!m.pending&&!m.riichi?.[mySeat]){
        discardRetryArmed=false;
        const id=pendingDiscardTileId; pendingDiscardTileId=null;
        sendDiscardAction(id);
      } else { pendingDiscardTileId=null; discardRetryArmed=false; }
    }
  }
  else if(m.type==='riichi'){onRiichi(m);}
  else if(m.type==='kan'){callGlow('kan',m.seat);}
  else if(m.type==='pon'){callGlow('pon',m.seat);}
  else if(m.type==='chi'){callGlow('chi',m.seat);}
  else if(m.type==='kita'){callGlow('kita',m.seat);}
  else if(m.type==='chat'){showChatMsg(m.name,m.text,m.color,m.id);}
  else if(m.type==='emoji_react'){playHandFx(m.seat,m.emoji);}
  else if(m.type==='msg_react'){onMsgReact(m);}
}


// ════════════════════════════════════════════════════════════
// SETTINGS PANEL
// ════════════════════════════════════════════════════════════
function toggleSettings(){
  const panel=$('settings-panel');
  const backdrop=$('settings-backdrop');
  const open=panel.style.transform==='translateX(0%)';
  panel.style.transform=open?'translateX(100%)':'translateX(0%)';
  backdrop.style.display=open?'none':'block';
  // Refresh theme-lock state for the current name each time the panel
  // opens — onMsg's 'stats' handler updates unlockedThemes and re-renders
  // the theme list once the response lands.
  if(!open) wss({type:'get_stats',name:($('iname').value.trim()||'Player')});
}

function toggleAbout(){
  const modal=$('about-modal');
  const backdrop=$('about-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}

function toggleRulesModal(){
  const modal=$('rules-modal');
  const backdrop=$('rules-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
  // Opening normally (gear icon/Quick Match) hides the "+ Create Room"
  // confirm button — only openCreateRoomRules (below) re-shows it, since
  // that's the one path where picking rules here actually creates a room
  // rather than just updating what's queued for next time. Invite Players
  // is gated the exact same way, for the exact same reason — there's no
  // room to invite anyone into outside that one path.
  if(!open){
    $('rules-modal-create-btn').style.display='none';
    $('rules-invite-section').style.display='none';
  }
}

// Hub for everything specific to the unlocked profile (player icon, voice
// theme, stats, username/key) — only reachable once a profile is unlocked
// (see user-icon-btn, shown by onProfileUnlocked). Just a list of links;
// each setting fetches/renders whatever it needs only once actually opened,
// in its own toggle function below, not here — same pattern as
// toggleDevPanel's hub.
function toggleUserProfile(){
  const modal=$('userprofile-modal');
  const backdrop=$('userprofile-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}

// "← Back" from any User Profile child panel — hides whichever one is
// currently open and returns to the hub. Mirrors backToDevPanel, including
// unconditionally clearing every child (not just the caller's own) so this
// stays correct even if a future setting gets added here.
function backToUserProfile(){
  ['friends','notifications','personalisation','playericon','title','voicetheme','nameplate','callstyle','gamemusic','userstats','playhistory','achievements','changeusername','changecode'].forEach(id=>{
    $(id+'-modal').classList.remove('visible');
    $(id+'-backdrop').classList.remove('visible');
  });
  $('userprofile-modal').classList.add('visible');
  $('userprofile-backdrop').classList.add('visible');
}

// "← Back" from a leaf reached via Personalisation specifically (Voice
// Theme, Nameplate, Call Style, Game Music) — these have no other entry point since
// Personalisation consolidated them (see togglePersonalisationModal), so
// unlike Player Icon/Title below, their own "← Back" can always return
// straight here rather than all the way up to the User Profile hub.
function backToPersonalisation(){
  ['playericon','title','voicetheme','nameplate','callstyle','gamemusic'].forEach(id=>{
    $(id+'-modal').classList.remove('visible');
    $(id+'-backdrop').classList.remove('visible');
  });
  $('personalisation-modal').classList.add('visible');
  $('personalisation-backdrop').classList.add('visible');
}

// Player Icon and Title are the only two leaves reachable from BOTH the
// User Profile header's own quick-click (#up-icon/#up-title) AND
// Personalisation — every other leaf only ever has one entry point now, so
// only these two need to remember which one actually opened them. Each
// entry point sets this immediately before navigating (see index.html);
// "← Back" on either modal then calls backFromIconOrTitle instead of
// hardcoding a destination the way every other leaf's back button does.
let leafOpenedFrom='userprofile';
function backFromIconOrTitle(){
  if(leafOpenedFrom==='personalisation') backToPersonalisation();
  else backToUserProfile();
}

// ── Coins ──────────────────────────────────────────────────────────────

// This connection's coin balance (see server/economy.js). 0 for Guest.
let myCoins=0;
// The last unrendered end-of-game coin payout ('coins' message), held until
// the game-over results panel is on screen — see showCoinReward.
let pendingCoinReward=null;
// A daily-login bonus from profile_unlocked, held until the player presses
// Start (enterLobby) instead of popping up over the start screen the instant
// the app loads/reconnects — see onProfileUnlocked and enterLobby.
let pendingDailyBonus=null;
let pendingGift=null;

// A short leaning stack of matte-gold cash coins, drawn in 3/4 view — two
// coin edges plus a foreshortened top face with a small square hole (sized
// to read naturally at the tilt). Matte: gentle two-stop gradients, no
// chrome highlight. Sized to the surrounding text via .coin-svg in both the
// lobby badge and the game-over reward line. Gradient ids are namespaced.
const coinIconSvg='<svg class="coin-svg" viewBox="1.5 4 21 17.5" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
  +'<defs>'
  +'<linearGradient id="mjCoinFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcc584"/><stop offset="1" stop-color="#9f8440"/></linearGradient>'
  +'<linearGradient id="mjCoinEdge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c4a95c"/><stop offset="0.5" stop-color="#9f8440"/><stop offset="1" stop-color="#6a5526"/></linearGradient>'
  +'</defs>'
  +'<g transform="rotate(-9 12 13)">'
  +'<ellipse cx="12" cy="17" rx="8.6" ry="3.4" fill="#9f8440"/>'
  +'<path d="M3.4 13.6 v3.4 a8.6 3.4 0 0 0 17.2 0 v-3.4 z" fill="url(#mjCoinEdge)" stroke="#78632f" stroke-width="0.8"/>'
  +'<path d="M3.4 10.2 v3.4 a8.6 3.4 0 0 0 17.2 0 v-3.4 z" fill="url(#mjCoinEdge)" stroke="#78632f" stroke-width="0.8"/>'
  +'<ellipse cx="12" cy="9.8" rx="8.6" ry="3.6" fill="url(#mjCoinFace)" stroke="#78632f" stroke-width="1"/>'
  +'<rect x="9.7" y="8.9" width="4.6" height="1.9" rx="0.5" fill="#241b09"/>'
  +'</g>'
  +'</svg>';

// Gradient-fade angled underline behind the coin count — bright gold on the
// left, tapering to nothing on the right, sitting under the numerals (not a
// box). Stretches to the text width via preserveAspectRatio="none".
const coinUnderlineSvg='<svg class="coin-underline" viewBox="0 0 260 24" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'
  +'<defs><linearGradient id="mjCoinUl" x1="0" y1="0" x2="1" y2="0">'
  +'<stop offset="0" stop-color="#f0d080"/><stop offset="0.6" stop-color="#c9a84c"/><stop offset="1" stop-color="#c9a84c" stop-opacity="0"/>'
  +'</linearGradient></defs>'
  +'<polygon points="2,17 258,13 258,16.5 2,20.5" fill="url(#mjCoinUl)"/>'
  +'</svg>';

// #shop-coin-icon/#shop-balance below need their OWN copy of these two SVGs
// (the Store balance mirrors the topbar one) — but coinIconSvg/
// coinUnderlineSvg's gradient ids (mjCoinFace/mjCoinEdge/mjCoinUl) are fixed,
// not per-instance. Inserting a second copy with the SAME ids while
// #store-modal is still display:none (it sits earlier in index.html's DOM
// order than the topbar's #coin-count) makes that hidden copy the first
// url(#mjCoinFace)-style match anywhere on the page — and a paint-server
// reference into a display:none subtree doesn't resolve in every browser,
// so the TOPBAR's own (visible, correct) coin icon/underline rendered
// transparent until the Store was opened once and the hidden copy started
// being laid out. Renaming this copy's ids up front avoids the collision
// entirely rather than depending on DOM order or display state.
const shopCoinIconSvg=coinIconSvg.replace(/mjCoinFace/g,'mjCoinFaceShop').replace(/mjCoinEdge/g,'mjCoinEdgeShop');
const shopCoinUnderlineSvg=coinUnderlineSvg.replace(/mjCoinUl/g,'mjCoinUlShop');

function updateCoins(n){
  myCoins=Math.max(0,n|0);
  const el=$('coin-amount'); if(el) el.textContent=myCoins.toLocaleString();
  const ic=$('coin-icon'); if(ic&&ic.dataset.svg!=='1'){ ic.innerHTML=coinIconSvg; ic.dataset.svg='1'; }
  const box=$('coin-count');
  if(box){
    if(box.dataset.ul!=='1'){ box.insertAdjacentHTML('afterbegin',coinUnderlineSvg); box.dataset.ul='1'; }
    box.style.display='';
  }
  // Mirrors the topbar balance inside the Store modal itself (see
  // #shop-balance in index.html) — visible right alongside the prices
  // there instead of only in the corner behind the modal. Uses the
  // separately-id'd shopCoinIconSvg/shopCoinUnderlineSvg above, not the
  // plain constants — see that comment for why sharing ids broke the
  // topbar's own rendering.
  const shopEl=$('shop-coin-amount'); if(shopEl) shopEl.textContent=myCoins.toLocaleString();
  const shopIc=$('shop-coin-icon'); if(shopIc&&shopIc.dataset.svg!=='1'){ shopIc.innerHTML=shopCoinIconSvg; shopIc.dataset.svg='1'; }
  const shopBox=$('shop-balance');
  if(shopBox&&shopBox.dataset.ul!=='1'){ shopBox.insertAdjacentHTML('afterbegin',shopCoinUnderlineSvg); shopBox.dataset.ul='1'; }
}

// Renders the "Coins earned +N" line on the game-over panel from
// pendingCoinReward, then clears it. A no-op when there's nothing pending
// (e.g. a between-rounds panel, or a guest game). Called from both the
// 'coins' handler and onGameOver since either can run second.
function showCoinReward(){
  const el=$('coin-reward'); if(!el) return;
  if(!pendingCoinReward){ el.textContent=''; return; }
  const m=pendingCoinReward; pendingCoinReward=null;
  const cap=m.capped?' <span class="coin-cap">· daily limit reached</span>':'';
  el.innerHTML=`Coins earned&nbsp;&nbsp;+${m.delta} ${coinIconSvg}${cap}`;
}

// Store — opened by clicking the coin balance. Re-renders both grids on
// every open (not just on 'stats' refresh) so the afford/owned state can
// never be stale against a balance that changed while the modal was closed
// (e.g. a game finished and paid out coins).
function toggleStoreModal(){
  const modal=$('store-modal'),backdrop=$('store-backdrop');
  const open=modal.classList.contains('visible');
  if(!open){ renderShopIcons(); renderShopNameplates(); renderShopCallStyles(); }
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}
// #coin-count is a role="button" div (not a real <button>, to avoid the UA
// button styling) — wire keyboard activation to match the click.
$('coin-count')?.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggleStoreModal(); }
});

// ── Release notes / What's New ──────────────────────────────────────────
// RELEASE_NOTES comes from public/release-notes.js (loaded just before this
// file). Its newest entry without `draft` is the game's version — shown in
// the About title and the start screen footer, and sent with contact-form
// messages. Each new version also puts an update row in Notifications
// (lighting the 人 dot) that opens the What's New popup.
const RN_LIST=(typeof RELEASE_NOTES!=='undefined'?RELEASE_NOTES:[]).filter(e=>!e.draft);
const APP_VERSION=RN_LIST.length?'v'+RN_LIST[0].version:'';
const RN_SECTIONS=[['new','New'],['improved','Improved'],['fixed','Fixed']];
// Any saved setting means this browser has played before. Read here, before
// startup code saves anything, so a brand-new player isn't greeted with an
// "updated" notification for the version they've only just met.
const RN_RETURNING=(()=>{
  try{ for(let i=0;i<localStorage.length;i++) if(localStorage.key(i).startsWith('mj-')) return true; }catch(e){}
  return false;
})();
// This browser's update row: {v, ts, read}, saved as 'mj-release-seen'. ts is
// when the version was first seen here, which places the row among the
// friend notifications. It lives on the device, not the profile, so the
// server needs no part in it.
let rnState=null;
function rnCmp(a,b){
  const x=String(a).split('.').map(Number), y=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){ const d=(x[i]||0)-(y[i]||0); if(d) return d; }
  return 0;
}
function rnSave(){ try{ localStorage.setItem('mj-release-seen',JSON.stringify(rnState)); }catch(e){} }
function initReleaseNotes(){
  $('about-version').textContent=APP_VERSION;
  $('start-version').innerHTML=APP_VERSION?`<a href="#" class="st-whatsnew" onclick="toggleWhatsNew();return false;"><span>${APP_VERSION}</span><i aria-hidden="true">·</i><b>What's new</b></a>`:'';
  if(!RN_LIST.length) return;
  const cur=RN_LIST[0].version;
  let saved=null;
  try{ saved=JSON.parse(localStorage.getItem('mj-release-seen')||'null'); }catch(e){}
  if(saved&&saved.v===cur) rnState=saved;
  // Rolled back to an older version: nothing new to announce.
  else if(saved&&saved.v&&rnCmp(saved.v,cur)>0) rnState={v:cur,ts:saved.ts||Date.now(),read:true};
  else rnState={v:cur,ts:Date.now(),read:!saved&&!RN_RETURNING};
  rnSave();
}
function markReleaseRead(){
  if(!rnState||rnState.read) return;
  rnState.read=true; rnSave();
  updateNotifBadge(notifServerUnread);
}
function toggleWhatsNew(){
  const modal=$('whatsnew-modal'), backdrop=$('whatsnew-backdrop');
  const open=modal.classList.contains('visible');
  if(!open){ renderWhatsNew(); markReleaseRead(); }
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
  if(!open) $('whatsnew-body').scrollTop=0;
}
// Every published version, newest first; older ones dimmed. A section with
// nothing in it is left out.
function renderWhatsNew(){
  const fmt=d=>{ const t=new Date(d+'T00:00:00'); return isNaN(t)?d:t.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}); };
  $('whatsnew-body').innerHTML=RN_LIST.map((e,i)=>`<section class="wn-rel${i?' wn-old':''}">
    <div class="wn-ver"><b>v${escHtml(e.version)}</b><span>${escHtml(fmt(e.date))}</span></div>
    ${RN_SECTIONS.filter(([k])=>(e[k]||[]).length).map(([k,label])=>`<div class="wn-head">${label}</div>
      <ul class="wn-list">${e[k].map(t=>`<li>${escHtml(t)}</li>`).join('')}</ul>`).join('')}
  </section>`).join('')||'<p>No release notes yet.</p>';
}

// ── Friends & notifications ─────────────────────────────────────────────

// Unread-notification indicator: a red dot on the 人 user icon and, once the
// User Profile hub is open, on its "Notifications" row. Just a boolean —
// "there's something to read" — the actual count/list is in the panel.
// n is the server's unread count; an unread update row (rnState) counts too.
let notifServerUnread=0;
function updateNotifBadge(n){
  notifServerUnread=Math.max(0,n|0);
  const has=notifServerUnread>0||!!(rnState&&!rnState.read);
  $('user-icon-btn')?.classList.toggle('has-notif',has);
  $('notif-hub-badge')?.classList.toggle('show',has);
}

// Notifications panel — a User Profile child (opened from the hub's
// "Notifications" link; ← returns to the hub, ✕ closes out). Opening marks
// everything read server-side and re-fetches the list, which clears the dot.
function toggleNotificationsModal(){
  const modal=$('notifications-modal');
  const backdrop=$('notifications-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('notifications-list').textContent='Loading…';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
  markReleaseRead();
  // mark-read first so the list we then fetch already reflects it (no
  // stale per-row "unread" dots on items you're looking at).
  wss({type:'mark_notifications_read'});
  wss({type:'get_notifications'});
}

function renderNotifications(m){
  const box=$('notifications-list'); if(!box) return;
  // The update row (see initReleaseNotes) sorts in by when it was first seen.
  const items=(m.items||[]).slice();
  if(rnState){
    items.push({type:'release',ts:rnState.ts,read:rnState.read});
    items.sort((a,b)=>(b.ts||0)-(a.ts||0));
  }
  if(!items.length){ box.innerHTML='<p class="friends-empty">No notifications yet.</p>'; return; }
  box.innerHTML='';
  for(const it of items){
    const row=document.createElement('div');
    row.className='notif-row'+(it.read?'':' notif-row-unread');
    const who=escHtml(it.fromName||'Someone');
    if(it.type==='request'){
      row.innerHTML=`<div class="notif-text"><b>${who}</b> sent you a friend request.</div>
        <div class="notif-actions">
          <button class="notif-accept">Accept</button>
          <button class="notif-decline">Decline</button>
        </div>`;
      row.querySelector('.notif-accept').onclick=()=>{ wss({type:'accept_friend_request',fromId:it.fromId}); row.remove(); };
      row.querySelector('.notif-decline').onclick=()=>{ wss({type:'decline_friend_request',fromId:it.fromId}); row.remove(); };
    } else if(it.type==='accepted'){
      row.innerHTML=`<div class="notif-text"><b>${who}</b> accepted your friend request.</div>`;
    } else if(it.type==='release'){
      row.classList.add('notif-row-release');
      row.setAttribute('role','button'); row.tabIndex=0;
      row.innerHTML=`<div class="notif-text"><b>Janshin updated to ${escHtml(APP_VERSION)}</b><small>See what changed in this update.</small></div>
        <span class="notif-go">What's new ›</span>`;
      row.onclick=()=>{ toggleNotificationsModal(); toggleWhatsNew(); };
      row.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); row.onclick(); } };
    } else {
      row.innerHTML=`<div class="notif-text">${who}</div>`;
    }
    box.appendChild(row);
  }
}

function toggleFriendsModal(){
  const modal=$('friends-modal');
  const backdrop=$('friends-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('friends-my-id').textContent=myProfileId||'—';
  clearTimeout(_copyIdRevertTimer); $('friends-copy-id').textContent='Copy';
  $('friend-add-error').textContent='';
  $('friend-id-input').value='';
  $('friend-incoming').innerHTML='';
  $('friend-outgoing').innerHTML='';
  $('friends-list').innerHTML='<p class="friends-empty">Loading…</p>';
  $('recent-list').innerHTML='<p class="friends-empty">Loading…</p>';
  setFriendsTab('list');
  modal.classList.add('visible');
  backdrop.classList.add('visible');
  wss({type:'get_friends'});
}

// Which Friends-modal tab is showing — read by the friend-graph message
// handlers (friend_request_result etc.) so a change made from the Recently
// Played tab refreshes THAT tab in place instead of yanking the user to the
// friends list.
let friendsActiveTab='list';

// Switches the Friends modal between its three panes: the friends list
// (default), Recently Played, and the add-by-ID form behind the magnifier
// tab. The "Your ID" box above the tab strip stays put throughout.
function setFriendsTab(which){
  friendsActiveTab=which;
  for(const t of ['list','recent','add'])
    $('friends-tab-'+t).classList.toggle('active',t===which);
  $('friends-pane-list').style.display=which==='list'?'':'none';
  $('friends-pane-recent').style.display=which==='recent'?'':'none';
  $('friends-pane-add').style.display=which==='add'?'':'none';
  if(which==='recent') wss({type:'get_recent_players'});
}

function renderFriends(m){
  friendIdSet=new Set((m.friends||[]).map(f=>f.id));
  $('friends-my-id').textContent=m.myId||myProfileId||'—';

  // Incoming requests — Accept / Decline.
  const inc=$('friend-incoming');
  if(inc){
    const rows=(m.incoming||[]).map(f=>`
      <div class="friend-row" data-id="${f.id}">
        <span class="friend-ic">${iconSvg(f.icon)}</span>
        <span class="friend-nm">${escHtml(f.name)}</span>
        <span class="friend-actions">
          <button onclick="acceptFriend('${f.id}')">Accept</button>
          <button onclick="declineFriend('${f.id}')">Decline</button>
        </span>
      </div>`).join('');
    inc.innerHTML=rows?`<div class="friends-section-title">Requests</div>${rows}`:'';
  }

  // Outgoing — just "Pending", with a Cancel (reuses decline).
  const out=$('friend-outgoing');
  if(out){
    const rows=(m.outgoing||[]).map(f=>`
      <div class="friend-row friend-row-pending" data-id="${f.id}">
        <span class="friend-ic">${iconSvg(f.icon)}</span>
        <span class="friend-nm">${escHtml(f.name)}</span>
        <span class="friend-actions">
          <span class="friend-pending">Pending</span>
          <button onclick="declineFriend('${f.id}')">Cancel</button>
        </span>
      </div>`).join('');
    out.innerHTML=rows?`<div class="friends-section-title">Sent</div>${rows}`:'';
  }

  // Friends list.
  const list=$('friends-list');
  const canInvite=isRoomHost && !inGame && $('wa').style.display==='block';
  const friends=m.friends||[];
  $('friends-list-title').style.display=friends.length?'':'none';
  if(!friends.length){ list.innerHTML='<p class="friends-empty">No friends yet — add one by ID from the search tab above.</p>'; return; }
  list.innerHTML=friends.map(f=>{
    const dot=f.online?'<span class="friend-dot" title="Online"></span>':(f.busy?'<span class="friend-dot friend-dot-busy" title="In a game"></span>':'');
    const invite=(canInvite&&f.online&&!f.busy)?`<button onclick="inviteFriendToRoom('${escAttr(f.name)}')">Invite</button>`:'';
    return `
      <div class="friend-row" data-id="${f.id}">
        <span class="friend-ic">${iconSvg(f.icon)}</span>
        <span class="friend-nm">${escHtml(f.name)}${dot}</span>
        <span class="friend-actions">
          ${invite}
          <button class="friend-remove" onclick="removeFriend('${f.id}','${escAttr(f.name)}')">Remove</button>
        </span>
      </div>`;
  }).join('');
}

// Small attribute-safe escaper for the inline onclick string args above
// (names can contain quotes/backslashes). escHtml handles element text;
// this is for a JS string literal inside an HTML attribute.
function escAttr(s){ return String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;').replace(/</g,'&lt;'); }

function acceptFriend(id){ wss({type:'accept_friend_request',fromId:id}); }
function declineFriend(id){ wss({type:'decline_friend_request',fromId:id}); }
function removeFriend(id,name){
  uiConfirm(`Remove ${name||'this friend'} from your friends?`,()=>wss({type:'remove_friend',otherId:id}),'Remove');
}
function inviteFriendToRoom(name){ wss({type:'invite_player',name}); toast(`Invited ${name}.`); }

// Compact "how long ago" label for the Recently Played list — minutes/hours/
// days/weeks, falling back to a plain date past a month so an old entry
// doesn't read as "37w ago".
function relTime(ts){
  const s=Math.max(0,Math.floor((Date.now()-ts)/1000));
  if(s<60) return 'just now';
  const m=Math.floor(s/60); if(m<60) return `${m}m ago`;
  const h=Math.floor(m/60); if(h<24) return `${h}h ago`;
  const d=Math.floor(h/24); if(d<7) return `${d}d ago`;
  const w=Math.floor(d/7); if(w<5) return `${w}w ago`;
  return new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric'});
}

// Recently Played tab — one row per profile the server says we've recently
// shared a table with (see 'get_recent_players' in server/index.js), each
// with the right friend-status control: Add for a stranger, Accept for
// someone who's already requested us, a plain "Pending"/"Friends" label
// otherwise.
function renderRecentPlayers(m){
  const list=$('recent-list'); if(!list) return;
  const players=m.players||[];
  if(!players.length){
    list.innerHTML='<p class="friends-empty">No recent games with other players yet — play a Room Match with friends and they\'ll show up here.</p>';
    return;
  }
  list.innerHTML=players.map(p=>{
    const dot=p.online?'<span class="friend-dot" title="Online"></span>'
      :(p.busy?'<span class="friend-dot friend-dot-busy" title="In a game"></span>':'');
    let action;
    if(p.status==='friend') action='<span class="friend-pending">Friends</span>';
    else if(p.status==='outgoing') action='<span class="friend-pending">Pending</span>';
    else if(p.status==='incoming') action=`<button onclick="acceptFriend('${p.id}')">Accept</button>`;
    else action=`<button onclick="addRecentFriend('${p.id}',this)">Add Friend</button>`;
    return `
      <div class="friend-row" data-id="${p.id}">
        <span class="friend-ic">${iconSvg(p.icon)}</span>
        <span class="friend-nm">${escHtml(p.name)}${dot}<span class="recent-when">${escHtml(relTime(p.lastPlayed))}</span></span>
        <span class="friend-actions">${action}</span>
      </div>`;
  }).join('');
}

// Add-friend from a Recently Played row — we already hold the stable id, so
// this goes straight through send_friend_request (no ID typing). Optimistic
// button state; the 'friend_request_result' handler refreshes the tab.
function addRecentFriend(id,btn){
  if(btn){ btn.disabled=true; btn.textContent='Sending…'; }
  recentRequestPending=true;
  wss({type:'send_friend_request',toId:id});
}
let recentRequestPending=false;

function submitFriendRequest(){
  const inp=$('friend-id-input'); if(!inp) return;
  const id=inp.value.trim();
  if(!/^\d{16}$/.test(id)){ $('friend-add-error').textContent='Enter a 16-digit ID.'; return; }
  if(id===myProfileId){ $('friend-add-error').textContent="That's your own ID."; return; }
  $('friend-add-error').textContent='';
  wss({type:'send_friend_request',toId:id});
}

// ── Online Friends ──────────────────────────────────────────────────────
// The people-icon next to the coin balance (lobby, logged-in only). Shows
// which friends are online and lets you pull one or more straight into a
// new room. Names picked here (onlineSelected) feed the same
// rulesSelectedInvites the Create Room flow already uses, so the actual
// room creation + invites reuse that path untouched.
let onlineSelected=new Set();

function toggleOnlineModal(){
  const modal=$('online-modal'),backdrop=$('online-backdrop');
  if(modal.classList.contains('visible')){
    modal.classList.remove('visible'); backdrop.classList.remove('visible'); return;
  }
  onlineSelected=new Set();
  $('online-list').innerHTML='<p class="friends-empty">Loading…</p>';
  $('online-invite-btn').disabled=true;
  $('online-invite-btn').textContent='Invite to Game';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
  wss({type:'get_online_friends'});
}

// 'online_friends' reply — one selectable row per online friend. A busy
// friend (already seated in a room) is shown but not selectable, same
// "visible so you know why, just not actionable" treatment the Invite
// Players picker gives offline profiles.
function renderOnlineFriends(m){
  const list=$('online-list'); if(!list) return;
  const players=m.players||[];
  if(!players.length){
    list.innerHTML='<p class="friends-empty">None of your friends are online right now.</p>';
    updateOnlineInviteBtn();
    return;
  }
  list.innerHTML='';
  for(const p of players){
    const row=document.createElement('div');
    row.className='friend-row online-row'+(p.busy?' friend-row-pending':'');
    row.dataset.name=p.name;
    const busyTag=p.busy?'<span class="friend-pending">In a game</span>'
      :'<span class="online-pick" aria-hidden="true"></span>';
    row.innerHTML=`
      <span class="friend-ic">${iconSvg(p.icon)}</span>
      <span class="friend-nm">${escHtml(p.name)}<span class="friend-dot" title="Online"></span></span>
      <span class="friend-actions">${busyTag}</span>`;
    if(!p.busy){
      row.classList.add('online-row-pick');
      row.onclick=()=>{
        if(onlineSelected.has(p.name)){ onlineSelected.delete(p.name); row.classList.remove('selected'); }
        else { onlineSelected.add(p.name); row.classList.add('selected'); }
        updateOnlineInviteBtn();
      };
    }
    list.appendChild(row);
  }
  updateOnlineInviteBtn();
}

function updateOnlineInviteBtn(){
  const btn=$('online-invite-btn'); if(!btn) return;
  const n=onlineSelected.size;
  btn.disabled=n===0;
  btn.textContent=n?`Invite to Game (${n})`:'Invite to Game';
}

// Do something with the picked names. Two cases:
//  - Already hosting a waiting room (opened this from there): invite them
//    straight into it, same as that room's own Invite Players picker —
//    creating a fresh room would just abandon the one they're set up in.
//  - Otherwise (the normal lobby case): hand the picks to the Create Room
//    flow — stage them as rulesSelectedInvites (the set the 'joined'
//    handler fires invites from once the room exists) and open Match
//    Settings with its "+ Create Room" button + invite section showing,
//    exactly as openCreateRoomRules does from the Room List.
function inviteSelectedOnline(){
  const names=[...onlineSelected];
  if(!names.length) return;
  toggleOnlineModal();
  const inWaitingRoomAsHost=isRoomHost && !inGame && $('wa').style.display==='block';
  if(inWaitingRoomAsHost){
    for(const name of names) wss({type:'invite_player',name});
    toast(names.length===1?`Invited ${names[0]}.`:`Invited ${names.length} players.`);
    return;
  }
  rulesSelectedInvites=new Set(names);
  toggleRulesModal();
  $('rules-modal-create-btn').style.display='block';
  $('rules-invite-section').style.display='block';
  renderInvitedChips();
}

// Async Clipboard API where available, with a hidden-textarea + execCommand
// fallback for the contexts it isn't (older browsers, no focus/permission).
function copyToClipboard(text){
  if(navigator.clipboard&&window.isSecureContext){
    return navigator.clipboard.writeText(text).catch(()=>legacyCopy(text));
  }
  return legacyCopy(text);
}
function legacyCopy(text){
  return new Promise((resolve,reject)=>{
    try{
      const ta=document.createElement('textarea');
      ta.value=text; ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(ta); ta.select();
      const ok=document.execCommand('copy');
      document.body.removeChild(ta);
      ok?resolve():reject(new Error('execCommand failed'));
    }catch(e){ reject(e); }
  });
}

let _copyIdRevertTimer=null;
function copyMyFriendId(){
  if(!myProfileId) return;
  const btn=$('friends-copy-id');
  const flash=txt=>{
    if(!btn) return;
    btn.textContent=txt;
    clearTimeout(_copyIdRevertTimer);
    _copyIdRevertTimer=setTimeout(()=>{ btn.textContent='Copy'; },1600);
  };
  copyToClipboard(myProfileId).then(()=>flash('Copied'),()=>flash('Copy failed'));
}

function togglePlayerIconModal(){
  const modal=$('playericon-modal');
  const backdrop=$('playericon-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderPlayerIcons();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function toggleTitleModal(){
  const modal=$('title-modal');
  const backdrop=$('title-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderTitles();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function toggleVoiceThemeModal(){
  const modal=$('voicetheme-modal');
  const backdrop=$('voicetheme-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderVoiceThemes();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Same pattern as togglePlayerIconModal/toggleVoiceThemeModal above — picks
// among OWNED nameplate skins only (see renderNameplateSkins); the Shop is
// where a new one gets bought.
function toggleNameplateModal(){
  const modal=$('nameplate-modal');
  const backdrop=$('nameplate-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderNameplateSkins();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Same again for call styles — OWNED ones only (see renderCallStyles).
function toggleCallStyleModal(){
  const modal=$('callstyle-modal');
  const backdrop=$('callstyle-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderCallStyles();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Personalisation — a plain toggle, same as the other hub sub-pages, but
// with no render call of its own: its body is a static list of hub-links
// (see #personalisation-modal in index.html), not data-driven content.
function togglePersonalisationModal(){
  const modal=$('personalisation-modal');
  const backdrop=$('personalisation-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}

// Fetches stats fresh each open (renderStats reveals it, via onMsg's
// 'stats' handler) so it never flashes stale content from a previous open,
// same reasoning the old inline My Stats section had.
function toggleUserStatsModal(){
  const modal=$('userstats-modal');
  const backdrop=$('userstats-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  currentStatsMatchKind='quick';
  $('btn-stats-quick').classList.add('active');
  $('btn-stats-room').classList.remove('active');
  $('stats-body').textContent='Loading…';
  wss({type:'get_stats'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Play History — same open/fetch/render pattern as My Stats above, fetched
// fresh each open so it never shows a stale list from a previous open (a
// game finished since the last time this was opened, etc). 'game_history'
// (see onMsg) carries summary rows only, no round detail — a game's own
// rounds are fetched on demand the first time its row is expanded (see
// togglePlayHistoryGame/phDetailCache below), not all up front.
function togglePlayHistoryModal(){
  const modal=$('playhistory-modal');
  const backdrop=$('playhistory-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  phDetailCache={};
  $('playhistory-list').textContent='Loading…';
  wss({type:'get_game_history'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// gameId -> full game record (with `rounds`) once fetched — persists for
// this modal open only (cleared on every togglePlayHistoryModal open above)
// so re-collapsing/re-expanding the same row within one visit doesn't
// re-fetch. `phPendingDetail` tracks the one row currently awaiting its
// 'get_game_history_detail' reply, so onGameHistoryDetail (below) knows
// which DOM node to fill in once it arrives.
let phDetailCache={};
let phPendingDetail=null;
// gameId -> whether a replay was recorded (from the list's hasReplay) —
// lets each round card in the dropdown offer "Watch" for that round.
let phHasReplay={};

const ORDINALS=['1st','2nd','3rd','4th'];

// One row per past game — every seat's placement/name/final points, sorted
// by placement (winner first), not just this profile's own seat, so a game
// summary reads as a real standings table. The viewing profile's own row
// (g.seat, stamped by history.recordGame server-side) is marked
// .ph-standing-mine so it stands out from the opponents around it. Clicking
// a row expands/collapses its round-by-round detail (see
// togglePlayHistoryGame) rather than navigating to a separate screen, so
// scrolling back through several games' rounds stays in one place.
function renderPlayHistory(games){
  const body=$('playhistory-list');
  if(!games||!games.length){ body.innerHTML='<p>No games played yet.</p>'; return; }
  body.innerHTML='';
  for(const g of games){
    const seat=g.seat;
    const dateStr=new Date(g.date).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
    const ruleLabel=`${g.gameMode==='hanchan'?'Hanchan':'Tonpuu'} · ${g.variant==='sanma'?'Sanma':'Yonma'} · ${g.matchKind==='quick'?'Quick Match':'Room Match'}`;
    const standings=(g.playerNames||[]).map((name,i)=>({
      seat:i,name,place:g.placements?.[i],score:g.finalScores?.[i],
    })).sort((a,b)=>(a.place||99)-(b.place||99));
    const row=document.createElement('div'); row.className='ph-game-row';
    const head=document.createElement('div'); head.className='ph-game-head';
    // Field order per the Play History spec: game rule + date/time sharing
    // one line (saves a whole row of vertical space over stacking them),
    // then every player's placement/username/final points (own seat
    // highlighted) — the chevron (expand for the round breakdown) sits to
    // the right of all of it, spanning the whole card via flex.
    const standingsHtml=standings.map(s=>{
      const ordinal=s.place?(ORDINALS[s.place-1]||`${s.place}th`):'—';
      return `<span class="ph-standing-row${s.seat===seat?' ph-standing-mine':''}">
          <span class="ph-game-place place-${s.place||''}">${escHtml(ordinal)}</span>
          <span class="ph-game-name">${escHtml(s.name)}</span>
          <span class="ph-game-score">${(s.score??0).toLocaleString()}</span>
        </span>`;
    }).join('');
    head.innerHTML=`<span class="ph-game-info">
        <span class="ph-game-topline">
          <span class="ph-game-rule">${escHtml(ruleLabel)}</span>
          <span class="ph-game-date">${escHtml(dateStr)}</span>
        </span>
        <span class="ph-game-standings">${standingsHtml}</span>
      </span>
      <button type="button" class="ph-replay-btn"${g.hasReplay?'':' disabled title="Replays are recorded for games played from this version on"'} aria-label="Watch replay with move review"><span class="ph-replay-ic" aria-hidden="true">▶</span>Replay</button>
      <button type="button" class="ph-game-chevron" aria-label="Show round breakdown">▾</button>`;
    const detailWrap=document.createElement('div'); detailWrap.className='ph-game-detail';
    row.appendChild(head); row.appendChild(detailWrap);
    phHasReplay[g.id]=!!g.hasReplay;
    head.onclick=()=>togglePlayHistoryGame(g.id,row,detailWrap,seat);
    // The Replay button sits inside the clickable head — it opens the
    // viewer without also toggling the round dropdown.
    head.querySelector('.ph-replay-btn').onclick=e=>{ e.stopPropagation(); if(g.hasReplay) openReplay(g.id,0); };
    body.appendChild(row);
  }
}

// Expands/collapses one game's round-by-round detail. First expand for a
// given gameId fetches it (see phDetailCache); every expand after that (or
// after collapsing and re-expanding) reuses the cached copy instead of
// round-tripping again.
function togglePlayHistoryGame(gameId,row,detailWrap,mySeat){
  if(row.classList.contains('open')){ row.classList.remove('open'); return; }
  row.classList.add('open');
  if(phDetailCache[gameId]){ renderPlayHistoryDetail(detailWrap,phDetailCache[gameId],mySeat); return; }
  detailWrap.innerHTML='<p class="ph-loading">Loading…</p>';
  phPendingDetail={gameId,detailWrap,mySeat};
  wss({type:'get_game_history_detail',gameId});
}

// 'game_history_detail' reply handler (see onMsg) — fills in whichever row
// is currently awaiting it (phPendingDetail), and caches the result so
// collapsing/re-expanding that same row doesn't fetch it again this visit.
// A stale reply for a row the player has since collapsed-and-moved-past
// (gameId no longer matches phPendingDetail) is just ignored.
function onGameHistoryDetail(m){
  if(m.game) phDetailCache[m.gameId]=m.game;
  if(!phPendingDetail||phPendingDetail.gameId!==m.gameId) return;
  const {detailWrap,mySeat}=phPendingDetail;
  phPendingDetail=null;
  renderPlayHistoryDetail(detailWrap,m.game||{rounds:[]},mySeat);
}

function renderPlayHistoryDetail(container,game,mySeat){
  container.innerHTML='';
  const rounds=game.rounds||[];
  if(!rounds.length){ container.innerHTML='<p class="ph-loading">No round data.</p>'; return; }
  // Two passes: append every card first, THEN run each one's tile-row fit
  // pass (see buildHistoryRoundCard's own comment) — fitEndTileSize needs
  // a real clientWidth to measure against, which .ph-round-card doesn't
  // have until it's actually attached under this (already-visible)
  // container.
  const fills=[];
  rounds.forEach((r,ri)=>{
    const {card,fill}=buildHistoryRoundCard(r,mySeat);
    if(game.id&&phHasReplay[game.id]){
      const watch=document.createElement('button');
      watch.type='button'; watch.className='ph-round-watch';
      watch.innerHTML='<span aria-hidden="true">▶</span> Watch';
      watch.setAttribute('aria-label','Watch this round in the replay viewer');
      watch.onclick=()=>openReplay(game.id,ri);
      card.querySelector('.ph-round-head')?.appendChild(watch);
    }
    container.appendChild(card);
    if(fill) fills.push(fill);
  });
  for(const fill of fills) fill();
}

// Round reason labels — same mapping onEnd (the live round-results screen)
// uses, kept as its own copy here rather than a shared constant so this
// file's two renderers (live vs. history) can't accidentally couple to each
// other's exact needs later.
const phReasonLabels={tsumo:'ツモ - TSUMO',ron:'ロン - RON',draw:'流局 - Exhaustive Draw',suukaikan:'四開槓 - Suukaikan',nagashi:'流し満貫 - Mangan at Draw',kyuushu:'九種九牌 - Kyuushu Kyuuhai',chonbo:'チョンボ - Chonbo'};

// One round's worth of the same information the live round-results screen
// (#s-end, see onEnd) shows — winner/hand/yaku/dora/score-deltas — built
// from the exact payload room.js broadcast at the time (see
// room.js's _recordRoundHistory), just rendered as a static card instead of
// the live panel's one-time sound/animation. mySeat (this profile's own
// seat in the game, not necessarily 0) is used only to label that seat
// "(You)" in the name lists below.
function buildHistoryRoundCard(round,mySeat){
  const card=document.createElement('div'); card.className='ph-round-card';
  // Tile rows (hand+melds, tenpai reveals) are sized to fit in one line
  // the same way the live round-end panel does (see fitEndTileSize) —
  // populating them can't happen until `card` is actually attached to the
  // visible DOM (fitEndTileSize needs a real clientWidth to measure
  // against), so each one is queued here and run by the caller
  // (renderPlayHistoryDetail) right after appending this card.
  //
  // Each queued row also gets a temporary min-height reservation (see
  // reserveTileRowHeight below) equal to the tallest a tile row could be —
  // #playhistory-modal scrolls (overflow-y:auto), so an EMPTY placeholder
  // row can measure as wider than it'll actually end up: the browser only
  // decides a scrollbar is needed once the round's real (filled-in)
  // height is on the page, which happens strictly after the width
  // measurement below runs. Without the reservation, a scrollbar that
  // pops in exactly because this row's tiles were added would silently
  // invalidate the width just used to size them, wrapping the row anyway.
  const fills=[];
  const tmdDefaultH=parseInt(document.documentElement.style.getPropertyValue('--tmd-h'))||36;
  const reserveTileRowHeight=el=>{ el.style.minHeight=tmdDefaultH+'px'; };
  const windChar=['東','南','西','北'];
  const wind=round.displayWind||round.roundWind||1;
  const rnd=round.displayRound||round.round||1;
  const head=document.createElement('div'); head.className='ph-round-head';
  head.innerHTML=`<span class="ph-round-kyoku">${windChar[wind-1]}${rnd}局 ${round.honba||0}本場</span><span class="ph-round-reason">${escHtml(phReasonLabels[round.reason]||'Round Over')}</span>`;
  card.appendChild(head);

  const names=round.playerNames||[];
  const nameFor=seat=>{
    const n=names[seat]||`Seat ${seat}`;
    return seat===mySeat?`${n} (You)`:n;
  };

  if(round.reason==='tsumo'||round.reason==='ron'){
    const limit=limitLabel(round.han||0,round.fu||0);
    const info=document.createElement('div'); info.className='ph-round-info';
    let html=`<span class="re-winner">${escHtml(nameFor(round.winner))}</span>`;
    if(limit) html+=`<span class="re-limit ${limit.cls}">${limit.en} · ${limit.label}</span>`;
    if(round.fu) html+=`<span class="re-hand"> · ${round.han} Han · ${round.fu} Fu</span>`;
    info.innerHTML=html;
    card.appendChild(info);
    if((round.yakuList||[]).length){
      const yl=document.createElement('div'); yl.className='ph-yaku-row';
      for(const y of round.yakuList){
        const c=document.createElement('div');c.className='yc';
        c.innerHTML=`${escHtml(y.name)}<span class="yh">${y.han}Han</span><span class="yj">${escHtml(y.jp||'')}</span>`;
        yl.appendChild(c);
      }
      card.appendChild(yl);
    }
    if((round.dora||[]).length||(round.uraDora||[]).length){
      const dr=document.createElement('div');dr.className='re-dora-row';
      if((round.dora||[]).length){ const lbl=document.createElement('span');lbl.className='re-dora-lbl';lbl.textContent='Dora'; dr.appendChild(lbl); for(const t of round.dora) dr.appendChild(mkElMd(t)); }
      if((round.uraDora||[]).length){ const lbl2=document.createElement('span');lbl2.className='re-dora-lbl re-ura-lbl';lbl2.textContent='Ura Dora'; dr.appendChild(lbl2); for(const t of round.uraDora) dr.appendChild(mkElMd(t)); }
      card.appendChild(dr);
    }
    const handTiles=(round.hand||[]).filter(Boolean);
    if(handTiles.length){
      const tileRow=document.createElement('div'); tileRow.className='re-tile-row';
      reserveTileRowHeight(tileRow);
      card.appendChild(tileRow);
      const melds=round.melds||[];
      fills.push(()=>{
        const meldTileCount=melds.reduce((n,meld)=>n+(meld.kanType==='ankan'?4:meld.tiles.length),0);
        // tileRow itself, not card — card's own padding would otherwise get
        // counted as extra tile-row width, overestimating how much
        // actually fits and wrapping anyway (tileRow, an unstyled block
        // div, already spans exactly card's content box).
        const {w,h}=fitEndTileSize(tileRow,handTiles.length+meldTileCount);
        tileRow.style.minHeight='';
        for(const t of handTiles) tileRow.appendChild(mkEl(t,'tmd',w,h));
        for(const meld of melds) appendEndPanelMeld(tileRow,meld,w,h);
      });
    }
  } else if(round.reason==='chonbo'){
    const info=document.createElement('div'); info.className='ph-round-info';
    info.innerHTML=`<span class="re-winner re-offender">${escHtml(nameFor(round.winner))}</span><span class="re-hand"> declared a false win</span>`;
    card.appendChild(info);
  } else if(round.reason==='draw'){
    if(Array.isArray(round.tenpaiHands)&&round.tenpaiHands.some(Boolean)){
      const tp=document.createElement('div'); tp.className='ph-tenpai';
      round.tenpaiHands.forEach((hand,seat)=>{
        if(!hand) return;
        const row=document.createElement('div');row.className='re-tenpai-row';
        const nameEl=document.createElement('div');nameEl.className='re-tenpai-name';nameEl.textContent=nameFor(seat);
        row.appendChild(nameEl);
        const tiles=document.createElement('div');tiles.className='re-tile-row';
        reserveTileRowHeight(tiles);
        row.appendChild(tiles);
        const tpMelds=round.tenpaiMelds?.[seat]||[];
        fills.push(()=>{
          const tpMeldCount=tpMelds.reduce((n,meld)=>n+(meld.kanType==='ankan'?4:meld.tiles.length),0);
          const {w,h}=fitEndTileSize(row,hand.length+tpMeldCount);
          tiles.style.minHeight='';
          for(const t of hand) tiles.appendChild(mkEl(t,'tmd',w,h));
          for(const meld of tpMelds) appendEndPanelMeld(tiles,meld,w,h);
        });
        tp.appendChild(row);
      });
      card.appendChild(tp);
    } else {
      const info=document.createElement('div'); info.className='ph-round-info'; info.textContent='All players noten.';
      card.appendChild(info);
    }
  } else if(round.reason==='nagashi'){
    const info=document.createElement('div'); info.className='ph-round-info';
    const winners=(round.nagashiSeats||[]).map((ok,seat)=>ok?nameFor(seat):null).filter(Boolean);
    info.textContent=`Nagashi Mangan: ${winners.join(', ')}`;
    card.appendChild(info);
  } else {
    const info=document.createElement('div'); info.className='ph-round-info';
    info.textContent=phReasonLabels[round.reason]||'Round Over';
    card.appendChild(info);
  }

  // Score table with delta column, same shape as onEnd's #rest.
  const tbl=document.createElement('table'); tbl.className='ph-score-table';
  const scores=round.scores||[];
  const sorted=scores.map((sc,seat)=>({sc,seat})).sort((a,b)=>b.sc-a.sc);
  sorted.forEach(({sc,seat},rank)=>{
    const delta=round.prevScores?sc-round.prevScores[seat]:null;
    const row=document.createElement('tr');
    if(seat===round.winner) row.className=round.reason==='chonbo'?'l':'w';
    const ordinal=['1st','2nd','3rd','4th'][rank]||`${rank+1}th`;
    const deltaHtml=delta!=null&&delta!==0
      ?`<span class="re-delta ${delta>0?'re-delta-pos':'re-delta-neg'}">${delta>0?'+':''}${delta.toLocaleString()}</span>`
      :`<span class="re-delta re-delta-nil">—</span>`;
    // Dealer marker — a plain gold dot rather than reusing the live table's
    // circular wind badge (.wb): this row already carries an ordinal medal
    // AND a win/loss color, so a text/badge dealer mark competed for the
    // same small amount of space and read as cluttered. A dot is the
    // minimum viable signal and doesn't fight either of those. Superscript
    // and trailing the name (not leading) so it reads as an annotation ON
    // the name, like a footnote marker, rather than a bullet stacked in
    // front of it competing with the ordinal medal right next to it.
    const dealerHtml=seat===round.dealer?'<sup class="ph-dealer-dot" title="Dealer"></sup>':'';
    row.innerHTML=`<td>${ordinal} ${escHtml(nameFor(seat))}${dealerHtml}</td><td>${sc.toLocaleString()}</td><td class="re-td-delta">${deltaHtml}</td>`;
    tbl.appendChild(row);
  });
  card.appendChild(tbl);

  return {card,fill:fills.length?()=>fills.forEach(fn=>fn()):null};
}

// ══════════════════════════════════════════════════════════════════════════
// REPLAY VIEWER — opened from a Play History row (see renderPlayHistory's
// Replay button). 'get_game_replay' returns the game's move log (format:
// server/replay.js), its round results cards, and this profile's own move
// review (server/analysis.js). The viewer steps through the log one event
// at a time — frame f is the table after ev[0..f) — and whenever the
// player made a decision at that point, the Move Review panel shows how it
// graded and what the stronger play was.
// ══════════════════════════════════════════════════════════════════════════
let rp=null;          // {game, analysis, round, frame, timer, tab}
let rpPending=null;   // {gameId, round} awaiting its 'game_replay' reply

// Same state rebuild as server/replay.js (initialState/applyEvent) — kept
// as a hand-synced copy, there's no bundler to share one module.
function rpCodeKey(c){ return c[0]==='0'?'5'+c.slice(-1):c; }
function rpTile(c){ const v=parseInt(c), s=c.slice(-1); return v===0?{v:5,s,red:true}:{v,s}; }
const RP_SUIT_ORDER={m:0,p:1,s:2,z:3};
function rpCmp(a,b){
  const sa=a.slice(-1),sb=b.slice(-1);
  if(sa!==sb) return RP_SUIT_ORDER[sa]-RP_SUIT_ORDER[sb];
  return (parseInt(a)||5)-(parseInt(b)||5)||(a[0]==='0'?-1:b[0]==='0'?1:0);
}
function rpSort(codes){ return codes.slice().sort(rpCmp); }
function rpTake(list,code){
  let i=list.indexOf(code);
  if(i===-1) i=list.findIndex(c=>rpCodeKey(c)===rpCodeKey(code));
  if(i!==-1) list.splice(i,1);
}
function rpInitial(round){
  const n=round.hands.length;
  return {n,hands:round.hands.map(rpSort),discards:Array.from({length:n},()=>[]),
    melds:Array.from({length:n},()=>[]),kita:Array.from({length:n},()=>[]),
    dora:(round.dora||[]).slice(),riichi:new Array(n).fill(false),scores:(round.scores||[]).slice(),
    riichiSticks:round.riichiSticks||0,drawn:null,turn:round.dealer,wallUsed:0,moved:{}};
}
function rpApply(st,e){
  const s=e.s;
  switch(e.t){
    case 'd': st.hands[s].push(e.k); st.hands[s]=rpSort(st.hands[s]); st.drawn=e.k; st.turn=s; if(!e.r) st.wallUsed++; break;
    case 'x': {
      rpTake(st.hands[s],e.k);
      const ri=!!e.ri||!!st.moved[s]; st.moved[s]=false;
      st.discards[s].push({k:e.k,tg:!!e.tg,ri});
      if(e.ri){ st.riichi[s]=true; st.scores[s]-=1000; st.riichiSticks++; }
      st.drawn=null; st.turn=s; break;
    }
    case 'pon': case 'chi': case 'mk': {
      for(const c of e.u) rpTake(st.hands[s],c);
      const pond=st.discards[e.f], last=pond[pond.length-1];
      if(last){ last.called=true; if(last.ri) st.moved[e.f]=true; }
      st.melds[s].push({type:e.t==='mk'?'kan':e.t,kanType:e.t==='mk'?'daiminkan':undefined,
        tiles:e.t==='chi'?rpSort([...e.u,e.k]):[...e.u,e.k],called:e.k,f:e.f});
      st.drawn=null; st.turn=s; break;
    }
    case 'ak': for(const c of e.u) rpTake(st.hands[s],c); st.melds[s].push({type:'kan',kanType:'ankan',tiles:e.u.slice()}); st.drawn=null; break;
    case 'kk': {
      rpTake(st.hands[s],e.k);
      const m=st.melds[s].find(m=>m.type==='pon'&&rpCodeKey(m.tiles[0])===rpCodeKey(e.k));
      if(m){ m.type='kan'; m.kanType='kakan'; m.tiles.push(e.k); }
      st.drawn=null; break;
    }
    case 'kita': rpTake(st.hands[s],e.k); st.kita[s].push(e.k); st.drawn=null; break;
    case 'dora': st.dora.push(e.k); break;
  }
}
function rpStateAt(ri,frame){
  const round=rp.game.replay.rounds[ri];
  const st=rpInitial(round);
  for(let i=0;i<frame&&i<round.ev.length;i++) rpApply(st,round.ev[i]);
  return st;
}

// desc: what the grade means, shown under a reviewed move, as the badges'
// tooltips and in the Game Summary's legend.
const RP_SEV={
  best:{label:'Best',sym:'★',desc:'The top-rated choice.'},
  good:{label:'Good',sym:'✓',desc:'Close to the top choice — the difference barely matters.'},
  tip:{label:'Tip',sym:'i',desc:'Not a mistake — an option worth knowing about, like a call that would have sped up your hand.'},
  inaccuracy:{label:'Inaccuracy',sym:'?!',desc:'A small loss of speed, hand value or safety.'},
  mistake:{label:'Mistake',sym:'?',desc:'A clear error that cost real speed, value or safety.'},
  blunder:{label:'Blunder',sym:'??',desc:'A costly error — dealing in, or passing up a win.'},
};
const rpSevTip=k=>escHtml(`${RP_SEV[k].label}: ${RP_SEV[k].desc}`);
const RP_FLAGGED=new Set(['tip','inaccuracy','mistake','blunder']);
const RP_WIND=['東','南','西','北'];
const RP_OUTCOME={tsumo:'Won by Tsumo',ron:'Won by Ron',dealin:'Dealt in',tsumoed:'Opponent tsumo',otherwin:'Opponent won',
  tenpai:'Draw · tenpai',noten:'Draw · noten',draw:'Draw',kyuushu:'Abortive draw',suukaikan:'Abortive draw',nagashi:'Nagashi Mangan',chonbo:'Chonbo'};

// SVG strings by (code,w,h) — a frame redraws ~150 tiles, most of them the
// same handful of faces at the same few sizes.
const rpSvgCache=new Map();
function rpTileHtml(code,w,h,cls=''){
  const k=code+'|'+w+'|'+h;
  let svg=rpSvgCache.get(k);
  if(!svg){ svg=tsvg(rpTile(code),w,h); rpSvgCache.set(k,svg); }
  return `<span class="rp-t ${cls}" style="width:${w}px;height:${h}px;--w:${w}px">${svg}</span>`;
}
// Analysis text carries tiles as [[3m]] tokens — drawn inline as mini tiles.
function rpRichText(s){
  const w=rp.miniW, h=Math.round(w*1.38);
  return escHtml(s||'').replace(/\[\[(\d[mpsz])\]\]/g,(_,c)=>rpTileHtml(c,w,h,'rp-t-inline'));
}
function rpName(seat){
  const n=(rp.game.playerNames||[])[seat]||`Seat ${seat+1}`;
  return seat===rp.game.seat?'You':n;
}
function rpRoundLabel(round){
  const n=round.hands.length;
  const wind=Math.ceil(round.round/n)||1, num=((round.round-1)%n)+1;
  return `${RP_WIND[wind-1]}${num}局${round.honba?` ${round.honba}本場`:''}`;
}
function rpDecisions(ri){ return rp.analysis?.rounds?.[ri]?.decisions||[]; }
function rpDecisionAt(ri,frame){ return rpDecisions(ri).find(d=>d.i===frame)||null; }

function openReplay(gameId,round=0){
  rpPending={gameId,round};
  const scr=$('replay-screen');
  scr.classList.add('visible');
  $('rp-title').textContent='Replay';
  $('rp-sub').textContent='Loading…';
  $('rp-table').innerHTML='<p class="rp-empty">Loading replay and analysis…</p>';
  $('rp-panel-move').innerHTML=''; $('rp-panel-sum').innerHTML='';
  $('rp-rounds').innerHTML=''; $('rp-timeline').innerHTML='';
  wss({type:'get_game_replay',gameId});
}

function onGameReplay(m){
  if(!rpPending||rpPending.gameId!==m.gameId) return;
  const startRound=rpPending.round;
  rpPending=null;
  if(!m.game||!m.game.replay||!(m.game.replay.rounds||[]).length){
    $('rp-sub').textContent='';
    $('rp-table').innerHTML='<p class="rp-empty">No replay was recorded for this game — replays are kept for games played since this feature was added.</p>';
    return;
  }
  // The replay borrows the live game's table (#s-game) — never during a game.
  if(inGame){
    $('rp-sub').textContent='';
    $('rp-table').innerHTML='<p class="rp-empty">Replays can be watched once this game is over.</p>';
    return;
  }
  stopReplayPlay();
  rpTableLeave(); // a replay opened over another one still on the table
  const ui=parseFloat(getComputedStyle($('replay-screen')).getPropertyValue('--ui-vmin'))||7.2;
  rp={game:m.game,analysis:m.analysis,round:Math.min(startRound,m.game.replay.rounds.length-1),frame:0,timer:null,tab:'move',miniW:Math.max(12,Math.round(ui*2.1)),tv:null};
  const g=m.game;
  const dateStr=new Date(g.date).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  $('rp-sub').textContent=`${g.gameMode==='hanchan'?'Hanchan':'Tonpuu'} · ${g.variant==='sanma'?'Sanma':'Yonma'} · ${dateStr}`;
  const tabs=$('rp-rounds'); tabs.innerHTML='';
  g.replay.rounds.forEach((round,ri)=>{
    const b=document.createElement('button');
    b.type='button'; b.className='rp-round-chip'; b.setAttribute('role','tab');
    const issues=rpDecisions(ri).filter(d=>d.sev==='mistake'||d.sev==='blunder').length;
    b.innerHTML=`${escHtml(rpRoundLabel(round))}${issues?`<i class="rp-chip-dot" title="${issues} mistake${issues>1?'s':''}"></i>`:''}`;
    b.onclick=()=>replayGoto(ri,0);
    tabs.appendChild(b);
  });
  renderReplaySummary();
  setReplayTab('move');
  $('replay-screen').classList.add('rp-tv');
  rpTableEnter();
  renderReplay();
}

function closeReplay(){
  stopReplayPlay();
  rpTableLeave();
  rp=null; rpPending=null;
  $('replay-screen').classList.remove('visible','rp-tv');
}

function replayGoto(ri,frame){
  if(!rp) return;
  const rounds=rp.game.replay.rounds;
  ri=Math.max(0,Math.min(rounds.length-1,ri));
  rp.round=ri;
  rp.frame=Math.max(0,Math.min(rounds[ri].ev.length,frame));
  renderReplay();
}
function replayStep(d){
  if(!rp) return;
  const len=rp.game.replay.rounds[rp.round].ev.length;
  if(d>0&&rp.frame>=len){ if(rp.round<rp.game.replay.rounds.length-1) replayGoto(rp.round+1,0); return; }
  if(d<0&&rp.frame<=0){ if(rp.round>0) replayGoto(rp.round-1,rp.game.replay.rounds[rp.round-1].ev.length); return; }
  replayGoto(rp.round,rp.frame+d);
}
function replayRound(d){ if(rp) replayGoto(rp.round+d,0); }
// Jumps to the next/previous flagged decision (tip or worse), crossing
// round boundaries.
function replayIssue(dir){
  if(!rp) return;
  stopReplayPlay();
  const rounds=rp.game.replay.rounds;
  for(let ri=rp.round;ri>=0&&ri<rounds.length;ri+=dir){
    const ds=rpDecisions(ri).filter(d=>RP_FLAGGED.has(d.sev)).map(d=>d.i);
    const hit=dir>0?ds.find(i=>ri>rp.round||i>rp.frame):ds.reverse().find(i=>ri<rp.round||i<rp.frame);
    if(hit!==undefined){ replayGoto(ri,hit); return; }
  }
}
function toggleReplayPlay(){
  if(!rp) return;
  if(rp.timer){ stopReplayPlay(); return; }
  if(rp.frame>=rp.game.replay.rounds[rp.round].ev.length) replayGoto(rp.round,0);
  $('rp-play').textContent='❚❚'; $('rp-play').setAttribute('aria-label','Pause');
  rp.timer=setInterval(()=>{
    if(!rp) return;
    const len=rp.game.replay.rounds[rp.round].ev.length;
    if(rp.frame>=len){ stopReplayPlay(); return; }
    replayGoto(rp.round,rp.frame+1);
    // Pause on the player's own flagged moves so the review can be read.
    const d=rpDecisionAt(rp.round,rp.frame);
    if(d&&RP_FLAGGED.has(d.sev)) stopReplayPlay();
  },750);
}
function stopReplayPlay(){
  if(rp&&rp.timer){ clearInterval(rp.timer); rp.timer=null; }
  const b=$('rp-play'); if(b){ b.textContent='▶'; b.setAttribute('aria-label','Play'); }
}
function setReplayTab(tab){
  if(rp) rp.tab=tab;
  $('rp-tab-move').classList.toggle('active',tab==='move');
  $('rp-tab-sum').classList.toggle('active',tab==='sum');
  $('rp-panel-move').hidden=tab!=='move';
  $('rp-panel-sum').hidden=tab!=='sum';
}

function renderReplay(){
  if(!rp) return;
  const ri=rp.round, round=rp.game.replay.rounds[ri], f=rp.frame, ev=round.ev;
  const st=rpStateAt(ri,f);
  const atEnd=f>=ev.length;
  const last=f>0?ev[f-1]:null;
  const decision=rpDecisionAt(ri,f);

  $('rp-title').textContent=`${rpRoundLabel(round)} · Replay`;
  [...$('rp-rounds').children].forEach((c,i)=>{ c.classList.toggle('active',i===ri); c.setAttribute('aria-selected',i===ri); });
  if(rp.chipRound!==ri){ rp.chipRound=ri; $('rp-rounds').children[ri]?.scrollIntoView({block:'nearest',inline:'nearest'}); }

  renderReplayTable(decision);

  renderReplayTimeline();
  renderReplayMovePanel(st,decision,last,atEnd);
  $('rp-pos').textContent=`Move ${f} / ${ev.length}`;
}

// ── Table view ──────────────────────────────────────────────────────────────
// The replay played out on the real game table (#s-game): each frame is
// rebuilt as a game_state-shaped object and handed to renderState, so the
// replay looks exactly like playing — nameplates, centre panel, ponds,
// melds, the drop/slide animations and the call voices on a single step.
// The replay screen goes see-through over it (body.rp-live, style.css),
// keeping only its header, review panel and transport bar. The table's
// seat globals (mySeat/numSeats/P) are swapped in only for the length of
// each synchronous draw (rpAsSeat), so a 'joined' landing meanwhile keeps
// its seat. Never opened during a live game (onGameReplay refuses), and a
// game_start closes the replay.

// rpApply's state again, but on tile objects carrying stable ids ({k,id}):
// renderState matches tiles by id to animate what's new, and a meld finds
// its called tile by id. Ids only need to be consistent within one
// rebuild of one round — the same frame always rebuilds the same ids.
function rpObjState(ri,frame){
  const round=rp.game.replay.rounds[ri], n=round.hands.length;
  let nid=1;
  const T=k=>({k,id:nid++});
  const take=(list,k)=>{
    let i=list.findIndex(t=>t.k===k);
    if(i===-1) i=list.findIndex(t=>rpCodeKey(t.k)===rpCodeKey(k));
    return i===-1?T(k):list.splice(i,1)[0];
  };
  const st={n,hands:round.hands.map(h=>h.map(T)),discards:Array.from({length:n},()=>[]),
    melds:Array.from({length:n},()=>[]),kita:Array.from({length:n},()=>[]),
    dora:(round.dora||[]).map(T),riichi:new Array(n).fill(false),scores:(round.scores||[]).slice(),
    riichiSticks:round.riichiSticks||0,drawn:null,turn:round.dealer,wallUsed:0,moved:{}};
  for(let i=0;i<frame&&i<round.ev.length;i++){
    const e=round.ev[i], s=e.s;
    switch(e.t){
      case 'd': st.drawn=T(e.k); st.hands[s].push(st.drawn); st.turn=s; if(!e.r) st.wallUsed++; break;
      case 'x': {
        const t=take(st.hands[s],e.k);
        t.tg=!!e.tg; t.ri=!!e.ri||!!st.moved[s]; st.moved[s]=false;
        st.discards[s].push(t);
        if(e.ri){ st.riichi[s]=true; st.scores[s]-=1000; st.riichiSticks++; }
        st.drawn=null; st.turn=s; break;
      }
      case 'pon': case 'chi': case 'mk': {
        const own=e.u.map(k=>take(st.hands[s],k));
        const pond=st.discards[e.f], called=pond[pond.length-1]||T(e.k);
        called.called=true; if(called.ri) st.moved[e.f]=true;
        const tiles=e.t==='chi'?[...own,called].sort((a,b)=>rpCmp(a.k,b.k)):[...own,called];
        st.melds[s].push({type:e.t==='mk'?'kan':e.t,kanType:e.t==='mk'?'daiminkan':undefined,tiles,calledTileId:called.id,fromSeat:e.f});
        st.drawn=null; st.turn=s; break;
      }
      case 'ak': st.melds[s].push({type:'kan',kanType:'ankan',tiles:e.u.map(k=>take(st.hands[s],k))}); st.drawn=null; break;
      case 'kk': {
        const t=take(st.hands[s],e.k);
        const m=st.melds[s].find(m=>m.type==='pon'&&rpCodeKey(m.tiles[0].k)===rpCodeKey(e.k));
        if(m){ m.type='kan'; m.kanType='kakan'; m.tiles.push(t); }
        st.drawn=null; break;
      }
      case 'kita': st.kita[s].push(take(st.hands[s],e.k)); st.drawn=null; break;
      case 'dora': st.dora.push(T(e.k)); break;
    }
  }
  return st;
}

// The frame as a game_state (the fields renderState reads), from the
// player's own seat. Also returns the pieces renderReplayTable needs on
// top: who holds a just-drawn tile, and each seat's sorted hand.
function rpGameState(ri,frame){
  const round=rp.game.replay.rounds[ri], ev=round.ev, st=rpObjState(ri,frame), n=st.n, me=rp.game.seat;
  const atEnd=frame>=ev.length, last=frame>0?ev[frame-1]:null;
  const tile=t=>({...rpTile(t.k),id:t.id});
  // A drawn tile sits apart from the hand only until its owner acts.
  const drawnBy=st.drawn&&last&&last.t==='d'?last.s:-1;
  const hands=st.hands.map((h,s)=>h.filter(t=>!(s===drawnBy&&t===st.drawn)).sort((a,b)=>rpCmp(a.k,b.k)));
  const liveWall=(n===3?90:122)-13*n;
  const m={
    numPlayers:n,sanma:n===3,round:round.round,dealer:round.dealer,honba:round.honba||0,
    displayWind:Math.ceil(round.round/n)||1,displayRound:((round.round-1)%n)+1,
    riichiSticks:st.riichiSticks,wallCount:Math.max(0,liveWall-st.wallUsed),
    scores:atEnd&&round.res?.scores?round.res.scores:st.scores,
    turn:atEnd?null:st.turn,
    seatWinds:Array.from({length:n},(_,s)=>(s-round.dealer+n)%n),
    riichi:st.riichi,
    dora:st.dora.map(tile),
    myHand:hands[me].map(tile),
    drawTile:drawnBy===me?tile(st.drawn):null,
    oppHandSizes:st.hands.map(h=>h.length),
    discards:st.discards.map(p=>p.filter(t=>!t.called).map(t=>({...tile(t),riichi:t.ri}))),
    melds:st.melds.map(ms=>ms.map(ml=>({...ml,tiles:ml.tiles.map(tile)}))),
    kita:st.kita.map(ks=>ks.map(tile)),
  };
  m.myMelds=m.melds[me];
  return {m,st,hands,drawnBy,liveWall};
}

// Runs fn with the table's seat globals set to the replay's own seat.
function rpAsSeat(fn){
  const saved=[mySeat,numSeats,P], n=rp.game.replay.rounds[0].hands.length;
  mySeat=rp.game.seat; numSeats=n; P=n===3?['b','r','l']:['b','r','t','l'];
  try{ fn(n); } finally{ [mySeat,numSeats,P]=saved; }
}
function rpTableEnter(){
  if(rp.tv) return;
  const g=rp.game, dp=$('dora-panel');
  rp.tv={doraHome:[dp.parentNode,dp.nextSibling],last:null};
  $('rp-dora').appendChild(dp);
  rpTableClear();
  rpAsSeat(n=>{
    document.querySelector('.table')?.classList.toggle('sanma',n===3);
    for(let i=0;i<n;i++){
      const abs=(mySeat+i)%n, id=P[i];
      const pn=$('pn'+id); pn.textContent=(g.playerNames||[])[abs]||`Seat ${abs+1}`; fitNameplateText(pn);
      const pt=$('pt'+id); if(pt) pt.textContent='';
      const bt=$('bt'+id); if(bt) bt.textContent='';
      // Opponents' cosmetics aren't in the game record — only your own skin.
      applyNameplateSkinClass($('np'+id),i===0?currentNameplateSkin:'default');
    }
  });
  ctrTurnAngle=null;
  $('s-game').classList.remove('hidden');
  document.body.classList.add('rp-live');
  syncTable3d();
  updateTileSizes();
}
function rpTableLeave(){
  if(!rp||!rp.tv) return;
  const [home,next]=rp.tv.doraHome;
  home.insertBefore($('dora-panel'),next);
  rp.tv=null;
  rpTableClear();
  document.body.classList.remove('rp-live');
  $('dora-panel').style.display='none';
  $('s-game').classList.add('hidden');
  ctrTurnAngle=null;
  syncTable3d();
  updateTileSizes();
}
// Everything renderState fills, emptied — so a later real game (or the
// next replay) never inherits this one's board.
function rpTableClear(){
  ['hdb','hdt','hdl','hdr','mlb','mlt','mll','mlr','dzb','dzt','dzl','dzr','kb','kt','kl','kr'].forEach(id=>{ const el=$(id); if(el) el.innerHTML=''; });
  ['b','r','t','l'].forEach(id=>{ const rs=$('rs'+id); if(rs) rs.style.display='none'; $('np'+id)?.classList.remove('active'); $('hd'+id)?.classList.remove('rp-open-row'); });
  table3d?.clear();
}

function renderReplayTable(decision){ rpAsSeat(()=>rpDrawTable(decision)); }
function rpDrawTable(decision){
  const ri=rp.round, f=rp.frame, round=rp.game.replay.rounds[ri], ev=round.ev;
  const {m,st,hands,drawnBy,liveWall}=rpGameState(ri,f);
  const me=rp.game.seat, n=st.n;
  // Animate and voice only a single step forward; any other jump (back,
  // seek, new round) redraws silently, as renderState does for prev===m.
  const lt=rp.tv.last;
  const prev=lt&&lt.ri===ri&&lt.f===f-1?lt.m:m;
  if(lt&&lt.ri!==ri) table3d?.clear();   // tile ids start over in every round
  rp.tv.last={ri,f,m};
  const showAll=$('rp-show-hands').checked;
  if(showAll) m.openHands=hands.map((h,s)=>s===me?null:[...h,...(s===drawnBy?[st.drawn]:[])].map(t=>({...rpTile(t.k),id:t.id})));
  m.marks=rpMarks(decision,hands[me],drawnBy===me?st.drawn:null,ev[f]);
  cdWallMax=liveWall;
  // renderState only ever turns riichi sticks on (a new hand turns them
  // off in a live game) — a frame before the declaration needs them off.
  for(let i=0;i<n;i++){ const rs=$('rs'+P[i]); if(rs) rs.style.display='none'; }
  renderState(m,prev);

  // Show all hands: opponents' concealed tiles face up, in the same rows.
  // .rp-open-row turns each row to face its owner, as their melds do — the
  // rows' own rotation is set for the face-down tile-tops (.tsm).
  for(let i=1;i<n;i++) $('hd'+P[i])?.classList.toggle('rp-open-row',showAll);
  if(showAll){
    for(let i=1;i<n;i++){
      const abs=(me+i)%n, hd=$('hd'+P[i]);
      if(!hd) continue;
      hd.innerHTML='';
      const add=t=>{ const el=mkElMd({...rpTile(t.k),id:t.id}); el.classList.add('rp-open'); hd.appendChild(el); return el; };
      hands[abs].forEach(add);
      if(abs===drawnBy){
        const sep=document.createElement('div'); sep.className='draw-sep'; hd.appendChild(sep);
        add(st.drawn);
      }
    }
  }

  for(const [id,mark] of Object.entries(m.marks||{})) $('hdb').querySelector(`[data-tid="${id}"]`)?.classList.add('rp-mark-'+mark);
}
// At one of your discards: the tile you threw (red) and the stronger one
// (green), as {tileId:'you'|'best'}. A discard straight from the draw (tg) marks
// the drawn tile, not an identical copy in the hand.
function rpMarks(decision,hand,drawn,e){
  if(!(decision&&decision.kind==='discard'&&decision.chosen)) return null;
  const you=decision.chosen.k, best=decision.best&&decision.best.k!==you?decision.best.k:null;
  const all=[...hand,...(drawn?[drawn]:[])], marks={};
  const find=(k,skip)=>all.find(t=>t!==skip&&t.k===k)||all.find(t=>t!==skip&&rpCodeKey(t.k)===rpCodeKey(k));
  const mine=e?.t==='x'&&e.tg&&drawn?drawn:find(you,null);
  if(mine) marks[mine.id]='you';
  const other=best&&find(best,mine);
  if(other) marks[other.id]='best';
  return marks;
}

// The review panel can be put away to give the table the room.
function toggleReplaySide(){
  const off=!document.body.classList.contains('rp-side-off');
  document.body.classList.toggle('rp-side-off',off);
  $('rp-side-btn').setAttribute('aria-pressed',String(!off));
  if(rp&&rp.tv){ updateTileSizes(); renderReplay(); }
}

// One marker per decision of the player's this round, coloured by grade,
// plus the playhead. Clicking the bar seeks.
function renderReplayTimeline(){
  const round=rp.game.replay.rounds[rp.round];
  const len=Math.max(1,round.ev.length);
  const tl=$('rp-timeline');
  const marks=rpDecisions(rp.round).map(d=>`<button type="button" class="rp-mark sev-${d.sev}" style="left:${(d.i/len*100).toFixed(2)}%" data-i="${d.i}" title="${rpSevTip(d.sev)}" aria-label="${RP_SEV[d.sev].label} at move ${d.i}"></button>`).join('');
  tl.innerHTML=`<div class="rp-track"><div class="rp-fill" style="width:${(rp.frame/len*100).toFixed(2)}%"></div>${marks}<div class="rp-head-dot" style="left:${(rp.frame/len*100).toFixed(2)}%"></div></div>`;
  tl.onclick=e=>{
    const mk=e.target.closest('.rp-mark');
    if(mk){ stopReplayPlay(); replayGoto(rp.round,+mk.dataset.i); return; }
    const r=tl.querySelector('.rp-track').getBoundingClientRect();
    const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
    stopReplayPlay(); replayGoto(rp.round,Math.round(x*len));
  };
}

function rpEventText(e){
  if(!e) return 'The deal. Step forward to watch the round play out.';
  const who=rpName(e.s);
  switch(e.t){
    case 'd': return `${who} drew ${e.r?'a replacement tile ':''}[[${e.k}]].`;
    case 'x': return `${who} discarded [[${e.k}]]${e.tg?' (straight from the draw)':''}${e.ri?' and declared Riichi!':'.'}`;
    case 'pon': return `${who} called Pon on ${rpName(e.f)}'s [[${e.k}]].`;
    case 'chi': return `${who} called Chi on ${rpName(e.f)}'s [[${e.k}]].`;
    case 'mk': return `${who} called an open Kan on ${rpName(e.f)}'s [[${e.k}]].`;
    case 'ak': return `${who} declared a concealed Kan of [[${e.u[0]}]].`;
    case 'kk': return `${who} added [[${e.k}]] to their Pon for a Kan.`;
    case 'kita': return `${who} set aside North (Kita) for a bonus han.`;
    case 'dora': return `A new dora indicator is revealed: [[${e.k}]].`;
    case 'pass': return `${who} passed on ${e.o.map(o=>o==='ron'?'Ron':o==='pon'?'Pon':o==='chi'?'Chi':'Kan').join(' / ')}.`;
    case 'tsumo': return `${who} won by Tsumo!`;
    case 'ron': return `${who} won by Ron off ${rpName(e.f)}!`;
  }
  return '';
}

function rpCandTable(d){
  if(!d.cands||!d.cands.length) return '';
  const w=rp.miniW+4, h=Math.round(w*1.38);
  const rows=d.cands.map(c=>{
    const you=d.chosen&&c.k===d.chosen.k, best=d.best&&c.k===d.best.k;
    const tags=(best?'<span class="rp-tag best">Best</span>':'')+(you?'<span class="rp-tag you">You</span>':'');
    const accepts=c.sh<0?'—':`${c.uk} <span class="rp-ukt">${(c.ukt||[]).slice(0,9).map(k=>rpTileHtml(k,Math.round(w*.75),Math.round(h*.75))).join('')}${(c.ukt||[]).length>9?'…':''}</span>`;
    const risk=d.threat?`<td class="rp-risk ${c.risk>=.08?'hi':c.risk>=.03?'mid':'lo'}">${c.risk<.005?'Safe':Math.round(c.risk*100)+'%'}</td>`:'';
    return `<tr class="${you?'is-you':''}${best?' is-best':''}"><td class="rp-cand-tile">${rpTileHtml(c.k,w,h)}${tags}</td><td>${c.sh===0?'Tenpai':c.sh<0?'Win':c.sh}</td><td class="rp-accepts">${accepts}</td>${risk}</tr>`;
  }).join('');
  return `<table class="rp-cands"><thead><tr><th>Discard</th><th>Shanten</th><th>Tiles that help</th>${d.threat?'<th>Deal-in risk</th>':''}</tr></thead><tbody>${rows}</tbody></table>`;
}

function renderReplayMovePanel(st,decision,last,atEnd){
  const panel=$('rp-panel-move');
  const ri=rp.round, round=rp.game.replay.rounds[ri];
  const parts=[];
  parts.push(`<div class="rp-event">${rpRichText(rpEventText(last))}</div>`);
  if(decision){
    const sv=RP_SEV[decision.sev];
    const title=decision.kind==='discard'?'Your discard':decision.kind==='pass'?'Your pass':'Your call';
    parts.push(`<div class="rp-review sev-${decision.sev}">
      <div class="rp-review-head"><span class="rp-sev-badge">${sv.sym}</span><span class="rp-review-title">${title}</span><span class="rp-sev-label">${sv.label}</span></div>
      <p class="rp-sev-desc">${escHtml(sv.desc)}</p>
      <p class="rp-review-text">${rpRichText(decision.text)}</p>
      ${rpCandTable(decision)}
    </div>`);
  } else if(!atEnd){
    const next=rpDecisions(ri).find(d=>d.i>rp.frame);
    parts.push(`<p class="rp-hint">${rp.analysis?'Your decisions are graded as you reach them.':'Move analysis isn\'t available for this game.'}${next?` <button type="button" class="rp-link" onclick="replayGoto(${ri},${next.i})">Jump to your next move ›</button>`:''}</p>`);
  }
  if(atEnd){
    const sum=rp.analysis?.rounds?.[ri]?.summary;
    if(sum){
      const c=sum.counts;
      const delta=sum.delta;
      parts.push(`<div class="rp-round-sum">
        <div class="rp-round-sum-head"><span>${escHtml(RP_OUTCOME[sum.outcome]||'Round over')}</span><span class="rp-delta ${delta>0?'pos':delta<0?'neg':''}">${delta>0?'+':''}${delta.toLocaleString()}</span></div>
        <div class="rp-chips">${['best','good','inaccuracy','mistake','blunder'].filter(k=>c[k]).map(k=>`<span class="rp-chip sev-${k}" title="${rpSevTip(k)}">${RP_SEV[k].sym} ${c[k]} ${RP_SEV[k].label}${c[k]>1&&k!=='best'&&k!=='good'?'s':''}</span>`).join('')}</div>
        ${sum.tenpaiAt?`<p class="rp-hint">Reached tenpai on your discard #${sum.tenpaiAt}.</p>`:'<p class="rp-hint">You never reached tenpai this round.</p>'}
      </div>`);
    }
  }
  panel.innerHTML=parts.join('');
  // The round's results card — the same one Play History's dropdown shows.
  if(atEnd){
    const rr=(rp.game.rounds||[])[ri];
    if(rr){
      const {card,fill}=buildHistoryRoundCard(rr,rp.game.seat);
      card.classList.add('rp-result-card');
      panel.appendChild(card);
      if(fill) fill();
    }
  }
}

function renderReplaySummary(){
  const el=$('rp-panel-sum');
  const a=rp.analysis;
  if(!a){ el.innerHTML='<p class="rp-hint">Move analysis isn\'t available for this game.</p>'; return; }
  const s=a.summary, t=s.tally;
  const g=rp.game;
  const place=g.placements?.[g.seat];
  const rating=s.rating??0;
  const ringDeg=Math.round(rating*3.6);
  const verdict=rating>=85?'Excellent':rating>=70?'Strong':rating>=55?'Solid':rating>=40?'Shaky':'Rough';
  const stat=(k,v)=>`<div class="rp-stat"><span class="rp-stat-v">${v}</span><span class="rp-stat-k">${k}</span></div>`;
  const rounds=g.replay.rounds.map((round,ri)=>{
    const rs=a.rounds[ri]?.summary; if(!rs) return '';
    const bad=(rs.counts.mistake||0)+(rs.counts.blunder||0);
    return `<tr onclick="setReplayTab('move');replayGoto(${ri},0)"><td>${escHtml(rpRoundLabel(round))}</td><td>${escHtml(RP_OUTCOME[rs.outcome]||'—')}</td>
      <td class="rp-delta ${rs.delta>0?'pos':rs.delta<0?'neg':''}">${rs.delta>0?'+':''}${rs.delta.toLocaleString()}</td>
      <td>${bad?`<span class="rp-chip sev-${rs.counts.blunder?'blunder':'mistake'}">${bad}</span>`:'<span class="rp-ok">✓</span>'}</td></tr>`;
  }).join('');
  const moments=(s.moments||[]).slice(0,12).map(mo=>{
    const round=g.replay.rounds[mo.r];
    const label=mo.type==='win'?`Won the hand (+${(mo.delta||0).toLocaleString()})`:mo.type==='dealin'?`Dealt in (${(mo.delta||0).toLocaleString()})`:RP_SEV[mo.type]?.label||mo.type;
    const cls=mo.type==='win'?'win':mo.type==='dealin'?'blunder':mo.type;
    const txt=mo.text?`<span class="rp-moment-txt">${rpRichText(mo.text.split('. ')[0]+'.')}</span>`:'';
    return `<button type="button" class="rp-moment" onclick="setReplayTab('move');replayGoto(${mo.r},${mo.i})"><span class="rp-chip sev-${cls}">${escHtml(rpRoundLabel(round))}</span><span class="rp-moment-label">${escHtml(label)}</span>${txt}</button>`;
  }).join('');
  el.innerHTML=`
    <div class="rp-sum-top">
      <div class="rp-ring" style="--deg:${ringDeg}deg"><span class="rp-ring-v">${s.rating??'—'}</span><span class="rp-ring-k">Rating</span></div>
      <div class="rp-sum-verdict"><div class="rp-verdict">${verdict} game</div>
        <div class="rp-hint">${place?`Finished ${ORDINALS[place-1]||place+'th'} · `:''}${s.accuracy??'—'}% of your moves were good or best (${s.bestRate??'—'}% matched the top choice).</div></div>
    </div>
    <div class="rp-chips">${['best','good','tip','inaccuracy','mistake','blunder'].map(k=>`<span class="rp-chip sev-${k}" title="${rpSevTip(k)}">${RP_SEV[k].sym} ${t[k]||0} ${RP_SEV[k].label}</span>`).join('')}</div>
    <details class="rp-legend"><summary>What do the grades mean?</summary>
      <dl>${Object.entries(RP_SEV).map(([k,v])=>`<div class="rp-legend-row"><dt><span class="rp-chip sev-${k}">${v.sym} ${v.label}</span></dt><dd>${escHtml(v.desc)}</dd></div>`).join('')}</dl>
    </details>
    <div class="rp-stats">${stat('Wins',s.wins)}${stat('Deal-ins',s.dealIns)}${stat('Riichi',s.riichis)}${stat('Calls',s.calls)}${stat('Avg win',s.avgWin?s.avgWin.toLocaleString():'—')}${stat('Avg deal-in',s.avgDealIn?s.avgDealIn.toLocaleString():'—')}</div>
    ${moments?`<div class="about-section-title rp-sec">Key moments</div><div class="rp-moments">${moments}</div>`:''}
    <div class="about-section-title rp-sec">Rounds</div>
    <table class="rp-round-table"><tbody>${rounds}</tbody></table>
    <p class="rp-foot-note">Moves are graded against Janshin's Hard AI: tile efficiency (shanten and the tiles that improve your hand), hand value (dora, yakuhai) and deal-in risk once an opponent is threatening. Each decision only uses what you could see at the time.</p>`;
}

document.addEventListener('keydown',e=>{
  if(!rp||!$('replay-screen').classList.contains('visible')) return;
  if(e.target.closest&&e.target.closest('input,textarea,select')) return;
  if(e.key==='ArrowRight'){ e.preventDefault(); stopReplayPlay(); replayStep(1); }
  else if(e.key==='ArrowLeft'){ e.preventDefault(); stopReplayPlay(); replayStep(-1); }
  else if(e.key==='ArrowDown'){ e.preventDefault(); stopReplayPlay(); replayRound(1); }
  else if(e.key==='ArrowUp'){ e.preventDefault(); stopReplayPlay(); replayRound(-1); }
  else if(e.key===' '&&!e.target.closest?.('button')){ e.preventDefault(); toggleReplayPlay(); }
  else if(e.key==='Escape'){ e.preventDefault(); closeReplay(); }
});
window.addEventListener('resize',()=>{
  if(!rp||!$('replay-screen').classList.contains('visible')) return;
  if(rp.tv) updateTileSizes(); // before the redraw — the global resize listener's own call runs after this one
  renderReplay();
});

// Same open/fetch pattern as My Stats above — 'stats' carries
// achievementsInfo alongside the stat blocks (see onMsg), so both panels
// piggyback on the same get_stats round trip.
function toggleAchievementsModal(){
  const modal=$('achievements-modal');
  const backdrop=$('achievements-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('achievements-list').textContent='Loading…';
  wss({type:'get_stats'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Reward text for one achievement — combines unlocksTitle/unlocksTheme
// (an achievement could in principle grant both, even though none
// currently do) into one line, or falls back to a plain "Achievement" tag
// if somehow neither is set.
function achievementRewardText(a){
  const parts=[];
  if(a.unlocksTitle) parts.push(`Title "${a.unlocksTitle}"`);
  if(a.unlocksTheme) parts.push(`Voice Theme "${a.unlocksTheme}"`);
  // unlocksTrack carries the track's internal id (see gameTracks) — look up
  // its display label rather than showing the raw id to the player.
  if(a.unlocksTrack) parts.push(`Music Track "${gameTracks.find(t=>t.id===a.unlocksTrack)?.label||a.unlocksTrack}"`);
  return parts.length?parts.join(' + '):'Achievement';
}

// Every achievement, earned or not — not-yet-earned ones are just dimmed
// (.achv-locked; no lock icon, unlike the Title/Voice Theme pickers) so
// the label/reward/progress bar stay fully readable, just visually
// secondary. Progress bar reuses the same .place-bar-track/.place-bar-fill
// language as the Placements chart in My Stats for visual consistency.
function renderAchievements(list){
  const body=$('achievements-list');
  if(!list||!list.length){ body.innerHTML='<p>No achievements yet.</p>'; return; }
  body.innerHTML=list.map(a=>{
    const pct=a.target?Math.round((a.current/a.target)*100):0;
    return `<div class="achv-item${a.earned?'':' achv-locked'}">
      <div class="achv-label">${escHtml(a.label)}</div>
      <div class="achv-reward">${escHtml(achievementRewardText(a))}</div>
      <div class="place-bar-row">
        <div class="place-bar-track"><div class="place-bar-fill place-bar-1" style="width:${pct}%"></div></div>
        <span class="place-bar-pct">${a.current}/${a.target}</span>
      </div>
    </div>`;
  }).join('');
}

// Auto-dismiss timer for the toast below — tracked so a second
// 'achievements_unlocked' arriving while one's still showing (unlikely in
// one game, but possible e.g. right at the start of a new one) resets the
// clock instead of closing early under the new content.
let achvToastTimer=null;

// Pops up whenever the server sends 'achievements_unlocked' (see onMsg) —
// right after a finished game, if this connection's own seat earned any
// new achievements that game (see _finishGame in server/room.js, which
// only ever sends a seat its OWN unlocks, never an opponent's). A corner
// toast (see .achv-toast in style.css), not a blocking modal — it used to
// be one, but its backdrop sat on top of the round-end screen's View
// Results/Main Menu/Ready buttons right when a player would want those
// most. Reuses .achv-item's styling from the Achievements panel, just
// without the dimmed/not-yet-earned state — everything here was just
// earned. Auto-dismisses after 8s; the ✕ (closeAchievementUnlock) still
// works for closing it early.
function showAchievementUnlock(list){
  if(!list||!list.length) return;
  $('achv-unlock-body').innerHTML=list.map(a=>`
    <div class="achv-item">
      <div class="achv-label">${escHtml(a.label)}</div>
      <div class="achv-reward">${escHtml(achievementRewardText(a))}</div>
    </div>
  `).join('');
  $('achv-toast').classList.add('show');
  if(achvToastTimer) clearTimeout(achvToastTimer);
  achvToastTimer=setTimeout(closeAchievementUnlock,8000);
}

function closeAchievementUnlock(){
  $('achv-toast').classList.remove('show');
  if(achvToastTimer){ clearTimeout(achvToastTimer); achvToastTimer=null; }
}

// Daily login bonus — slides in from the top-right on the same .achv-toast
// track as the achievement/invite toasts (see showAchievementUnlock), rather
// than the old centre-screen toast(). Fired from onProfileUnlocked when the
// 'profile_unlocked' message carries a dailyBonus amount. Auto-dismisses
// after 8s; ✕ (closeCoinBonus) closes it early.
let coinToastTimer=null;
function showCoinBonus(amount){
  if(!amount) return;
  $('coin-toast-body').innerHTML=`
    <div class="achv-item">
      <div class="achv-label">Welcome back!</div>
      <div class="achv-reward">+${amount} ${coinIconSvg}</div>
    </div>`;
  $('coin-toast').classList.add('show');
  if(coinToastTimer) clearTimeout(coinToastTimer);
  coinToastTimer=setTimeout(closeCoinBonus,8000);
}

// New Year 2027 gift (see server/gifts.js) — the server gives it at login and
// mentions it at every login until 'gift_seen'; this only shows it. The date is a copy of the server's, for the
// note on the log in card.
const NEW_YEAR_GIFT_UNTIL=Date.parse('2027-01-04T12:00:00Z');
function showPendingGift(){
  if(!pendingGift||$('s-lobby').classList.contains('hidden')) return;
  const {coins,daily}=pendingGift; pendingGift=null;
  wss({type:'gift_seen'});
  $('gift-icon').innerHTML=iconSvg('hinode');
  $('gift-plate-name').textContent=$('iname').value||'Player';
  $('gift-coins').innerHTML='+'+coins.toLocaleString()+' '+coinIconSvg;
  $('gift-daily').textContent=daily?'Plus your daily login bonus: '+daily+' coins':'';
  $('gift-modal').classList.add('visible');
  $('gift-backdrop').classList.add('visible');
}
function closeGift(){
  $('gift-modal').classList.remove('visible');
  $('gift-backdrop').classList.remove('visible');
}
function wearGift(){
  applyPlayerIcon('hinode');
  applyNameplateSkin('hatsuhi');
  applyPlayerTitle('First Sunrise');
  closeGift();
}

function closeCoinBonus(){
  $('coin-toast').classList.remove('show');
  if(coinToastTimer){ clearTimeout(coinToastTimer); coinToastTimer=null; }
}

// Owner-only — see 'change_username' in server/index.js, which re-verifies
// the profile's own current code before renaming anything. Fields are
// cleared on every open, same "ask again" spirit as the profile picker's
// code prompt, so a stale code/name from a previous attempt never lingers.
function toggleChangeUsernameModal(){
  const modal=$('changeusername-modal');
  const backdrop=$('changeusername-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('changeusername-current').value='';
  $('changeusername-new').value=$('iname').value;
  $('changeusername-error').textContent='';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function submitChangeUsername(){
  const currentCode=$('changeusername-current').value;
  const newName=$('changeusername-new').value.trim();
  if(!newName){ $('changeusername-error').textContent='Username required.'; return; }
  wss({type:'change_username',currentCode,newName});
}

function onChangeUsernameResult(m){
  if(m.ok){
    $('iname').value=m.name;
    refreshProfileDisplay();
    $('changeusername-error').style.color='#8fffb0';
    $('changeusername-error').textContent='Username updated.';
  } else {
    $('changeusername-error').style.color='';
    $('changeusername-error').textContent=m.error||'Failed to update username';
  }
}

// Same owner-only gate as Change Username above (see 'change_code' in
// server/index.js) — only the current code changes here, not the name.
function toggleChangeCodeModal(){
  const modal=$('changecode-modal');
  const backdrop=$('changecode-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('changecode-current').value='';
  $('changecode-new').value='';
  $('changecode-error').textContent='';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function submitChangeCode(){
  const currentCode=$('changecode-current').value;
  const newCode=$('changecode-new').value;
  wss({type:'change_code',currentCode,newCode});
}

function onChangeCodeResult(m){
  if(m.ok){
    $('changecode-current').value='';
    $('changecode-new').value='';
    $('changecode-error').style.color='#8fffb0';
    $('changecode-error').textContent='Key updated.';
  } else {
    $('changecode-error').style.color='';
    $('changecode-error').textContent=m.error||'Failed to update key';
  }
}

// Every yaku name detectYaku() (server/mahjong.js) can ever attach to a
// win, plus 'Dora' (a synthetic entry room.js adds alongside the real yaku
// list whenever dora count > 0 — see _endRound/_recordHandWin). Kept here
// rather than fetched from the server since there's no shared module
// system between server (CommonJS) and this plain browser script — if
// mahjong.js ever gains/renames a yaku, this list needs updating too.
// Powers the "not yet achieved" rows in the Yaku Achieved section below,
// which needs the full universe of possible names to know what's missing
// from a player's own s.yaku (which only ever contains names they've
// actually hit).
const ALL_YAKU_NAMES=[
  'Riichi','Double Riichi','Ippatsu','Menzen Tsumo','Pinfu','Tanyao',
  'Iipeiko','Ryanpeiko','Haku','Hatsu','Chun','Seat Wind','Round Wind',
  'Sanshoku Doujun','Sanshoku Doukou','Ittsu','Chanta','Junchan','Toitoi',
  'San Ankou','San Kantsu','Honroutou','Chiitoitsu','Honitsu','Chinitsu',
  'Shousangen','Haitei','Houtei','Rinshan Kaihou','Chankan','Nagashi Mangan','Dora',
  'Tenhou','Chiihou','Kokushi Musou','Kokushi Juusanmen','Suu Ankou',
  'Suu Ankou Tanki','Daisangen','Shousuushii','Daisuushii','Tsuuiisou',
  'Chinroutou','Ryuuiisou','Chuuren Poutou','Junsei Chuuren','Suu Kantsu',
  'Kazoe Yakuman',
];

// Expand/collapse for the Yaku Achieved section (see renderStatsBlock) —
// starts collapsed (just the header) since the full achieved+not-yet-
// achieved list can run to 40+ rows; variant is 'yonma'/'sanma' so the two
// stat blocks' sections toggle independently.
function toggleYakuSection(variant){
  const list=$('yaku-list-'+variant); if(!list) return;
  const caret=$('yaku-caret-'+variant);
  const open=list.style.display!=='none';
  list.style.display=open?'none':'';
  if(caret) caret.textContent=open?'▸':'▾';
}

// Renders one variant's block (see the .yonma/.sanma split in
// server/stats.js — sanma and yonma are scored on different scales, so
// they're never combined into one set of numbers). Returns the HTML for
// just this block; renderStats below wraps one of these per variant, each
// under its own heading, rather than a variant picker/toggle — both are
// short enough to just show together. `variant` ('yonma'/'sanma') just
// namespaces the Yaku Achieved section's collapse-state ids so the two
// blocks' sections don't collide/toggle each other.
// One placement's bar row for the block below — width% is that rank's
// share of total games played, so four/three of these stacked read as a
// tiny distribution chart instead of a "1st 1 · 2nd 0 · ..." text line
// that's hard to compare at a glance. Brightness fades rank-over-rank
// (1st brightest, last dimmest) via the .place-bar-N classes in style.css,
// so "better placement" reads as "brighter bar" without needing a legend.
function renderPlacementBar(rank,count,total){
  const pct=total?Math.round((count/total)*100):0;
  const ord=['1st','2nd','3rd','4th'][rank-1];
  return `<div class="place-bar-row">
    <span class="place-bar-label">${ord}</span>
    <div class="place-bar-track"><div class="place-bar-fill place-bar-${rank}" style="width:${pct}%"></div></div>
    <span class="place-bar-pct">${count} (${pct}%)</span>
  </div>`;
}

function renderStatsBlock(s,variant){
  if(!s||s.gamesPlayed===0) return `<p>No games recorded yet in this mode. Play a full match to start building stats.</p>`;
  // Two sources on `s`: the top-level fields are lifetime totals (never
  // shrink, same numbers achievements track — Games Played, Hands Played,
  // Best Hand stay these). `s.windowed` is the exact same shape recomputed
  // from just this profile's last 100 rounds (see server/stats.js's
  // _deriveWindowStats) — every RATE or AVERAGE below (a lifetime rate
  // barely moves after enough games and stops reflecting how you're
  // actually playing lately) reads from that instead, numerator/
  // denominator and all, so each rate row's own numbers stay internally
  // consistent rather than mixing a windowed % with a lifetime count.
  const w=s.windowed||s;
  const avgScore=w.gamesPlayed>0?Math.round(w.totalFinalScore/w.gamesPlayed):0;
  const dealInRate=w.handsWon+w.dealIns>0?((w.dealIns/(w.handsWon+w.dealIns))*100).toFixed(1):'0.0';
  // Hora/Tsumo/Huro/Riichi rate are all "X per hand played" (handsPlayed is
  // the denominator throughout — see stats.js's getLeaderboard, which uses
  // the exact same formulas server-side for the Rankings versions of these).
  // Bankruptcy is "X per GAME" instead — you bust at most once per game,
  // not per hand.
  const horaRate=w.handsPlayed>0?((w.handsWon/w.handsPlayed)*100).toFixed(1):'0.0';
  const tsumoRate=w.handsPlayed>0?((w.tsumoWon/w.handsPlayed)*100).toFixed(1):'0.0';
  const huroRate=w.handsPlayed>0?((w.huro/w.handsPlayed)*100).toFixed(1):'0.0';
  const riichiRate=w.handsPlayed>0?((w.riichiDeclared/w.handsPlayed)*100).toFixed(1):'0.0';
  const bustRate=w.gamesPlayed>0?((w.busts/w.gamesPlayed)*100).toFixed(1):'0.0';
  // Achieved yaku, most-common first, followed by every yaku NOT yet
  // achieved (count 0, dimmed, alphabetical) — see ALL_YAKU_NAMES above.
  // Lifetime (s.yaku), not windowed — a yaku you've ever pulled off stays
  // "achieved" even if it ages out of the last 100 rounds.
  const achievedNames=new Set(Object.keys(s.yaku));
  const achieved=Object.entries(s.yaku).sort((a,b)=>b[1]-a[1]);
  const notAchieved=ALL_YAKU_NAMES.filter(n=>!achievedNames.has(n)).sort();
  // Sanma is 3 players — placements[3] (4th) is always 0/unused there (see
  // stats.js's own comment on the placements array), so only sanma's real
  // three ranks get a bar; yonma still shows all four. Windowed (recent
  // placement distribution reads as recent form, same reasoning as every
  // other rate above), not lifetime.
  const numRanks=variant==='sanma'?3:4;
  const placementBars=Array.from({length:numRanks},(_,i)=>renderPlacementBar(i+1,w.placements[i],w.gamesPlayed)).join('');
  let rows=`
    <div class="sp-row"><span class="sp-label">Games Played</span><span>${s.gamesPlayed}</span></div>
    <div class="place-bars"><div class="sp-label">Placements (last ${w.gamesPlayed} games)</div>${placementBars}</div>
    <div class="sp-row"><span class="sp-label">Avg Final Score (recent)</span><span>${avgScore.toLocaleString()}</span></div>
    <div class="sp-row"><span class="sp-label">Hands Played</span><span>${s.handsPlayed}</span></div>
    <div class="sp-row"><span class="sp-label">Hora Rate</span><span>${w.handsWon}/${w.handsPlayed} (${horaRate}%)</span></div>
    <div class="sp-row"><span class="sp-label">Tsumo Rate</span><span>${w.tsumoWon}/${w.handsPlayed} (${tsumoRate}%) — Ron ${w.ronWon}</span></div>
    <div class="sp-row"><span class="sp-label">Huro Rate</span><span>${w.huro}/${w.handsPlayed} (${huroRate}%)</span></div>
    <div class="sp-row"><span class="sp-label">Riichi Rate</span><span>${w.riichiDeclared}/${w.handsPlayed} (${riichiRate}%)</span></div>
    <div class="sp-row"><span class="sp-label">Deal-In Rate</span><span>${w.dealIns}/${w.handsWon+w.dealIns} (${dealInRate}%)</span></div>
    <div class="sp-row"><span class="sp-label">Bankruptcy Rate</span><span>${w.busts}/${w.gamesPlayed} (${bustRate}%)</span></div>
    <div class="sp-row"><span class="sp-label">Best Hand</span><span>${s.bestHan} Han · ${s.bestScore.toLocaleString()} pts</span></div>
  `;
  rows+=`<div class="about-section">
    <div class="about-section-title yaku-toggle" onclick="toggleYakuSection('${variant}')">Yaku Achieved <span class="yaku-caret" id="yaku-caret-${variant}">▸</span></div>
    <div id="yaku-list-${variant}" style="display:none;">`;
  rows+=achieved.map(([name,count])=>`<div class="sp-row"><span class="sp-label">${escHtml(name)}</span><span>${count}</span></div>`).join('');
  rows+=notAchieved.map(name=>`<div class="sp-row yaku-not-achieved"><span class="sp-label">${escHtml(name)}</span><span>0</span></div>`).join('');
  rows+=`</div></div>`;
  return rows;
}

// Quick Match (vs. bots, via Find Match) and Room Match (create/join a
// room) keep fully separate stat totals (see Room.matchKind in room.js,
// byMatchKind in stats.js) — this picks which one renderStats below reads.
// Reset to 'quick' on every My Stats open, same "don't remember stale
// sub-state" spirit as the Rankings variant/sort reset.
let currentStatsMatchKind='quick';
// Cached so switching the quick/room tab can just re-render instead of
// round-tripping get_stats again — both buckets are already present on
// every 'stats' response (see getStats in stats.js), just under different
// byMatchKind keys.
let lastStatsMsg=null;

function renderStats(m){
  lastStatsMsg=m;
  const body=$('stats-body');
  const s=m.stats;
  const yk=s?.yonma?.byMatchKind?.[currentStatsMatchKind];
  const sk=s?.sanma?.byMatchKind?.[currentStatsMatchKind];
  if(!s||((yk?.gamesPlayed||0)===0&&(sk?.gamesPlayed||0)===0)){
    const modeLabel=currentStatsMatchKind==='quick'?'Quick Match':'Room Match';
    body.innerHTML=`<p>No ${modeLabel} games recorded yet for <strong>${escHtml(m.name)}</strong>. Play a full match to start building stats.</p>`;
    return;
  }
  // Win streak is account-wide (see currentWinStreak on server/stats.js's
  // _emptyStats) — combined across Sanma/Yonma and unaffected by the
  // quick/room match-kind tabs below (yk/sk are ONE matchKind's bucket;
  // win streak isn't split that way at all), so it gets its own row here
  // rather than being duplicated inside renderStatsBlock's per-variant output.
  body.innerHTML=`
    <div class="sp-row"><span class="sp-label">Win Streak</span><span>${s.currentWinStreak||0} current · ${s.bestWinStreak||0} best</span></div>
    <div class="about-section-title">三人麻雀 SANMA</div>
    ${renderStatsBlock(sk,'sanma')}
    <div class="about-section" style="margin-top:18px;">
      <div class="about-section-title">四人麻雀 YONMA</div>
      ${renderStatsBlock(yk,'yonma')}
    </div>
  `;
}

// Switches which match-kind bucket the My Stats panel shows — mirrors
// setLeaderboardSort's tab-toggle pattern, just re-rendering from the
// already-fetched lastStatsMsg instead of a fresh round trip (see above).
function setStatsMatchKind(kind){
  if(kind===currentStatsMatchKind) return;
  currentStatsMatchKind=kind;
  $('btn-stats-quick').classList.toggle('active',kind==='quick');
  $('btn-stats-room').classList.toggle('active',kind==='room');
  if(lastStatsMsg) renderStats(lastStatsMsg);
}

// Same open/fetch/render pattern as toggleUserProfile/renderStats above,
// just against the room-wide leaderboard instead of one name's own stats.
// Reset to 'sanma' on every open, same "don't remember stale sub-state"
// spirit as the profile picker's code prompt — see toggleLeaderboardVariant.
let currentLeaderboardVariant='sanma';
// Which stat the board is ranked by (see the rank-sort-tabs row in
// index.html and setLeaderboardSort below) — separate from
// currentLeaderboardVariant above, which picks the per-variant dataset to
// rank WITHIN. Reset to the default on every open, same "don't remember
// stale sub-state" spirit as the variant reset already had.
let currentLeaderboardSort='totalFinalScore';
// 'all'|'week'|'month' — which request fetchLeaderboard sends (see below).
// Reset to 'all' on every open, same "don't remember stale sub-state"
// spirit as the variant/sort resets already had.
let currentLeaderboardPeriod='all';
// Same labels as each rank-sort-tab's `title` (index.html) — duplicated
// here rather than read off the DOM since #rank-sort-header needs to show
// the CURRENT one at all times, not just on hover, and touch devices never
// fire hover at all (see #rank-sort-header's own comment in index.html).
const RANK_SORT_LABELS={
  totalFinalScore:'Points', gamesWon:'Wins', avgPlacement:'Average Placement',
  bestScore:'Best Hand', bestHan:'Highest Han', handsWon:'Hands Won', yakumanCount:'Yakuman Count',
  dealInRate:'Deal-In Rate', bestWinStreak:'Win Streak',
};
function updateRankSortHeader(sortBy){
  const el=$('rank-sort-header'); if(el) el.textContent=RANK_SORT_LABELS[sortBy]||'';
}
// Single place that actually sends the leaderboard request — routes to
// get_leaderboard (all-time) or get_period_leaderboard (Weekly/Monthly,
// see server/stats.js's getPeriodLeaderboard) purely based on
// currentLeaderboardPeriod, so toggleLeaderboardVariant/setLeaderboardSort
// below don't each need their own if/else for it.
function fetchLeaderboard(){
  $('rankings-body').textContent='Loading…';
  if(currentLeaderboardPeriod==='all'){
    wss({type:'get_leaderboard',variant:currentLeaderboardVariant,sortBy:currentLeaderboardSort});
  } else {
    wss({type:'get_period_leaderboard',variant:currentLeaderboardVariant,sortBy:currentLeaderboardSort,period:currentLeaderboardPeriod});
  }
}
// Switches between All Time/This Week/This Month — mirrors
// toggleLeaderboardVariant/setLeaderboardSort below, just for the third
// axis. Sort selection and variant both carry over across a period switch,
// same "no reason to reset just because you changed one axis" reasoning
// toggleLeaderboardVariant's own comment already gives.
function setLeaderboardPeriod(period){
  if(period===currentLeaderboardPeriod) return;
  currentLeaderboardPeriod=period;
  $('btn-rank-period-all').classList.toggle('active',period==='all');
  $('btn-rank-period-week').classList.toggle('active',period==='week');
  $('btn-rank-period-month').classList.toggle('active',period==='month');
  fetchLeaderboard();
}
function toggleRankings(){
  const modal=$('rankings-modal');
  const backdrop=$('rankings-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  currentLeaderboardVariant='sanma';
  currentLeaderboardSort='totalFinalScore';
  currentLeaderboardPeriod='all';
  $('btn-rank-sanma').classList.add('active');
  $('btn-rank-yonma').classList.remove('active');
  $('btn-rank-period-all').classList.add('active');
  $('btn-rank-period-week').classList.remove('active');
  $('btn-rank-period-month').classList.remove('active');
  document.querySelectorAll('#rank-sort-tabs .rank-sort-tab').forEach(btn=>{
    btn.classList.toggle('active',btn.dataset.sort==='totalFinalScore');
  });
  updateRankSortHeader('totalFinalScore');
  fetchLeaderboard();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// ── Yaku Reference ──────────────────────────────────────────────────────────
// Static — every yaku the scorer (server/mahjong.js detectYaku) recognizes,
// with its han value(s). Purely informational, not tied to the current
// hand, so this never needs a server round-trip. `tab` buckets each entry
// under its CLOSED-hand han value (the number most players think of it by)
// for the tab strip below — display `han` still spells out the full closed/
// open split where it differs. Yakuman all share the 'yakuman' tab instead
// of being split across the 13/26 double-yakuman line, since that's a
// meaningfully different category from ordinary han counting, not just a
// bigger number.
// `example` is a full sample WINNING HAND (14 "<v><suit>" tile keys) that
// satisfies the yaku, so a beginner sees the whole hand it actually takes
// rather than just an isolated group floating with no context. `highlight`
// lists which indices into `example` are the tiles that specifically MAKE
// it that yaku — those render emphasized (glowing outline), the rest
// render dimmed as "just filling out the hand" (see renderYakuRefCard).
// Yaku defined by a property of the WHOLE hand (Tanyao's "no terminals",
// Honitsu's "one suit", Toitoi's "all triplets", Chiitoitsu's 7-pairs
// shape, ...) highlight every index, since every tile is part of what
// qualifies. Yaku defined by one embedded group (a triplet, a same-suit
// straight, two duplicate sequences, ...) highlight only that subset, with
// the remaining tiles as a plausible but otherwise-irrelevant filler
// group+pair. Purely SITUATIONAL yaku (no tile shape at all — Riichi,
// Ippatsu, Menzen Tsumo, Rinshan/Chankan/Haitei/Houtei, Tenhou/Chiihou)
// have neither `example` nor `highlight`: showing an arbitrary hand for
// those would suggest a shape requirement that doesn't exist. Every entry
// has `desc`, a plain-English explanation shown under the tiles (or in
// place of them, for the situational ones).
// `menzen` mirrors exactly what server/mahjong.js's detectYaku actually
// gates on `isMenzen(melds)` for that yaku (not guesswork — cross-checked
// against every `menzen &&` / `menzen?` condition there):
//   'required' — only scores on a fully closed hand (any call, even one
//                pon, kills it entirely): Riichi family, Menzen Tsumo,
//                Pinfu, Iipeiko, Ryanpeiko, Chiitoitsu, both Kokushi
//                variants, both Suu Ankou variants, both Chuuren variants,
//                Tenhou/Chiihou (closed by definition — no call is even
//                possible before the win).
//   'bonus'    — scores either way, but LESS when open (the han value
//                already spells out both numbers): Sanshoku Doujun, Ittsu,
//                Chanta, Junchan, Honitsu, Chinitsu.
//   'any'      — identical han whether the hand is open or closed: every
//                other entry (Tanyao, Yakuhai, Toitoi, San Ankou/Kantsu,
//                Daisangen, Suu Kantsu, the timing yaku, ...).
const YAKU_REFERENCE=[
  {name:'Riichi',jp:'立直',han:'1',tab:1,menzen:'required',desc:'Declared when your closed hand reaches tenpai — any winning shape qualifies, there\'s no tile pattern to show.'},
  {name:'Ippatsu',jp:'一発',han:'1',tab:1,menzen:'required',desc:'Winning within one go-around of declaring riichi, before calling anything — timing, not a tile shape.'},
  {name:'Menzen Tsumo',jp:'門前清自摸和',han:'1',tab:1,menzen:'required',desc:'Any closed hand won by drawing the winning tile yourself, rather than off someone\'s discard.'},
  {name:'Pinfu',jp:'平和',han:'1',tab:1,menzen:'required',
    example:['2m','3m','4m','5p','6p','7p','3s','4s','5s','6s','7s','8s','3p','3p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'All four groups are sequences, the pair isn\'t a yakuhai tile, and you win on a two-sided (ryanmen) wait.'},
  {name:'Iipeiko',jp:'一盃口',han:'1',tab:1,menzen:'required',
    example:['2m','3m','4m','2m','3m','4m','4p','5p','6p','7s','8s','9s','8s','8s'],highlight:[0,1,2,3,4,5],
    desc:'Two identical sequences (same suit, same numbers) inside one closed hand.'},
  {name:'Tanyao',jp:'断么九',han:'1',tab:1,menzen:'any',
    example:['2m','3m','4m','5p','6p','7p','3s','4s','5s','6s','7s','8s','2p','2p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Every tile in the hand is a simple (2-8) — no terminals (1/9) and no honor tiles at all.'},
  {name:'Yakuhai',jp:'役牌',han:'1 per triplet',tab:1,menzen:'any',
    example:['5z','5z','5z','2m','3m','4m','5p','6p','7p','3s','4s','5s','9s','9s'],highlight:[0,1,2],
    desc:'A triplet of a dragon tile, or of your seat/round wind, is worth 1 han on its own — stack multiple for more.'},
  {name:'Rinshan Kaihou',jp:'嶺上開花',han:'1',tab:1,menzen:'any',desc:'Winning on the replacement tile drawn immediately after calling a kan — timing, not a tile shape.'},
  {name:'Chankan',jp:'槍槓',han:'1',tab:1,menzen:'any',desc:'Winning by ron on a tile someone else just added to an existing pon (kakan) — timing, not a tile shape.'},
  {name:'Haitei',jp:'海底摸月',han:'1',tab:1,menzen:'any',desc:'Self-drawing the very last tile in the wall for the win — timing, not a tile shape.'},
  {name:'Houtei',jp:'河底撈魚',han:'1',tab:1,menzen:'any',desc:'Winning by ron on the very last discard of the round — timing, not a tile shape.'},
  {name:'Double Riichi',jp:'ダブルリーチ',han:'2',tab:2,menzen:'required',desc:'Riichi declared on your very first discard, before anyone has called anything — timing, not a tile shape.'},
  {name:'Shousangen',jp:'小三元',han:'2',tab:2,menzen:'any',
    example:['5z','5z','5z','6z','6z','6z','7z','7z','2m','3m','4m','5p','6p','7p'],highlight:[0,1,2,3,4,5,6,7],
    desc:'Two dragon triplets plus a pair of the third dragon — one triplet short of Daisangen.'},
  {name:'Sanshoku Doujun',jp:'三色同順',han:'2 closed / 1 open',tab:2,menzen:'bonus',
    example:['2m','3m','4m','2p','3p','4p','2s','3s','4s','7s','8s','9s','6m','6m'],highlight:[0,1,2,3,4,5,6,7,8],
    desc:'The same sequence (same three numbers) appears in all three suits — man, pin, and sou.'},
  {name:'Sanshoku Doukou',jp:'三色同刻',han:'2',tab:2,menzen:'any',
    example:['5m','5m','5m','5p','5p','5p','5s','5s','5s','2m','3m','4m','9p','9p'],highlight:[0,1,2,3,4,5,6,7,8],
    desc:'The same triplet (same number) appears in all three suits.'},
  {name:'Ittsu',jp:'一気通貫',han:'2 closed / 1 open',tab:2,menzen:'bonus',
    example:['1m','2m','3m','4m','5m','6m','7m','8m','9m','2s','3s','4s','5p','5p'],highlight:[0,1,2,3,4,5,6,7,8],
    desc:'1-2-3, 4-5-6, and 7-8-9 of the same suit, all in one hand.'},
  {name:'Chanta',jp:'混全帯么九',han:'2 closed / 1 open',tab:2,menzen:'bonus',
    example:['1m','2m','3m','7p','8p','9p','1s','2s','3s','7z','7z','7z','9p','9p'],highlight:[0,5,6,9,10,11,12,13],
    desc:'Every group (including the pair) contains at least one terminal or honor tile.'},
  {name:'Toitoi',jp:'対々和',han:'2',tab:2,menzen:'any',
    example:['2m','2m','2m','5p','5p','5p','8s','8s','8s','1z','1z','1z','9p','9p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'All four groups are triplets (or kans) instead of sequences — no sequences anywhere.'},
  {name:'San Ankou',jp:'三暗刻',han:'2',tab:2,menzen:'any',
    example:['2m','2m','2m','5p','5p','5p','8s','8s','8s','4s','5s','6s','9p','9p'],highlight:[0,1,2,3,4,5,6,7,8],
    desc:'Three concealed triplets somewhere in the hand — the 4th group and the pair can be anything.'},
  {name:'San Kantsu',jp:'三槓子',han:'2',tab:2,menzen:'any',
    example:['2m','2m','2m','2m','5p','5p','5p','5p','8s','8s','8s','8s','9p','9p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11],
    desc:'Three kans (declared quads) anywhere in the hand.'},
  {name:'Honroutou',jp:'混老頭',han:'2',tab:2,menzen:'any',
    example:['1m','1m','1m','9p','9p','9p','7z','7z','7z','1s','1s','1s','9s','9s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Every tile is a terminal (1/9) or an honor — a genuine mix of both, with no simples at all.'},
  {name:'Chiitoitsu',jp:'七対子',han:'2',tab:2,menzen:'required',
    example:['1m','1m','3p','3p','5s','5s','7m','7m','2z','2z','6z','6z','9s','9s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Seven distinct pairs — a completely different hand shape from the usual four groups plus a pair.'},
  {name:'Ryanpeiko',jp:'二盃口',han:'3',tab:3,menzen:'required',
    example:['2m','3m','4m','2m','3m','4m','5p','6p','7p','5p','6p','7p','9s','9s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11],
    desc:'Two separate pairs of identical sequences — like Iipeiko twice over in one hand.'},
  {name:'Junchan',jp:'純全帯么九',han:'3 closed / 2 open',tab:3,menzen:'bonus',
    example:['1m','2m','3m','7p','8p','9p','1s','2s','3s','1p','1p','1p','9m','9m'],highlight:[0,5,6,9,10,11,12,13],
    desc:'Like Chanta, but every group must touch a terminal specifically — no honor tiles allowed anywhere.'},
  {name:'Honitsu',jp:'混一色',han:'3 closed / 2 open',tab:3,menzen:'bonus',
    example:['1p','2p','3p','4p','5p','6p','7p','8p','9p','1z','1z','1z','5p','5p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'The entire hand is one suit, plus any honor tiles — no second or third suit mixed in.'},
  {name:'Chinitsu',jp:'清一色',han:'6 closed / 5 open',tab:6,menzen:'bonus',
    example:['1p','2p','3p','4p','5p','6p','7p','8p','9p','2p','3p','4p','5p','5p'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'The entire hand is a single suit — no honors, no other suits at all.'},
  {name:'Kokushi Musou',jp:'国士無双',han:'13',tab:'yakuman',menzen:'required',
    // The duplicated tile sits right next to its twin (not split across
    // the two ends of the row) so the pair reads as "these two together",
    // not as a 13-wide spread that could be mistaken for the Juusanmen
    // (13-sided wait) variant's tenpai shape.
    example:['1m','1m','9m','1p','9p','1s','9s','1z','2z','3z','4z','5z','6z','7z'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'All 13 terminal/honor types, plus one more copy of any of them as the pair.'},
  {name:'Kokushi Juusanmen',jp:'国士無双十三面待ち',han:'26 (double)',tab:'yakuman',menzen:'required',desc:'Kokushi Musou, but already holding all 13 types singly before the win — tenpai on any of the 13 (a 13-sided wait).'},
  {name:'Suu Ankou',jp:'四暗刻',han:'13',tab:'yakuman',menzen:'required',
    example:['1m','1m','1m','4p','4p','4p','7s','7s','7s','2z','2z','2z','9s','9s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11],
    desc:'Four concealed triplets — the rarest structural yakuman.'},
  {name:'Suu Ankou Tanki',jp:'四暗刻単騎',han:'26 (double)',tab:'yakuman',menzen:'required',desc:'Suu Ankou, but the winning tile completes the pair (a single-tile "tanki" wait) rather than a triplet.'},
  {name:'Daisangen',jp:'大三元',han:'13',tab:'yakuman',menzen:'any',
    example:['5z','5z','5z','6z','6z','6z','7z','7z','7z','2m','3m','4m','9p','9p'],highlight:[0,1,2,3,4,5,6,7,8],
    desc:'All three dragon triplets in one hand.'},
  {name:'Shousuushii',jp:'小四喜',han:'13',tab:'yakuman',menzen:'any',
    example:['1z','1z','1z','2z','2z','2z','3z','3z','3z','4z','4z','5p','6p','7p'],highlight:[0,1,2,3,4,5,6,7,8,9,10],
    desc:'Three wind triplets plus a pair of the fourth wind.'},
  {name:'Daisuushii',jp:'大四喜',han:'26 (double)',tab:'yakuman',menzen:'any',
    example:['1z','1z','1z','2z','2z','2z','3z','3z','3z','4z','4z','4z','9m','9m'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11],
    desc:'All four wind triplets in one hand — the rarer, higher-value sibling of Shousuushii.'},
  {name:'Tsuuiisou',jp:'字一色',han:'13',tab:'yakuman',menzen:'any',
    example:['1z','1z','1z','2z','2z','2z','3z','3z','3z','4z','4z','4z','5z','5z'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Every tile is an honor — no numbered tiles at all.'},
  {name:'Chinroutou',jp:'清老頭',han:'13',tab:'yakuman',menzen:'any',
    example:['1m','1m','1m','9m','9m','9m','9p','9p','9p','1s','1s','1s','9s','9s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Every tile is a terminal (1 or 9) — no honors, no simples.'},
  {name:'Ryuuiisou',jp:'緑一色',han:'13',tab:'yakuman',menzen:'any',
    example:['2s','3s','4s','2s','3s','4s','8s','8s','8s','6z','6z','6z','6s','6s'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'Every tile is green — only 2/3/4/6/8 sou and the Green Dragon qualify.'},
  {name:'Chuuren Poutou',jp:'九蓮宝燈',han:'13',tab:'yakuman',menzen:'required',
    example:['1m','1m','1m','2m','3m','4m','5m','6m','7m','8m','9m','9m','9m','5m'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    desc:'1-1-1-2-3-4-5-6-7-8-9-9-9 of one suit, plus one more copy of any tile in that suit.'},
  {name:'Junsei Chuuren',jp:'純正九蓮宝燈',han:'26 (double)',tab:'yakuman',menzen:'required',desc:'Chuuren Poutou, but tenpai on the pure 13-tile shape (1112345678999) — any of the 9 tile ranks completes it (a 9-sided wait).'},
  {name:'Suu Kantsu',jp:'四槓子',han:'13',tab:'yakuman',menzen:'any',
    example:['1m','1m','1m','1m','5p','5p','5p','5p','8s','8s','8s','8s','2z','2z'],highlight:[0,1,2,3,4,5,6,7,8,9,10,11],
    desc:'Four kans (declared quads) in one hand — extremely rare.'},
  {name:'Tenhou',jp:'天和',han:'13',tab:'yakuman',menzen:'required',desc:'The dealer\'s starting hand is already complete before anyone has acted — timing, not a tile shape.'},
  {name:'Chiihou',jp:'地和',han:'13',tab:'yakuman',menzen:'required',desc:'A non-dealer wins on their very first draw, before calling or discarding anything — timing, not a tile shape.'},
];
const YAKU_REF_TABS=[
  {id:1,label:'1 Han'},{id:2,label:'2 Han'},{id:3,label:'3 Han'},{id:6,label:'6 Han'},{id:'yakuman',label:'Yakuman'},
];
let currentYakuRefTab=1;
const YAKU_MENZEN_BADGE={
  required:{text:'Closed Hand Only',cls:'yakuref-menzen-required'},
  bonus:{text:'Open OK (less han)',cls:'yakuref-menzen-bonus'},
  any:{text:'Open Hand OK',cls:'yakuref-menzen-any'},
};
function renderYakuRefCard(y){
  const tilesHtml=y.example
    // Non-highlighted tiles dim to fade into the background — that
    // contrast alone is enough to read "these are the ones that matter",
    // so the highlighted tiles themselves get no extra frame/outline.
    ? `<div class="yakuref-tiles">${y.example.map((k,i)=>
        miniTileHTML(k,24,34,y.highlight.includes(i)?null:'yakuref-tile-dim')
      ).join('')}</div>`
    : '';
  const badge=YAKU_MENZEN_BADGE[y.menzen];
  const badgeHtml=badge?`<span class="yakuref-menzen-badge ${badge.cls}">${escHtml(badge.text)}</span>`:'';
  const descHtml=y.desc?`<div class="yakuref-desc">${escHtml(y.desc)}</div>`:'';
  return `<div class="yakuref-card"><div class="yakuref-card-head">${escHtml(y.name)}<span class="yh">${escHtml(y.han)}</span><span class="yj">${escHtml(y.jp)}</span>${badgeHtml}</div>${tilesHtml}${descHtml}</div>`;
}
function renderYakuRefSection(list){
  return list.map(renderYakuRefCard).join('');
}
function renderYakuRefBody(){
  const tabsHtml=YAKU_REF_TABS.map(t=>
    `<button class="rank-period-tab${t.id===currentYakuRefTab?' active':''}" onclick='setYakuRefTab(${JSON.stringify(t.id)})'>${escHtml(t.label)}</button>`
  ).join('');
  const list=YAKU_REFERENCE.filter(y=>y.tab===currentYakuRefTab);
  $('yakuref-body').innerHTML=
    `<div class="rank-period-tabs">${tabsHtml}</div><div class="yakuref-list">${renderYakuRefSection(list)}</div>`;
  fitYakuRefTiles(list);
}
// Shrinks each card's tile row to whatever size actually fits its own
// rendered width in one line, instead of the fixed 24px letting a
// many-tile card (up to 14) wrap to a second row on a narrow screen — same
// "measure the real container, size to fit" approach fitEndTileSize uses
// for the round-end winning-hand display elsewhere in this file. Needs an
// actual DOM measurement pass (can't be precomputed), since a card's
// available width depends on the modal's rendered size, which varies with
// viewport/--ui-vmin scaling. `list` is the same array renderYakuRefBody
// just rendered, in the same order as the cards now in the DOM, so each
// card can be matched back to its `example`/`highlight` data by index
// without re-parsing anything from the page.
function fitYakuRefTiles(list){
  const cards=[...document.querySelectorAll('#yakuref-body .yakuref-card')];
  cards.forEach((card,i)=>{
    const y=list[i];
    const tilesEl=card.querySelector('.yakuref-tiles');
    if(!y||!tilesEl||!y.example||!y.example.length) return;
    const count=y.example.length;
    const gap=2; // matches .yakuref-tiles' own CSS gap
    const availWidth=tilesEl.clientWidth;
    if(!availWidth) return;
    let w=Math.floor((availWidth-(count-1)*gap)/count);
    w=Math.max(12,Math.min(w,34)); // 34 keeps a low-count card (e.g. Yakuhai's 3 tiles) from ballooning
    const h=Math.round(w*1.4);
    tilesEl.innerHTML=y.example.map((k,idx)=>
      miniTileHTML(k,w,h,y.highlight.includes(idx)?null:'yakuref-tile-dim')
    ).join('');
  });
}
function setYakuRefTab(id){
  currentYakuRefTab=id;
  renderYakuRefBody();
}
function toggleYakuRef(){
  const modal=$('yakuref-modal');
  const backdrop=$('yakuref-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  currentYakuRefTab=1;
  // Modal made visible BEFORE rendering, not after — fitYakuRefTiles (run
  // at the end of renderYakuRefBody) measures each card's real
  // clientWidth to size tiles, which reads 0 on a display:none element.
  // Rendering first (as this used to) left the very first open's tiles
  // stuck at their unadjusted default size — a later tab switch "fixed"
  // itself only because the modal was already visible by then.
  modal.classList.add('visible');
  backdrop.classList.add('visible');
  renderYakuRefBody();
}

// ── Hand Advice ("Help") ─────────────────────────────────────────────────────
// Beginner-assist: on click, ask the server to analyze THIS player's actual
// current hand/situation (see get_advice/'advice' in server/room.js) and
// render its response. Deliberately request-driven, never auto-refreshed —
// the point is a player-initiated hint, not a running autopilot overlay.
const TILE_SUIT_NAMES={m:'Man',p:'Pin',s:'Sou'};
const HONOR_NAMES={'1z':'East','2z':'South','3z':'West','4z':'North','5z':'White Dragon','6z':'Green Dragon','7z':'Red Dragon'};
function tileKeyLabel(k){
  if(HONOR_NAMES[k]) return HONOR_NAMES[k];
  const v=k.slice(0,-1),s=k.slice(-1);
  return `${v} ${TILE_SUIT_NAMES[s]||s}`;
}
// Same as tileKeyLabel, but for the Help panel specifically (see
// renderAdvice) — the suit word ("Man"/"Pin"/"Sou") is wrapped as a jargon
// term so a beginner can see what it means. Defined near JARGON_GLOSSARY/
// jt() further down, but hung off tileKeyLabel here since it's the same
// lookup just with the suit made clickable.
function tileKeyLabelHtml(k){
  if(HONOR_NAMES[k]) return escHtml(HONOR_NAMES[k]);
  const v=k.slice(0,-1),s=k.slice(-1);
  const suitName=TILE_SUIT_NAMES[s]||s;
  const suitId={m:'man',p:'pin',s:'sou'}[s];
  return `${escHtml(v)} ${suitId?jt(suitId,escHtml(suitName)):escHtml(suitName)}`;
}
// Anchors the panel's bottom-left corner just above the ❓ help button that
// opened it (same getBoundingClientRect + inline left/top approach as
// positionPlayerPopover, just anchored by the trigger button instead of a
// clicked nameplate) — clamped to stay fully on-screen, since the button
// sits close to the right edge and a naive left-aligned placement would
// push part of the panel off it. Re-run after renderAdvice() replaces the
// placeholder with real content too, since the panel's height (and so
// where its top edge needs to land to keep the bottom-left corner anchored
// in place) changes once actual advice text/tiles replace "Analyzing…".
function positionAdvicePanel(){
  const panel=$('advice-modal');
  const btn=$('badvice');
  if(!panel||!btn) return;
  const r=btn.getBoundingClientRect();
  const pw=panel.offsetWidth, ph=panel.offsetHeight;
  const margin=8, gap=10;
  let left=r.left;
  let top=r.top-gap-ph;
  left=Math.max(margin,Math.min(left,window.innerWidth-pw-margin));
  top=Math.max(margin,Math.min(top,window.innerHeight-ph-margin));
  panel.style.left=left+'px';
  panel.style.top=top+'px';
  panel.style.bottom='auto';
}
function requestAdvice(){
  if(!inGame) return;
  wss({type:'get_advice'});
  $('advice-body').innerHTML='<div class="about-body" style="text-align:center;">Analyzing your hand…</div>';
  $('advice-modal').classList.add('visible');
  $('advice-backdrop').classList.add('visible');
  positionAdvicePanel();
}
function toggleAdvice(){
  $('advice-modal').classList.remove('visible');
  $('advice-backdrop').classList.remove('visible');
  closeJargonPopup();
}
// Small inline SVG for a single tile from its "<v><suit>" key — used inline
// inside text rows (discard/wait lists) where a DOM element would be
// awkward to splice into a template string. Reuses the same tsvg() renderer
// as the in-game hand/discard tiles, just at a smaller fixed size.
function miniTileHTML(k,w=20,h=28,extraClass){
  // Routed through mkEl (not a bare tsvg() string) specifically for its
  // '.tile.tmd' wrapper — that's what supplies the ivory tile-face
  // background/gold border every other tile in the game has. A raw tsvg()
  // string here previously left these mini tiles as bare glyphs floating
  // on the modal's dark background, with no tile shape behind them at all.
  const el=mkEl(keyToTile(k),'tmd',w,h);
  if(extraClass) el.classList.add(extraClass);
  return `<span class="advice-mini-tile">${el.outerHTML}</span>`;
}
// ── Jargon glossary ("?" popups for beginner terms inside the Help panel) ──
// General mahjong vocabulary that isn't a named yaku (yaku already have
// their own card in YAKU_REFERENCE above) — id -> {term, jp, desc}. jt()
// wraps a piece of already-safe HTML in a clickable span; jargonizeText()
// auto-wraps every whole-word occurrence of these terms inside a block of
// plain (already-escHtml'd) prose, e.g. the server-generated tip strings.
// Clicking either opens #jargon-popup (showJargonPopup/positionJargonPopup
// below), anchored the same way #player-popover anchors to a clicked
// nameplate.
const JARGON_GLOSSARY={
  shanten:{term:'Shanten',jp:'向聴',desc:'How many tile swaps (discard + draw) your hand is away from tenpai. 0-shanten means you\'re already tenpai.'},
  tenpai:{term:'Tenpai',jp:'聴牌',desc:'One tile away from completing your hand — you\'re just waiting to draw or call the tile that finishes it.'},
  furiten:{term:'Furiten',jp:'振聴',desc:'You can\'t win by ron on ANY of your waits right now — either one of them is already sitting in your own discard pile, or you passed on a ron this go-around. Winning by tsumo (self-draw) is still fine.'},
  riichi:{term:'Riichi',jp:'立直',desc:'Locking in an already-tenpai closed hand: you must discard whatever you draw from now on, but it guarantees a yaku and a shot at ura dora.'},
  dora:{term:'Dora',jp:'ドラ',desc:'A bonus tile revealed each hand — every copy you hold adds +1 han to your score. Dora alone can\'t win a hand; you still need a real yaku.'},
  uradora:{term:'Ura Dora',jp:'裏ドラ',desc:'Extra dora indicators revealed only if you win while in riichi — nobody, including you, sees them until then.'},
  kita:{term:'Kita',jp:'北',desc:'Sanma only: set aside a North tile you\'re holding for an automatic +1 han bonus, then draw a replacement immediately.'},
  han:{term:'Han',jp:'翻',desc:'The "value" score of a hand — yaku, dora, and other bonuses each add han. More han (or a higher-tier yaku) means more points.'},
  fu:{term:'Fu',jp:'符',desc:'The "base points" of a hand — built from your groups, wait shape, and pair — combined with han to work out the final score.'},
  yaku:{term:'Yaku',jp:'役',desc:'A named hand pattern (Riichi, Tanyao, Toitoi, …). You need at least one to legally win — a complete-looking hand with no yaku can\'t be declared.'},
  tsumo:{term:'Tsumo',jp:'自摸',desc:'Winning by drawing the winning tile yourself, instead of off someone else\'s discard.'},
  ron:{term:'Ron',jp:'ロン',desc:'Winning off a tile another player just discarded.'},
  pon:{term:'Pon',jp:'ポン',desc:'Calling a discard to complete a triplet using two matching tiles from your own hand. Opens your hand.'},
  chi:{term:'Chi',jp:'チー',desc:'Calling a discard from the player on your left to complete a sequence of three consecutive numbers. Opens your hand.'},
  kan:{term:'Kan',jp:'カン',desc:'Declaring four of a kind — called or concealed. Reveals a new dora indicator and gives a bonus draw.'},
  dealingin:{term:'Dealing In',desc:'Discarding the exact tile another player was waiting on and handing them the win (also called "feeding" a hand).'},
  wall:{term:'Wall',jp:'山',desc:'The face-down stack of tiles players draw from each turn. Once it runs out, the round ends in a draw.'},
  mangan:{term:'Mangan',jp:'満貫',desc:'A fixed high-value score tier (5 han, or fu high enough to cap out) — worth a flat amount regardless of the exact fu.'},
  haneman:{term:'Haneman',jp:'跳満',desc:'The score tier above Mangan (6-7 han) — 1.5x a Mangan.'},
  baiman:{term:'Baiman',jp:'倍満',desc:'The score tier above Haneman (8-10 han) — double a Mangan.'},
  sanbaiman:{term:'Sanbaiman',jp:'三倍満',desc:'The score tier above Baiman (11-12 han) — triple a Mangan.'},
  yakuman:{term:'Yakuman',jp:'役満',desc:'The highest score tier — either 13+ han, or one of a handful of named hands (like Kokushi Musou) that score this regardless of han.'},
  wait:{term:'Wait',jp:'待ち',desc:'The tile (or tiles) that would complete your hand once you\'re tenpai — what you\'re "waiting" to draw or call.'},
  // The three number suits — hooked up via tileKeyLabelHtml (wherever a
  // tile like "3 Man" is shown) rather than the blind auto-linker below,
  // same reasoning as "wait": these are common enough English words
  // ("pin", "man") that scanning arbitrary prose for them would risk false
  // matches having nothing to do with tiles.
  man:{term:'Man',jp:'萬',desc:'One of the three number suits (1-9), sometimes called "characters" — each tile shows a numeral over 萬.'},
  pin:{term:'Pin',jp:'筒',desc:'One of the three number suits (1-9), sometimes called "circles" or "dots" — each tile shows that many circles.'},
  sou:{term:'Sou',jp:'索',desc:'One of the three number suits (1-9), sometimes called "bamboo" — the 1 tile is drawn as a bird instead of a bamboo stick.'},
};
// A handful of yaku shown in the advice panel share one YAKU_REFERENCE card
// (every dragon/seat/round-wind triplet is filed there as just "Yakuhai") —
// this maps those specific names to the card that actually explains them.
const JARGON_YAKU_ALIAS={Haku:'Yakuhai',Hatsu:'Yakuhai',Chun:'Yakuhai','Seat Wind':'Yakuhai','Round Wind':'Yakuhai'};
function jargonYakuEntry(name){
  return YAKU_REFERENCE.find(y=>y.name===name)||YAKU_REFERENCE.find(y=>y.name===JARGON_YAKU_ALIAS[name])||null;
}
// Wraps already-safe HTML in a clickable jargon span for glossary id `id`.
function jt(id,html){
  return `<span class="jargon-term" data-jargon="g:${id}" tabindex="0" role="button">${html}</span>`;
}
// Same, but for a yaku name — looked up in YAKU_REFERENCE/its alias map
// instead of JARGON_GLOSSARY. Falls back to plain escaped text (or an
// unlinked pill, when asPill) if the name isn't recognized, so a popup is
// never offered for nothing. `asPill` merges in .yc's pill styling for use
// among the yaku badges elsewhere in this panel.
function jtYaku(name,asPill){
  const label=escHtml(name);
  if(!jargonYakuEntry(name)) return asPill?`<span class="yc">${label}</span>`:label;
  const cls=asPill?'yc jargon-term':'jargon-term';
  return `<span class="${cls}" data-jargon="y:${escHtml(name)}" tabindex="0" role="button">${label}</span>`;
}
// Auto-links every whole-word occurrence of a JARGON_GLOSSARY term (or one
// of its multi-word spoken forms, e.g. "dealing in") inside a block of
// already-escaped plain prose — server-generated tips and discard/call
// reasons. NOT run over player names or tile-key labels, which are left
// alone (or wrapped individually via jt/jtYaku) at each call site instead.
// man/pin/sou/wait are deliberately left out — see their comment in
// JARGON_GLOSSARY above (too common a word to safely blind-scan for).
const _JARGON_NO_AUTOLINK=new Set(['man','pin','sou','wait']);
const _JARGON_AUTOLINK=Object.entries(JARGON_GLOSSARY)
  .filter(([id])=>!_JARGON_NO_AUTOLINK.has(id))
  .flatMap(([id,g])=>{
    const extraWords={dealingin:['dealing in'],uradora:['ura dora']};
    return (extraWords[id]||[g.term]).map(w=>({id,w}));
  })
  .sort((a,b)=>b.w.length-a.w.length); // longest phrase first, so "ura dora" wins over a bare "dora"
const _JARGON_RE=new RegExp('\\b('+_JARGON_AUTOLINK.map(x=>x.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
function jargonizeText(escapedText){
  return escapedText.replace(_JARGON_RE,match=>{
    const hit=_JARGON_AUTOLINK.find(x=>x.w.toLowerCase()===match.toLowerCase());
    return hit?jt(hit.id,match):match;
  });
}
// A win-tier label from mahjong.js's handLabel() — either "Mangan 満貫" (etc.)
// or, below Mangan, a plain "3 Han". The whole label becomes one clickable
// term when its first word is a recognized score tier; otherwise it falls
// back to the generic autolinker (which still catches "Han").
function jtHandLabel(label){
  const firstWord=(label.split(' ')[0]||'').toLowerCase();
  return JARGON_GLOSSARY[firstWord]?jt(firstWord,escHtml(label)):jargonizeText(escHtml(label));
}

let jargonPopupAnchor=null;
function showJargonPopup(anchorEl){
  const id=anchorEl.dataset.jargon;
  if(!id) return;
  let entry=null;
  if(id.startsWith('g:')) entry=JARGON_GLOSSARY[id.slice(2)]||null;
  else if(id.startsWith('y:')){
    const y=jargonYakuEntry(id.slice(2));
    if(y) entry={term:id.slice(2),jp:y.jp,desc:y.desc};
  }
  if(!entry) return;
  $('jargon-popup-term').textContent=entry.term;
  $('jargon-popup-jp').textContent=entry.jp||'';
  $('jargon-popup-desc').textContent=entry.desc;
  jargonPopupAnchor=anchorEl;
  positionJargonPopup(anchorEl);
  $('jargon-popup').style.display='';
}
function closeJargonPopup(){
  _jargonCancelHide();
  jargonPopupAnchor=null;
  const pop=$('jargon-popup'); if(pop) pop.style.display='none';
}
// Anchor-below/flip-above/clamp-to-viewport, same approach as
// positionPlayerPopover — the clicked word can be anywhere inside the
// (scrollable) advice panel, so this re-measures every time.
function positionJargonPopup(anchorEl){
  const pop=$('jargon-popup');
  const r=anchorEl.getBoundingClientRect();
  pop.style.display=''; // must be visible to measure its own size below
  const pw=pop.offsetWidth||220, ph=pop.offsetHeight||100;
  const margin=8;
  let left=r.left+r.width/2-pw/2;
  let top=r.bottom+8;
  left=Math.max(margin,Math.min(left,window.innerWidth-pw-margin));
  if(top+ph>window.innerHeight-margin) top=r.top-ph-8; // flip above if it'd overflow the bottom
  top=Math.max(margin,top);
  pop.style.left=left+'px';
  pop.style.top=top+'px';
}
// Hover (mouse) / focus (keyboard) is the primary way to see a definition —
// it should appear the instant the pointer lands on the word and vanish the
// instant it leaves, like a tooltip, with no click needed. A short grace
// timer on the way out is what lets the pointer cross the small gap between
// the word and the popup below/above it (or coast between two adjacent
// jargon words) without a flicker-close in between; entering either the new
// word or the popup itself cancels it. Click is kept too — on mobile there's
// no hover at all, but a tap already produces a synthetic mouseover in every
// mainstream mobile browser, so this doubles as a tap-to-open target with no
// double-firing risk (re-anchoring an already-open popup for the same word
// is a no-op).
let _jargonHideTimer=null;
function _jargonCancelHide(){
  if(_jargonHideTimer){ clearTimeout(_jargonHideTimer); _jargonHideTimer=null; }
}
function _jargonScheduleHide(){
  _jargonCancelHide();
  _jargonHideTimer=setTimeout(()=>{ _jargonHideTimer=null; closeJargonPopup(); },200);
}
// mouseover/mouseout (not mouseenter/mouseleave) specifically so this can be
// delegated from document — .jargon-term spans are recreated on every
// renderAdvice(), so a listener attached to the spans themselves would need
// re-attaching every render.
document.addEventListener('mouseover',e=>{
  const term=e.target.closest('.jargon-term');
  if(term){ _jargonCancelHide(); showJargonPopup(term); }
});
document.addEventListener('mouseout',e=>{
  const term=e.target.closest('.jargon-term');
  if(term&&!term.contains(e.relatedTarget)) _jargonScheduleHide();
});
document.addEventListener('focusin',e=>{
  if(e.target.classList?.contains('jargon-term')){ _jargonCancelHide(); showJargonPopup(e.target); }
});
document.addEventListener('focusout',e=>{
  if(e.target.classList?.contains('jargon-term')) _jargonScheduleHide();
});
// A single static element (unlike the terms above), so plain enter/leave —
// no delegation needed, and this is what actually lets the pointer travel
// from a word into the popup without it closing underneath the cursor.
$('jargon-popup')?.addEventListener('mouseenter',_jargonCancelHide);
$('jargon-popup')?.addEventListener('mouseleave',_jargonScheduleHide);
// Click (see mobile note above) and Escape both still work as an explicit
// override: click anywhere outside the popup/a term closes it right away
// (no grace timer — the pointer isn't "in transit" to anywhere), Escape
// closes it regardless of how it was opened.
document.addEventListener('click',e=>{
  const term=e.target.closest('.jargon-term');
  if(term){ _jargonCancelHide(); showJargonPopup(term); return; }
  if(!jargonPopupAnchor) return;
  if(e.target.closest('#jargon-popup')) return;
  closeJargonPopup();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&jargonPopupAnchor) closeJargonPopup();
});

function renderAdvice(m){
  closeJargonPopup(); // the panel is about to be torn down and rebuilt — don't leave a popup anchored to a span that's about to vanish
  const parts=[];
  const doraTxt=m.doraCount>0?` You're holding ${m.doraCount} ${jt('dora','dora')}.`:'';
  parts.push(`<div class="about-section-title">${jt('shanten','Shanten')}</div><div class="about-body">${
    (m.isTenpai?`You're in ${jt('tenpai','tenpai')} — one tile away from a winning hand!`:`You're ${m.shanten} tile${m.shanten===1?'':'s'} away from ${jt('tenpai','tenpai')}.`)
  }${doraTxt}</div>`);

  // Beginner traps/opportunities — surfaced right under the shanten line,
  // above the shape-specific sections below, since these matter regardless
  // of whether the hand is even close to tenpai.
  if(m.furiten){
    parts.push(`<div class="advice-row advice-row-bad">⚠ You're in ${jt('furiten','furiten')} — you can't win by ${jt('ron','ron')} right now (${jt('tsumo','tsumo')} only) until it clears.</div>`);
  }
  if(m.wallLowTip){
    parts.push(`<div class="advice-row advice-row-warn">⏳ ${jargonizeText(escHtml(m.wallLowTip))}</div>`);
  }
  if(m.kitaTip){
    parts.push(`<div class="advice-row advice-row-best">🀄 ${jargonizeText(escHtml(m.kitaTip))}</div>`);
  }
  if(m.riichiTip){
    parts.push(`<div class="advice-row advice-row-best">${jargonizeText(escHtml(m.riichiTip))}</div>`);
  }
  if(m.dangerTip){
    const oppList=m.dangerTip.opponents.join(', ');
    const safeTxt=m.dangerTip.safeKeys.length
      ? `Safe tiles in your hand right now: ${m.dangerTip.safeKeys.map(tileKeyLabelHtml).join(', ')}.`
      : `None of your current tiles are confirmed safe against them yet.`;
    parts.push(`<div class="advice-row advice-row-warn">🛡 ${escHtml(oppList)} ${m.dangerTip.opponents.length===1?'is':'are'} in ${jt('riichi','riichi')} — pushing risks ${jt('dealingin','dealing in')}. ${safeTxt}</div>`);
  }

  if(m.discards&&m.discards.length){
    const top=m.discards[0];
    const rows=m.discards.map((d,i)=>{
      const waitTxt=d.shanten===0?` — ${jt('wait','waits')} on ${d.waitTiles.map(tileKeyLabelHtml).join(', ')||'nothing yet'} (${d.waitCount} tile type${d.waitCount===1?'':'s'})`:'';
      // Flags when THIS specific discard would give up a yaku another
      // candidate wouldn't (e.g. breaking a dragon pair you were holding
      // toward Yakuhai) — efficiency (shanten/waits) alone stays silent
      // about that trade-off otherwise.
      const lostTxt=d.lostYaku&&d.lostYaku.length
        ? `<div class="advice-lost-yaku">⚠ Gives up potential: ${d.lostYaku.map(y=>jtYaku(y)).join(', ')}</div>` : '';
      return `<div class="advice-row${i===0?' advice-row-best':''}">${tileKeyLabelHtml(d.key)}${i===0?' (best)':''} → ${d.shanten===0?jt('tenpai','tenpai'):d.shanten+'-away'}${waitTxt}${lostTxt}</div>`;
    }).join('');
    parts.push(`<div class="about-section"><div class="about-section-title">Suggested Discard</div><div class="about-body">Discard <b>${tileKeyLabelHtml(top.key)}</b> — it keeps your hand closest to ${jt('tenpai','tenpai')}.</div><div class="advice-list">${rows}</div></div>`);
  }

  if(m.callAdvice&&m.callAdvice.length){
    const rows=m.callAdvice.map(c=>{
      // Three mutually exclusive outcomes for "what would calling lead
      // to": already-tenpai-with-a-yaku (show what you could win with),
      // already-tenpai-but-NO-yaku (the classic open-hand trap — reaching
      // tenpai means nothing if there's nothing to declare a win on), or
      // not tenpai yet (show the same composition hints the main
      // Potential Yaku section uses, just for the post-call hand).
      let extra='';
      if(c.noYakuWarning){
        extra=`<div class="advice-call-warning">⚠ Reaches ${jt('tenpai','tenpai')}, but with no ${jt('yaku','yaku')} — you wouldn\'t be able to win on it as-is.</div>`;
      } else if(c.yaku&&c.yaku.length){
        const pills=c.yaku.map(y=>jtYaku(y,true)).join('');
        extra=`<div class="advice-call-yaku">Could win with: ${pills}</div>`;
      } else if(c.potential&&c.potential.length){
        const hints=c.potential.map(p=>`<div class="advice-call-potential-item">${jtYaku(p.name)} <span class="yj">${escHtml(p.jp)}</span> — ${jargonizeText(escHtml(p.hint))}</div>`).join('');
        extra=`<div class="advice-call-potential">${hints}</div>`;
      }
      const typeId=c.type.toLowerCase();
      const typeLabel=JARGON_GLOSSARY[typeId]?jt(typeId,escHtml(c.type.toUpperCase())):escHtml(c.type.toUpperCase());
      return `<div class="advice-row${c.recommend?' advice-row-best':' advice-row-bad'}">${c.recommend?'✓':'✗'} ${typeLabel} — ${jargonizeText(escHtml(c.reason))}${extra}</div>`;
    }).join('');
    parts.push(`<div class="about-section"><div class="about-section-title">Should You Call?</div><div class="advice-list">${rows}</div></div>`);
  }

  if(m.waits&&m.waits.length){
    const rows=m.waits.map(w=>{
      const yakuPills=w.yaku.map(y=>jtYaku(y,true)).join('');
      return `<div class="advice-wait"><div class="advice-wait-tile">${tileKeyLabelHtml(w.tile)}</div><div class="advice-wait-score">${w.han} ${jt('han','Han')}${w.fu?', '+w.fu+' '+jt('fu','Fu'):''} · ${jtHandLabel(w.label)} · ${w.points.toLocaleString()} pts</div><div class="advice-wait-yaku">${yakuPills}</div></div>`;
    }).join('');
    parts.push(`<div class="about-section"><div class="about-section-title">${jt('wait','Waits')} &amp; Potential Score</div>${rows}</div>`);
  } else if(m.potential&&m.potential.length){
    const rows=m.potential.map(p=>`<div class="advice-row">${jtYaku(p.name)} <span class="yj">${escHtml(p.jp)}</span> — ${jargonizeText(escHtml(p.hint))}</div>`).join('');
    parts.push(`<div class="about-section"><div class="about-section-title">Potential Yaku</div><div class="advice-list">${rows}</div></div>`);
  }

  $('advice-body').innerHTML=parts.join('');
  positionAdvicePanel();
}

// Sanma/yonma leaderboards are scored on different scales (see
// server/stats.js) so this re-fetches rather than filtering client-side —
// there's no combined dataset to filter from, each variant is its own
// query server-side. Sort selection (currentLeaderboardSort) carries over
// across a variant switch — no reason picking e.g. "Yakuman" should reset
// just because you also swapped from yonma to sanma.
function toggleLeaderboardVariant(variant){
  if(variant===currentLeaderboardVariant) return;
  currentLeaderboardVariant=variant;
  $('btn-rank-yonma').classList.toggle('active',variant==='yonma');
  $('btn-rank-sanma').classList.toggle('active',variant==='sanma');
  fetchLeaderboard();
}

// Switches which stat the board is ranked by (see rank-sort-tabs in
// index.html) — mirrors toggleLeaderboardVariant above, just for the other
// axis (stat instead of player-count).
function setLeaderboardSort(sortBy){
  if(sortBy===currentLeaderboardSort) return;
  currentLeaderboardSort=sortBy;
  document.querySelectorAll('#rank-sort-tabs .rank-sort-tab').forEach(btn=>{
    btn.classList.toggle('active',btn.dataset.sort===sortBy);
  });
  updateRankSortHeader(sortBy);
  fetchLeaderboard();
}

function renderLeaderboard(m){
  // Guards against a stale response landing after the user already
  // switched tabs again (multiple requests in flight, an older one
  // resolving after a newer one) — server echoes back which variant, sort,
  // AND period this response is for (see the get_leaderboard/
  // get_period_leaderboard handlers in index.js), so any one of them
  // having since moved on discards it. get_leaderboard's own 'leaderboard'
  // response has no `period` field at all (it's always All Time), hence
  // the `||'all'` — matches currentLeaderboardPeriod's own default.
  if(m.variant&&m.variant!==currentLeaderboardVariant) return;
  if(m.sortBy&&m.sortBy!==currentLeaderboardSort) return;
  if((m.period||'all')!==currentLeaderboardPeriod) return;
  const body=$('rankings-body');
  const entries=m.entries||[];
  const periodLabel=currentLeaderboardPeriod==='week'?'this week':currentLeaderboardPeriod==='month'?'this month':null;
  if(!entries.length){
    // avgPlacement and dealInRate rows are filtered server-side below a
    // minimum games/hands count (see stats.js) — an empty list there
    // almost always means that threshold, not literally zero games
    // played, so says so specifically rather than the generic "no games
    // recorded" message. The same threshold applies within Weekly/Monthly
    // too (see getPeriodLeaderboard) — a harder bar to clear in just a
    // week, but not called out differently here; the message already
    // explains the real reason either way.
    if(currentLeaderboardSort==='avgPlacement'){
      body.innerHTML=`<p>Nobody's played enough games${periodLabel?' '+periodLabel:''} yet (5+ needed) for an average placement ranking.</p>`;
    }else if(currentLeaderboardSort==='dealInRate'){
      body.innerHTML=`<p>Nobody's played enough hands${periodLabel?' '+periodLabel:''} yet (5+ needed) for a deal-in rate ranking.</p>`;
    }else if(periodLabel){
      body.innerHTML=`<p>No games recorded ${periodLabel} yet. Play a full match to appear on the board.</p>`;
    }else{
      body.innerHTML=`<p>No games recorded yet. Play a full match to appear on the board.</p>`;
    }
    return;
  }
  const myName=$('iname').value.trim()||'Player';
  const rows=entries.map((e,i)=>{
    const mine=e.name===myName;
    return `<div class="sp-row${mine?' sp-row-mine':''}" data-player-name="${escHtml(e.name)}">
      <span class="sp-label sp-label-clickable" onclick="openPlayerCard(this)">#${i+1} ${escHtml(e.name)}</span>
      <span>${formatRankingPrimary(e,currentLeaderboardSort)}</span>
    </div>`;
  }).join('');
  body.innerHTML=rows;
}

// The one figure a leaderboard row (or a player card — see
// openPlayerCard/renderPlayerCard below) is actually ranked by, formatted
// to match whichever sort tab is active — shared so both places always
// read identically for the same sort. `e`/entry is a getLeaderboard() row
// shape ({gamesWon, avgPlacement, bestScore, bestHan, handsWon,
// yakumanCount, dealInRate, totalFinalScore, ...} — see server/stats.js).
function formatRankingPrimary(e,sortBy){
  switch(sortBy){
    case 'gamesWon': return `${e.gamesWon} wins`;
    case 'avgPlacement': return `${e.avgPlacement.toFixed(2)} avg place`;
    case 'bestScore': return `${e.bestScore.toLocaleString()} pts (best hand)`;
    case 'bestHan': return `${e.bestHan} han (best)`;
    case 'handsWon': return `${e.handsWon} hands won`;
    case 'yakumanCount': return `${e.yakumanCount} yakuman`;
    case 'dealInRate': return `${e.dealInRate.toFixed(1)}% deal-in`;
    case 'bestWinStreak': return `${e.bestWinStreak} game streak`;
    default: return `${e.totalFinalScore.toLocaleString()} pts`;
  }
}

// Clicking a name in Rankings opens a separate modal (#player-card-modal,
// stacked on top of Rankings — see its own comment in index.html) showing
// ONLY that one player's nameplate + a SUMMARY of their rank in every
// ranking category, both variants — not their whole detailed stats
// history, but also not just whichever one sort tab happened to be active,
// so it answers "how do they rank overall" without clicking through each
// tab (see renderPlayerCard). Tracks the currently-requested name so a
// slow response can't clobber a LATER click's result if the player clicks
// a second name (or closes the modal) before the first response arrives.
// pendingPlayerCardKind tells the 'player_stats' handler in onMsg which UI
// asked for it ('modal' for Rankings' full card, 'popover' for the in-game
// nameplate glance below) — both share the one get_player_stats round trip
// and message type, so this is the only way the response knows which
// renderer to hand off to.
let pendingPlayerCardName=null;
let pendingPlayerCardKind=null;
// This connection's own unlocked profile id (the 16-digit friend ID),
// received in the 'profile_unlocked' message. null for Guest. Shown in the
// Friends panel and used to suppress the in-game ＋ on your own nameplate.
let myProfileId=null;
// Ids the client currently believes are friends — repopulated from every
// 'friends' message. Only used to hide the popover ＋ for known friends; the
// server still validates every request regardless.
let friendIdSet=new Set();
function openPlayerCard(labelEl){
  const row=labelEl.closest('.sp-row');
  openPlayerCardByName(row.dataset.playerName);
}

function openPlayerCardByName(name){
  pendingPlayerCardName=name;
  pendingPlayerCardKind='modal';
  $('player-card-head').innerHTML='';
  $('player-card-body').innerHTML=`<p class="player-card-loading">Loading…</p>`;
  $('player-card-modal').classList.add('visible');
  $('player-card-backdrop').classList.add('visible');
  wss({type:'get_player_stats',name});
}

function closePlayerCard(){
  if(pendingPlayerCardKind==='modal') pendingPlayerCardName=null;
  $('player-card-modal').classList.remove('visible');
  $('player-card-backdrop').classList.remove('visible');
}

// In-game nameplate click (see the onclick on #npb/#npt/#npl/#npr in
// index.html) — a small popover anchored next to the nameplate, deliberately
// NOT the Rankings player-card modal above: that one has a full-screen
// backdrop, which mid-hand would block the board the player is actively
// reading. posId is the seat's DOM suffix ('b'/'t'/'l'/'r'), used to look up
// the name/bot-status startGame stashed in inGameSeatInfo. Bots have no
// profile/stats to show (get_player_stats would just come back all zeroes
// for whatever id their display name happens to hash to), so their
// nameplate is a no-op rather than opening a popover that reads "0 games
// played" for something that was never a real player. Clicking the SAME
// nameplate again toggles the popover closed instead of re-requesting.
let inGameSeatInfo={};
// Last-clicked nameplate element — kept so renderPlayerPopover can
// re-measure/reposition once real content replaces the "Loading…"
// placeholder (its height changes, so the initial position can go stale).
let popoverAnchorEl=null;
// The clicked opponent's stable profile id (from room.js's _seatInfo
// friendId), for the popover's ＋ Add Friend button. null for bots/guests.
let popoverFriendId=null;
// True between tapping the popover's ＋ Add Friend (confirm) and its
// friend_request_result landing — so that result updates the button text
// in place instead of firing the generic toast/modal-error handling.
let popoverRequestPending=false;
function openPlayerCardInGame(posId,anchorEl){
  const info=inGameSeatInfo[posId];
  if(!info||info.isBot||!info.name) return;
  const pop=$('player-popover');
  if(pop.style.display!=='none'&&pendingPlayerCardName===info.name&&pendingPlayerCardKind==='popover'){
    closePlayerPopover();
    return;
  }
  pendingPlayerCardName=info.name;
  pendingPlayerCardKind='popover';
  popoverAnchorEl=anchorEl;
  popoverFriendId=info.friendId||null;
  positionPlayerPopover(anchorEl);
  $('pp-nameplate').innerHTML='';
  $('pp-stats').innerHTML=`<p class="player-card-loading">Loading…</p>`;
  resetPopoverAddFriend();
  pop.style.display='';
  wss({type:'get_player_stats',name:info.name});
}

function closePlayerPopover(){
  if(pendingPlayerCardKind==='popover') pendingPlayerCardName=null;
  pendingPlayerCardKind=null;
  popoverAnchorEl=null;
  popoverFriendId=null;
  resetPopoverAddFriend();
  $('player-popover').style.display='none';
}

// Back to the un-armed "＋ Add Friend" state — hidden, enabled, first tap.
function resetPopoverAddFriend(){
  popoverRequestPending=false;
  const af=$('pp-addfriend');
  if(af){ af.style.display='none'; af.disabled=false; af.dataset.armed='0'; af.textContent='＋ Add Friend'; }
}

// The popover's ＋ Add Friend button — a two-tap control, no separate
// dialog: first tap arms it ("Tap again to confirm"), second tap sends the
// request and the button itself becomes the status line ("Friend request
// sent", or whatever friend_request_result reports — see onMsg).
function addFriendFromPopover(){
  const btn=$('pp-addfriend');
  if(!btn||!popoverFriendId) return;
  if(btn.dataset.armed!=='1'){
    btn.dataset.armed='1';
    btn.textContent='Tap again to confirm';
    return;
  }
  btn.dataset.armed='0';
  btn.disabled=true;
  btn.textContent='Friend request sent';
  popoverRequestPending=true;
  wss({type:'send_friend_request',toId:popoverFriendId});
}

// Anchors the popover just below-and-centered on whichever nameplate was
// clicked, clamped to stay fully on-screen (an opponent nameplate near a
// screen edge would otherwise push the popover half off it). Uses
// position:fixed + getBoundingClientRect (viewport coordinates) rather than
// the anchor's offsetParent, since nameplates sit inside the felt's
// rotated/translated ancestors (see .np-wrap-t/l/r) — an offset-based
// position would inherit that rotation instead of just placing a small
// upright card near the click.
function positionPlayerPopover(anchorEl){
  const pop=$('player-popover');
  const r=anchorEl.getBoundingClientRect();
  pop.style.display=''; // must be visible to measure its own size below
  const pw=pop.offsetWidth||220, ph=pop.offsetHeight||120;
  let left=r.left+r.width/2-pw/2;
  let top=r.bottom+8;
  const margin=8;
  left=Math.max(margin,Math.min(left,window.innerWidth-pw-margin));
  if(top+ph>window.innerHeight-margin) top=r.top-ph-8; // flip above if it'd overflow the bottom
  top=Math.max(margin,top);
  pop.style.left=left+'px';
  pop.style.top=top+'px';
}

// Dismiss on any click outside the popover itself and outside every
// nameplate (nameplates handle their own open/toggle-close via
// openPlayerCardInGame — excluding them here stops this same click from
// immediately closing what that just opened) or on Escape.
document.addEventListener('click',e=>{
  if(pendingPlayerCardKind!=='popover') return;
  if(e.target.closest('#player-popover')||e.target.closest('.np')) return;
  closePlayerPopover();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pendingPlayerCardKind==='popover') closePlayerPopover();
});

// Combined-across-both-variants glance (see the `combined` field in
// server/index.js's 'get_player_stats' handler) — deliberately just these
// three numbers plus the nameplate, no Sanma/Yonma split and no ranking
// categories, unlike renderPlayerCard's full modal. m.name is checked
// against pendingPlayerCardName the same way renderPlayerCard does, so a
// slow response can't clobber a later click (or paint into a popover the
// player already dismissed).
function renderPlayerPopover(m){
  if(m.name!==pendingPlayerCardName||pendingPlayerCardKind!=='popover') return;
  const tierCls=nameplateTierClass(m.wins||0);
  $('pp-nameplate').innerHTML=`
    <div class="up-nameplate player-card-nameplate${tierCls?' '+tierCls:''}">
      <span class="pnp-icon">${iconSvg(m.icon)}</span>
      <span class="pnp-info">
        <span class="pnp-name">${escHtml(m.name)}</span>
        <span class="pnp-title">${escHtml(m.title||'Beginner')}</span>
      </span>
    </div>`;
  const c=m.combined||{gamesPlayed:0,gamesWon:0,dealInRate:null,bestHan:0,currentWinStreak:0};
  const dealIn=c.dealInRate!=null?`${c.dealInRate.toFixed(1)}%`:'—';
  const bestHan=c.bestHan>0?`${c.bestHan} han`:'—';
  $('pp-stats').innerHTML=`
    <div class="sp-row"><span class="sp-label">Win Streak</span><span>${c.currentWinStreak||0}</span></div>
    <div class="sp-row"><span class="sp-label">Games Played</span><span>${c.gamesPlayed}</span></div>
    <div class="sp-row"><span class="sp-label">Games Won</span><span>${c.gamesWon}</span></div>
    <div class="sp-row"><span class="sp-label">Deal-In Rate</span><span>${dealIn}</span></div>
    <div class="sp-row"><span class="sp-label">Best Han</span><span>${bestHan}</span></div>
  `;
  // ＋ Add Friend — only for a real opponent id you're not already friends
  // with, and only when you're playing as a profile yourself. Shown fresh
  // (un-armed) each time the popover opens.
  const af=$('pp-addfriend');
  if(af){
    const show=popoverFriendId&&myProfileId&&popoverFriendId!==myProfileId&&!friendIdSet.has(popoverFriendId);
    if(show&&!popoverRequestPending){
      af.style.display='';af.disabled=false;af.dataset.armed='0';af.textContent='＋ Add Friend';
    } else if(!show){
      af.style.display='none';
    }
  }
  if(popoverAnchorEl) positionPlayerPopover(popoverAnchorEl);
}

// Renders one variant's worth of category rows (see server's `summarize`
// in the get_player_stats handler) — one row per ranking category this
// player currently qualifies for; categories they're not ranked in yet
// (below a minimum-sample gate — see stats.js) are skipped rather than
// shown as a blank/broken row. `list` is empty of qualifying entries when
// this player has no ranked games at all in this variant.
function renderRankSummary(list){
  const rows=list.filter(r=>r.entry).map(r=>
    `<div class="sp-row"><span class="sp-label">${escHtml(RANK_SORT_LABELS[r.sortBy]||'Points')}</span><span>#${r.rank} · ${formatRankingPrimary(r.entry,r.sortBy)}</span></div>`
  ).join('');
  return rows||`<p>Not ranked yet — not enough games/hands recorded in this mode.</p>`;
}

// Games Played/Wins/Best Hand headline row — unlike renderRankSummary above,
// these are plain lifetime totals (see the headline() helper in
// server/index.js's 'get_player_stats' handler), always shown even for a
// player with too few games to qualify for any ranking category. Best Hand
// shown as "N han (S pts)" when the player has actually won a hand in this
// variant (bestScore>0), otherwise "—" — a bare "0 han" reads as a real
// (terrible) hand rather than "hasn't won one yet".
function renderHeadlineSummary(h){
  const bestHand=h.bestScore>0?`${h.bestHan} han (${h.bestScore.toLocaleString()} pts)`:'—';
  return `
    <div class="sp-row"><span class="sp-label">Games Played</span><span>${h.gamesPlayed}</span></div>
    <div class="sp-row"><span class="sp-label">Wins</span><span>${h.gamesWon}</span></div>
    <div class="sp-row"><span class="sp-label">Best Hand</span><span>${bestHand}</span></div>
  `;
}

// Response handler for openPlayerCard's request — see onMsg's
// 'player_stats' branch. Deliberately a separate message type from 'stats'
// (the current user's OWN stats response), not reused: that handler also
// refreshes the viewer's own unlockedThemes/unlockedTitles/achievements/
// nameplate tier from whatever it's given, which would corrupt all of
// those with some OTHER player's unlocks if this reused it.
function renderPlayerCard(m){
  if(m.name!==pendingPlayerCardName) return; // stale — modal closed or a different name clicked since
  // Tier class (see nameplateTierClass) applied directly here rather than
  // via updateNameplateTier — that function targets the User Profile
  // hub's OWN nameplate specifically, not whichever player is being
  // viewed here. This used to go entirely unset (always reading as the
  // default Bronze tier regardless of the viewed player's real wins) —
  // see server/index.js's 'get_player_stats' handler for where m.wins
  // comes from.
  const tierCls=nameplateTierClass(m.wins||0);
  $('player-card-head').innerHTML=`
    <div class="about-title up-nameplate${tierCls?' '+tierCls:''}">
      <span class="pnp-icon">${iconSvg(m.icon)}</span>
      <span class="pnp-info">
        <span class="pnp-name">${escHtml(m.name)}</span>
        <span class="pnp-title">${escHtml(m.title||'Beginner')}</span>
      </span>
    </div>`;
  $('player-card-body').innerHTML=`
    <div class="about-section-title">三人麻雀 SANMA</div>
    ${renderHeadlineSummary(m.sanmaHeadline)}
    ${renderRankSummary(m.sanma)}
    <div class="about-section" style="margin-top:18px;">
      <div class="about-section-title">四人麻雀 YONMA</div>
      ${renderHeadlineSummary(m.yonmaHeadline)}
      ${renderRankSummary(m.yonma)}
    </div>
  `;
}

// ════════════════════════════════════════════════════════════
// PROFILES — replaces free-typed names: play requires selecting an
// existing profile and unlocking it with its code (see server/index.js's
// unlockedName). Unlocking sets #iname's value/readonly text to the
// confirmed name — every other place in this file that reads
// $('iname').value keeps working unchanged, since it's now just always
// the confirmed profile name instead of freely typed text.
// ════════════════════════════════════════════════════════════
// #lobby-login-card and #lobby-game-card are siblings inside #s-lobby (see
// index.html) — exactly one of the two is ever visible. Log In is the gate:
// nothing shows Quick Match/Room List until either a real login/signup
// succeeds or the player explicitly picks Guest (see onProfileUnlocked/
// continueAsGuestFromLobby below). Which one is currently showing IS the
// state — there's no separate "am I logged in" flag to keep in sync.
function showLobbyLoginCard(){
  $('lobby-game-card').style.display='none';
  $('lobby-login-card').style.display='';
  showLobbyLogin();
}

function showLobbyGameCard(){
  $('lobby-login-card').style.display='none';
  $('lobby-game-card').style.display='';
}

// Show/hide toggle for a password field (see .pw-field/.pw-eye in
// index.html) — swaps the input's type and which of the two eye SVGs is
// visible together, so they can never fall out of sync with each other.
function togglePasswordVisibility(id,btn){
  const input=$(id);
  const showing=input.type==='text';
  input.type=showing?'password':'text';
  btn.querySelector('.eye-on').style.display=showing?'':'none';
  btn.querySelector('.eye-off').style.display=showing?'none':'';
  btn.setAttribute('aria-label',showing?'Show password':'Hide password');
}

// Resets one password field back to hidden text + the closed-eye icon —
// called whenever a form clearing its fields (see showLobbyLogin/
// showLobbySignup below) shouldn't also leave a password sitting visible
// from a previous visit to the card.
function resetPasswordVisibility(id){
  const input=$(id);
  input.type='password';
  // Looked up by class rather than assuming a fixed sibling position — the
  // floating-label markup puts <label> between the input and this button
  // (see .ig-float in index.html), so the button is no longer necessarily
  // input.nextElementSibling.
  const btn=input.parentElement.querySelector('.pw-eye');
  if(btn){
    btn.querySelector('.eye-on').style.display='';
    btn.querySelector('.eye-off').style.display='none';
    btn.setAttribute('aria-label','Show password');
  }
}

// Two sub-states of #lobby-login-card itself (Log In / Sign Up) — swapping
// which fields show under the same card chrome, rather than two separate
// cards, so only the header text and the fields change.

// The card's one "←" button (see .card-header-row in index.html) — steps
// back to Log In first if currently on Sign Up, rather than always
// leaving straight to the start menu; only Log In itself (nothing left to
// step back through inside the card) falls through to backToMenu().
function lobbyLoginBack(){
  if($('lobby-login-fields').style.display==='none') showLobbyLogin();
  else backToMenu();
}

function showLobbyLogin(){
  $('lobby-login-title').textContent='Log In';
  $('lobby-login-fields').style.display='';
  $('lobby-signup-fields').style.display='none';
  $('lobby-identifier').value=''; $('lobby-password').value='';
  $('lobby-remember').checked=false; $('lobby-login-error').textContent='';
  $('choose-profile-modal').classList.remove('visible');
  $('choose-profile-backdrop').classList.remove('visible');
  resetPasswordVisibility('lobby-password');
}

function showLobbySignup(){
  $('lobby-login-title').textContent='Sign Up';
  $('lobby-login-fields').style.display='none';
  $('lobby-signup-fields').style.display='';
  $('lobby-signup-name').value='';
  $('lobby-signup-password').value=''; $('lobby-signup-password2').value='';
  $('lobby-signup-terms').checked=false; $('lobby-signup-error').textContent='';
  resetPasswordVisibility('lobby-signup-password');
  resetPasswordVisibility('lobby-signup-password2');
}

function submitLobbyLogin(){
  const identifier=$('lobby-identifier').value.trim();
  const password=$('lobby-password').value;
  if(!identifier||!password){ $('lobby-login-error').textContent='Please fill in every field.'; return; }
  $('lobby-login-error').textContent='';
  wss({type:'login',identifier,password,remember:$('lobby-remember').checked});
}

// Client-side checks mirror profiles.createProfile's own validation
// (name/password required, password >= 4 chars) so the common mistakes
// never make a round trip — the server re-validates everything regardless
// (see 'signup' in server/index.js), this is purely so the error shows up
// instantly.
function submitLobbySignup(){
  const name=$('lobby-signup-name').value.trim();
  const password=$('lobby-signup-password').value;
  const password2=$('lobby-signup-password2').value;
  const acceptedTerms=$('lobby-signup-terms').checked;
  if(!name||!password){ $('lobby-signup-error').textContent='Please fill in every field.'; return; }
  if(password.length<4){ $('lobby-signup-error').textContent='Password must be at least 4 characters.'; return; }
  if(password!==password2){ $('lobby-signup-error').textContent='Passwords do not match.'; return; }
  if(!acceptedTerms){ $('lobby-signup-error').textContent='You must agree to the Terms of Service and Privacy Policy.'; return; }
  $('lobby-signup-error').textContent='';
  wss({type:'signup',name,password});
}

// Only ever a FAILURE path — success comes back as 'profile_unlocked' (see
// onProfileUnlocked), same as a real login, since a successful signup
// immediately logs the new profile in.
function onSignupResult(m){
  if(!m.ok) $('lobby-signup-error').textContent=m.error||'Could not create account.';
}

function toggleTermsModal(){
  const modal=$('terms-modal');
  const backdrop=$('terms-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}

function togglePrivacyModal(){
  const modal=$('privacy-modal');
  const backdrop=$('privacy-backdrop');
  const open=modal.classList.contains('visible');
  modal.classList.toggle('visible',!open);
  backdrop.classList.toggle('visible',!open);
}

// Populates Developer Settings' Delete Profile dropdown (#dev-delete-select)
// — the Log In card no longer needs a profile list (see showLobbyLoginCard/
// submitLobbyLogin above), so this 'list_profiles' response only has one
// consumer left, requested by toggleDeleteProfileModal.
function renderProfileList(m){
  const profiles=m.profiles||[];
  const del=$('dev-delete-select');
  if(del){
    del.innerHTML=profiles.length
      ? profiles.map(p=>`<option value="${escHtml(p.name)}">${escHtml(p.name)}</option>`).join('')
      : '<option value="">No profiles yet</option>';
  }
  // Choose an Existing Profile window's grid (see #lobby-profile-grid in
  // index.html/toggleChooseProfileModal below) — same 'list_profiles'
  // response, refreshed here alongside the dropdown above whenever either
  // one asked for it; harmless to update even when this grid isn't the
  // one that triggered the request.
  const grid=$('lobby-profile-grid');
  if(grid){
    grid.innerHTML='';
    if(!profiles.length){
      grid.innerHTML='<p style="grid-column:1/-1;text-align:center;color:rgba(245,237,216,.5);">No profiles yet.</p>';
    } else {
      profiles.forEach(p=>{
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='profile-card';
        btn.innerHTML=`${iconSvg(p.icon)}<span class="profile-card-name">${escHtml(p.name)}</span>`;
        btn.onclick=()=>selectLobbyProfileCard(p.name);
        grid.appendChild(btn);
      });
    }
  }
}

// Picking a card just fills #lobby-identifier and closes the grid — from
// here it behaves exactly as if the name had been typed directly, so
// submitLobbyLogin needs no changes at all to support this second way of
// choosing an account.
function selectLobbyProfileCard(name){
  $('lobby-identifier').value=name;
  toggleChooseProfileModal();
  $('lobby-password').focus();
}

// Choose an Existing Profile — its own window (see #choose-profile-modal
// in index.html), same toggle-modal pattern as Create/Delete Profile
// elsewhere in this file. Fetches a fresh 'list_profiles' each time it
// opens (a profile created since this window was last shown should still
// show up without a page reload).
function toggleChooseProfileModal(){
  const modal=$('choose-profile-modal');
  const backdrop=$('choose-profile-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('lobby-profile-grid').innerHTML='<p style="grid-column:1/-1;text-align:center;color:rgba(245,237,216,.5);">Loading…</p>';
  wss({type:'list_profiles'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Clears this device's "stay logged in" state, both the token stored here
// (so ws.onopen's silent auto-login in connect() stops firing) and its
// server-side record (see 'forget_profile' in index.js) — otherwise a
// stale local token would just keep failing the silent unlock forever
// instead of actually being gone.
function forgetRememberedProfile(){
  let storedName=null;
  try{ storedName=localStorage.getItem('mj-remember-name'); }catch(e){}
  if(storedName) wss({type:'forget_profile',name:storedName});
  try{ localStorage.removeItem('mj-remember-name'); localStorage.removeItem('mj-remember-token'); }catch(e){}
}

// Called from onMsg on 'profile_unlocked' — on success, confirms #iname
// (readonly, so it can't be hand-edited back to an unverified name),
// unblocks Find Match, and swaps #lobby-login-card for #lobby-game-card
// (safe to call before #s-lobby is even showing yet — e.g. the silent
// auto-login below, which usually resolves while still on the start
// screen — since it's just which of two already-hidden cards has
// display:none); on failure, shows the error inline in the Log In form
// instead. `m.silent` marks a response to connect()'s automatic
// 'unlock_profile_token' attempt on open (see ws.onopen below) rather than
// a user-driven login submission — so a failure here (stale/revoked token)
// is handled quietly instead of surfacing "Incorrect username or password"
// for something the player never typed.
function onProfileUnlocked(m){
  if(m.ok){
    $('iname').value=m.name;
    $('bfind').disabled=false;
    $('user-icon-btn').style.display='';
    $('online-btn').style.display='';
    // Friend ID + notification state + coin balance come alive with the profile.
    myProfileId=m.id||null;
    friendIdSet=new Set();
    updateNotifBadge(m.unread||0);
    updateCoins(m.coins||0);
    // Fired on either unlock path (real code OR silent token) — the silent
    // one is the normal "opened the game today" case, so don't gate on it.
    // A top-right slide-in toast (see showCoinBonus), same as the
    // achievement-unlock notification. Held until Start is pressed if we're
    // still on the start screen (silent token unlock fires on page load,
    // before the player has done anything) — see enterLobby.
    if(m.gift){
      // Shown once the lobby is up, never over a game (a reconnect mid-game
      // logs in again). The gift pop-up mentions the daily bonus itself.
      pendingGift={coins:m.gift.coins,daily:m.dailyBonus||pendingGift?.daily||0};
      pendingDailyBonus=null;
      for(const [k,id] of [['icons','hinode'],['nameplates','hatsuhi']]) if(!ownedCosmetics[k].includes(id)) ownedCosmetics[k].push(id);
      if(!unlockedTitles.includes('First Sunrise')) unlockedTitles.push('First Sunrise');
    } else if(m.dailyBonus){
      if($('s-start').classList.contains('hidden')) showCoinBonus(m.dailyBonus);
      else pendingDailyBonus=m.dailyBonus;
    }
    // Sync to the profile's own stored icon/title (server-authoritative —
    // see profiles.getIcon/getTitle), not whatever this browser last
    // cached, in case this device previously had a different profile's
    // icon/title cached.
    currentPlayerIcon=m.icon||'default';
    try{ localStorage.setItem('mj-player-icon',currentPlayerIcon); }catch(e){}
    currentPlayerTitle=m.title||'Beginner';
    try{ localStorage.setItem('mj-player-title',currentPlayerTitle); }catch(e){}
    // Same server-authoritative sync as icon/title above, for the nameplate
    // skin (see profiles.getNameplateSkin).
    currentNameplateSkin=m.nameplateSkin||'default';
    try{ localStorage.setItem('mj-nameplate-skin',currentNameplateSkin); }catch(e){}
    // Same for the equipped win/riichi call style (see profiles.getCallStyle).
    currentCallStyle=m.callStyle||'default';
    try{ localStorage.setItem('mj-call-style',currentCallStyle); }catch(e){}
    // Voice theme is server-authoritative for a logged-in profile too now
    // (see profiles.getVoiceTheme) — sync it the same way, so it survives a
    // localStorage wipe / a different browser and can't drift from what the
    // account actually has. renderVoiceThemes repaints the picker highlight
    // (best-effort — it re-heals once the 'stats' message lands with this
    // profile's unlockedThemes).
    if(m.voiceTheme){
      currentVoiceTheme=m.voiceTheme;
      try{ localStorage.setItem('mj-voice-theme',m.voiceTheme); }catch(e){}
      renderVoiceThemes();
    }
    refreshProfileDisplay();
    if(m.token){
      // "Stay logged in" was checked — store the token in place of the
      // code so future visits can auto-unlock via ws.onopen without asking.
      try{ localStorage.setItem('mj-remember-name',m.name); localStorage.setItem('mj-remember-token',m.token); }catch(e){}
    } else if(!m.silent){
      // A real code unlock without "stay logged in" checked — if this
      // device had a token from a previous session, drop it; leaving it
      // would auto-login again next visit despite the box being unchecked.
      forgetRememberedProfile();
    }
    showLobbyGameCard();
    showPendingGift();
    // Refresh stats/theme-lock state for the now-confirmed profile.
    wss({type:'get_stats'});
  } else if(m.silent){
    // Stored token no longer works (revoked, code changed since) — clear
    // it so this doesn't retry forever, and just fall back to the Log In
    // card (already the default — see index.html).
    try{ localStorage.removeItem('mj-remember-name'); localStorage.removeItem('mj-remember-token'); }catch(e){}
  } else {
    $('lobby-login-error').textContent=m.error||'Incorrect username or password';
  }
}

// Explicit "play as Guest" pick — no code prompt, logs in immediately.
// Clears any profile this connection had unlocked server-side too (see
// select_guest in index.js), so switching to Guest after already unlocking
// a real profile actually takes effect on the next join, not just
// cosmetically. Only clears state — deliberately doesn't touch which card
// is showing, since it's shared by two opposite intents (see
// continueAsGuestFromLobby/returnToLoginCard below, which each decide that
// for themselves right after calling this).
function selectGuest(){
  // Explicit switch to Guest is a logout — drop any "stay logged in" token
  // this device was holding so it doesn't silently re-unlock the profile
  // on the next visit.
  forgetRememberedProfile();
  wss({type:'select_guest'});
}

// "Continue as Guest" in the Log In card — the gate is satisfied, move on
// to the game-selection card right away rather than waiting on the
// 'guest_selected' round trip (there's nothing it could fail on).
function continueAsGuestFromLobby(){
  selectGuest();
  showLobbyGameCard();
}

// The Logout link's own confirm gate (see index.html) — reuses the
// generic yes/no modal (uiConfirm) rather than a bespoke one, same as
// removeFriend elsewhere in this file. Guards against a stray/misplaced
// tap logging someone out mid-lobby with no way back except logging in
// again.
function confirmLogout(){
  uiConfirm('Are you sure you want to logout?',returnToLoginCard,'Logout');
}

// The nameplate's "Change" button (see index.html) — logging out back to
// the Log In card, whether the current profile is a real one or Guest.
// Opposite intent from continueAsGuestFromLobby above despite calling the
// same selectGuest(): this one is leaving the game card, not entering it.
function returnToLoginCard(){
  selectGuest();
  showLobbyLoginCard();
}

function onGuestSelected(){
  $('iname').value='Guest';
  $('bfind').disabled=false;
  // No profile to manage (no stats, no persisted icon/title) — same
  // reasoning user-icon-btn stays hidden by default before any profile's
  // unlocked. Deliberately does NOT touch currentPlayerIcon/
  // currentPlayerTitle (unlike the old applyPlayerIcon('default') this
  // used to call) — refreshProfileDisplay's isGuest check shows Guest's
  // fixed icon/blank title regardless of those, and leaving them alone
  // means a real profile's cached icon in localStorage doesn't get
  // clobbered with 'default' just because Guest was picked in between.
  $('user-icon-btn').style.display='none';
  // Guest has no friend graph and no wallet — drop cached state, the unread
  // dot, and the coin display.
  myProfileId=null;
  friendIdSet=new Set();
  updateNotifBadge(0);
  myCoins=0;
  $('coin-count').style.display='none';
  $('online-btn').style.display='none';
  refreshProfileDisplay();
  // Unlike icon/title above, the nameplate's win-tier class (see
  // updateNameplateTier) persists on the DOM element itself, not through a
  // variable refreshProfileDisplay re-reads — so switching to Guest DOES
  // need to explicitly reset it back to Bronze, or a previous real
  // profile's Silver/Gold/Platinum tier would keep showing.
  updateNameplateTier(0);
}

// Hidden entry point for Developer Settings — no link anywhere in normal
// UI; reached only by tapping the About panel's version number 10 times
// within DEV_TAP_WINDOW_MS of each other. A slow, one-tap-every-few-
// minutes sequence doesn't count (almost certainly someone idly clicking,
// not deliberately unlocking this), so the count resets whenever a tap
// lands outside that window. This only keeps the panel out of everyday
// view — every actual capability inside (create profile, etc.) is still
// independently gated server-side by DEV_SECRET, so this taps-to-reveal
// gesture isn't itself a real access control.
const DEV_TAP_TARGET=10, DEV_TAP_WINDOW_MS=1500;
let devTapCount=0, devTapLastTime=0;
function handleVersionTap(){
  const now=Date.now();
  devTapCount=(now-devTapLastTime<=DEV_TAP_WINDOW_MS)?devTapCount+1:1;
  devTapLastTime=now;
  if(devTapCount>=DEV_TAP_TARGET){
    devTapCount=0;
    toggleAbout();
    toggleDevPanel();
  }
}

// Holds the key only after this specific panel-open has verified it —
// reset to null every time toggleDevPanel opens the panel (see below), so
// it's never carried over from a previous open, let alone across a page
// reload. submitCreateProfile/confirmDeleteProfile read this rather than
// the (now gate-only, hidden-post-unlock) #dev-secret field.
let verifiedDevSecret=null;

function toggleDevPanel(){
  const modal=$('devpanel-modal');
  const backdrop=$('devpanel-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  // Always reopen at the gate — the key is required every time the panel
  // is accessed, never remembered from a previous open this session.
  verifiedDevSecret=null;
  $('dev-secret').value='';
  $('devgate-error').textContent='';
  $('devpanel-gate').style.display='';
  $('devpanel-content').style.display='none';
  cancelClearAllHistory();
  $('devclearhistory-error').textContent='';
  $('devclearhistory-error').style.color='';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Create/Delete Profile each get their own window (opened from the
// Developer Settings hub, which closes itself first — see the hub's
// onclick in index.html) rather than expanding inline, so each gets full
// modal space instead of being squeezed into a dropdown.
function toggleCreateProfileModal(){
  const modal=$('create-profile-modal');
  const backdrop=$('create-profile-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('devpanel-error').textContent='';
  $('devpanel-error').style.color='';
  $('dev-newname').value='';
  $('dev-newcode').value='';
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function toggleDeleteProfileModal(){
  const modal=$('delete-profile-modal');
  const backdrop=$('delete-profile-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('devdelete-error').textContent='';
  $('devdelete-error').style.color='';
  $('dev-delete-select').innerHTML='<option>Loading…</option>';
  cancelDeleteProfile();
  wss({type:'list_profiles'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// "← Back" from Create/Delete Profile — returns to the Developer Settings
// hub's list, not the key gate. Deliberately does NOT go through
// toggleDevPanel (that always resets to the gate on open); #devpanel-gate/
// #devpanel-content's display state is exactly as onDevKeyResult left it
// when the key was verified, so just re-showing the modal is enough.
function backToDevPanel(){
  $('create-profile-modal').classList.remove('visible');
  $('create-profile-backdrop').classList.remove('visible');
  $('delete-profile-modal').classList.remove('visible');
  $('delete-profile-backdrop').classList.remove('visible');
  $('feedback-list-modal').classList.remove('visible');
  $('feedback-list-backdrop').classList.remove('visible');
  $('devpanel-modal').classList.add('visible');
  $('devpanel-backdrop').classList.add('visible');
}

function submitDevKey(){
  wss({type:'verify_dev_key',devSecret:$('dev-secret').value});
}

// Called from onMsg on 'dev_key_result'. On success, swaps the gate for
// the hub's list of settings — each setting fetches whatever it needs
// (e.g. Delete Profile's dropdown) only once actually opened, in its own
// toggle function, not here.
function onDevKeyResult(m){
  if(m.ok){
    verifiedDevSecret=$('dev-secret').value;
    $('devpanel-gate').style.display='none';
    $('devpanel-content').style.display='';
  } else {
    $('devgate-error').textContent='Incorrect developer key';
    $('dev-secret').value='';
    $('dev-secret').focus();
  }
}

function submitCreateProfile(){
  const name=$('dev-newname').value.trim();
  const code=$('dev-newcode').value;
  wss({type:'create_profile',devSecret:verifiedDevSecret,name,code});
}

function onCreateProfileResult(m){
  if(m.ok){
    $('devpanel-error').style.color='#8fffb0';
    $('devpanel-error').textContent='Profile created — it can now be selected from the picker.';
    $('dev-newname').value='';
    $('dev-newcode').value='';
    wss({type:'list_profiles'}); // refresh both dropdowns with the new name
  } else {
    $('devpanel-error').style.color='';
    $('devpanel-error').textContent=m.error||'Failed to create profile';
  }
}

// Delete Profile — a genuine second tap (confirm row), not just a bigger
// button, same reasoning as the chonbo declare-confirm popup elsewhere in
// this file: this is destructive (wipes the profile AND its stats) and
// can't be undone, so an accidental single tap must not be enough.
function armDeleteProfile(){
  $('dev-delete-btn').style.display='none';
  $('dev-delete-confirm-row').style.display='block';
}

function cancelDeleteProfile(){
  $('dev-delete-btn').style.display='';
  $('dev-delete-confirm-row').style.display='none';
}

function confirmDeleteProfile(){
  const name=$('dev-delete-select').value;
  if(!name){ $('devdelete-error').textContent='No profile selected.'; return; }
  wss({type:'delete_profile',devSecret:verifiedDevSecret,name});
}

function onDeleteProfileResult(m){
  cancelDeleteProfile();
  if(m.ok){
    $('devdelete-error').style.color='#8fffb0';
    $('devdelete-error').textContent='Profile deleted.';
    wss({type:'list_profiles'}); // refresh both dropdowns
  } else {
    $('devdelete-error').style.color='';
    $('devdelete-error').textContent=m.error||'Failed to delete profile';
  }
}

// Clear All Play History — same arm/cancel/confirm two-step as Delete
// Profile above (destructive, no undo), just with no selection step first
// since this always targets every profile at once.
function armClearAllHistory(){
  $('dev-clear-history-btn').style.display='none';
  $('dev-clear-history-confirm-row').style.display='block';
}

function cancelClearAllHistory(){
  $('dev-clear-history-btn').style.display='';
  $('dev-clear-history-confirm-row').style.display='none';
}

function confirmClearAllHistory(){
  wss({type:'clear_all_history',devSecret:verifiedDevSecret});
}

function onClearAllHistoryResult(m){
  cancelClearAllHistory();
  if(m.ok){
    $('devclearhistory-error').style.color='#8fffb0';
    $('devclearhistory-error').textContent='Every profile\'s play history has been cleared.';
  } else {
    $('devclearhistory-error').style.color='';
    $('devclearhistory-error').textContent=m.error||'Failed to clear play history';
  }
}

// Contact form (About > Contact). The server decides who sent it from this
// connection's unlocked profile; the client only adds the version string
// and user agent to help reproduce bugs.
function toggleFeedbackModal(){
  const modal=$('feedback-modal');
  const backdrop=$('feedback-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('feedback-error').textContent='';
  $('feedback-error').style.color='';
  $('feedback-send').disabled=false;
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function submitFeedback(){
  const message=$('feedback-message').value.trim();
  if(!message){ $('feedback-error').style.color=''; $('feedback-error').textContent='Please write a message.'; return; }
  if(!ws||ws.readyState!==1){ $('feedback-error').style.color=''; $('feedback-error').textContent='Not connected — please try again in a moment.'; return; }
  $('feedback-send').disabled=true;
  wss({type:'submit_feedback',category:$('feedback-category').value,message,
    version:APP_VERSION,userAgent:navigator.userAgent});
}

function onSubmitFeedbackResult(m){
  $('feedback-send').disabled=false;
  if(m.ok){
    $('feedback-error').style.color='#8fffb0';
    $('feedback-error').textContent='Thanks — your message has been sent.';
    $('feedback-message').value='';
  } else {
    $('feedback-error').style.color='';
    $('feedback-error').textContent=m.error||'Failed to send message';
  }
}

// Developer Settings > Player Reports.
function toggleFeedbackListModal(){
  const modal=$('feedback-list-modal');
  const backdrop=$('feedback-list-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('feedback-list').innerHTML='<p>Loading…</p>';
  wss({type:'list_feedback',devSecret:verifiedDevSecret});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

const FEEDBACK_CATEGORY_LABELS={bug:'Bug',feedback:'Feedback',account:'Account'};

function renderFeedbackList(m){
  const el=$('feedback-list');
  if(!m.ok){ el.innerHTML=`<p class="profile-error">${escHtml(m.error||'Failed to load reports')}</p>`; return; }
  if(!m.reports.length){ el.innerHTML='<p>No reports.</p>'; return; }
  el.innerHTML=m.reports.map(r=>`
    <div class="feedback-item">
      <div class="feedback-meta">
        <span class="feedback-cat feedback-cat-${escHtml(r.category)}">${escHtml(FEEDBACK_CATEGORY_LABELS[r.category]||r.category)}</span>
        ${escHtml(r.name)}${r.profileId?'':' (guest)'} · ${escHtml(new Date(r.ts).toLocaleString())} · ${escHtml(r.version)}
      </div>
      <div class="feedback-msg">${escHtml(r.message)}</div>
      <div class="feedback-ua">${escHtml(r.userAgent)}</div>
      <button class="feedback-dismiss" onclick="deleteFeedback(${Number(r.id)})">Dismiss</button>
    </div>`).join('');
}

function deleteFeedback(id){
  wss({type:'delete_feedback',devSecret:verifiedDevSecret,id});
}

// ════════════════════════════════════════════════════════════
// MUSIC
// ════════════════════════════════════════════════════════════
let musicEnabled=true;
let musicVolume=0.30;

function allTracks(){
  return [$('lobby-music'),$('game-music-1')].filter(Boolean);
}

function setVolume(val){
  musicVolume=val/100;
  const lbl=$('vol-label'); if(lbl) lbl.textContent=val+'%';
  allTracks().forEach(t=>{ t.volume=musicVolume; });
  try{ localStorage.setItem('mj-vol',val); }catch(e){}
}

function playLobbyMusic(){
  const m=$('lobby-music');
  if(!m||!musicEnabled) return;
  m.volume=musicVolume;
  m.play().catch(()=>{});
}

function stopLobbyMusic(){
  const m=$('lobby-music');
  if(!m) return;
  m.pause(); m.currentTime=0;
}

// Game music playlist — user picks which of these are in rotation (at
// least one always stays selected, see toggleGameTrack) and whether they
// play in list order or shuffled. Reuses the single #game-music-1 element
// across tracks (swap src, don't create one <audio> per track) so the
// existing volume/mute plumbing in allTracks()/setVolume keeps working
// untouched. A single selected track sets the element's own `loop` so it
// gaplessly repeats itself exactly like before this feature existed;
// picking 2+ tracks turns `loop` off and chains tracks via the 'ended'
// listener registered below instead.
// 'tea' is free from the start; the rest are earned via the 'safe_player_*'
// achievements' `unlocksTrack` (see server/achievements.js) and gated in
// renderGameMusicList/toggleGameTrack below by unlockedTracks — same
// locked/hint treatment voiceThemes gets from unlockedThemes.
const gameTracks=[
  {id:'tea', label:'Table Tea', src:'/audio/Music/Mahjong_Table_Tea.mp3'},
  {id:'elegy', label:'Ceremony Elegy', src:'/audio/Music/Mahjong_Ceremony_Elegy.mp3', hint:'Go 5 hands in a row without dealing in to unlock'},
  {id:'city_lights', label:'City Lights', src:'/audio/Music/Mahjong_City_Lights.mp3', hint:'Go 10 hands in a row without dealing in to unlock'},
  {id:'groovy_tea', label:'Groovy Tea', src:'/audio/Music/Mahjong_Groovy_Tea.mp3', hint:'Go 20 hands in a row without dealing in to unlock'},
];
let unlockedTracks=['tea'];
let selectedGameTracks=['tea'];
let gameMusicShuffle=false;
let gameMusicQueue=[];
let gameMusicQueueIdx=0;

function saveGameTrackPrefs(){
  try{
    localStorage.setItem('mj-game-tracks',JSON.stringify(selectedGameTracks));
    localStorage.setItem('mj-game-shuffle',gameMusicShuffle?'1':'0');
  }catch(e){}
}

function shuffleArray(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function buildGameMusicQueue(){
  // Re-filters against unlockedTracks every time (not just when a track is
  // toggled) — a saved selection can outlive its unlock, e.g. 'elegy' was
  // freely selectable before this locking system existed, so an existing
  // localStorage selection could still name a track this profile hasn't
  // actually earned. Falls back to the always-free 'tea' if that empties
  // the list out entirely.
  const unlocked=selectedGameTracks.filter(id=>unlockedTracks.includes(id));
  const chosen=unlocked.length?unlocked:[gameTracks[0].id];
  gameMusicQueue=gameMusicShuffle?shuffleArray(chosen):[...chosen];
  gameMusicQueueIdx=0;
}

function currentGameTrack(){
  return gameTracks.find(t=>t.id===gameMusicQueue[gameMusicQueueIdx])||gameTracks[0];
}

// Only reached when loop is off, i.e. 2+ tracks are selected — wraps back
// to the start of the queue (reshuffling if shuffle is on) once the last
// track in it finishes.
function advanceGameMusic(){
  gameMusicQueueIdx++;
  if(gameMusicQueueIdx>=gameMusicQueue.length) buildGameMusicQueue();
  const t1=$('game-music-1');
  if(!t1) return;
  t1.src=currentGameTrack().src;
  t1.currentTime=0;
  if(musicEnabled) t1.play().catch(()=>{});
}

function toggleGameMusicShuffle(){
  gameMusicShuffle=!gameMusicShuffle;
  const btn=$('bgame-music-shuffle');
  if(btn) btn.classList.toggle('off',!gameMusicShuffle);
  saveGameTrackPrefs();
}

function toggleGameTrack(id){
  if(!unlockedTracks.includes(id)) return; // locked — no achievement earned yet
  const idx=selectedGameTracks.indexOf(id);
  if(idx>=0){
    if(selectedGameTracks.length===1) return; // at least one track must stay selected
    selectedGameTracks.splice(idx,1);
  } else {
    selectedGameTracks.push(id);
  }
  renderGameMusicList();
  saveGameTrackPrefs();
}

function renderGameMusicList(){
  const list=$('game-music-list'); if(!list) return;
  list.innerHTML='';
  gameTracks.forEach(t=>{
    const locked=!unlockedTracks.includes(t.id);
    const btn=document.createElement('button');
    // Same locked/hint treatment as renderVoiceThemes — dimmed via .locked,
    // no lock icon, disabled + hint as the tooltip instead of a click handler.
    btn.className=locked?'theme-btn locked':(selectedGameTracks.includes(t.id)?'theme-btn selected':'theme-btn');
    btn.textContent=t.label;
    if(locked){ btn.disabled=true; btn.title=t.hint||'Locked'; }
    else btn.onclick=()=>toggleGameTrack(t.id);
    list.appendChild(btn);
  });
}

function toggleGameMusicModal(){
  const modal=$('gamemusic-modal');
  const backdrop=$('gamemusic-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  renderGameMusicList();
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

function playGameMusic(){
  if(!musicEnabled) return;
  const t1=$('game-music-1');
  if(!t1) return;
  buildGameMusicQueue();
  t1.pause();
  t1.loop=gameMusicQueue.length<=1;
  t1.src=currentGameTrack().src;
  t1.currentTime=0;
  t1.volume=musicVolume;
  t1.play().catch(()=>{});
}
$('game-music-1')?.addEventListener('ended',advanceGameMusic);

function stopGameMusic(){
  const t1=$('game-music-1');
  if(t1){ t1.pause(); t1.currentTime=0; }
}

// Voice theme system — themes other than Default are gated by unlockedThemes
// (see the 'stats' handler in onMsg), which mirrors server/achievements.js's
// ACHIEVEMENTS list. `hint` is shown for a theme the player hasn't unlocked
// yet; keep it in sync with that achievement's `label`.
const voiceThemes=[
  {id:'Default', label:'Default'},
  {id:'Natsu', label:'Natsu', hint:'Win your first game to unlock'},
];
let currentVoiceTheme='Default';

const fxFiles=['Pon','Chii','Kan','Riichi','Double_riichi','Ron','Tsumo','Kita'];
const fxExts={Pon:'mp3',Chii:'mp3',Kan:'mp3',Riichi:'mp3',Double_riichi:'mp3',Ron:'mp3',Tsumo:'mp3',Kita:'mp3'};

// persist=true (a real user pick) writes the choice to localStorage AND
// the profile server-side; persist=false (re-applying during renderVoiceThemes,
// which happens on every 'stats' refresh) only repaints the highlight, so a
// bare re-render can never overwrite the saved selection with a transient
// value (e.g. 'Default' before the real one has been restored).
function applyVoiceTheme(themeId,persist=true){
  if(themeId!=='Default'&&!unlockedThemes.includes(themeId)) return;
  currentVoiceTheme=themeId;
  // Scoped to #voice-theme-list (not a bare '.theme-btn') — the Title
  // picker's buttons (see renderTitles below) reuse the same .theme-btn
  // class for its visual style, and a bare query here would repaint those
  // too (they have no dataset.theme, so it'd always match the "inactive"
  // branch and stomp whatever applyPlayerTitle had just set).
  document.querySelectorAll('#voice-theme-list .theme-btn').forEach(b=>{
    b.style.background=b.dataset.theme===themeId?'rgba(201,168,76,.25)':'rgba(42,58,42,.3)';
    b.style.borderColor=b.dataset.theme===themeId?'var(--gold)':'rgba(201,168,76,.2)';
  });
  if(!persist) return;
  try{ localStorage.setItem('mj-voice-theme',themeId); }catch(e){}
  // Persist onto the profile itself (server-side, see profiles.setVoiceTheme,
  // re-checked there against this profile's own unlockedThemes) so the choice
  // follows the account across devices — a no-op server-side if no profile is
  // unlocked yet. Mirrors applyPlayerTitle's set_profile_title send.
  wss({type:'set_profile_voice_theme',theme:themeId});
}

function renderVoiceThemes(){
  const list=$('voice-theme-list'); if(!list) return;
  list.innerHTML='';
  voiceThemes.forEach(t=>{
    const locked=t.id!=='Default'&&!unlockedThemes.includes(t.id);
    const btn=document.createElement('button');
    // Dimmed via .locked (opacity, see style.css) rather than a 🔒 prefix
    // — same "gray it out, no lock icon" language the Achievements panel
    // uses, just applied here too now.
    btn.className=locked?'theme-btn locked':'theme-btn';
    btn.dataset.theme=t.id;
    btn.textContent=t.label;
    if(locked){ btn.disabled=true; btn.title=t.hint||'Locked'; }
    else btn.onclick=()=>applyVoiceTheme(t.id);
    list.appendChild(btn);
  });
  applyVoiceTheme(currentVoiceTheme,false);
}

// Title system — same shape as voice themes above (pick one from a list,
// gated by unlockedTitles the same way voice themes are gated by
// unlockedThemes — see the 'stats' handler in onMsg), earned via the
// achievements in server/achievements.js (`unlocksTitle`). `hint` mirrors
// that achievement's `label`, same convention voiceThemes' hints follow.
// server/profiles.js's TITLES is the final gate on what a title can
// actually be set to; this array is just what the picker offers.
const titles=[
  {id:'Beginner', label:'Beginner'},
  {id:'Regular', label:'Regular', hint:'Play 10 games to unlock'},
  {id:'Veteran', label:'Veteran', hint:'Play 100 games to unlock'},
  {id:'Century Club', label:'Century Club', hint:'Win 100 games to unlock'},
  {id:'Ace', label:'Ace', hint:'Win 50%+ of at least 20 games to unlock'},
  {id:'Yakuman Hunter', label:'Yakuman Hunter', hint:'Achieve a yakuman to unlock'},
  {id:'Riichi Machine', label:'Riichi Machine', hint:'Declare riichi 50 times to unlock'},
  {id:'Renaissance Player', label:'Renaissance Player', hint:'Achieve 10 different yaku to unlock'},
  {id:'Big Hand', label:'Big Hand', hint:'Win a hand worth 8+ han to unlock'},
  {id:'High Roller', label:'High Roller', hint:'Reach a final score of 50,000+ to unlock'},
  {id:'Safe Player', label:'Safe Player', hint:'Go 5 hands in a row without dealing in to unlock'},
  {id:'Disciplined Safe Player', label:'Disciplined Safe Player', hint:'Go 10 hands in a row without dealing in to unlock'},
  {id:'Elite Safe Player', label:'Elite Safe Player', hint:'Go 20 hands in a row without dealing in to unlock'},
  {id:'Legendary Safe Player', label:'Legendary Safe Player', hint:'Go 30 hands in a row without dealing in to unlock'},
  {id:'Sanma Specialist', label:'Sanma Specialist', hint:'Win your first sanma game to unlock'},
  {id:'Tsumo Specialist', label:'Tsumo Specialist', hint:'Win 30 hands by tsumo to unlock'},
  {id:'Ron Specialist', label:'Ron Specialist', hint:'Win 30 hands by ron to unlock'},
  {id:'Hand Collector', label:'Hand Collector', hint:'Win 100 hands to unlock'},
  {id:'Podium Regular', label:'Podium Regular', hint:'Finish 1st, 2nd, or 3rd 20 times to unlock'},
  {id:'Lightning Reflexes', label:'Lightning Reflexes', hint:'Achieve Ippatsu to unlock'},
  {id:'Quick Draw', label:'Quick Draw', hint:'Achieve Double Riichi to unlock'},
  {id:'All Triplets', label:'All Triplets', hint:'Achieve Toitoi to unlock'},
  {id:'Pure Runner', label:'Pure Runner', hint:'Achieve Ittsu to unlock'},
  {id:'Dora Rich', label:'Dora Rich', hint:'Win 30 hands with dora to unlock'},
  {id:'The Diamond', label:'The Diamond', hint:'Win 200 games to unlock'},
  {id:'Hoarder', label:'Hoarder', hint:'Reach a final score of 100,000+ in yonma to unlock'},
  {id:'Overlord', label:'Overlord', hint:'Reach a final score of 105,000+ in yonma to unlock'},
  {id:'Plunderer', label:'Plunderer', hint:'Reach a final score of 100,000+ in sanma to unlock'},
  {id:'Conqueror', label:'Conqueror', hint:'Reach a final score of 105,000+ in sanma to unlock'},
  {id:'Double Knockout', label:'Double Knockout', hint:'Win a tsumo that bankrupts both opponents (sanma) to unlock'},
  {id:'The South Pole', label:'The South Pole', hint:"Bank all 4 of a round's kita tiles yourself (sanma) to unlock"},
  {id:'Legend', label:'Legend', hint:'Play 500 games to unlock'},
  {id:'Living Legend', label:'Living Legend', hint:'Win 500 games to unlock'},
  {id:'Riichi Addict', label:'Riichi Addict', hint:'Declare riichi 200 times to unlock'},
  {id:'Hand Hoarder', label:'Hand Hoarder', hint:'Win 300 hands to unlock'},
  {id:'Tsumo Master', label:'Tsumo Master', hint:'Win 100 hands by tsumo to unlock'},
  {id:'Ron Master', label:'Ron Master', hint:'Win 100 hands by ron to unlock'},
  {id:'Dora Addict', label:'Dora Addict', hint:'Win 100 hands with dora to unlock'},
  {id:'Yakuman Collector', label:'Yakuman Collector', hint:'Achieve 3 yakuman-tier hands (any combination) to unlock'},
  {id:'Yakuman Legend', label:'Yakuman Legend', hint:'Achieve 10 yakuman-tier hands (any combination) to unlock'},
  {id:'Twin Fortune', label:'Twin Fortune', hint:'Achieve 2 different yakuman in the same hand to unlock'},
  {id:'Double Crown', label:'Double Crown', hint:'Achieve a double yakuman (any kind) to unlock'},
  {id:'Twin Ascendant', label:'Twin Ascendant', hint:'Achieve 2 different kinds of double yakuman to unlock'},
  {id:'Grand Ascendant', label:'Grand Ascendant', hint:'Achieve all 4 kinds of double yakuman to unlock'},
  {id:'The Last Emperor', label:'The Last Emperor', hint:'Win 70%+ of at least 100 games to unlock'},
  {id:'Mighty Mouse', label:'Mighty Mouse', hint:'Achieve 30 different yaku to unlock'},
  {id:'The Eagle', label:'The Eagle', hint:'Win 29 games in a row to unlock'},
  {id:'Master of Forms', label:'Master of Forms', hint:'Achieve 20 different yaku to unlock'},
  {id:'Robbing Kan', label:'Robbing Kan', hint:'Win with Chankan to unlock'},
  {id:'Dead Wall Diver', label:'Dead Wall Diver', hint:'Win with Rinshan Kaihou to unlock'},
  {id:'Last Tile Standing', label:'Last Tile Standing', hint:'Win with Haitei to unlock'},
  {id:"River's End", label:"River's End", hint:'Win with Houtei to unlock'},
  {id:'Instant Riichi', label:'Instant Riichi', hint:'Win with Double Riichi to unlock'},
  {id:'Triple Threat', label:'Triple Threat', hint:'Win with San Ankou to unlock'},
  {id:'Triple Triplet', label:'Triple Triplet', hint:'Win with Sanshoku Doukou to unlock'},
  {id:'Rainbow Run', label:'Rainbow Run', hint:'Win with Sanshoku Doujun to unlock'},
  {id:'Terminal Case', label:'Terminal Case', hint:'Win with Honroutou to unlock'},
  {id:'Straight Shooter', label:'Straight Shooter', hint:'Win with Ittsu to unlock'},
  {id:'Edge Player', label:'Edge Player', hint:'Win with Chanta to unlock'},
  {id:'Dragon Tamer', label:'Dragon Tamer', hint:'Win with Shousangen to unlock'},
  {id:'Kan Collector', label:'Kan Collector', hint:'Win with San Kantsu to unlock'},
  {id:'Mono Color', label:'Mono Color', hint:'Win with Honitsu to unlock'},
  {id:'Pure Edge', label:'Pure Edge', hint:'Win with Junchan to unlock'},
  {id:'Double Twin', label:'Double Twin', hint:'Win with Ryanpeiko to unlock'},
  {id:'Clean Sweep', label:'Clean Sweep', hint:'Win with Nagashi Mangan to unlock'},
  {id:'One Suit Wonder', label:'One Suit Wonder', hint:'Win with Chinitsu to unlock'},
  {id:"Heaven's Chosen", label:"Heaven's Chosen", hint:'Achieve Tenhou to unlock'},
  {id:"Earth's Chosen", label:"Earth's Chosen", hint:'Achieve Chiihou to unlock'},
  {id:'Orphan Collector', label:'Orphan Collector', hint:'Achieve Kokushi Musou to unlock'},
  {id:'Thirteen-Sided Master', label:'Thirteen-Sided Master', hint:'Achieve Kokushi Juusanmen to unlock'},
  {id:'Iron Wall', label:'Iron Wall', hint:'Achieve Suu Ankou to unlock'},
  {id:"Needle's Eye", label:"Needle's Eye", hint:'Achieve Suu Ankou Tanki to unlock'},
  {id:'Dragon Lord', label:'Dragon Lord', hint:'Achieve Daisangen to unlock'},
  {id:'Wind Whisperer', label:'Wind Whisperer', hint:'Achieve Shousuushii to unlock'},
  {id:'Wind Sovereign', label:'Wind Sovereign', hint:'Achieve Daisuushii to unlock'},
  {id:'Honor Bound', label:'Honor Bound', hint:'Achieve Tsuuiisou to unlock'},
  {id:'Terminal Master', label:'Terminal Master', hint:'Achieve Chinroutou to unlock'},
  {id:'Emerald Hand', label:'Emerald Hand', hint:'Achieve Ryuuiisou to unlock'},
  {id:'Nine Gates', label:'Nine Gates', hint:'Achieve Chuuren Poutou to unlock'},
  {id:'True Nine Gates', label:'True Nine Gates', hint:'Achieve Junsei Chuuren to unlock'},
  {id:'Kan Emperor', label:'Kan Emperor', hint:'Achieve Suu Kantsu to unlock'},
  {id:'Counted Divinity', label:'Counted Divinity', hint:'Achieve Kazoe Yakuman to unlock'},
  {id:'First Sunrise', label:'First Sunrise', hint:'New Year 2027 gift'},
];
let currentPlayerTitle='Beginner';
let unlockedTitles=['Beginner'];

function applyPlayerTitle(titleId){
  if(titleId!=='Beginner'&&!unlockedTitles.includes(titleId)) return;
  currentPlayerTitle=titleId;
  // Scoped to #title-list — same cross-contamination reasoning as
  // applyVoiceTheme's #voice-theme-list scoping above.
  document.querySelectorAll('#title-list .theme-btn').forEach(b=>{
    b.style.background=b.dataset.title===titleId?'rgba(201,168,76,.25)':'rgba(42,58,42,.3)';
    b.style.borderColor=b.dataset.title===titleId?'var(--gold)':'rgba(201,168,76,.2)';
  });
  try{ localStorage.setItem('mj-player-title',titleId); }catch(e){}
  // Persists onto the profile itself (server-side, see profiles.setTitle,
  // re-checked there against this profile's own unlockedTitles) — a no-op
  // server-side if no profile's unlocked yet (e.g. this fires at page load
  // too, restoring the cached selection), same reasoning as
  // applyPlayerIcon's equip_icon send.
  wss({type:'set_profile_title',title:titleId});
  refreshProfileDisplay();
}

// Only ever lists titles this profile actually owns — not-yet-earned ones
// aren't shown at all (unlike Voice Theme's locked-with-🔒 treatment, or
// the Achievements panel's dimmed-but-visible rows). Where to go see what
// ELSE is earnable is the Achievements panel now, so this list can just
// stay a clean "pick one of what you have."
function renderTitles(){
  const list=$('title-list'); if(!list) return;
  list.innerHTML='';
  titles.filter(t=>t.id==='Beginner'||unlockedTitles.includes(t.id)).forEach(t=>{
    const btn=document.createElement('button');
    btn.className='theme-btn';
    btn.dataset.title=t.id;
    btn.textContent=t.label;
    btn.onclick=()=>applyPlayerTitle(t.id);
    list.appendChild(btn);
  });
  applyPlayerTitle(currentPlayerTitle);
}

// Player icon system — same shape as voice themes (pick one, persisted to
// localStorage, sent on join), but each option is a small hand-coded SVG
// mark instead of an audio folder: the app has no image-upload capability,
// so these are drawn directly rather than being uploaded/illustrated art.
// None are unlock-gated (unlike voice themes) — free personalization.
const playerIcons=[
  {id:'default', label:'Janshin', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><text x="20" y="20" dominant-baseline="central" font-size="18" text-anchor="middle" fill="var(--gold)" font-family="\'Noto Serif JP\',serif">心</text></svg>'},
  {id:'man', label:'Character', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><text x="20" y="20" dominant-baseline="central" font-size="18" text-anchor="middle" fill="#e04040" font-family="\'Noto Serif JP\',serif">萬</text></svg>'},
  {id:'pin', label:'Circle', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><circle cx="20" cy="20" r="3.5" fill="#3aa0d0"/><circle cx="13" cy="13" r="3" fill="#3aa0d0"/><circle cx="27" cy="13" r="3" fill="#3aa0d0"/><circle cx="13" cy="27" r="3" fill="#3aa0d0"/><circle cx="27" cy="27" r="3" fill="#3aa0d0"/></svg>'},
  {id:'sou', label:'Bamboo', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><rect x="17" y="8" width="6" height="24" rx="2" fill="#4caf60"/><line x1="17" y1="14" x2="23" y2="14" stroke="#0a160c" stroke-width="1.5"/><line x1="17" y1="20" x2="23" y2="20" stroke="#0a160c" stroke-width="1.5"/><line x1="17" y1="26" x2="23" y2="26" stroke="#0a160c" stroke-width="1.5"/></svg>'},
  {id:'chun', label:'Red Dragon', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><text x="20" y="20" dominant-baseline="central" font-size="18" text-anchor="middle" fill="#e04040" font-family="\'Noto Serif JP\',serif">中</text></svg>'},
  {id:'hatsu', label:'Green Dragon', svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><text x="20" y="20" dominant-baseline="central" font-size="18" text-anchor="middle" fill="#4caf60" font-family="\'Noto Serif JP\',serif">發</text></svg>'},
];

// Paid icons — same drawn-not-uploaded reasoning as playerIcons above, kept
// as a separate list (rather than just appended to playerIcons) since these
// are gated by ownedCosmetics.icons (see cosmetics.js server-side) instead
// of being free personalization. id/price/tier must match server/
// cosmetics.js's CATALOG.icon exactly — the server is what actually charges
// the price, this only drives what the Shop/pickers render.
const ICON_CATALOG=[
  {id:'tsuki', label:'Moon', tier:'common', price:600, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><circle cx="19" cy="20" r="9" fill="#f0d080"/><circle cx="24" cy="17" r="9" fill="#0a160c"/></svg>'},
  {id:'neko', label:'Lucky Cat', tier:'common', price:700, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><path d="M12,15 L16,20 L10,22 Z" fill="#f5edd8"/><path d="M28,15 L24,20 L30,22 Z" fill="#f5edd8"/><circle cx="20" cy="22" r="9" fill="#f5edd8"/><circle cx="16.5" cy="21" r="1.1" fill="#2a1c08"/><circle cx="23.5" cy="21" r="1.1" fill="#2a1c08"/><path d="M20,24 L18,26 L22,26 Z" fill="#e08090"/></svg>'},
  {id:'koi', label:'Koi Fish', tier:'uncommon', price:1100, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><path d="M9,21 Q20,9 31,17 Q23,21 31,25 Q20,33 9,21 Z" fill="#e08030"/><circle cx="14" cy="19" r="1.3" fill="#0a160c"/></svg>'},
  {id:'kitsune', label:'Fox Mask', tier:'rare', price:1800, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><path d="M20,9 L30,15 L26,30 L20,26 L14,30 L10,15 Z" fill="#f5edd8"/><circle cx="16.5" cy="18" r="1.2" fill="#2a1c08"/><circle cx="23.5" cy="18" r="1.2" fill="#2a1c08"/><path d="M20,21 L17.5,23.5 L22.5,23.5 Z" fill="#e08030"/></svg>'},
  {id:'daruma', label:'Wish Doll', tier:'legendary', price:6000, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><ellipse cx="20" cy="23" rx="11" ry="13" fill="#c62828"/><ellipse cx="20" cy="16" rx="7" ry="6" fill="#f5edd8"/><circle cx="17" cy="16" r="1.3" fill="#1a1a1a"/><circle cx="23" cy="16" r="1.3" fill="#1a1a1a"/><path d="M16,20 Q20,22 24,20" stroke="#1a1a1a" stroke-width="1" fill="none"/></svg>'},
  // Gifts (gift:true) — never in the Store, only in the picker once given. Mirrors
  // GIFTS in server/cosmetics.js.
  {id:'hinode', label:'First Sunrise', gift:true, svg:'<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" style="background:linear-gradient(#3a1f4a,#c8553a 46%,#ffd98a 85%) center/88% 88% no-repeat"><circle cx="20" cy="17" r="8" fill="#e8402c"/><path d="M2.3,32.7 L15,18.2 Q17,16.6 18,17.6 L20,16.9 L22,17.7 Q23.4,16.7 25,18.2 L37.7,32.7Z" fill="#22385e"/><path d="M15,18.2 Q17,16.6 18,17.6 L20,16.9 L22,17.7 Q23.4,16.7 25,18.2 L28,21.6 L25.4,20.9 L23.4,23.6 L20.6,21.2 L18,23.9 L15.6,21 L12.2,21.4Z" fill="#f5edd8"/><path d="M2.3,31.3 Q8,29.4 14,31.4 T26,31.4 T37.7,31.4 V36 H2.3Z" fill="#f0d080"/><path d="M2.3,34.3 Q8,32.4 14,34.4 T26,34.4 T37.7,34.4 V36 Q37.7,37.7 36,37.7 H4 Q2.3,37.7 2.3,36Z" fill="#c9a84c"/><rect x="2" y="2" width="36" height="36" rx="2" fill="none" stroke="var(--gold)" stroke-width="0.5"/></svg>'},
];

// Purchasable nameplate skins for the in-game seat plate (.np) — cls is the
// CSS modifier class applied alongside .np (see .np-skin-* in style.css,
// which only ever override background/border/box-shadow/color, never the
// row's own calibrated padding/gap/font-size). id/price/tier mirror
// server/cosmetics.js's CATALOG.nameplate exactly, same reasoning as
// ICON_CATALOG above.
const NAMEPLATE_CATALOG=[
  {id:'hai', label:'Tile Face', tier:'uncommon', price:1300, cls:'np-skin-hai'},
  {id:'tatamiberi', label:'Woven Border', tier:'uncommon', price:1400, cls:'np-skin-tatamiberi'},
  {id:'andon', label:'Lantern Glow', tier:'rare', price:2200, cls:'np-skin-andon'},
  {id:'hyosatsu', label:'Lacquer Slab', tier:'rare', price:2600, cls:'np-skin-hyosatsu'},
  {id:'kinpaku', label:'Gold Leaf', tier:'legendary', price:8000, cls:'np-skin-kinpaku'},
  {id:'hatsuhi', label:'First Sunrise', gift:true, cls:'np-skin-hatsuhi'}, // New Year 2027 gift, see ICON_CATALOG
];
// Win/riichi call styles — how this player's ツモ/ロン/リーチ is staged in
// the cutscene, seen by everyone at the table (see CS_STYLES). id/price/tier
// mirror server/cosmetics.js's CATALOG.callstyle exactly; 'default' (the
// jade band) is free and always owned.
const CALLSTYLE_CATALOG=[
  {id:'default', label:'Jade Band', jp:'翠', tier:'common', price:0},
  {id:'noren', label:'Noren Curtain', jp:'暖簾', tier:'common', price:1000},
  {id:'lantern', label:'Paper Lantern', jp:'提灯', tier:'uncommon', price:1200},
  {id:'tenbou', label:'Point Sticks', jp:'点棒', tier:'uncommon', price:1200},
  {id:'sakura', label:'Cherry Blossoms', jp:'桜', tier:'rare', price:2200},
  {id:'sensu', label:'Folding Fan', jp:'扇子', tier:'rare', price:2400},
  {id:'kaminari', label:'Lightning Strike', jp:'雷', tier:'rare', price:3000},
  {id:'hanabi', label:'Fireworks', jp:'花火', tier:'legendary', price:6500},
];
function nameplateSkinClass(skinId){
  const item=NAMEPLATE_CATALOG.find(n=>n.id===skinId);
  return item?item.cls:null;
}
// Swaps whichever .np-skin-* modifier class a seat's .np currently has for
// the one matching skinId (none, for the plain 'default' skin) — used for
// both the local player's own seat and every opponent's, in-game, so icon/
// nameplate customization is actually visible during play and not just in
// the lobby/results screens. See startGame/renderState below.
function applyNameplateSkinClass(npEl,skinId){
  if(!npEl) return;
  npEl.classList.remove(...NAMEPLATE_CATALOG.map(n=>n.cls));
  const cls=nameplateSkinClass(skinId);
  if(cls) npEl.classList.add(cls);
}

// Which icons/nameplate skins this profile can actually equip — the free
// defaults until the 'stats' response (see onMsg) fills in anything bought.
// Same shape as server/cosmetics.js's getOwned().
let ownedCosmetics={icons:playerIcons.map(i=>i.id),nameplates:['default'],callStyles:['default']};

let currentPlayerIcon='default';
let currentNameplateSkin='default';
let currentCallStyle='default';

// Guest's own fixed icon — deliberately NOT in playerIcons above: Guest has
// no profile to persist a choice onto, so it isn't offered in the Player
// Icon picker at all (see the isGuest branch in refreshProfileDisplay,
// which uses this directly instead of going through iconSvg/
// currentPlayerIcon). Same visual language as the other icons (gold-framed
// square, centered glyph) just with a plain "G" instead of a mahjong mark.
// x=17.2 (not 20) + dominant-baseline="central": text-anchor="middle" only
// centers by advance width, and Cinzel Decorative's "G" has asymmetric
// side-bearings — at x=20 the glyph's actual ink sits ~2.8 units right of
// center (measured via getBBox). The CJK glyphs above don't need this
// nudge, their ink is already centered within their advance width; "G" is
// the one letter icon where advance-width centering and visual centering
// diverge. dominant-baseline="central" (replacing the old eyeballed y="27")
// fixes vertical centering for both the CJK glyphs and "G" in one go,
// regardless of each font's baseline metrics.
const guestIconSvg='<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="2" fill="#0a160c" stroke="var(--gold)" stroke-width="0.5"/><text x="17.2" y="20" dominant-baseline="central" font-size="18" text-anchor="middle" fill="var(--gold)" font-family="\'Cinzel Decorative\',serif">G</text></svg>';

// Looks up any icon's SVG by id (falls back to Default for an unknown/
// missing id) — used for the player's own icon grid, the picker's profile
// cards, the user-icon-btn mirror, AND (unlike before paid icons existed)
// every opponent's in-game seat badge too — so it has to check ICON_CATALOG
// as well as the free playerIcons, since an opponent may have a paid icon
// equipped that this client has never bought itself.
function iconSvg(iconId){
  return (playerIcons.find(i=>i.id===iconId)||ICON_CATALOG.find(i=>i.id===iconId)||playerIcons[0]).svg;
}

function applyPlayerIcon(iconId){
  // Guards against a stale/tampered click ever equipping something this
  // profile hasn't bought — renderPlayerIcons below only ever offers owned
  // icons as buttons in the first place, this is the belt-and-braces check.
  if(!ownedCosmetics.icons.includes(iconId)) return;
  currentPlayerIcon=iconId;
  document.querySelectorAll('.icon-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.icon===iconId);
  });
  try{ localStorage.setItem('mj-player-icon',iconId); }catch(e){}
  // Persists onto the profile itself (server-side, see
  // cosmetics.setEquippedIcon/profiles.setIcon) so the picker's cards show
  // it correctly even before anyone unlocks this profile again — a no-op
  // server-side if no profile's unlocked yet (e.g. this fires at page load
  // too, restoring the cached selection). Renamed from 'set_profile_icon'
  // now that equipping is ownership-gated server-side too.
  wss({type:'equip_icon',icon:iconId});
  refreshProfileDisplay();
  // Re-paints the Shop's own state (owned -> equipped) immediately rather
  // than waiting for the next 'stats' round-trip — otherwise a just-bought
  // item stays labeled "Owned" in the Shop even though it's now actually
  // equipped (visible everywhere else: user-icon-btn, the nameplate, etc).
  renderShopIcons();
}

// Equips an owned call style (server re-checks ownership, see
// equip_callstyle in index.js) and repaints the Store.
function applyCallStyle(styleId){
  if(!(ownedCosmetics.callStyles||['default']).includes(styleId)) return;
  currentCallStyle=styleId;
  try{ localStorage.setItem('mj-call-style',styleId); }catch(e){}
  wss({type:'equip_callstyle',style:styleId});
  document.querySelectorAll('.callstyle-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.style===styleId);
  });
  renderShopCallStyles();
}
function applyNameplateSkin(skinId){
  if(!ownedCosmetics.nameplates.includes(skinId)) return;
  currentNameplateSkin=skinId;
  document.querySelectorAll('.nameplate-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.skin===skinId);
  });
  try{ localStorage.setItem('mj-nameplate-skin',skinId); }catch(e){}
  wss({type:'equip_nameplate',skin:skinId});
  renderShopNameplates();
}

// Mirrors the chosen icon/name/title onto the lobby's user-icon-btn (next
// to the settings icon), the profile nameplate (icon+name+title, #iname's
// actual value), and the User Profile hub's own header (#up-icon/#up-name/
// #up-title, same pairing — see .up-nameplate in index.html) — every place
// that always needs to agree with currentPlayerIcon/currentPlayerTitle/
// #iname.value, so anywhere any of those changes just calls this instead
// of touching each display separately. user-icon-btn stays hidden until a
// profile's unlocked (see onProfileUnlocked) regardless of icon content;
// the nameplates are always visible (Guest by default), so they're updated
// unconditionally.
//
// Guest is special-cased here rather than through currentPlayerIcon/
// currentPlayerTitle: Guest always shows its own fixed icon (guestIconSvg)
// and no title at all, regardless of whatever a previously-unlocked real
// profile on this connection had picked — those two variables are left
// untouched when switching to Guest (see onGuestSelected) specifically so
// this check is the only thing that needs to get it right, rather than
// relying on every guest-switch path remembering to reset them.
function refreshProfileDisplay(){
  const isGuest=$('iname').value==='Guest';
  const iconHtml=isGuest?guestIconSvg:iconSvg(currentPlayerIcon);
  const titleText=isGuest?'':currentPlayerTitle;
  const btn=$('user-icon-btn'); if(btn) btn.innerHTML=iconHtml;
  const pnpIcon=$('pnp-icon'); if(pnpIcon) pnpIcon.innerHTML=iconHtml;
  const pnpName=$('pnp-name'); if(pnpName) pnpName.textContent=$('iname').value||'Guest';
  const pnpTitle=$('pnp-title'); if(pnpTitle) pnpTitle.textContent=titleText;
  const upIcon=$('up-icon'); if(upIcon) upIcon.innerHTML=iconHtml;
  const upName=$('up-name'); if(upName) upName.textContent=$('iname').value||'Guest';
  const upTitle=$('up-title'); if(upTitle) upTitle.textContent=titleText;
}

// Nameplate tier thresholds (see .tier-* in style.css) — Bronze (default,
// no class) under 10 combined wins, Silver at 10, Gold at 50, Platinum at
// 100, Diamond at 200. Shared by updateNameplateTier (the User Profile
// hub's own nameplate) and renderPlayerCard (another player's nameplate in
// the Rankings player-card modal) so the two never drift out of sync.
function nameplateTierClass(wins){
  if(wins>=200) return 'tier-diamond';
  if(wins>=100) return 'tier-platinum';
  if(wins>=50) return 'tier-gold';
  if(wins>=10) return 'tier-silver';
  return null;
}

// User Profile hub nameplate's tier. Driven by the 'stats' handler in
// onMsg (combined yonma+sanma gamesWon) whenever a real profile's stats
// load. Unlike icon/title, this class lives on the DOM element itself
// rather than a JS variable refreshProfileDisplay re-reads every time, so
// switching to Guest (see onGuestSelected) has to call this explicitly
// with 0 — otherwise a previous real profile's tier would keep showing.
// Scoped to #userprofile-modal specifically (not just '.up-nameplate')
// since the Rankings player-card modal's nameplate (see renderPlayerCard)
// reuses that exact class and sits EARLIER in index.html's DOM order —
// once a player card has ever been opened, an unscoped querySelector
// would silently start finding that leftover element instead of this
// profile's own one.
function updateNameplateTier(wins){
  const el=document.querySelector('#userprofile-modal .up-nameplate'); if(!el) return;
  el.classList.remove('tier-silver','tier-gold','tier-platinum','tier-diamond');
  const cls=nameplateTierClass(wins);
  if(cls) el.classList.add(cls);
}

function renderPlayerIcons(){
  const list=$('player-icon-list'); if(!list) return;
  list.innerHTML='';
  // Owned paid icons (see ICON_CATALOG) show up here alongside the free
  // set — this picker only ever lists what's already owned; the Shop
  // (renderShopIcons below) is the only place a new one gets bought.
  const owned=playerIcons.concat(ICON_CATALOG.filter(ic=>ownedCosmetics.icons.includes(ic.id)));
  owned.forEach(ic=>{
    const btn=document.createElement('button');
    btn.className='icon-btn';
    btn.dataset.icon=ic.id;
    btn.title=ic.label;
    btn.innerHTML=ic.svg;
    btn.onclick=()=>applyPlayerIcon(ic.id);
    list.appendChild(btn);
  });
  applyPlayerIcon(currentPlayerIcon);
}

// Nameplate skin picker (#nameplate-list, in the User Profile hub) — only
// ever lists OWNED skins for equipping, same division of labor as
// renderPlayerIcons above. Preview reuses the same .np-skin-* classes the
// real in-game seat plate uses (see style.css) on a small fixed-size
// .np-preview element rather than the real .np — .np's own sizing is
// calibrated off --table-size, which is only meaningful inside the game
// table (see .np's comment in style.css), so a modal preview needs its own
// self-contained sizing instead.
function renderNameplateSkins(){
  const list=$('nameplate-list'); if(!list) return;
  list.innerHTML='';
  const plain={id:'default',label:'Plain',cls:null};
  const owned=[plain].concat(NAMEPLATE_CATALOG.filter(np=>ownedCosmetics.nameplates.includes(np.id)));
  owned.forEach(np=>{
    const btn=document.createElement('button');
    btn.className='nameplate-btn';
    btn.dataset.skin=np.id;
    btn.title=np.label;
    const preview=document.createElement('div');
    preview.className='np-preview'+(np.cls?' '+np.cls:'');
    preview.innerHTML='<span class="npv-wind">東</span><span class="npv-name">Player</span>';
    btn.appendChild(preview);
    btn.onclick=()=>applyNameplateSkin(np.id);
    list.appendChild(btn);
  });
  applyNameplateSkin(currentNameplateSkin);
}

// Call Style picker (#callstyle-list) — OWNED styles only, same as
// renderNameplateSkins. Clicking a row equips it; its ▶ plays the style
// over the panel (previewCallStyle) without equipping.
function renderCallStyles(){
  const list=$('callstyle-list'); if(!list) return;
  list.innerHTML='';
  const owned=ownedCosmetics.callStyles||['default'];
  CALLSTYLE_CATALOG.filter(cs=>owned.includes(cs.id)).forEach(cs=>{
    const btn=document.createElement('button');
    btn.className='callstyle-btn'+(cs.id===currentCallStyle?' active':'');
    btn.dataset.style=cs.id;
    btn.innerHTML='<span class="cs-swatch cs-sw-'+cs.id+'"><b>'+cs.jp+'</b></span>'+
      '<span class="callstyle-label">'+cs.label+'</span>'+
      '<span class="callstyle-play" role="button" title="Play preview">▶</span>';
    btn.onclick=()=>applyCallStyle(cs.id);
    btn.querySelector('.callstyle-play').onclick=e=>{ e.stopPropagation(); previewCallStyle(cs.id); };
    list.appendChild(btn);
  });
}

// ── Shop ─────────────────────────────────────────────────────────────────
// #store-modal's real content (was a hard-coded "Coming soon" placeholder,
// see index.html). Two grids, each item showing its tier and one of three
// states in place of a plain price: equipped (current pick), Purchased
// (owned, not equipped), or the coin price (not yet owned). Every card
// looks the same regardless of the player's current balance — there's
// nothing trustworthy to grey out client-side anyway, since the actual
// funds check only ever happens server-side when a purchase is confirmed.
// Clicking any card — bought or not — opens the shared preview
// (openShopPreview below) rather than acting immediately.
function _shopItemState(owned,equipped){
  return equipped?'equipped':(owned?'owned':'buy');
}
function _shopPriceLabel(state,price){
  return state==='equipped'?'Equipped':(state==='owned'?'Purchased':price+' coins');
}
// The price line: a coin and the number for something still for sale.
function _shopPriceHtml(state,label,price){
  return state==='buy'?shopCoinIconSvg+'<span>'+price.toLocaleString()+'</span><span class="shop-coins-word">coins</span>'
    :(state==='equipped'?'✓ ':'')+label;
}
// One Store card: the item on a stage lit in its rarity's colour, then its
// name, rarity and price.
function _shopCard(type,item,state,art,priceLabel){
  const btn=document.createElement('button');
  btn.className='shop-item shop-'+state; btn.dataset.tier=item.tier;
  btn.innerHTML='<span class="shop-art">'+art+'</span>'+
    '<span class="shop-item-label">'+item.label+'</span>'+
    '<span class="shop-item-tier '+item.tier+'">'+item.tier+'</span>'+
    '<span class="shop-item-price">'+_shopPriceHtml(state,priceLabel,item.price)+'</span>';
  btn.onclick=()=>openShopPreview(type,item);
  return btn;
}
function renderShopIcons(){
  const list=$('shop-icon-list'); if(!list) return;
  list.replaceChildren(...ICON_CATALOG.filter(ic=>!ic.gift).map(ic=>{
    const owned=ownedCosmetics.icons.includes(ic.id);
    const state=_shopItemState(owned,owned&&currentPlayerIcon===ic.id);
    return _shopCard('icon',ic,state,ic.svg,_shopPriceLabel(state,ic.price));
  }));
}
function renderShopNameplates(){
  const list=$('shop-nameplate-list'); if(!list) return;
  list.replaceChildren(...NAMEPLATE_CATALOG.filter(np=>!np.gift).map(np=>{
    const owned=ownedCosmetics.nameplates.includes(np.id);
    const state=_shopItemState(owned,owned&&currentNameplateSkin===np.id);
    return _shopCard('nameplate',np,state,'<span class="np-preview '+np.cls+'"><span class="npv-wind">東</span><span class="npv-name">Player</span></span>',_shopPriceLabel(state,np.price));
  }));
}

// Call styles grid — each card shows a small swatch in the style's colours
// with its Japanese name; the preview (openShopPreview) can play it for real.
function _callStylePriceLabel(state,item){
  return item.price===0&&state==='owned'?'Free':_shopPriceLabel(state,item.price);
}
function renderShopCallStyles(){
  const list=$('shop-callstyle-list'); if(!list) return;
  const owned=ownedCosmetics.callStyles||['default'];
  list.replaceChildren(...CALLSTYLE_CATALOG.map(cs=>{
    const isOwned=owned.includes(cs.id);
    const state=_shopItemState(isOwned,isOwned&&currentCallStyle===cs.id);
    return _shopCard('callstyle',cs,state,'<span class="cs-swatch cs-sw-'+cs.id+'"><b>'+cs.jp+'</b></span>',_callStylePriceLabel(state,cs));
  }));
}

// ── Shop item preview ───────────────────────────────────────────────────
// Opened by clicking any Shop card (see #shop-preview-modal in index.html).
// An icon and a nameplate skin are shown differently — each the way it's
// actually seen day-to-day, not a single shared mock:
//   - Icon: the player's own profile plate, same markup/tier colour as the
//     live User Profile header (.up-nameplate/.pnp-*) — icon+name+title.
//     That plate (not the small in-game seat badge) is where an icon is
//     actually seen most.
//   - Nameplate skin: the in-game seat plate's own look (.np-preview/
//     .np-skin-*) — wind+name+title, no icon (that badge is a separate,
//     much smaller corner element on the real .np).
// shopPreviewItem is tracked so a purchase's 'coins' response (see onMsg)
// can refresh this in place (Buy -> Equip) if it's still open on the exact
// item that was just bought.
let shopPreviewItem=null;
function openShopPreview(type,item){
  shopPreviewItem={type,item};
  renderShopPreview();
  $('shop-preview-modal').classList.add('visible');
  $('shop-preview-backdrop').classList.add('visible');
}
function closeShopPreview(){
  shopPreviewItem=null;
  $('shop-preview-modal').classList.remove('visible');
  $('shop-preview-backdrop').classList.remove('visible');
}
function renderShopPreview(){
  if(!shopPreviewItem) return;
  const {type,item}=shopPreviewItem;
  const isIcon=type==='icon', isCall=type==='callstyle';
  const ownedList=isIcon?ownedCosmetics.icons:(isCall?(ownedCosmetics.callStyles||['default']):ownedCosmetics.nameplates);
  const current=isIcon?currentPlayerIcon:(isCall?currentCallStyle:currentNameplateSkin);
  const owned=ownedList.includes(item.id);
  const equipped=owned&&current===item.id;
  const state=_shopItemState(owned,equipped);

  $('shop-preview-title').textContent=item.label;
  const tierEl=$('shop-preview-tier'); tierEl.className='shop-item-tier '+item.tier; tierEl.textContent=item.tier;
  // Same tier/owned/equipped -> label logic the Store grid card uses — the
  // action area below never needs to restate the price, this already has.
  const priceEl=$('shop-preview-price'); priceEl.innerHTML=_shopPriceHtml(state,isCall?_callStylePriceLabel(state,item):_shopPriceLabel(state,item.price),item.price);

  const isGuest=($('iname')?.value||'')==='Guest';
  const displayName=($('iname')?.value||'').trim()||'Player';
  const titleText=isGuest?'':currentPlayerTitle;
  const stage=$('shop-preview-stage');
  if(isCall){
    // A call style is motion, so the preview plays it for real over the
    // Store (previewCallStyle) — the swatch is just its at-a-glance card.
    stage.innerHTML='<div class="cs-preview-card"><span class="cs-swatch cs-sw-'+item.id+'"><b>'+item.jp+'</b></span>'+
      '<button class="bp" data-kj="見" type="button">Play preview</button></div>';
    stage.querySelector('button').onclick=()=>previewCallStyle(item.id);
  } else if(isIcon){
    // Same tier this profile's own User Profile header is currently
    // showing (see updateNameplateTier) — read straight off that live
    // element rather than re-deriving it from wins, so this can never
    // drift out of sync with what the player actually sees there.
    const liveTier=document.querySelector('#userprofile-modal .up-nameplate');
    const tierCls=liveTier&&['tier-silver','tier-gold','tier-platinum','tier-diamond'].find(c=>liveTier.classList.contains(c));
    stage.innerHTML='<div class="up-nameplate'+(tierCls?' '+tierCls:'')+'">'+
      '<span class="pnp-icon">'+item.svg+'</span>'+
      '<span class="pnp-info">'+
      '<span class="pnp-name">'+escHtml(displayName)+'</span>'+
      '<span class="pnp-title">'+escHtml(titleText)+'</span>'+
      '</span></div>';
  } else {
    stage.innerHTML='<div class="np-preview '+item.cls+'">'+
      '<span class="npv-wind">東</span>'+
      '<span class="npv-text">'+
      '<span class="npv-name">'+escHtml(displayName)+'</span>'+
      '<span class="npv-title">'+escHtml(titleText)+'</span>'+
      '</span></div>';
  }

  const action=$('shop-preview-action');
  action.innerHTML='';
  if(state==='buy'){
    if(myCoins<item.price){
      // Price is already stated just above (#shop-preview-price) — only
      // the balance is worth repeating here, since the Store's own balance
      // readout (#shop-balance) sits on the modal underneath this preview.
      const msg=document.createElement('p');
      msg.className='shop-preview-insufficient';
      msg.textContent='Not enough coins — you have '+myCoins.toLocaleString()+'.';
      action.appendChild(msg);
    } else {
      const btn=document.createElement('button');
      btn.className='bp'; btn.dataset.kj='買'; btn.textContent='Buy';
      btn.onclick=()=>confirmBuyCosmetic(item.id,item.label,item.price);
      action.appendChild(btn);
    }
  } else if(state==='owned'){
    const btn=document.createElement('button');
    btn.className='bp'; btn.dataset.kj='装'; btn.textContent='Equip';
    // Re-renders in place (rather than closing) so the successful equip is
    // visibly confirmed — the button becomes the plain "Equipped" label
    // below on the very next render.
    btn.onclick=()=>{ if(isIcon) applyPlayerIcon(item.id); else if(isCall) applyCallStyle(item.id); else applyNameplateSkin(item.id); renderShopPreview(); };
    action.appendChild(btn);
  } else {
    const status=document.createElement('p');
    status.className='shop-preview-status'; status.textContent='Equipped';
    action.appendChild(status);
  }
}

// Guards every purchase behind the app's existing generic yes/no confirm
// (see uiConfirm — also used for logout and removing a friend) rather than
// spending coins on the bare click that opened the preview's Buy button,
// since a single accidental tap would otherwise charge real coins with no
// way back.
function confirmBuyCosmetic(itemId,label,price){
  uiConfirm('Buy '+label+' for '+price+' coins?',()=>buyCosmetic(itemId),'Buy');
}

// Sends the purchase attempt — the response (ok/error/new balance) comes
// back on the existing 'coins' message (reason:'purchase', see onMsg),
// which is what actually updates ownedCosmetics, re-renders the grids, and
// (if still open on this exact item) refreshes the preview from Buy to
// Equip.
function buyCosmetic(itemId){
  wss({type:'buy_cosmetic',itemId});
}

let fxEnabled=true;
let fxVolume=1.4; // default 35% display = 1.4 gain (x4 mapping)
let discardSfxEnabled=true;
let discardSfxVolume=0.7; // default 35% display = 0.7 gain (x2 mapping)
let discardGainNode=null;

// Web Audio API context for FX gain boost (allows volume >100%)
let fxAudioCtx=null;
let fxGainNode=null;

function getFxAudioCtx(){
  if(!fxAudioCtx){
    fxAudioCtx=new (window.AudioContext||window.webkitAudioContext)();
    fxGainNode=fxAudioCtx.createGain();
    fxGainNode.connect(fxAudioCtx.destination);
    fxGainNode.gain.value=fxVolume;
  }
  return {ctx:fxAudioCtx, gain:fxGainNode};
}

function allFxTracks(){
  return ['sfx-pon','sfx-chii','sfx-kan','sfx-riichi','sfx-double-riichi','sfx-ron','sfx-tsumo','sfx-kita'].map(id=>$(id)).filter(Boolean);
}

// Track which audio elements have already been connected to the gain node
// (a MediaElementSource can only be created once per <audio> element)
const _fxConnectedEls = new WeakSet();

function getSeatVoiceTheme(seat){
  // Returns the voice theme for a given absolute seat index.
  // Main player uses their own selected theme; others use their stored theme from game state.
  if(seat===mySeat) return currentVoiceTheme;
  return lastState?.seatVoiceThemes?.[seat]||'Default';
}

function playSfx(id, seat=null){
  if(!fxEnabled) return;
  const el=$(id);
  if(!el) return;
  const fname=id.replace('sfx-','').replace(/-/g,'_');
  const capName=fname.charAt(0).toUpperCase()+fname.slice(1);
  // Determine theme: if seat provided use that seat's theme, else Default
  const theme=seat!==null?getSeatVoiceTheme(seat):'Default';
  const ext=fxExts[capName]||'mp3';
  const path=`/audio/Voice/${theme}/${capName}.${ext}`;
  // Reassigning .src (even to the same URL) re-triggers the browser's media
  // load algorithm and resets readyState, delaying playback start — skip it
  // when this element is already pointed at the right file.
  if(!el.src.endsWith(path)) el.src=path;
  try{
    const ctx=getFxAudioCtx().ctx;
    if(!_fxConnectedEls.has(el)){
      const src=ctx.createMediaElementSource(el);
      src.connect(fxGainNode);
      _fxConnectedEls.add(el);
    }
    if(ctx.state==='suspended') ctx.resume();
  }catch(e){}
  el.currentTime=0;
  el.volume=1.0;
  el.play().catch(()=>{});
}

// Winner's victory line on the game-over/bankruptcy panel (see onGameOver)
// — Natsu-exclusive: Default has no equivalent lines at all (see
// public/audio/Voice/Natsu/*.mp3 vs Default's smaller call-only set), so
// this only ever plays when the WINNING seat has Natsu selected. The actual
// line is picked ONCE server-side (see _finishGame in room.js) and sent as
// m.winSfxLine, not rolled independently here — every client rolling its
// own Math.random() meant different players heard different lines for the
// exact same win. natsuWinLines here is now just a whitelist, guarding
// against ever pointing <audio> at an arbitrary/malformed src. Shares
// fxGainNode/fxEnabled with playSfx (same "Voice" mute/volume control)
// since this is a voice line too, just not a call.
const natsuWinLines=['Yavai','Otoko','Suberu','Hantei','Derumaeni','Nametennoka','Urayamashii'];
function playWinSfx(lineName){
  if(!natsuWinLines.includes(lineName)) return;
  if(!fxEnabled) return;
  const el=$('sfx-win'); if(!el) return;
  el.src=`/audio/Voice/Natsu/${lineName}.mp3`;
  try{
    const ctx=getFxAudioCtx().ctx;
    if(!_fxConnectedEls.has(el)){
      const src=ctx.createMediaElementSource(el);
      src.connect(fxGainNode);
      _fxConnectedEls.add(el);
    }
    if(ctx.state==='suspended') ctx.resume();
  }catch(e){}
  el.currentTime=0;
  el.volume=1.0;
  el.play().catch(()=>{});
}

// Yakuman/double-yakuman reveal — a synthesized "epic moment" sting (Web
// Audio, no bundled file, same reasoning as playNameplateSfx's sword
// sound). Parameterised by a preset (see YAKUMAN_SOUNDS) so each specific
// yakuman can have its own timbre; called with no arg it plays 'classic'
// (a low gong hit landing first, then a bright ascending sparkle arpeggio),
// exactly the old shared sting. Shares the discard click's own FX gain
// stage, same as playNameplateSfx — this is a sound effect, not a voice.
//
// A preset is {gong:[from,to,dur,gain,type], arp:[[freqs],type,step,gain]}
// plus optional flags: drone (detuned sub-oscillator bed), noise:'sweep'|
// 'crack' (filtered white-noise gust/crackle), metallic (square overtone
// on each arp note), shimmer (high sine tail), swell (softer arp attack).
const YAKUMAN_SOUNDS={
  classic  :{gong:[180,70,1.2,.60,'sine'    ],arp:[[523.25,659.25,783.99,1046.5],'triangle',.09,.28]},
  imperial :{gong:[240,90,1.0,.55,'sine'    ],arp:[[523.25,622.25,783.99,932.33,1244.51],'triangle',.08,.26],shimmer:true},
  ominous  :{gong:[110,41,1.8,.70,'sawtooth'],arp:[[196,185,138.59,130.81],'sine',.13,.30],drone:true},
  thunder  :{gong:[ 90,45,1.6,.80,'sine'    ],arp:[[392,523.25,659.25],'square',.06,.20],noise:'crack'},
  airy     :{gong:[420,260,.8,.40,'sine'    ],arp:[[659.25,783.99,987.77,1174.66,1567.98],'sine',.07,.22],noise:'sweep',shimmer:true},
  frostbell:{gong:[600,400,.7,.45,'triangle'],arp:[[1046.5,1318.5,1567.98,2093],'sine',.10,.24],shimmer:true},
  earthdrum:{gong:[ 70,38,1.9,.85,'sine'    ],arp:[[98,110,73.42,65.41],'sine',.16,.32]},
  zen      :{gong:[262,196,1.3,.40,'triangle'],arp:[[587.33,659.25,783.99,880,1174.66],'triangle',.12,.26]},
  celestial:{gong:[330,220,1.0,.40,'sine'   ],arp:[[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5],'sine',.05,.20],shimmer:true},
  forge    :{gong:[160,120,.5,.50,'square'  ],arp:[[880,880,880,880],'square',.14,.30],metallic:true},
  divine   :{gong:[392,392,1.4,.50,'sine'   ],arp:[[392,523.25,659.25,783.99,1046.5],'sine',.09,.26],shimmer:true,swell:true},
};
function playYakumanSfx(preset){
  if(!discardSfxEnabled) return;
  const s=(typeof preset==='string'?YAKUMAN_SOUNDS[preset]:preset)||YAKUMAN_SOUNDS.classic;
  try{
    const ctx=getFxAudioCtx().ctx;
    const out=getDiscardGainNode();
    if(ctx.state==='suspended') ctx.resume();
    const now=ctx.currentTime;

    const [gf,gt,gd,gg,gtype]=s.gong;
    const gong=ctx.createOscillator();
    gong.type=gtype||'sine';
    gong.frequency.setValueAtTime(gf,now);
    gong.frequency.exponentialRampToValueAtTime(Math.max(20,gt),now+gd);
    const gongEnv=ctx.createGain();
    gongEnv.gain.setValueAtTime(0,now);
    gongEnv.gain.linearRampToValueAtTime(gg,now+0.02);
    gongEnv.gain.exponentialRampToValueAtTime(0.0001,now+gd+0.4);
    gong.connect(gongEnv);gongEnv.connect(out);
    gong.start(now);gong.stop(now+gd+0.5);

    if(s.drone){
      const d=ctx.createOscillator();d.type='sawtooth';
      d.frequency.setValueAtTime(gf/2,now);
      const de=ctx.createGain();
      de.gain.setValueAtTime(0,now);
      de.gain.linearRampToValueAtTime(0.12,now+0.1);
      de.gain.exponentialRampToValueAtTime(0.0001,now+2.0);
      d.connect(de);de.connect(out);d.start(now);d.stop(now+2.1);
    }

    if(s.noise){
      const dur=s.noise==='crack'?0.5:1.1;
      const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate);
      const dat=buf.getChannelData(0);
      for(let i=0;i<dat.length;i++) dat[i]=(Math.random()*2-1)*(1-i/dat.length);
      const src=ctx.createBufferSource();src.buffer=buf;
      const bp=ctx.createBiquadFilter();bp.type='bandpass';
      if(s.noise==='sweep'){
        bp.frequency.setValueAtTime(400,now);
        bp.frequency.exponentialRampToValueAtTime(6000,now+dur);bp.Q.value=0.7;
      }else{
        bp.frequency.setValueAtTime(3000,now);
        bp.frequency.exponentialRampToValueAtTime(200,now+dur);bp.Q.value=1.2;
      }
      const ne=ctx.createGain();
      ne.gain.setValueAtTime(s.noise==='crack'?0.5:0.25,now);
      ne.gain.exponentialRampToValueAtTime(0.0001,now+dur);
      src.connect(bp);bp.connect(ne);ne.connect(out);
      src.start(now);src.stop(now+dur);
    }

    const [notes,atype,step,again]=s.arp;
    const base=now+(s.swell?0.25:0.15);
    notes.forEach((freq,i)=>{
      const t=base+i*step;
      const osc=ctx.createOscillator();
      osc.type=atype||'triangle';
      osc.frequency.setValueAtTime(freq,t);
      const env=ctx.createGain();
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(again,t+(s.swell?0.08:0.01));
      env.gain.exponentialRampToValueAtTime(0.0001,t+(s.metallic?0.6:0.4));
      osc.connect(env);env.connect(out);
      osc.start(t);osc.stop(t+0.65);
      if(s.metallic){
        const hi=ctx.createOscillator();hi.type='square';
        hi.frequency.setValueAtTime(freq*2.01,t);
        const he=ctx.createGain();
        he.gain.setValueAtTime(again*0.3,t);
        he.gain.exponentialRampToValueAtTime(0.0001,t+0.5);
        hi.connect(he);he.connect(out);hi.start(t);hi.stop(t+0.55);
      }
    });

    if(s.shimmer){
      const top=notes[notes.length-1]*2;
      const t0=base+notes.length*step;
      [top,top*1.5,top*2].forEach((f,i)=>{
        const t=t0+i*0.04;
        const o=ctx.createOscillator();o.type='sine';
        o.frequency.setValueAtTime(f,t);
        const e=ctx.createGain();
        e.gain.setValueAtTime(0,t);
        e.gain.linearRampToValueAtTime(0.06,t+0.05);
        e.gain.exponentialRampToValueAtTime(0.0001,t+1.2);
        o.connect(e);e.connect(out);o.start(t);o.stop(t+1.3);
      });
    }
  }catch(e){}
}

// Per-yakuman visual+audio identity, keyed by the exact yaku `name` from
// detectYaku (server/mahjong.js). Each theme sets the win cutscene's tier
// palette (--ym-* custom props on #cs-layer), the falling/rising/radiating
// particle motif (shape + motion + tint list, see spawnYakumanMotif), the
// headline kanji/romaji, and a YAKUMAN_SOUNDS preset. Anything not listed
// here (e.g. Kazoe Yakuman, or a future yakuman) falls back to `_default`,
// which reproduces the original gold flash + 'classic' sting exactly.
//   glow/glow2/accent are "r,g,b" triples (consumed inside rgba(...)).
//   double:true marks a theme as the one to prefer when the win is a
//     double yakuman and several yaku names are in play.
//   soundDouble overrides `sound` when isDouble (optional).
const YAKUMAN_THEMES={
  _default:{jp:'役満',romaji:'YAKUMAN',ink:'var(--gl,#ffe9a8)',
    glow:'255,215,100',glow2:'255,180,40',accent:'255,140,0',
    scrimA:'rgba(70,45,0,.6)',scrimB:'rgba(0,0,0,.93)',
    shape:'star',motion:'ym-radiate',tints:['#ffd75a','#ffe9a8','#ffb54a'],sound:'classic'},

  'Kokushi Musou':{jp:'国士無双',romaji:'THIRTEEN ORPHANS',ink:'#eef1ff',
    glow:'180,195,255',glow2:'120,140,255',accent:'90,110,230',
    scrimA:'rgba(18,22,60,.72)',scrimB:'rgba(2,3,16,.95)',
    shape:'shard',motion:'ym-radiate',tints:['#eef1ff','#b9c4ff','#8aa0ff'],sound:'imperial'},
  'Kokushi Juusanmen':{jp:'国士無双十三面待ち',romaji:'THIRTEEN-SIDED WAIT',ink:'#ffffff',
    glow:'200,215,255',glow2:'150,175,255',accent:'120,255,240',
    scrimA:'rgba(20,20,66,.8)',scrimB:'rgba(2,2,18,.96)',
    shape:'crystal',motion:'ym-radiate',tints:['#ffffff','#bfe6ff','#c9b9ff','#a0ffe8'],
    double:true,sound:'imperial',soundDouble:'imperial'},

  'Suu Ankou':{jp:'四暗刻',romaji:'FOUR CONCEALED TRIPLETS',ink:'#ffdccb',
    glow:'255,110,80',glow2:'220,40,40',accent:'150,10,20',
    scrimA:'rgba(40,4,6,.8)',scrimB:'rgba(8,0,0,.97)',
    shape:'ember',motion:'ym-rise',tints:['#ff7a4a','#ff4a3a','#d01f2a'],sound:'ominous'},
  'Suu Ankou Tanki':{jp:'四暗刻単騎',romaji:'LONE TANKI WAIT',ink:'#ffd9e6',
    glow:'255,90,150',glow2:'190,40,120',accent:'120,20,160',
    scrimA:'rgba(40,4,30,.82)',scrimB:'rgba(8,0,8,.97)',
    shape:'ember',motion:'ym-rise',tints:['#ff5a96','#c22890','#7a20b0'],
    double:true,sound:'ominous',soundDouble:'ominous'},

  'Daisangen':{jp:'大三元',romaji:'BIG THREE DRAGONS',ink:'#ffffff',
    glow:'255,255,255',glow2:'120,240,140',accent:'230,50,50',
    scrimA:'rgba(30,30,34,.78)',scrimB:'rgba(0,0,0,.96)',
    shape:'bolt',motion:'ym-radiate',tints:['#ffffff','#5ce65c','#ff5a5a'],sound:'thunder'},
  'Shousuushii':{jp:'小四喜',romaji:'LITTLE FOUR WINDS',ink:'#e2fbff',
    glow:'120,230,255',glow2:'70,180,220',accent:'40,120,180',
    scrimA:'rgba(6,30,38,.78)',scrimB:'rgba(0,6,10,.96)',
    shape:'streak',motion:'ym-gale',tints:['#dffbff','#66e6ff','#3aa0d0'],sound:'airy'},
  'Daisuushii':{jp:'大四喜',romaji:'BIG FOUR WINDS',ink:'#e6fff4',
    glow:'110,255,210',glow2:'80,200,255',accent:'40,150,200',
    scrimA:'rgba(4,32,30,.82)',scrimB:'rgba(0,8,8,.97)',
    shape:'streak',motion:'ym-gale',tints:['#e6fff4','#6effd2','#50c8ff','#3aa0d0'],
    double:true,sound:'airy',soundDouble:'airy'},

  'Tsuuiisou':{jp:'字一色',romaji:'ALL HONORS',ink:'#f6f7ff',
    glow:'205,215,240',glow2:'160,175,215',accent:'110,130,180',
    scrimA:'rgba(20,22,32,.8)',scrimB:'rgba(2,2,6,.96)',
    shape:'crystal',motion:'ym-fall',tints:['#ffffff','#cfd6f0','#9fb0d8'],sound:'frostbell'},
  'Chinroutou':{jp:'清老頭',romaji:'ALL TERMINALS',ink:'#ffe6c0',
    glow:'230,170,90',glow2:'180,120,60',accent:'120,70,30',
    scrimA:'rgba(34,20,8,.82)',scrimB:'rgba(8,4,0,.96)',
    shape:'ember',motion:'ym-rise',tints:['#e6aa5a','#c8863c','#8a5a28'],sound:'earthdrum'},
  'Ryuuiisou':{jp:'緑一色',romaji:'ALL GREEN',ink:'#e9ffe2',
    glow:'120,240,140',glow2:'60,200,90',accent:'20,140,60',
    scrimA:'rgba(6,30,12,.8)',scrimB:'rgba(0,8,2,.96)',
    shape:'leaf',motion:'ym-fall',tints:['#c8ffb8','#5ce65c','#2aa84a'],sound:'zen'},

  'Chuuren Poutou':{jp:'九蓮宝燈',romaji:'NINE GATES',ink:'#fff0d0',
    glow:'255,200,110',glow2:'255,150,60',accent:'200,90,180',
    scrimA:'rgba(30,14,40,.8)',scrimB:'rgba(6,2,12,.96)',
    shape:'orb',motion:'ym-rise',tints:['#fff0d0','#ffc86e','#ff9a4a','#e08adf'],sound:'celestial'},
  'Junsei Chuuren':{jp:'純正九蓮宝燈',romaji:'PURE NINE GATES',ink:'#fffaf0',
    glow:'255,235,180',glow2:'255,200,110',accent:'255,170,220',
    scrimA:'rgba(34,20,44,.82)',scrimB:'rgba(8,4,14,.97)',
    shape:'orb',motion:'ym-rise',tints:['#fffaf0','#ffe9a8','#ffc86e','#ffb0e0'],
    double:true,sound:'celestial',soundDouble:'celestial'},

  'Suu Kantsu':{jp:'四槓子',romaji:'FOUR KANS',ink:'#fff4c0',
    glow:'255,215,90',glow2:'220,170,40',accent:'150,110,20',
    scrimA:'rgba(30,22,4,.82)',scrimB:'rgba(6,4,0,.96)',
    shape:'coin',motion:'ym-fall',tints:['#fff8d0','#ffd75a','#e0a828'],sound:'forge'},

  'Tenhou':{jp:'天和',romaji:'HEAVENLY HAND',ink:'#fffdf0',
    glow:'255,245,210',glow2:'255,220,150',accent:'150,200,255',
    scrimA:'rgba(40,44,66,.7)',scrimB:'rgba(6,8,16,.95)',
    shape:'orb',motion:'ym-fall',tints:['#ffffff','#fff2c8','#cfe4ff'],sound:'divine'},
  'Chiihou':{jp:'地和',romaji:'EARTHLY HAND',ink:'#f2ffdf',
    glow:'205,240,140',glow2:'150,200,90',accent:'230,200,120',
    scrimA:'rgba(18,34,10,.76)',scrimB:'rgba(2,8,0,.96)',
    shape:'leaf',motion:'ym-rise',tints:['#e6ffb8','#cdf08a','#ffe0a8'],sound:'divine'},
};

// Scatter one motif's worth of particles across the cutscene layer for
// the yakuman tier step (see runWinCutscene). cfg is a YAKUMAN_THEMES entry (shape / motion / tints /
// count). CSS (.ym-particle + @keyframes ym-fall/rise/radiate/gale) does
// the animating; this only seeds randomised start positions, sizes,
// durations and per-particle vectors via inline custom props.
function spawnYakumanMotif(layer,cfg){
  const wrap=document.createElement('div');wrap.className='yakuman-motif';
  const shape=cfg.shape||'star';
  const motion=cfg.motion||{star:'ym-radiate',shard:'ym-radiate',bolt:'ym-radiate',
    crystal:'ym-fall',leaf:'ym-fall',coin:'ym-fall',ember:'ym-rise',orb:'ym-rise',
    streak:'ym-gale'}[shape]||'ym-fall';
  const tints=cfg.tints&&cfg.tints.length?cfg.tints:['#ffd75a'];
  const count=cfg.count||26;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const sign=()=>Math.random()<.5?-1:1;
  for(let i=0;i<count;i++){
    const p=document.createElement('span');
    p.className='ym-particle ym-s-'+shape;
    const st=p.style;
    st.setProperty('--motion',motion);
    st.setProperty('--tint',tints[i%tints.length]);
    st.setProperty('--dur',rnd(3.2,5.2).toFixed(2)+'s');
    st.setProperty('--delay',rnd(0,1.6).toFixed(2)+'s');
    st.setProperty('--rot',(sign()*rnd(180,720)).toFixed(0)+'deg');
    if(motion==='ym-radiate'){
      const ang=rnd(0,Math.PI*2),dist=rnd(26,62);
      st.left='50%';st.top='50%';
      st.setProperty('--sz',rnd(1.6,4.6).toFixed(2)+'vmin');
      st.setProperty('--dx',(Math.cos(ang)*dist).toFixed(1)+'vmax');
      st.setProperty('--dy',(Math.sin(ang)*dist).toFixed(1)+'vmax');
    }else if(motion==='ym-gale'){
      st.left='-14%';st.top=rnd(4,92).toFixed(1)+'%';
      st.setProperty('--sz',rnd(10,24).toFixed(1)+'vmin');
      st.setProperty('--dy',rnd(-6,6).toFixed(1)+'vh');
      st.setProperty('--tilt',rnd(-15,-3).toFixed(1)+'deg');
    }else{
      st.left=rnd(1,99).toFixed(1)+'%';
      st.top=(motion==='ym-rise'?rnd(78,112):rnd(-16,10)).toFixed(1)+'%';
      st.setProperty('--sz',rnd(1.4,4.2).toFixed(2)+'vmin');
      st.setProperty('--dx',(sign()*rnd(2,14)).toFixed(1)+'vw');
    }
    wrap.appendChild(p);
  }
  layer.appendChild(wrap);
  return wrap;
}

// ── Win cutscene (#cs-layer) ───────────────────────────────────────────
// One sequenced "big moment" in place of the old tsumo/ron call banners
// and the standalone yakuman flash: the ツモ/ロン call → (ron) the tile
// snatch → the winning hand flips up tile by tile → a yakuman's themed
// moment (palette, particle motif, sound and its name) → dora, then yaku
// tick in → points count up and the limit-tier hanko presses in, then onEnd's results panel takes
// over. Riichi has no banner; its stick just drops onto the table
// (onRiichi). csFlashCall remains for the Store's call-style preview.
// A win can't be skipped, and once it has played through only its "Tap to
// continue" button moves on (see playWinCutscene). Every pending step
// checks csRun, so a newer cutscene or clearCutscene() (leaving the table)
// cancels whatever is still queued. csWinActive: a win cutscene owns
// #cs-layer, so the Store's call-style preview stays out of it.
let csRun=0, csWinActive=false;
// The default call (call style 'default'): a deep jade band — gradient
// #cs-jade, defined once in index.html so every band can reference it —
// with thin gold hairlines along both edges (.cs-edge).
const CS_SLASH_SVG='<svg class="cs-slash" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">'
  +'<path fill="url(#cs-jade)" d="M0,74 C110,44 290,34 520,40 C720,46 870,30 1000,22 L1000,168 C870,190 710,176 520,182 C320,190 140,200 0,164Z"/>'
  +'<path class="cs-edge" d="M0,74 C110,44 290,34 520,40 C720,46 870,30 1000,22" stroke-width="1.6" vector-effect="non-scaling-stroke"/>'
  +'<path class="cs-edge" d="M0,164 C140,200 320,190 520,182 C710,176 870,190 1000,168" stroke-width="1.6" vector-effect="non-scaling-stroke"/>'
  +'</svg>';
function csWait(ms,id){return new Promise((res,rej)=>setTimeout(()=>id===csRun?res():rej(new Error('cs-cancel')),ms));}
function clearCutscene(){
  csRun++; csWinActive=false; csEndPreviewBlock();
  const l=$('cs-layer'); if(!l) return;
  l.innerHTML=''; l.className='cs-layer'; l.removeAttribute('style');
}
function csShake(l,big){ l.classList.remove('cs-shake','cs-shake-big'); void l.offsetWidth; l.classList.add(big?'cs-shake-big':'cs-shake'); }
function csDim(l){ const d=document.createElement('div'); d.className='cs-dim'; l.appendChild(d); void d.offsetWidth; return d; }

// Slash + headline block. o: {kanji, romaji, name, eyebrow, double,
// tone:'call'|'gold'|'ym', style}. A yakuman's ('ym') has no slash. style is
// the caller's equipped call style (CALLSTYLE_CATALOG); anything but
// 'default' stages the call in that style instead (CS_STYLES). Every entrance
// is CSS animation-delay, so it needs no timers here.
function csCall(o){
  const c=document.createElement('div');
  const build=o.style&&o.style!=='default'&&CS_STYLES[o.style];
  if(build){
    const n=[...o.kanji].length;
    c.className='cs-call cs-styled';
    c.innerHTML=`<div class="cs-stage cs-st-${o.style}" style="--n:${n};--kz:${n<=1?18:n===2?16:n===3?13:n===4?10.5:8}cqw">${build(o)}</div>`;
    return c;
  }
  c.className='cs-call cs-tone-'+(o.tone||'call');
  const len=Math.min([...o.kanji].length,6);
  c.innerHTML=(o.tone==='ym'?'':CS_SLASH_SVG)+'<div class="cs-text">'
    +(o.eyebrow?`<div class="cs-eyebrow${o.double?' double':''}">${escHtml(o.eyebrow)}</div>`:'')
    +`<div class="cs-kanji cs-len${len}">${escHtml(o.kanji)}</div>`
    +`<div class="cs-romaji">${escHtml(o.romaji)}</div>`
    +(o.name?`<div class="cs-name">${escHtml(o.name)}</div>`:'')+'</div>';
  return c;
}
function csHideCall(c){ if(!c) return; c.classList.add('out'); setTimeout(()=>c.remove(),320); }

// Store call styles (see CALLSTYLE_CATALOG / CATALOG.callstyle in
// server/cosmetics.js). Each builds the inner HTML of a 16:10 .cs-stage
// sized in cqw (see .cs-stage / .cs-st-* in style.css), so every style keeps
// its proportions on any screen.
const csNames=o=>o.name?`<div class="nm">${escHtml(o.name)}</div>`:'';
const csText=o=>`<div class="k">${escHtml(o.kanji)}</div><div class="r">${escHtml(o.romaji)}</div>`+csNames(o);
const csRand=(a,b)=>(a+Math.random()*(b-a)).toFixed(2);
const CS_STYLES={
  // Folding fan: 12 gold/jade ribs snap open behind white lettering.
  sensu:o=>{
    const n=12,step=180/n,R=96,cx=100,cy=104,pt=a=>[cx+R*Math.cos(a*Math.PI/180),cy-R*Math.sin(a*Math.PI/180)];
    const [x1,y1]=pt(180),[x2,y2]=pt(180-step);
    let ribs='';
    for(let i=0;i<n;i++) ribs+=`<path class="rib" style="--i:${i};transform:rotate(${i*step}deg)" d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i%2?'#c9a84c':'#1a6b45'}" stroke="${i%2?'#8a6b20':'#0d3d28'}" stroke-width=".6"/>`;
    return `<div class="fan"><svg viewBox="0 0 200 106" aria-hidden="true">${ribs}<circle cx="100" cy="104" r="3" fill="#c9a84c"/></svg></div><div class="stack">${csText(o)}</div>`;
  },
  // Paper lantern: drops in on its cord, swings, glows; call down its side.
  lantern:o=>`<div class="col"><div class="hang"><div class="cord"></div><div class="cap"></div><div class="body"><div class="k">${escHtml(o.kanji)}</div></div><div class="cap"></div></div><div class="r">${escHtml(o.romaji)}</div>${csNames(o)}</div>`,
  // Noren: an indigo curtain, one panel per character, unfurls and sways.
  noren:o=>`<div class="col"><div class="pole"></div><div class="panels">${[...o.kanji].map((ch,i)=>`<div class="pn" style="--i:${i}"><span>${escHtml(ch)}</span></div>`).join('')}</div><div class="r">${escHtml(o.romaji)}</div>${csNames(o)}</div>`,
  // Point sticks: two scoring sticks fly in and cross under the call.
  tenbou:o=>`<div class="stack"><div class="k">${escHtml(o.kanji)}</div><div class="sticks"><div class="tb-stick st1"></div><div class="tb-stick st2"></div></div><div class="r">${escHtml(o.romaji)}</div>${csNames(o)}</div>`,
  // Fireworks: three rockets rise and burst into 16 sparks each.
  hanabi:o=>{
    const bursts=[[24,32,0,['#f0d080','#ffe9a8']],[76,28,.22,['#ff7a5a','#f0d080']],[50,22,.44,['#9fe8d0','#f5edd8']]];
    const fw=bursts.map(([x,y,d,cols])=>`<div class="fw" style="left:${x}%;top:${y}%;--d:${d}s"><div class="trail"></div>`
      +Array.from({length:16},(_,i)=>`<div class="sp" style="--a:${i*22.5}deg;--R:${(11+Math.random()*5).toFixed(1)}cqw;--c:${cols[i%2]}"></div>`).join('')+'</div>').join('');
    return `<div class="fws">${fw}</div><div class="stack">${csText(o)}</div>`;
  },
  // Cherry blossoms: petals drift across while the call blooms into focus.
  sakura:o=>`<div class="petals">${Array.from({length:34},()=>`<div class="pt" style="left:${csRand(-15,95)}%;--d:${csRand(0,.9)}s;--t:${csRand(1.8,2.6)}s;--dx:${csRand(8,30)}cqw;--rot:${csRand(360,900)}deg;--s:${csRand(.7,1.3)}"></div>`).join('')}</div><div class="stack">${csText(o)}</div>`,
  // Lightning strike: a bolt hits the call, the screen flashes, it crackles.
  kaminari:o=>`<div class="flash"></div><svg class="bolt" viewBox="0 0 120 160" aria-hidden="true"><path class="bolt-path" d="M70,0 L44,64 L66,64 L36,150 L90,52 L66,52 L86,0"/></svg><div class="stack">${csText(o)}</div>`,
};
// Store styles hold a little longer than the jade band — they have more to
// show (a lantern settling, fireworks bursting).
const csCallHold=style=>style&&style!=='default'&&CS_STYLES[style]?2000:2000;
// The call style equipped by the player in a seat — from the last
// game_state (seatCallStyles, see room.js), 'default' for bots and guests.
const csSeatStyle=seat=>lastState?.seatCallStyles?.[seat]||'default';

// Swallows every key while a call-style preview plays (capture phase, so
// it runs before any other handler) — no Esc closing the panel underneath,
// no Tab/Enter reaching a focused button. Pointer input is blocked by the
// layer itself (.blocking covers the whole screen).
function csPreviewKeyBlock(e){ e.preventDefault(); e.stopImmediatePropagation(); }
function csEndPreviewBlock(){ window.removeEventListener('keydown',csPreviewKeyBlock,true); }

// A call that plays over the table and clears itself (now only the Store /
// Personalisation preview, which lifts the layer above the panels with
// .cs-preview). The preview locks out all input until it has fully cleared.
function csFlashCall(o,preview){
  const l=$('cs-layer'); if(!l||csWinActive) return; // a win cutscene owns the layer
  const id=++csRun;
  l.innerHTML=''; l.className='cs-layer'+(preview?' cs-preview blocking':''); l.removeAttribute('style');
  if(preview){ document.activeElement?.blur?.(); window.addEventListener('keydown',csPreviewKeyBlock,true); }
  const dim=csDim(l); dim.classList.add('on');
  const c=csCall(o);
  l.appendChild(c);
  const hold=csCallHold(o.style);
  setTimeout(()=>{ if(id===csRun) csShake(l,false); },200);
  setTimeout(()=>{ if(id!==csRun) return; csHideCall(c); dim.classList.remove('on'); },hold);
  setTimeout(()=>{ if(id===csRun){ l.innerHTML=''; l.className='cs-layer'; csEndPreviewBlock(); } },hold+400);
}
function previewCallStyle(style){
  const name=($('iname')?.value||'').trim()||'Player';
  csFlashCall({kanji:'ツモ',romaji:'TSUMO',name:name+' wins',style},true);
}

// The most specific yaku that has a theme drives the palette, motif and
// sound, preferring a `double`-flagged one; anything unthemed (e.g. Kazoe
// Yakuman) falls back to _default's gold.
function pickYakumanTheme(yakuNames){
  const themed=(yakuNames||[]).filter(n=>YAKUMAN_THEMES[n]);
  const key=themed.find(n=>YAKUMAN_THEMES[n].double)||themed[0];
  return (key&&YAKUMAN_THEMES[key])||YAKUMAN_THEMES._default;
}
// Hand tile size for the reveal: as big as 7.5vmin, shrunk so the whole
// hand (plus melds) stays on one line, keeping the --tmd aspect ratio.
function csTileSize(count){
  const r=document.documentElement;
  const dw=parseInt(r.style.getPropertyValue('--tmd-w'))||26, dh=parseInt(r.style.getPropertyValue('--tmd-h'))||36;
  const vmin=Math.min(window.innerWidth,window.innerHeight)/100;
  const fitW=(window.innerWidth*.92-(count-1)*vmin*.4)/count;
  const w=Math.max(14,Math.floor(Math.min(vmin*7.5,fitW)));
  return {w,h:Math.round(w*dh/dw)};
}
function csFlipTile(t,w,h){
  const f=document.createElement('div'); f.className='cs-flip down';
  f.style.width=w+'px'; f.style.height=h+'px';
  const inner=document.createElement('div'); inner.className='cs-flip-in';
  const face=mkEl(t,'tmd',w,h); face.classList.add('cs-face');
  const back=document.createElement('div'); back.className='kan-back cs-back';
  inner.append(face,back); f.appendChild(inner);
  return f;
}
// rAF drives the count-up, but rAF stalls in a background tab, so a plain
// timer also lands the final value — the cutscene never hangs waiting on it.
function csCount(el,to,ms,id){
  return new Promise(res=>{ const t0=performance.now(); let over=false;
    const end=()=>{ if(over) return; over=true; if(id===csRun) el.textContent=to.toLocaleString(); res(); };
    setTimeout(end,ms+50);
    (function f(t){ if(over) return; if(id!==csRun) return end();
      const p=Math.min(1,(t-t0)/ms);
      el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString();
      p<1?requestAnimationFrame(f):end(); })(t0); });
}

// How long the finished frame holds before the standings card, when the
// sequence plays through on its own — long enough to read the hand, yaku
// and payment lines. The "Tap to continue" hint's bar drains over it.
const CS_FINAL_HOLD=8000;
// Gap between yaku/dora rows landing.
const CS_YAKU_STEP=450;
const csSeatName=m=>s=>s===mySeat?($('iname').value.trim()||'You'):(m.playerNames?.[s]||`Seat ${s}`);
// Smallest hand first, so in a double/triple ron the biggest win (often a
// yakuman) is the climax rather than being upstaged by what follows it.
const csWinnerOrder=m=>[...(m.winners||[])].sort((a,b)=>(a.han||0)-(b.han||0));
const csIsYakuman=l=>!!l&&(l.cls==='lbl-yakuman'||l.cls==='lbl-double-yakuman');
const CS_DORA_ROWS=new Set(['Dora','Ura Dora','Aka Dora','Kita']);

// "Ron · dealt in by Aki", or the tsumo split ("3,000 / 6,000", "4,000
// all") worked back from each payer's score change minus their honba share.
// prevScores is taken after this hand's riichi sticks were paid, so the
// deltas are pure payments.
// A hand with many yaku can still be taller than a short phone screen: shrink
// the whole frame (it is centred, so it spills evenly) until it fits. Every
// line is laid out from the start, only transparent, so this can run before
// the first one shows.
function csFit(rv){
  const r=[...rv.children].map(e=>[e.offsetTop,e.offsetTop+e.offsetHeight]).filter(([a,b])=>b>a);
  const need=Math.max(...r.map(x=>x[1]))-Math.min(...r.map(x=>x[0])), room=rv.clientHeight*.96;
  if(need>room) rv.style.scale=(room/need).toFixed(3);
}
function csPayLine(m,w){
  if(m.reason==='ron') return `Ron · dealt in by ${csSeatName(m)(m.loser)}`;
  if(!m.prevScores||!m.scores) return 'Tsumo';
  const honba=lastState?.honba||0;
  const paid=m.scores.map((s,i)=>i===w.winSeat?0:(m.prevScores[i]-s)-honba*100).filter(v=>v>0);
  if(!paid.length) return 'Tsumo';
  const uniq=[...new Set(paid)].sort((a,b)=>a-b);
  return 'Tsumo · '+(uniq.length===1?`${uniq[0].toLocaleString()} all`:uniq.map(v=>v.toLocaleString()).join(' / '));
}
// The honba and riichi sticks folded into the primary winner's gain. The
// round_end message only carries the NEXT round's pot, so this reads the
// last game_state (lastState), which still describes the hand just won.
function csBonusLine(m,w){
  if(w.winSeat!==m.winner) return '';
  const honba=lastState?.honba||0, sticks=lastState?.riichiSticks||0;
  const parts=[];
  if(honba) parts.push(`${honba} honba`);
  if(sticks) parts.push(`${sticks} riichi stick${sticks>1?'s':''} (+${(sticks*1000).toLocaleString()})`);
  return parts.length?'Includes '+parts.join(' · '):'';
}

// Limit-tier hanko pressed beside the points (see .cs-stamp in style.css).
// Built hidden for the animated run (runWinCutscene adds .go) or already
// Double yakuman shows the 役満
// seal with a ×2 tab rather than squeezing ダブル役満 onto it.
const CS_STAMP_IMPACT=275; // 55% of cs-stamp-press's .5s — when the seal hits
function csBuildStamp(limit){
  const tier=limit.cls.replace('lbl-','');
  return csSeal(tier==='double-yakuman'?'役満':limit.label,tier);
}
// Any hanko: txt is its characters (stacked top to bottom), tier a .t-*
// size/style class (the limit tiers).
function csSeal(txt,tier){
  const s=document.createElement('div');
  s.className=`cs-stamp t-${tier}`;
  s.setAttribute('aria-hidden','true');
  const flecks=Array.from({length:9},(_,i)=>
    `<i class="cs-stamp-dot" style="--a:${Math.round(i*40+Math.random()*24)}deg;--r:calc(var(--st) * ${csRand(.75,1.15)});--d:calc(var(--st) * ${csRand(.04,.09)})"></i>`).join('');
  // The face is an svg on a 0-100 viewBox, a clean impression (the user
  // asked for no ink-distortion texture). Characters stack top to bottom
  // like a vertical seal; the inner hairline frame doubles from sanbaiman
  // up, and a yakuman seal gets a gold rim outside it.
  const chars=[...txt], fs=chars.length>2?30:38, step=chars.length>2?28.5:38, y0=50-step*(chars.length-1)/2;
  const ym=tier==='yakuman'||tier==='double-yakuman';
  const frame=(o,w)=>`<rect x="${o}" y="${o}" width="${100-2*o}" height="${100-2*o}" rx="${Math.max(2,7-o/2)}" fill="none" stroke="#e9a49e" stroke-width="${w}"/>`;
  const face=`<svg class="cs-stamp-ink" viewBox="-6 -6 112 112"><g>`
    +(ym?'<rect x="-3.5" y="-3.5" width="107" height="107" rx="9" fill="none" stroke="#f0d080" stroke-width="3"/>':'')
    +`<rect class="cs-stamp-face" x="0" y="0" width="100" height="100" rx="7"/>`
    +frame(6,2.4)+(['sanbaiman','double-yakuman'].includes(tier)?frame(10,1.4):'')
    +chars.map((ch,i)=>`<text x="50" y="${y0+i*step}" font-size="${fs}">${escHtml(ch)}</text>`).join('')
    +'</g></svg>';
  s.innerHTML=`<i class="cs-stamp-ring"></i>${flecks}${face}`
    +(tier==='double-yakuman'?'<i class="cs-stamp-x2">×2</i>':'');
  return s;
}
// The seal's thud — a low pitch-dropping body plus a short muffled slap,
// heavier for the bigger tiers. Same FX gain stage/toggle as the discard
// click and roll-call chime (it's a table sound, not a voice line).
function playStampSfx(heavy){
  if(!discardSfxEnabled) return;
  try{
    const ctx=getFxAudioCtx().ctx, out=getDiscardGainNode();
    if(ctx.state==='suspended') ctx.resume();
    const now=ctx.currentTime, len=heavy?.32:.22;
    const osc=ctx.createOscillator(); osc.type='sine';
    osc.frequency.setValueAtTime(heavy?150:190,now);
    osc.frequency.exponentialRampToValueAtTime(heavy?42:60,now+len);
    const env=ctx.createGain();
    env.gain.setValueAtTime(heavy?.9:.65,now);
    env.gain.exponentialRampToValueAtTime(.0001,now+len);
    osc.connect(env); env.connect(out); osc.start(now); osc.stop(now+len+.02);
    const nDur=.06, buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*nDur),ctx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
    const n=ctx.createBufferSource(); n.buffer=buf;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=heavy?900:1300;
    const nEnv=ctx.createGain(); nEnv.gain.value=heavy?.7:.5;
    n.connect(lp); lp.connect(nEnv); nEnv.connect(out); n.start(now);
  }catch(e){}
}

// Yaku badge landing (see runWinCutscene's yaku step): the discard tile
// clack, played as each badge's press-in (.cs-y.in) hits, with a small bell
// on top for dora rows. Picked from the "Yaku Badge Sounds" mockup. It's
// played from a decoded buffer rather than the shared #sfx-discard element,
// so quick badges can overlap without cutting each other off. Same
// mute/volume as the stamp thud, at under half its level.
// CS_BADGE_IMPACT mirrors the 60% keyframe of cs-y-press's .3s; the clack skips
// the recording's silent start (DISCARD_SFX_LEAD) so it is heard right then,
// together with the bell. A few ms are kept, so the attack isn't clipped.
const CS_BADGE_GAIN=.45, CS_BADGE_IMPACT=180;
let csClackBuf=null, csClackLoading=false;
function csLoadClack(){
  if(csClackBuf||csClackLoading) return;
  csClackLoading=true;
  try{
    const ctx=getFxAudioCtx().ctx;
    // The promise form of decodeAudioData, so a decode failure lands in the
    // catch below instead of surfacing as an uncaught EncodingError (the
    // callback form also returns a promise that nobody was handling).
    fetch('/audio/FX/Discard.wav').then(r=>r.arrayBuffer())
      .then(b=>ctx.decodeAudioData(b))
      .then(b=>{ csClackBuf=b; })
      .catch(()=>{ csClackLoading=false; });
  }catch(e){ csClackLoading=false; }
}
function playYakuBadgeSfx(dora){
  if(!discardSfxEnabled) return;
  try{
    const ctx=getFxAudioCtx().ctx;
    if(ctx.state==='suspended') ctx.resume();
    const out=ctx.createGain(); out.gain.value=CS_BADGE_GAIN; out.connect(getDiscardGainNode());
    if(csClackBuf){
      const s=ctx.createBufferSource(); s.buffer=csClackBuf;
      s.connect(out); s.start(0,(DISCARD_SFX_LEAD-4)/1000);
    } else { playDiscardSfx((DISCARD_SFX_LEAD-4)/1000); csLoadClack(); } // not decoded yet: plain clack this once
    if(dora){
      const now=ctx.currentTime;
      for(const [f,peak,len] of [[1200,.28,.35],[2400,.14,.22]]){
        const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=f;
        const e=ctx.createGain(); e.gain.setValueAtTime(peak,now); e.gain.exponentialRampToValueAtTime(.0001,now+len);
        o.connect(e); e.connect(out); o.start(now); o.stop(now+len+.02);
      }
    }
  }catch(e){}
}

// One winner's reveal block: name, hand (+ melds), dora/ura dora, yaku and
// points. Built face-down/hidden; runWinCutscene reveals it step by step.
function csBuildReveal(m,w,o){
  const limit=limitLabel(w.han||0,w.fu||0);
  const gain=m.prevScores&&m.scores?m.scores[w.winSeat]-m.prevScores[w.winSeat]:(w.pay||0);
  const rv=document.createElement('div'); rv.className='cs-reveal';
  rv.innerHTML='<div class="cs-who"></div><div class="cs-hand"></div><div class="cs-dora"></div><div class="cs-yaku"></div>'
    +'<div class="cs-pts"><div class="cs-pts-num"><b>0</b></div><span></span><span></span><span></span></div>';
  const who=rv.querySelector('.cs-who');
  const label=document.createElement('span');
  label.textContent=csSeatName(m)(w.winSeat)+(o.count>1?` · ${o.index+1} / ${o.count}`:'');
  who.appendChild(label);

  const hand=(w.hand||[]).filter(Boolean), melds=w.melds||[];
  const meldTiles=melds.reduce((n,md)=>n+(md.kanType==='ankan'?4:md.tiles.length),0);
  const {w:tw,h:th}=csTileSize(hand.length+meldTiles+(melds.length?1:0));
  const handEl=rv.querySelector('.cs-hand');
  handEl.style.setProperty('--cs-tw',tw+'px'); handEl.style.setProperty('--cs-th',th+'px');
  const flips=hand.map(t=>{ const f=csFlipTile(t,tw,th); handEl.appendChild(f); return f; });
  flips.at(-1)?.classList.add('cs-win-tile'); // the winning tile is always last in w.hand
  if(melds.length){
    const mg=document.createElement('div'); mg.className='cs-melds';
    for(const md of melds) appendEndPanelMeld(mg,md,tw,th);
    handEl.appendChild(mg);
  }
  const dora=rv.querySelector('.cs-dora');
  const dw=Math.max(12,Math.round(tw*.6)), dh=Math.round(th*.6);
  const doraGroup=(lbl,tiles)=>{ if(!tiles?.length) return;
    const s=document.createElement('span'); s.textContent=lbl; dora.appendChild(s);
    for(const t of tiles) dora.appendChild(mkEl(t,'tmd',dw,dh)); };
  doraGroup('Dora',m.dora);
  if(w.riichi) doraGroup('Ura Dora',m.uraDora);

  // Yaku rows, then the server's itemized Dora/Ura Dora/Aka Dora/Kita rows
  // (see _buildYakuList in room.js), styled as their own group. The
  // running han total (.cs-han) ticks up as each row lands; it's left out
  // for a named yakuman, whose rows aren't counted in han.
  const yk=rv.querySelector('.cs-yaku');
  const rows=(w.yakuList||[]).map(y=>{
    const row=document.createElement('div');
    row.className='cs-y'+(CS_DORA_ROWS.has(y.name)?' cs-y-dora':'');
    row.dataset.han=y.han||0;
    const hanTxt=y.han>=26?'ダブル役満':y.han>=13?'役満':`${y.han} Han`;
    row.innerHTML=`<span class="cs-yj">${escHtml(y.jp||y.name)}</span><span class="cs-yn">${escHtml(y.name)}</span><span class="cs-yh">${hanTxt}</span>`;
    yk.appendChild(row); return row;
  });
  let hanTotal=null;
  if(!(w.yakuList||[]).some(y=>y.han>=13)){
    hanTotal=document.createElement('div'); hanTotal.className='cs-han';
    hanTotal.innerHTML=`<span>合計</span><b>0</b><span>Han</span>`;
    yk.after(hanTotal);
  }

  const pts=rv.querySelector('.cs-pts'), [l1,l2,l3]=pts.querySelectorAll(':scope>span');
  const stamp=limit?csBuildStamp(limit):null;
  if(stamp) pts.querySelector('.cs-pts-num').appendChild(stamp);
  l1.textContent=csIsYakuman(limit)?`${limit.en} · ${limit.label}`
    :`${w.han} Han`+(w.fu?` · ${w.fu} Fu`:'')+(limit?` · ${limit.en} ${limit.label}`:'');
  l2.textContent=csPayLine(m,w);
  l3.textContent=csBonusLine(m,w);
  return {rv,flips,rows,hanTotal,pts,gain,limit,stamp};
}

// done() shows the standings card. The sequence can't be skipped: the
// layer swallows taps (so nothing reaches the table underneath) but does
// nothing with them. Once played through it holds CS_FINAL_HOLD with a
// "Tap to continue" button — the only thing that continues early — and
// then continues by itself. Never called after clearCutscene, which means
// the player left the table.
function playWinCutscene(m,done){
  const l=$('cs-layer'), winners=m.winners||[];
  if(!l||!winners.length){ done(); return; }
  clearCutscene();
  const id=csRun;
  let finished=false;
  const finish=()=>{ if(finished) return; finished=true; clearCutscene(); done(); };
  csWinActive=true;
  l.className='cs-layer blocking';
  runWinCutscene(m,l,id)
    .then(()=>{
      const btn=document.createElement('button'); btn.type='button'; btn.className='cs-skip';
      btn.textContent='Tap to continue'; btn.onclick=finish;
      const bar=document.createElement('i'); bar.className='cs-hold-bar';
      bar.style.animationDuration=CS_FINAL_HOLD+'ms';
      btn.appendChild(bar); l.appendChild(btn);
      return csWait(CS_FINAL_HOLD,id);
    })
    .then(finish,e=>{ if(e?.message!=='cs-cancel') finish(); });
}

// Ron snatch — between the cutscene's ロン call and the hand reveal (see
// runWinCutscene), the ron tile glows in the discarder's pond, then a copy
// of it lifts off and flies into each
// winner's hand (one copy per winner on a double/triple ron), turning to
// face the winner on the way. Only when the ron tile really is the last
// discard in that pond: a chankan (robbed kakan) or robbed kita never
// reached the pond, so those go straight to the cutscene. The copies live
// in a fixed layer just under #cs-layer, so the cutscene's dim covers them;
// clearRonSnatch removes it when the cutscene ends or the player leaves
// (clearActiveBanners). Sequenced on timers, not on the animations'
// .finished, so a background tab (where animations can stall) never holds
// the round end up.
// The clack starts DISCARD_SFX_LEAD early, so it is heard as the tile lands.
// HOLD: how long the snatched tile rests in the winner's hand, in plain
// view, before the reveal darkens the table.
const RON_SNATCH_LIFT=320, RON_SNATCH_FLY=620, RON_SNATCH_HOLD=1100;
let ronSnatchRun=0;
function clearRonSnatch(){
  ronSnatchRun++;
  document.querySelectorAll('.ron-snatch-layer').forEach(e=>e.remove());
  document.querySelectorAll('.ron-hot').forEach(e=>e.classList.remove('ron-hot'));
  table3d?.endSnatch();
}
// Summed rotation of an element and its ancestors, in degrees — the seat
// containers (.dz*, .pa-*, #hd*) are all rotated toward their owners.
function screenRotation(el){
  let a=0;
  for(let e=el;e&&e!==document.documentElement;e=e.parentElement){
    const t=getComputedStyle(e).transform;
    if(t&&t!=='none'){ const mx=new DOMMatrixReadOnly(t); a+=Math.atan2(mx.b,mx.a)*180/Math.PI; }
  }
  return a;
}
function playRonSnatch(m,done){
  clearRonSnatch();
  const id=ronSnatchRun;
  const winners=(m.winners||[]).filter(w=>w.hand?.length);
  const tileObj=(lastState?.discards?.[m.loser]||[]).at(-1);
  const seatId=s=>P[(s-mySeat+numSeats)%numSeats];
  const src=[...($('dz'+seatId(m.loser))?.querySelectorAll('.tmd')||[])].at(-1);
  if(!winners.length||!tileObj||!src||tileObj.id!==winners[0].hand.at(-1)?.id
    ||matchMedia('(prefers-reduced-motion: reduce)').matches){ done(); return; }
  if(isT3d()){
    table3d.snatch(tileObj.id,winners.map(w=>seatId(w.winSeat)),RON_SNATCH_LIFT,RON_SNATCH_FLY);
    setTimeout(()=>{ if(id===ronSnatchRun) playDiscardSfx(); },RON_SNATCH_LIFT+RON_SNATCH_FLY-DISCARD_SFX_LEAD);
    setTimeout(()=>{ if(id===ronSnatchRun) done(); },RON_SNATCH_LIFT+RON_SNATCH_FLY+RON_SNATCH_HOLD);
    return;
  }
  // A seat's facing is its discard zone's rotation (0 for me).
  const facing=s=>screenRotation($('dz'+seatId(s)));
  const centre=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
  // Just past the winner's own right-hand end of their hand row (where a
  // drawn tile sits) — picked by direction, not DOM order, since each
  // opponent's row is rotated differently (the right seat's last DOM tile
  // is at their LEFT, by the nameplate). Their right is their facing
  // rotated from screen-right: +x for me, up for the right seat, etc.
  const handDest=s=>{
    const tiles=[...($(s===mySeat?'hdb':'hd'+seatId(s))?.querySelectorAll(s===mySeat?'.tlg':'.tsm')||[])];
    if(!tiles.length) return null;
    const angle=facing(s), th=angle*Math.PI/180, ux=Math.cos(th), uy=Math.sin(th);
    const cs=tiles.map(t=>centre(t.getBoundingClientRect()));
    const end=cs.reduce((a,b)=>b.x*ux+b.y*uy>a.x*ux+a.y*uy?b:a);
    const step=cs.length>1?Math.hypot(cs[1].x-cs[0].x,cs[1].y-cs[0].y):tiles[0].offsetWidth;
    return {x:end.x+ux*step*1.4,y:end.y+uy*step*1.4,w:tiles[0].offsetWidth,angle};
  };
  const layer=document.createElement('div'); layer.className='ron-snatch-layer';
  document.body.appendChild(layer);
  src.classList.add('ron-hot');
  setTimeout(()=>{
    if(id!==ronSnatchRun) return;
    const c0=centre(src.getBoundingClientRect()), w=src.offsetWidth, h=src.offsetHeight, a0=facing(m.loser);
    const lift=Math.min(innerWidth,innerHeight)*.08;
    src.style.visibility='hidden';
    for(const win of winners){
      const d=handDest(win.winSeat); if(!d) continue;
      // Plain tile in flight and in the hand — only the pond tile glows.
      const c=mkElMd(tileObj); c.classList.add('ron-snatch');
      c.style.left=(c0.x-w/2)+'px'; c.style.top=(c0.y-h/2)+'px';
      layer.appendChild(c);
      // Shortest turn to the winner's facing; never shrinks below pond
      // size, so it stays readable beside an opponent's small hand tiles.
      const dx=d.x-c0.x, dy=d.y-c0.y, da=((d.angle-a0)%360+540)%360-180, sc=Math.max(1,d.w/w);
      c.animate([
        {transform:`translate(0,0) rotate(${a0}deg) scale(1)`},
        {transform:`translate(${dx*.4}px,${dy*.4-lift}px) rotate(${a0+da*.5}deg) scale(1.5)`,offset:.45},
        {transform:`translate(${dx}px,${dy}px) rotate(${a0+da}deg) scale(${sc})`}
      ],{duration:RON_SNATCH_FLY,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    }
    setTimeout(()=>{ if(id===ronSnatchRun) playDiscardSfx(); },RON_SNATCH_FLY-DISCARD_SFX_LEAD);
    setTimeout(()=>{ if(id===ronSnatchRun) done(); },RON_SNATCH_FLY+RON_SNATCH_HOLD);
  },RON_SNATCH_LIFT);
}


async function runWinCutscene(m,l,id){
  csLoadClack(); // decode the badge clack while the call plays
  const name=csSeatName(m);
  const names=(m.winners||[]).map(x=>name(x.winSeat));
  const order=csWinnerOrder(m);

  // 1 — call: who won (who dealt in shows on the points line later)
  const dim=csDim(l); dim.classList.add('on');
  // Staged in the (primary) winner's equipped call style.
  const callStyle=csSeatStyle(m.winner);
  let c=csCall({kanji:m.reason==='tsumo'?'ツモ':'ロン',romaji:m.reason==='tsumo'?'TSUMO':'RON',
    name:names.join(' · ')+(names.length>1?' win':' wins'),style:callStyle});
  l.appendChild(c);
  await csWait(200,id); csShake(l,false);
  await csWait(csCallHold(callStyle),id); csHideCall(c);
  // Ron: once the call clears, lift the dim off the table and let the ron
  // tile fly from the discarder's pond to the winner(s) before the reveal.
  if(m.reason==='ron'){
    dim.classList.remove('on');
    await new Promise(res=>playRonSnatch(m,res));
    await csWait(0,id); // stop here if the player left the table during the snatch
  }
  dim.classList.add('heavy');

  // 2-5 for each winner: hand reveal → a yakuman's moment → dora, yaku → points, limit tier
  let prev=null;
  for(let i=0;i<order.length;i++){
    const w=order[i];
    const {rv,flips,rows,hanTotal,pts,gain,limit,stamp}=csBuildReveal(m,w,{index:i,count:order.length});
    if(prev){ prev.classList.remove('on'); const p=prev; setTimeout(()=>p.remove(),260); await csWait(260,id); }
    // a previous winner's yakuman theme doesn't carry over
    l.removeAttribute('style'); dim.classList.remove('ym'); l.querySelectorAll('.yakuman-motif').forEach(e=>e.remove());
    const isYm=csIsYakuman(limit), doraEl=rv.querySelector('.cs-dora');
    doraEl.classList.toggle('wait',isYm);
    l.appendChild(rv); csFit(rv); void rv.offsetWidth; rv.classList.add('on'); prev=rv;
    await csWait(250,id);
    for(const f of flips.slice(0,-1)){ f.classList.remove('down'); await csWait(60,id); }
    await csWait(220,id);
    flips.at(-1)?.classList.remove('down');
    rv.querySelector('.cs-melds')?.classList.add('on');
    await csWait(550,id);

    // A yakuman's themed moment (palette, motif, sound, its name) comes right
    // after the hand: the dora and the yaku wait for it. Every limit tier —
    // mangan up, yakuman included — is stamped beside the points once they've
    // counted up (below).
    if(isYm){
      const isDouble=limit.cls==='lbl-double-yakuman';
      const theme=pickYakumanTheme((w.yakuList||[]).map(y=>y.name));
      const named=theme!==YAKUMAN_THEMES._default;
      const st=l.style;
      st.setProperty('--ym-ink',theme.ink); st.setProperty('--ym-glow',theme.glow);
      st.setProperty('--ym-glow2',theme.glow2||theme.glow); st.setProperty('--ym-accent',theme.accent||theme.glow2||theme.glow);
      st.setProperty('--ym-scrim-a',theme.scrimA); st.setProperty('--ym-scrim-b',theme.scrimB||'rgba(0,0,0,.93)');
      dim.classList.add('ym');
      spawnYakumanMotif(l,{...theme,count:(theme.count||26)+(isDouble?12:0)});
      playYakumanSfx(isDouble&&theme.soundDouble?theme.soundDouble:theme.sound);
      c=csCall({tone:'ym',double:isDouble,
        kanji:named?theme.jp:limit.label,romaji:named?theme.romaji:limit.en.toUpperCase(),
        eyebrow:named?limit.label:''});
      // In the space under the hand, however high that ended up.
      c.style.top=(rv.querySelector('.cs-hand').getBoundingClientRect().bottom-l.getBoundingClientRect().top)+'px';
      l.appendChild(c);
      await csWait(220,id); csShake(l,true);
      await csWait(2000,id); csHideCall(c);
      await csWait(300,id);
      doraEl.classList.remove('wait');
      await csWait(400,id);
    }

    // One row at a time (CS_YAKU_STEP apart), a beat's pause before the dora
    // group starts, and the han total popping up by each row's han as it lands.
    hanTotal?.classList.add('on');
    let han=0, doraStarted=false;
    for(const row of rows){
      const dora=row.classList.contains('cs-y-dora');
      if(dora&&!doraStarted){ doraStarted=true; await csWait(350,id); }
      row.classList.add('in');
      // Clack on the press's impact.
      setTimeout(()=>{ if(id===csRun) playYakuBadgeSfx(dora); },CS_BADGE_IMPACT);
      if(hanTotal){
        han+=Number(row.dataset.han)||0;
        const b=hanTotal.querySelector('b'); b.textContent=han;
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      }
      await csWait(CS_YAKU_STEP,id);
    }
    await csWait(380,id);

    pts.classList.add('on');
    await csCount(pts.querySelector('b'),gain,isYm?1300:900,id);
    if(stamp){
      await csWait(220,id);
      stamp.classList.add('go');
      await csWait(CS_STAMP_IMPACT,id);
      const heavy=!['lbl-mangan','lbl-haneman'].includes(limit.cls);
      csShake(l,heavy); playStampSfx(heavy);
      await csWait(isYm?900:650,id);
    }
    await csWait(i<order.length-1?1800:400,id);
  }
}

function setFxVolume(val){
  fxVolume=(val/100)*4; // 0-100 slider maps to 0-4.0 gain
  if(fxGainNode) fxGainNode.gain.value=fxVolume;
  const lbl=$('fx-vol-label'); if(lbl) lbl.textContent=val+'%';
  try{ localStorage.setItem('mj-fx-vol',val); }catch(e){}
}

function toggleFx(){
  fxEnabled=!fxEnabled;
  const btn=$('bfx'); if(btn) btn.classList.toggle('off',!fxEnabled);
  try{ localStorage.setItem('mj-fx',fxEnabled?'1':'0'); }catch(e){}
}

function toggleDiscardSfx(){
  discardSfxEnabled=!discardSfxEnabled;
  const btn=$('bdiscard-sfx'); if(btn) btn.classList.toggle('off',!discardSfxEnabled);
  try{ localStorage.setItem('mj-discard-sfx',discardSfxEnabled?'1':'0'); }catch(e){}
}

// ── 3D table ────────────────────────────────────────────────────────────────
// The only table players see, live and in replays (table3d.js on three.js,
// downloaded as soon as the screen is landscape). A 2D table is still drawn
// underneath, hidden: the nameplates, action buttons, status and dora panel are
// its elements, and it is the stand-in where 3D can't run at all (no WebGL), so
// the game stays playable. Which one shows is just a class on <body>: .t3d, or
// .t3-wait while the 3D one is on its way (style.css).
let table3dOn=false, table3d=null, table3dLoading=false, table3dLosses=0;
const isT3d=()=>document.body.classList.contains('t3d');
const onTable=()=>!!(inGame||(rp&&rp.tv));
// The graphics can't be set up in a background tab, so that waits for the page to
// be looked at (syncTable3d).
function startTable3d(){
  table3dOn=true; syncTable3d();
  document.addEventListener('visibilitychange',syncTable3d);
}
async function loadTable3d(){
  if(table3d||table3dLoading) return;
  table3dLoading=true;
  try{
    const mod=await import('/table3d.js?v='+encodeURIComponent(APP_VERSION));
    table3d=await mod.createTable3D({host:document.querySelector('#s-game .table'),tiles:window.JanshinTiles,
      onTile:clickTile,onLayout:placeTable3dOverlays,blocks:table3dBlocks,onLost:lostTable3d});
  }catch(e){ console.warn('3D table unavailable',e); dropTable3d(); }
  table3dLoading=false;
  if(syncTable3d()) redrawTable();
}
// 3D can't run here (no WebGL, download failed): the 2D stand-in for the rest of
// this visit. The next visit tries again.
function dropTable3d(){
  table3dOn=false;
  if(syncTable3d()) redrawTable();
  if(onTable()) toast("This device couldn't show the 3D table");
}
// The browser took the graphics away (often a phone, while the page was in the
// background): set the 3D table up again, unless it keeps happening.
function lostTable3d(){
  document.querySelector('.t3-canvas')?.remove(); table3d=null;
  if(++table3dLosses>3){ dropTable3d(); return; }
  syncTable3d();
}
// Landscape only: portrait is too narrow for the seat's-eye view. Returns
// whether the table switched between 2D and 3D. Also fetches the 3D code the
// first time it could be used.
function syncTable3d(){
  const wide=window.innerWidth>window.innerHeight;
  if(table3dOn&&wide&&!table3d&&!document.hidden) loadTable3d();
  const on=!!(table3dOn&&table3d&&onTable()&&wide);
  document.body.classList.toggle('t3-wait',table3dOn&&!table3d&&onTable()&&wide);
  if(on===isT3d()) return false;
  document.body.classList.toggle('t3d',on);
  table3d?.setActive(on);
  updateTileSizes();
  if(onTable()) refitAllNameplates();   // the plates differ between the two tables
  return true;
}
// Silent redraw of the current state in whichever table is showing.
function redrawTable(){
  if(rp&&rp.tv){ renderReplay(); return; }
  if(!inGame||!lastState) return;
  const v=buildTableView(lastState,lastState);
  draw2D(v); draw3D(v,true); drawActions(lastState);
}
function draw3D(v,snap){ if(isT3d()) table3d.render(v,{snap,sel:selId}); }
// The page's own panels that lie over the 3D table (dora top left, chat and
// help buttons top right), in the table area's pixels.
function table3dBlocks(){
  const box=document.querySelector('#s-game .table').getBoundingClientRect();
  return ['dora-panel','chat-bar','assist-bar'].map(id=>$(id).getBoundingClientRect()).filter(b=>b.width)
    .map(b=>({left:b.left-box.left,right:b.right-box.left,top:b.top-box.top,bottom:b.bottom-box.top}));
}
// The action buttons pop up centred just above my hand, always in the same
// place, with room for a selected tile to stand up. They may lie on top of any
// tiles there, since they only show when I have something to decide.
let table3dHand=null;
function placeTable3dButtons(){
  if(!table3dHand||!isT3d()) return;
  const {rackHeight,lift}=table3dHand, css=document.body.style;
  css.setProperty('--t3-act',(rackHeight+lift+3).toFixed(1)+'px');
  css.setProperty('--t3-act-h',$('actbar').offsetHeight+'px');   // the tile pickers open above them
}
// Hangs the nameplates and action bar on the 3D view (see .t3d in style.css).
// Each plate has one fixed spot (fixPlates in table3d.js), whatever is on the
// table: mine and the across one beside their owner's discards (the across one
// just below their hand), growing away from them, the side ones at the rim, pushed below a panel and kept on screen.
// They are all the same size, whoever and however many are playing: it goes by
// the screen alone (plateScale), a step smaller only where one would otherwise
// touch a discard or a panel, with 3 players or with 4.
let table3dLayout=null;
const plateSizes=new Map();   // by zoom: measuring is slow, and this runs after every tile
// How much the plates are enlarged from the size in style.css, where a name is
// 8px. They grow faster than the screen does, so they are large on a big screen
// and small on a phone, and always have room.
function plateScale(){
  const box=rp&&rp.tv&&document.querySelector('#s-game .table');   // a replay's table shares the screen with the review
  const screen=box?Math.min(box.clientWidth,box.clientHeight*16/9):Math.min(innerWidth,innerHeight*16/9);
  return Math.max(7,screen*.0139-.85)/8;
}
function placeTable3dOverlays(layout){
  table3dLayout=layout;
  const {width,height,rackHeight,plates,lift}=layout, EDGE=6;
  const css=document.body.style; css.setProperty('--t3-rack',rackHeight.toFixed(1)+'px');
  table3dHand={rackHeight,lift};
  const blocks=table3dBlocks();
  const shown=['b','r','t','l'].map(id=>({id,el:document.querySelector(id==='b'?'.np-wrap-b .np-inner':'.np-wrap-'+id),at:plates[id]})).filter(p=>p.el?.offsetWidth);
  if(!shown.length){ placeTable3dButtons(); return; }
  const sizeAt=zoom=>{
    const key=[zoom,innerWidth,innerHeight].join();
    if(!plateSizes.has(key)){
      css.setProperty('--np-zoom',zoom);
      plateSizes.set(key,{w:shown[0].el.offsetWidth,h:shown[0].el.offsetHeight});
    }
    return plateSizes.get(key);
  };
  // In a replay the side players' hands lie open, so the plates keep off them:
  // outside the row, as near the wanted height as it leaves room for.
  const lineX=([a,b],y)=>a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);
  const besideRow=(id,at,w,h,want,blocks)=>{
    const out=id==='r'?1:-1, start=Math.max(EDGE,Math.min(want,height-h-EDGE));
    for(let i=0;i<height;i+=4) for(const y of [start-i,start+i]){
      if(y<EDGE||y>height-h-EDGE) continue;
      const edge=Math.max(...at.row.flatMap(l=>[y,y+h].map(q=>out*lineX(l,q))))+EDGE;
      const x=out>0?Math.max(edge,at.start??edge):Math.min(-edge,at.end??-edge)-w, fit=out>0?Math.min(x,width-w-EDGE):Math.max(x,EDGE);
      if(out*fit+(out>0?0:-w)<edge) continue;
      if(blocks.some(b=>fit<b.right+EDGE&&fit+w>b.left-EDGE&&y<b.bottom+EDGE&&y+h>b.top-EDGE)) continue;
      return {x:fit,y,w,h,clear:true};
    }
    return null;
  };
  const placeOne=({id,at},zoom,sides,taken)=>{
    const {w,h}=sizeAt(zoom), ends=at.end!==undefined;
    const open=!!(at.row&&rp&&rp.tv), free=open&&besideRow(id,at,w,h,at.y-h/2,blocks);
    if(free) return free;
    let x=ends?at.end-w:at.start, y=at.top??at.y-h/2, clear=!open;
    if(id==='b') x=Math.min(at.near-w,Math.max(x,at.room));
    if(id==='t') x=Math.max(at.near,Math.min(x,at.room-w));
    if(id==='b') y=Math.min(y,height-at.hand-h-EDGE/2-(rp&&rp.tv?lift*1.7:0));   // a replay's You/Best labels stand above my hand
    if(id==='t') y=Math.min(y,at.bottom-h-EDGE);
    if(id==='r'||id==='l') x=Math.max(EDGE,Math.min(width-w-EDGE,x));
    for(const b of blocks) if(x<b.right+EDGE&&x+w>b.left-EDGE&&y<b.bottom+1&&y+h>b.top-EDGE){
      const gap=id==='t'?Math.min(EDGE,(at.bottom-b.bottom-h)/2):EDGE;   // the across plate fits between the chat and the right pond
      if(gap>=1) y=b.bottom+gap; else clear=false;
    }
    const beside=!at.pond||y>at.pond.bottom||y+h<at.pond.top||(id==='r'?x>=at.pond.x:x+w<=at.pond.x);
    if(x<EDGE||x+w>width-EDGE||!beside) clear=false;
    // Mine and the across one, where the table is too small for them to lie
    // between the open hands: beside it, mine at the bottom left, theirs at the
    // top right.
    if(rp&&rp.tv&&(id==='b'||id==='t')){
      const side=id==='b'?'l':'r', out=id==='b'?-1:1, row=sides[side];
      if(row&&row.inner.some(l=>[y,y+h].some(q=>out*((out>0?x+w:x)-lineX(l,q))>-2)))
        return besideRow(side,{row:row.row},w,h,id==='b'?height:0,[...blocks,...taken])||{x,y,w,h,clear:false};
    }
    return {x,y,w,h,clear};
  };
  // The side plates first: the other two may have to go round them.
  const placeSet=(set,zoom)=>{
    const sides=Object.fromEntries(set.map(p=>[p.id,p.at])), done={};
    for(const p of [...set].sort((a,b)=>!!b.at.row-!!a.at.row))
      done[p.id]=placeOne(p,zoom,sides,Object.values(done).map(o=>({left:o.x,right:o.x+o.w,top:o.y,bottom:o.y+o.h})));
    return set.map(p=>done[p.id]);
  };
  let zoom=plateScale();
  const sets=[shown,['b','r','t','l'].filter(id=>plates.other[id]).map(id=>({id,at:plates.other[id]}))];
  while(zoom>.75&&sets.some(s=>placeSet(s,zoom).some(p=>!p.clear))) zoom*=.95;
  const spots=placeSet(shown,zoom);
  css.setProperty('--np-zoom',zoom);
  shown.forEach(({el},i)=>{
    const o=spots[i];
    el.style.setProperty('--t3x',(o.x+o.w/2).toFixed(1)+'px');
    el.style.setProperty('--t3y',(o.y+o.h/2).toFixed(1)+'px');
  });
  placeTable3dButtons();
}

function setDiscardVolume(val){
  discardSfxVolume=(val/100)*2;
  if(discardGainNode) discardGainNode.gain.value=discardSfxVolume;
  const lbl=$('discard-vol-label'); if(lbl) lbl.textContent=val+'%';
  try{ localStorage.setItem('mj-discard-vol',val); }catch(e){}
}

// Lazily creates the shared "FX" gain stage (Settings > FX — discardSfxEnabled/
// discardSfxVolume) — factored out of playDiscardSfx so playNameplateSfx
// below can feed its synthesized tone through the exact same volume/mute
// control instead of the "Voice" one (fxGainNode/playSfx) that Pon/Riichi/
// etc. use, since a reveal chime isn't a character voice line.
function getDiscardGainNode(){
  if(!discardGainNode){
    const ctx=getFxAudioCtx().ctx;
    discardGainNode=ctx.createGain();
    discardGainNode.gain.value=discardSfxVolume;
    discardGainNode.connect(ctx.destination);
  }
  return discardGainNode;
}

// from: seconds into the recording to start at.
function playDiscardSfx(from=0){
  if(!discardSfxEnabled) return;
  const el=$('sfx-discard');
  if(!el) return;
  try{
    const gainNode=getDiscardGainNode();
    if(!_fxConnectedEls.has(el)){
      const src=getFxAudioCtx().ctx.createMediaElementSource(el);
      src.connect(gainNode);
      _fxConnectedEls.add(el);
    }
    if(getFxAudioCtx().ctx.state==='suspended') getFxAudioCtx().ctx.resume();
  }catch(e){}
  el.currentTime=from;
  el.volume=1.0;
  el.play().catch(()=>{});
}

// The clack of a discard or a banked North, timed so it is heard as the tile touches down. The
// recording opens with DISCARD_SFX_LEAD ms of silence, which is just when the
// 2D drop lands (55% of PLACE_DROP_MS); the 3D throw takes longer, so there
// the sound waits for the rest of the flight.
const DISCARD_SFX_LEAD=190;
function playDiscardLanding(){
  const wait=isT3d()?table3d.flightMs()-DISCARD_SFX_LEAD:0;
  if(wait>0) setTimeout(playDiscardSfx,wait); else playDiscardSfx();
}

// Reveal chime for the game-start roll call (see gameStartIntro) — a
// synthesized sword "shing" (Web Audio noise + oscillators, no bundled
// audio file needed, since nothing already in public/audio fit: the
// discard click is a tile clack, the Voice lines are Pon/Riichi/etc. call-
// outs). Two layered parts: a short bright noise burst standing in for the
// blade's air-cut/friction, then a handful of inharmonic high sines
// (like a struck blade's overtones) ringing out together underneath it.
// Shares the discard click's own FX gain stage/mute toggle rather than the
// Voice one, since this isn't a character voice line either.
function playNameplateSfx(){
  if(!discardSfxEnabled) return;
  try{
    const ctx=getFxAudioCtx().ctx;
    const gainNode=getDiscardGainNode();
    if(ctx.state==='suspended') ctx.resume();
    const now=ctx.currentTime;

    // "Shhk" — a short highpassed noise burst, gone before the ring below
    // really gets going.
    const noiseDur=0.08;
    const noiseBuf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*noiseDur),ctx.sampleRate);
    const data=noiseBuf.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length); // linear fade-out, not a hard cutoff
    const noise=ctx.createBufferSource();
    noise.buffer=noiseBuf;
    const noiseFilter=ctx.createBiquadFilter();
    noiseFilter.type='highpass';
    noiseFilter.frequency.value=2500;
    const noiseEnv=ctx.createGain();
    noiseEnv.gain.setValueAtTime(0.4,now);
    noiseEnv.gain.exponentialRampToValueAtTime(0.0001,now+noiseDur);
    noise.connect(noiseFilter);noiseFilter.connect(noiseEnv);noiseEnv.connect(gainNode);
    noise.start(now);noise.stop(now+noiseDur);

    // Metallic ring — inharmonic (non-integer-multiple) high sines read as
    // "struck metal" rather than a musical chord; each drifts slightly flat
    // and decays together, like a blade's overtones settling.
    [3200,4700,6100].forEach((freq,idx)=>{
      const osc=ctx.createOscillator();
      osc.type='sine';
      osc.frequency.setValueAtTime(freq,now);
      osc.frequency.exponentialRampToValueAtTime(freq*0.85,now+0.5);
      const env=ctx.createGain();
      env.gain.setValueAtTime(0,now);
      env.gain.linearRampToValueAtTime(0.22/(idx+1),now+0.006+idx*0.004); // higher overtones quieter, staggered so the onset doesn't sound too synced
      env.gain.exponentialRampToValueAtTime(0.0001,now+0.5);
      osc.connect(env);env.connect(gainNode);
      osc.start(now);osc.stop(now+0.55);
    });
  }catch(e){}
}

function toggleMusic(){
  musicEnabled=!musicEnabled;
  const btn=$('bmute');
  if(musicEnabled){
    if(btn) btn.classList.remove('off');
    if(inGame) playGameMusic(); else playLobbyMusic();
  } else {
    stopLobbyMusic(); stopGameMusic();
    if(btn) btn.classList.add('off');
  }
  try{ localStorage.setItem('mj-music',musicEnabled?'1':'0'); }catch(e){}
}

// LOBBY
let gameMode='tonpuu'; // 'tonpuu' or 'hanchan'
let variant='yonma'; // 'yonma' (4-player, default) or 'sanma' (3-player)

function setMode(mode){
  gameMode=mode;
  $('btn-tonpuu').classList.toggle('active', mode==='tonpuu');
  $('btn-hanchan').classList.toggle('active', mode==='hanchan');
  try{ localStorage.setItem('mj-game-mode',mode); }catch(e){}
  updateMatchSummary();
}

function setVariant(v){
  variant=v;
  $('btn-yonma').classList.toggle('active', v==='yonma');
  $('btn-sanma').classList.toggle('active', v==='sanma');
  const n=v==='sanma'?3:4;
  $('tonpuu-sub').textContent=`TONPUU · ${n} rounds`;
  $('hanchan-sub').textContent=`HANCHAN · ${n*2} rounds`;
  updateSlotCount();
  try{ localStorage.setItem('mj-variant',v); }catch(e){}
  updateMatchSummary();
}

// Live readout of the current Match Settings picks — mode/player-count in
// the match bar, other active rules right below it (see #match-bar
// in index.html) — since Game Mode/Players/Rules all moved into the
// settings modal, without this there'd be no way to tell what you're about
// to queue for. Skipped once a room exists: renderWaitingRules (below)
// owns both elements from that point on, showing the room's actual, frozen
// settings instead of whatever's currently picked for the NEXT one.
function updateMatchSummary(){
  if(currentRoomMode!=null) return;
  const header=$('lobby-header');
  if(header){
    const modeLabel=gameMode==='hanchan'?'半荘戦 HANCHAN':'東風戦 TONPUU';
    const variantLabel=variant==='sanma'?'三人麻雀 SANMA':'四人麻雀 YONMA';
    header.textContent=`${modeLabel} · ${variantLabel}`;
  }
  const el=$('lobby-rules-summary'); if(!el) return;
  const RULE_LABELS={akaDora:'Aka Dora',kuitanAri:'Kuitan',doubleRon:'Double Ron',nagashiMangan:'Nagashi Mangan',chonbo:'Chonbo'};
  const onRules=Object.keys(RULE_LABELS).filter(k=>rules[k]).map(k=>RULE_LABELS[k]);
  el.textContent=onRules.length?onRules.join(', '):'No optional rules enabled';
}

// Waiting-room slot count follows the selected variant even before a
// room_update confirms it server-side — updateSlots() (below) re-renders
// with real seat data once the server responds, this just keeps the
// lobby's placeholder slot count from looking wrong in the meantime.
function updateSlotCount(){
  const wrap=$('slots'); if(!wrap) return;
  const n=variant==='sanma'?3:4;
  wrap.querySelectorAll('.slot').forEach((el,i)=>{el.style.display=i<n?'':'none';});
}

// Rule variants — picked once in the lobby, sent with 'join' like gameMode.
// chonbo (Tsumo/Ron become declarable before the server's confirmed they're
// valid) has no toggle in Match Settings for now, so it stays OFF: a saved
// 'on' from before is ignored (see the mj-rules restore) and so is one sent to
// the server (server/index.js). Bringing it back means undoing all three.
let rules={akaDora:true,kuitanAri:true,doubleRon:true,nagashiMangan:true,chonbo:false};

// The room actually being played in — set from the server's 'joined' reply
// (server/index.js), NOT the `rules`/`gameMode`/`variant` globals above.
// Those stay editable in Match Settings for picking your NEXT room; these
// are frozen the moment a room exists and are what the waiting room
// displays (see renderWaitingRules) — the two must never be conflated, or
// tweaking Match Settings mid-wait would look like it changed a room whose
// server-side rules (Room.rules in server/room.js) are actually immutable.
let currentRoomRules=null,currentRoomMode=null,currentRoomNumPlayers=null;

// Read-only readout of the room actually joined — takes over the same
// header/subtitle updateMatchSummary uses (mode/player-count, then the
// other active rules), since match settings can't be changed after a room
// exists (see currentRoomRules above).
function renderWaitingRules(){
  const header=$('lobby-header');
  if(header&&currentRoomMode!=null&&currentRoomNumPlayers!=null){
    const modeLabel=currentRoomMode==='hanchan'?'半荘戦 HANCHAN':'東風戦 TONPUU';
    const variantLabel=currentRoomNumPlayers===3?'三人麻雀 SANMA':'四人麻雀 YONMA';
    header.textContent=`${modeLabel} · ${variantLabel}`;
  }
  const el=$('lobby-rules-summary'); if(!el||!currentRoomRules) return;
  const RULE_LABELS={akaDora:'Aka Dora',kuitanAri:'Kuitan',doubleRon:'Double Ron',nagashiMangan:'Nagashi Mangan',chonbo:'Chonbo'};
  const onRules=Object.keys(RULE_LABELS).filter(k=>currentRoomRules[k]).map(k=>RULE_LABELS[k]);
  el.textContent=onRules.length?onRules.join(', '):'No optional rules enabled';
}
function toggleRule(name){
  rules[name]=!rules[name];
  applyRuleButton(name);
  try{ localStorage.setItem('mj-rules',JSON.stringify(rules)); }catch(e){}
  updateMatchSummary();
}

// Syncs one rule's ON/OFF button to the current `rules` state — split out
// from toggleRule so boot-time restore can apply saved values without
// re-flipping them.
function applyRuleButton(name){
  const btn=$('btn-rule-'+name); if(!btn) return;
  btn.classList.toggle('off',!rules[name]);
}

// Quick Match — straight into a game against bots (see 'quick_match' in
// server/index.js, which creates, fills, and starts the room in one shot,
// no waiting room, not listed anywhere). No profile needed — defaults to
// Guest play (see index.html's #iname default value and the server's
// assignIdentity, which assigns a Guest identity itself whenever this
// connection hasn't unlocked one). The name/icon sent here are only ever a
// starting hint for that default case; once a profile IS unlocked the
// server uses its own record for both regardless of what's sent (see
// unlockedName/getIcon in index.js).
function findMatch(){
  // Guards against a double-fire (impatient double-click/tap, or a slow
  // connection making the button feel unresponsive so the player clicks
  // again before the first request lands) — since quick_match starts the
  // game immediately server-side, a second request while the first is
  // still in flight makes the server evict this connection from the FIRST
  // room it just created (see leaveCurrentRoom in server/index.js) and
  // spin up a second one instead. The first room doesn't just vanish
  // though — every seat is now a bot, so it plays itself out as an
  // orphaned bot-vs-bot game, and the client briefly renders its
  // game_start before the real (second) one arrives and overwrites it,
  // which reads as a confusing extra "player" flashing into a seat. Once
  // disabled, resetLobby() (returning to the lobby after a game) is what
  // re-enables it — see below.
  if($('bfind').disabled) return;
  $('bfind').disabled=true;
  playLobbyMusic();
  wss({type:'quick_match',name:($('iname').value.trim()||'Player'),gameMode,variant,rules,voiceTheme:currentVoiceTheme,icon:currentPlayerIcon});
}

// ════════════════════════════════════════════════════════════
// ROOM LIST — the alternative to Find Match's blind quick-match, for
// playing with a specific person: createRoom() spins up a room using
// whatever's currently picked in Match Settings (same gameMode/variant/
// rules variables findMatch reads); it then shows up for everyone via
// 'list_rooms', and joinRoom() joins that exact room, inheriting its rules
// automatically — nobody has to communicate a code or match toggles by
// hand. See 'create_room'/'join_room'/'list_rooms' in server/index.js.
// ════════════════════════════════════════════════════════════
function toggleRoomList(){
  const modal=$('roomlist-modal');
  const backdrop=$('roomlist-backdrop');
  const open=modal.classList.contains('visible');
  if(open){ modal.classList.remove('visible'); backdrop.classList.remove('visible'); return; }
  $('roomlist-body').textContent='Loading…';
  wss({type:'list_rooms'});
  modal.classList.add('visible');
  backdrop.classList.add('visible');
}

// Routes Room List's "+ Create Room" through Match Settings instead of
// firing create_room immediately with whatever was last picked — closes
// Room List, opens the rules modal with its confirm button (and the Invite
// Players link right below it — see openInviteModal/rulesSelectedInvites)
// showing, and leaves the actual request to confirmCreateRoom once the
// player's happy with their picks.
function openCreateRoomRules(){
  toggleRoomList();
  toggleRulesModal();
  $('rules-modal-create-btn').style.display='block';
  $('rules-invite-section').style.display='block';
  rulesSelectedInvites=new Set();
  renderInvitedChips();
}

function confirmCreateRoom(){
  toggleRulesModal();
  createRoom();
}

// Selected during openCreateRoomRules (see renderRulesInviteList) — staged
// here rather than sent immediately (unlike the waiting room's own Invite
// Players picker) because there's no room to invite anyone into yet. Read
// once by the 'joined' handler in onMsg right after this connection's own
// create_room actually creates one, then cleared — see its own comment.
let rulesSelectedInvites=new Set();

function createRoom(){
  playLobbyMusic();
  wss({type:'create_room',gameMode,variant,rules,voiceTheme:currentVoiceTheme,icon:currentPlayerIcon});
}

function joinRoom(id){
  playLobbyMusic();
  wss({type:'join_room',roomId:id,voiceTheme:currentVoiceTheme,icon:currentPlayerIcon});
  // Only close the Room List modal if that's actually where this call came
  // from — acceptRoomInvite() also calls joinRoom() directly (accepting a
  // Room Invite toast never opens Room List at all), and toggleRoomList()
  // would otherwise OPEN it instead of closing it in that case, since it
  // just flips whichever state the modal's currently in.
  const modal=$('roomlist-modal');
  if(modal&&modal.classList.contains('visible')) toggleRoomList();
}

// One card per open room — host is just the first non-bot seat (whoever
// created it or was first to join), same "who's actually real" filter
// updateSlots uses elsewhere. Rule toggles are summarized as a short
// "ON" list rather than every single row, since most games use the
// defaults and a wall of ON/OFF pairs per card would be noise.
function renderRoomList(m){
  const body=$('roomlist-body'); if(!body) return;
  const rooms=m.rooms||[];
  if(!rooms.length){ body.innerHTML='<p>No open rooms — create one above!</p>'; return; }
  const RULE_LABELS={akaDora:'Aka Dora',kuitanAri:'Kuitan',doubleRon:'Double Ron',nagashiMangan:'Nagashi Mangan',chonbo:'Chonbo'};
  body.innerHTML='';
  rooms.forEach(r=>{
    const modeLabel=r.gameMode==='hanchan'?'半荘戦 HANCHAN':'東風戦 TONPUU';
    const variantLabel=r.numPlayers===3?'三人麻雀 SANMA':'四人麻雀 YONMA';
    const humanCount=r.seats.filter(s=>s&&!s.isBot).length;
    const host=r.seats.find(s=>s&&!s.isBot);
    const onRules=Object.keys(RULE_LABELS).filter(k=>r.rules[k]).map(k=>RULE_LABELS[k]);
    const full=humanCount>=r.seats.length;
    const div=document.createElement('div');
    div.className='room-card';
    div.innerHTML=`<div>
        <div class="room-card-title">${modeLabel} · ${variantLabel}</div>
        <div class="room-card-sub">Host: ${host?escHtml(host.name):'—'} · ${humanCount}/${r.seats.length} players${onRules.length?' · '+onRules.join(', '):''}</div>
      </div>
      <button class="room-card-join"${full?' disabled':''} onclick="joinRoom(${r.id})">${full?'Full':'Join'}</button>`;
    body.appendChild(div);
  });
}

function showWaiting(){
  $('wa').style.display='block';
  $('lobby-actions').style.display='none';
  $('lobby-inputs').style.display='none';
  $('match-settings-link').style.display='none'; $('match-bar').disabled=true;
  $('lobby-title').textContent='Waiting Room';
  $('rankings-icon-btn').style.display='none';
  renderWaitingRules();
  $('cdiv').textContent='Press Ready when you are set to start';
  // Room Invite — host-only (isRoomHost is set right before showWaiting()
  // is called, see 'joined' in onMsg); quick_match rooms have no host at
  // all (hostId stays null server-side), and join_room's caller is never
  // the host, so neither ever sees this button.
  $('binvite').style.display=isRoomHost?'':'none';
}

// ── Room Invite ──────────────────────────────────────────────────────────
// Which caller opened the Invite Players window (see index.html's single
// shared #invite-modal) — 'waiting' (the waiting room's own link, picks
// send immediately) or 'create' (Create Room's link, picks are staged —
// see openCreateRoomRules/rulesSelectedInvites). Read by renderInvitePlayers
// (to decide what a click does) and closeInviteModal (to decide what
// closing the window returns to). Set at the top of openInviteModal.
let onlineProfilesTarget='waiting';

// Opens the Invite Players window (see the modal in index.html) — shared by
// both the waiting room's link and Create Room's link, `target` says which.
// Fetches a fresh list every open, same "never show stale content from a
// previous visit" reasoning as every other on-demand modal in this file.
// From Create Room, this hides the rules modal's own box (not its backdrop
// — see closeInviteModal) rather than just stacking on top of it, mirroring
// the User Profile hub's "child panel replaces the hub" pattern elsewhere
// in this file, and shows the ← Back control instead of just ✕.
function openInviteModal(target){
  onlineProfilesTarget=target;
  $('invite-list').innerHTML='Loading…';
  wss({type:'get_online_profiles'});
  if(target==='create') $('rules-modal').classList.remove('visible');
  $('invite-modal-back').style.display=target==='create'?'':'none';
  $('invite-modal').classList.add('visible');
  $('invite-backdrop').classList.add('visible');
}

// Closing the window: from the waiting room this just closes it; from
// Create Room it also brings the rules modal's box back (its backdrop was
// never hidden — see openInviteModal) showing whatever got picked as chips
// (see renderInvitedChips) above the "+ Create Room" button.
function closeInviteModal(){
  $('invite-modal').classList.remove('visible');
  $('invite-backdrop').classList.remove('visible');
  if(onlineProfilesTarget==='create'){
    $('rules-modal').classList.add('visible');
    renderInvitedChips();
  }
}

// One .profile-card per known profile (minus this connection's own — see
// server/index.js's 'get_online_profiles'), online ones first and marked
// with a glowing dot (.profile-card-dot); offline ones are dimmed and
// unpickable (.profile-card-offline) rather than hidden, so a host can see
// "not online right now" instead of a name just silently missing. Same
// markup as the Select Profile picker's cards (renderProfileList), but a
// click's effect depends on onlineProfilesTarget: 'waiting' sends an invite
// immediately (see sendInvite); 'create' just stages the pick
// (rulesSelectedInvites) — either way the modal stays open so a host can
// pick several without reopening it.
function renderInvitePlayers(profiles){
  const grid=$('invite-list'); if(!grid) return;
  if(!profiles||!profiles.length){ grid.innerHTML='<p>No other players yet.</p>'; return; }
  grid.innerHTML='';
  for(const p of profiles){
    const btn=document.createElement('button');
    btn.type='button';
    const picked=onlineProfilesTarget==='create'&&rulesSelectedInvites.has(p.name);
    btn.className='profile-card'+(p.online?'':' profile-card-offline')+(picked?' active':'');
    btn.dataset.name=p.name;
    btn.innerHTML=`${iconSvg(p.icon)}${p.online?'<span class="profile-card-dot" title="Online"></span>':''}<span class="profile-card-name">${escHtml(p.name)}</span>`;
    if(p.online){
      btn.onclick=onlineProfilesTarget==='create'
        ?()=>{
          if(rulesSelectedInvites.has(p.name)){ rulesSelectedInvites.delete(p.name); btn.classList.remove('active'); }
          else { rulesSelectedInvites.add(p.name); btn.classList.add('active'); }
        }
        :()=>sendInvite(p.name,btn);
    }
    grid.appendChild(btn);
  }
}

function sendInvite(name,btn){
  if(btn.disabled) return;
  btn.disabled=true;
  wss({type:'invite_player',name});
}

// 'invite_result' reply (see onMsg) — marks the card Invited on success, or
// re-enables it (so the host can retry) plus a toast explaining why on
// failure. Looked up by data-name rather than closing over the exact `btn`
// from sendInvite, so this still works correctly even if renderInvitePlayers
// re-rendered the grid in between (e.g. the modal was closed and reopened).
function onInviteResult(m){
  const btn=document.querySelector(`#invite-list .profile-card[data-name="${cssEscape(m.name)}"]`);
  if(m.ok){
    if(btn){ btn.classList.add('active'); const nm=btn.querySelector('.profile-card-name'); if(nm) nm.textContent=`${m.name} ✓`; }
  } else {
    if(btn) btn.disabled=false;
    toast(m.error||'Could not send invite.');
  }
}

// The chip list shown above Create Room's "+ Create Room" button (see
// #rules-invited-list in index.html) — one removable chip per name in
// rulesSelectedInvites, rebuilt from scratch on every call rather than
// diffed (this list is short and only ever changes from direct user
// action, never a server push). Removing a chip here is the only way back
// out of a pick besides reopening the Invite Players window and clicking
// the card again — both stay in sync since they share the same
// rulesSelectedInvites Set.
function renderInvitedChips(){
  const wrap=$('rules-invited-list'); if(!wrap) return;
  wrap.innerHTML='';
  for(const name of rulesSelectedInvites){
    const chip=document.createElement('span'); chip.className='invite-chip';
    chip.appendChild(document.createTextNode(name));
    const x=document.createElement('button');
    x.type='button'; x.className='invite-chip-x'; x.textContent='✕'; x.setAttribute('aria-label',`Remove ${name}`);
    x.onclick=()=>{ rulesSelectedInvites.delete(name); renderInvitedChips(); };
    chip.appendChild(x);
    wrap.appendChild(chip);
  }
}

// CSS.escape isn't available in every embedded/older WebView this app might
// run in — a minimal inline fallback (escape everything CSS.escape would)
// rather than pulling in a dependency for one attribute-selector lookup.
function cssEscape(s){
  return window.CSS&&CSS.escape?CSS.escape(s):String(s).replace(/[^a-zA-Z0-9_-]/g,c=>'\\'+c);
}

// Invitee side — the currently-shown invite, if any (see onMsg's
// 'room_invite'), so acceptRoomInvite() below knows which room to join.
// Deliberately does NOT auto-dismiss (unlike the achievement toast this
// visually mirrors) — an invite is something to act on, not just glance at.
let pendingRoomInvite=null;

function showRoomInvite(m){
  pendingRoomInvite=m;
  const modeLabel=m.gameMode==='hanchan'?'Hanchan':'Tonpuu';
  const variantLabel=m.numPlayers===3?'Sanma':'Yonma';
  $('invite-toast-body').innerHTML=`<div class="achv-item">
      <div class="achv-label">${escHtml(m.fromName)} invited you to a game</div>
      <div class="achv-reward">${escHtml(modeLabel)} · ${escHtml(variantLabel)}</div>
    </div>`;
  $('invite-toast').classList.add('show');
}

function closeRoomInvite(){
  pendingRoomInvite=null;
  $('invite-toast').classList.remove('show');
}

function acceptRoomInvite(){
  if(!pendingRoomInvite) return;
  const roomId=pendingRoomInvite.roomId;
  closeRoomInvite();
  joinRoom(roomId);
}

// Cached across calls so toggling a bot's difficulty popup can re-render
// the slots locally (without waiting on a server round-trip) — see
// renderDiffPopup()/the click-outside listener below.
let lastSeats=null, openDiffPopupSeat=null;

// Tracks each seat's ready flag across calls (index = seat), purely so the
// one-shot .rdy-flash pulse (see style.css) only plays on the render where
// a seat actually FLIPS to ready — updateSlots re-runs on every
// room_update (which fires for lots of unrelated reasons: another seat's
// difficulty change, a bot getting swapped in, etc.), and without this
// check the flash would replay on every one of those instead of just the
// moment someone hits Ready.
let prevReady=[];

function updateSlots(seats){
  lastSeats=seats;
  $('wmsg').textContent=`${seats.filter(Boolean).length}/${seats.length} players`;
  document.querySelectorAll('.slot').forEach((sl,i)=>{
    // seats.length is the room's real numPlayers (3 for sanma, 4 otherwise)
    // — hide any static slot div past that (there are always 4 in the DOM).
    if(i>=seats.length){ sl.style.display='none'; return; }
    sl.style.display='';
    const p=seats[i]; sl.innerHTML='';sl.className='slot';sl.onclick=null;
    if(p){
      sl.classList.add('filled');
      if(p.isBot) sl.classList.add('bot');
      if(p.ready){
        if(!prevReady[i]) sl.classList.add('rdy-flash');
        sl.classList.add('rdy');
      }
      prevReady[i]=!!p.ready;
      // Real players show their actual profile icon (same iconSvg lookup
      // as everywhere else); bots stay iconless here (no profile to draw
      // one from) — the difficulty label below is what identifies them.
      const iconHtml=p.isBot?'':`<span class="s-icon">${iconSvg(p.icon)}</span>`;
      sl.innerHTML=`${iconHtml}<span class="sn">${escHtml(p.name)}</span>`;
      if(p.isBot){
        const diff=p.difficulty||'normal';
        sl.classList.add('clickable-bot');
        const lbl=document.createElement('span');
        lbl.className='sd';
        lbl.textContent=diff[0].toUpperCase()+diff.slice(1);
        sl.appendChild(lbl);
        sl.onclick=(e)=>{e.stopPropagation();openDiffPopupSeat=openDiffPopupSeat===i?null:i;updateSlots(lastSeats);};
        if(openDiffPopupSeat===i) renderDiffPopup(sl,i,diff);
      }
    } else {
      prevReady[i]=false;
      sl.innerHTML='<span class="si">🀄</span>';
    }
  });
}

// Small inline Easy/Normal/Hard picker anchored under a clicked bot slot.
// Reuses .mode-btn's existing styling (same visual language as Game Mode)
// rather than inventing a new button style — see .diff-popup-btn (style.css).
function renderDiffPopup(sl,seat,current){
  const pop=document.createElement('div');pop.className='diff-popup';
  pop.onclick=e=>e.stopPropagation();
  for(const level of['easy','normal','hard']){
    const btn=document.createElement('button');
    btn.className='mode-btn diff-popup-btn'+(level===current?' active':'');
    btn.textContent=level[0].toUpperCase()+level.slice(1);
    btn.onclick=e=>{e.stopPropagation();wss({type:'set_bot_difficulty',seat,difficulty:level});openDiffPopupSeat=null;updateSlots(lastSeats);};
    pop.appendChild(btn);
  }
  sl.appendChild(pop);
}
document.addEventListener('click',e=>{
  if(openDiffPopupSeat!==null&&!e.target.closest('.slot')){openDiffPopupSeat=null;if(lastSeats)updateSlots(lastSeats);}
});

function pressReady(){
  if(isReady) return;
  isReady=true;
  $('bready').classList.add('pressed');
  $('bready').disabled=true;
  $('bready').textContent='✓ Ready';
  wss({type:'ready'});
}

// Leaving mid-round can catch a call cue (the pon/chi/kan/kita glow, the
// riichi/win cutscene) or the round-start card still mid-animation — the
// cutscene and card live in page-level fixed overlays (#cs-layer/.rs-layer,
// see index.html), NOT scoped inside
// #s-game, so show()'s screen-swapping back to the lobby doesn't hide them
// on its own; they'd otherwise just sit there until their own setTimeout
// happens to fire. The round-start card is the more serious case: while
// showing, .rs-layer gains .blocking (pointer-events:auto) to stop early
// taps on the board underneath it — left in place after leaving, it
// silently eats every click on the LOBBY screen too until that timer fires.
function clearActiveBanners(){
  document.querySelectorAll('.cg-edge').forEach(el=>el.remove()); // pon/chi/kan/kita glow
  handFx?.clear();
  clearRonSnatch();
  clearCutscene();
  const rs=$('rs-layer'); if(rs){ rs.innerHTML=''; rs.classList.remove('blocking'); }
  const gs=$('gs-layer'); if(gs){ gs.innerHTML=''; gs.classList.remove('blocking'); }
  roundStartBannerActive=false;
  pendingBannerGameState=null;
  pendingGameStartIntro=null;
  gsChimeTimers.forEach(clearTimeout); gsChimeTimers.length=0;
}

function resetLobby(){
  clearActiveBanners();
  hideRoundReady();
  setResume(null);
  mySeat=-1;inGame=false;selId=null;lastState=null;isReady=false;discarding=false;
  table3d?.clear(); syncTable3d();
  pendingDiscardTileId=null;discardRetryArmed=false;suppressDiscardSfxOnce=false;clearTimeout(discardWatchdog);
  currentRoomRules=null;currentRoomMode=null;currentRoomNumPlayers=null;
  isPrivateRoomGame=false;isRoomHost=false;playAgainSeats=[];lastGameOverNames=null;
  $('wa').style.display='none';
  $('binvite').style.display='none';
  $('lobby-actions').style.display='flex';
  $('bfind').disabled=false;
  $('lobby-inputs').style.display='block';
  $('match-settings-link').style.display=''; $('match-bar').disabled=false;
  $('lobby-title').textContent='Lobby';
  $('rankings-icon-btn').style.display='';
  updateMatchSummary();
  $('cdiv').textContent='';
  $('bready').classList.remove('pressed');
  $('bready').disabled=false;
  $('bready').textContent='Ready';
  document.querySelectorAll('.slot').forEach(sl=>{sl.innerHTML='<span class="si">🀄</span>';sl.className='slot';sl.style.display='';});
  updateSlotCount();
  // Hide dora panel and reset chat badge
  $('dora-panel').style.display='none';
  $('chat-bar').style.display='none';
  $('chat-panel').classList.remove('open');
  chatOpen=false;
  unreadCount=0;
  const badge=$('chat-badge');
  badge.textContent='0';
  badge.classList.remove('show');
  show('s-lobby');
  showPendingGift();
}

function goLobby(){
  if(inGame){ showLeaveConfirm(); return; }
  _leaveGame();
}

// The game-over panel's "Leave Room" button (#bend-menu, only ever shown by
// onGameOver). The game is already finished, so there's no progress to
// lose — leave straight to the lobby with no "progress will be lost"
// confirm, regardless of what inGame happens to be.
function leaveRoomFromGameOver(){
  _leaveGame();
}
function showLeaveConfirm(){
  $('leave-modal').classList.add('visible');
  $('leave-backdrop').classList.add('visible');
}

// Generic themed yes/no confirm (see #confirm-modal in index.html) — a
// drop-in for window.confirm, which this app's sandboxed preview disables
// and which looks out of place against the rest of the UI anyway. `onYes`
// runs only if the player confirms.
let _uiConfirmYes=null;
function uiConfirm(message,onYes,okLabel){
  _uiConfirmYes=onYes||null;
  $('confirm-message').textContent=message||'Are you sure?';
  $('confirm-ok-btn').textContent=okLabel||'OK';
  $('confirm-ok-btn').onclick=()=>{ const fn=_uiConfirmYes; closeUiConfirm(); if(fn) fn(); };
  $('confirm-modal').classList.add('visible');
  $('confirm-backdrop').classList.add('visible');
}
function closeUiConfirm(){
  _uiConfirmYes=null;
  $('confirm-modal').classList.remove('visible');
  $('confirm-backdrop').classList.remove('visible');
}
function cancelLeaveConfirm(){
  $('leave-modal').classList.remove('visible');
  $('leave-backdrop').classList.remove('visible');
}
function confirmLeaveGame(){
  cancelLeaveConfirm();
  _leaveGame();
}
function _leaveGame(){
  inGame=false;
  pendingGameOver=null;
  // Just the 'leave' message — NOT a socket close/reconnect (this used to
  // close+reopen the WebSocket here). unlockedName lives only in memory
  // for one WebSocket's lifetime (see server/index.js), so closing the
  // connection silently logged the player out server-side: the client's
  // #iname kept showing their real name, but the next 'join' had no
  // unlockedName to use and fell back to a fresh Guest identity — the
  // waiting room and eventual game would show Guest despite the client UI
  // still saying otherwise. 'leave' alone already does everything needed
  // server-side (removeHuman swaps a bot into the seat, myRoom is cleared
  // — see index.js), so there's nothing the reconnect was actually buying.
  wss({type:'leave'});
  resetLobby();
  stopGameMusic();
  playLobbyMusic();
}

// The back button asks before it leaves: "Leave Game?" during a match (the
// same prompt as the top bar's Leave), "Exit Janshin?" everywhere else. A
// stray back gesture is easy to make on a phone, and it used to close the game
// outright.
//
// It works by keeping one extra "guard" history entry on top of the page's own:
// back only pops the guard, which fires popstate. Browsers ignore a guard that
// was added before the player ever touched the page, so back still leaves at
// once if it is the very first thing they do. While the exit prompt is open the
// guard is gone, so a second back really leaves; Stay puts it back.
const atGuard=()=>!!history.state?.janshinGuard;
const putGuard=()=>{ if(!atGuard()) history.pushState({janshinGuard:true},''); };
// Between rounds inGame is off for a few seconds, but the match is still on.
const matchOn=()=>inGame||!!activeGameResume;
const inWaitingRoom=()=>$('wa').style.display==='block';
let exiting=false;
putGuard();
window.addEventListener('popstate',()=>{
  if(exiting) return;
  if(atGuard()){ closeExitPrompt(); return; } // came back with the forward button
  onBack();
});
function onBack(){
  if(matchOn()){ putGuard(); showLeaveConfirm(); }
  else askExit();
}
function askExit(){
  $('exit-message').textContent=inWaitingRoom()?'You will also leave this room.':'Do you want to close the game?';
  $('exit-yes').style.display='';
  $('exit-modal').classList.add('visible');
  $('exit-backdrop').classList.add('visible');
}
function closeExitPrompt(){
  $('exit-modal').classList.remove('visible');
  $('exit-backdrop').classList.remove('visible');
}
function stayInApp(){
  exiting=false;
  closeExitPrompt();
  putGuard();
}
// A page can't always close itself: with nothing before it in the history only
// the player can, so if we are still here, say how.
async function exitApp(){
  exiting=true;
  if(atGuard()){
    history.back();
    await new Promise(r=>{ addEventListener('popstate',r,{once:true}); setTimeout(r,500); });
  }
  window.close();
  history.back();
  setTimeout(()=>{
    if(!exiting) return;
    exiting=false;
    $('exit-yes').style.display='none';
    $('exit-message').textContent=matchMedia('(pointer:coarse)').matches?'Go back once more to close Janshin.':'You can close this tab now.';
  },700);
}
// Closing the tab or refreshing: only the browser may ask then, in its own
// words. Kept to when there is something to lose.
window.addEventListener('beforeunload',e=>{
  if(!exiting&&(matchOn()||inWaitingRoom())) e.preventDefault();
});


// Shrinks .pname/.ptitle's font-size (in 1px steps) until the text fits
// within its CSS max-width without triggering the ellipsis clip (see those
// classes in style.css) — used instead of just letting a long name/title
// get clipped, so the actual achievement title (e.g. "Disciplined Safe
// Player", the longest one — see server/achievements.js) always reads in
// full, without the nameplate box itself growing to fit it (that's what
// the max-width cap is there to prevent — see its own comment on .pname).
// Floored at 60% of the CSS-intended size so an even longer future title
// still degrades to ellipsis rather than shrinking to unreadable — el's own
// overflow:hidden;text-overflow:ellipsis stays in place as that fallback.
function fitNameplateText(el){
  if(!el||!el.textContent) return;
  el.style.fontSize='';
  const base=parseFloat(getComputedStyle(el).fontSize);
  // Absolute floor, not a fraction of `base` — .ptitle's own CSS floor is
  // already just 9px (see style.css), so 60% of THAT collapsed to ~5px,
  // unreadable. 7px is the real "still legible at a glance" floor this app
  // uses elsewhere (see .btag's own font floor) regardless of
  // which element's base size started the shrink.
  // The 3D table scales the whole plate (plateScale); there it stops at 5px as shown.
  const t3=isT3d(), floor=t3?Math.min(base,5/plateScale()):Math.min(base,7), step=t3?.5:1;
  let size=base,guard=0;
  // Checks height as well as width — .pname stays single-line (nowrap), so
  // only ever overflows sideways, but .ptitle now wraps to 2 lines
  // (-webkit-line-clamp:2, see style.css), so a title too long even
  // wrapped overflows DOWN instead, which the old width-only check never
  // caught (it would report "fits" while line-clamp silently ellipsized a
  // still-oversized title). scrollHeight reflects the full unclamped
  // content height even though clientHeight is capped at 2 visual lines,
  // so this still shrinks it toward the floor first before falling back to
  // line-clamp's own ellipsis.
  const overflowing=()=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1;
  while(overflowing()&&size>floor&&guard<40){
    size-=step; el.style.fontSize=size+'px'; guard++;
  }
}

// Picks .ptitle's size per-title (see .one-line/.two-line in style.css):
// tries the bigger single-line size first, and only falls back to the
// smaller 2-line wrap (plus fitNameplateText's own shrink loop) if the
// title doesn't fit at that size on one line. Most titles in
// server/achievements.js are short enough to stay on .one-line — reserving
// the small size for every title, even one-word ones, would make them all
// pay for the few genuinely long titles.
function fitTitleText(el){
  if(!el) return;
  el.classList.remove('one-line','two-line');
  el.style.fontSize='';
  if(!el.textContent) return;
  el.classList.add('one-line');
  if(el.scrollWidth<=el.clientWidth+1) return;
  el.classList.remove('one-line');
  el.classList.add('two-line');
  fitNameplateText(el);
}

// Re-fits every currently-rendered nameplate's name+title (see
// fitNameplateText/fitTitleText above). Needed because startGame calls
// them exactly once, right when it sets each name/title — but 'Cinzel
// Decorative' (.ptitle's font, see style.css) is a webfont loaded via a
// Google Fonts <link>, and while it's still loading, WebKit/Chromium render
// the text with a near-zero-width fallback metric during the font-block
// period rather than the eventual real glyphs. A fit computed against THOSE
// bogus dimensions can under-shrink (or not shrink at all), and nothing
// re-checks it once the real font swaps in and the text re-flows wider —
// which is exactly the "long titles still get clipped" symptom despite
// fitNameplateText supposedly already handling it. document.fonts.ready
// (below) fires once every requested font has actually finished loading,
// so re-running the fit then closes that gap.
function refitAllNameplates(){
  plateSizes.clear();
  for(const id of ['b','t','l','r']){
    fitNameplateText($('pn'+id));
    fitTitleText($('pt'+id));
  }
  if(table3dLayout&&isT3d()) placeTable3dOverlays(table3dLayout);
}
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(refitAllNameplates);

// Each discard zone (.dzb/.dzt/.dzl/.dzr) grows straight toward its own
// seat's nameplate as more tiles get discarded (6 per row) — on a narrow
// screen a deep pile (4+ rows, i.e. 24+ discards from one seat — happens
// when a hand runs long with several kans) reaches far enough to visually
// sit UNDER the nameplate (.np's z-index:20 beats the discard zone's own
// auto stacking), hiding those tiles rather than just crowding them. Rather
// than touch the shared --ctr-size anchor every discard zone/the round-info
// panel are positioned off of (see .felt in style.css; risking the whole felt's balance for a rare
// edge case), this only ever engages once an actual overlap is detected,
// scaling the WHOLE pile down toward its own anchor corner (transform-
// origin:left top — already set in CSS for dzt/dzl/dzr, a no-op for dzb
// which has no rotation) so it shrinks in place rather than sliding.
// ROT mirrors each dz's own base CSS transform (style.css) — inline
// transform overrides the CSS one entirely, so this has to restate it (a
// scale() appended on top) rather than layer on top of it.
const DZ_ROTATION={b:'',t:'rotate(180deg)',l:'rotate(90deg)',r:'rotate(-90deg)'};
function fitDiscardZone(dz,id){
  const base=DZ_ROTATION[id]||'';
  dz.style.transform=base; // reset before measuring — a PRIOR render may have scaled this down, which would corrupt this render's measurement if left in place
  const npWrap=document.querySelector('.np-wrap-'+id);
  if(!npWrap) return;
  const overlaps=()=>{
    const a=dz.getBoundingClientRect(),b=npWrap.getBoundingClientRect();
    return !(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom);
  };
  if(!overlaps()) return;
  let scale=1,guard=0;
  while(scale>0.5&&guard<20&&overlaps()){
    scale-=0.05;
    dz.style.transform=`${base} scale(${scale})`.trim();
    guard++;
  }
}

// Unboxed player tag for the ink-strip cards (the game-start roll call and
// the game-over standings): icon, name and title straight on the strip, in
// place of the boxed .up-nameplate, whose metal plate stood apart from the
// cutscene backdrop. The tier (tierCls from nameplateTierClass, '' or null
// for bronze) now shows as metal lettering: the name in the tier metal,
// with the icon frame and title in the same colour (see .pl-tag).
function playerTag({iconHtml,name,title,tierCls}){
  const tag=document.createElement('span');
  tag.className='pl-tag'+(tierCls?' '+tierCls:'');
  const icon=document.createElement('span');icon.className='pl-icon';icon.innerHTML=iconHtml;
  const who=document.createElement('span');who.className='pl-who';
  const nm=document.createElement('span');nm.className='pl-name';nm.textContent=name;
  const tt=document.createElement('span');tt.className='pl-title';tt.textContent=title||'';
  who.append(nm,tt); tag.append(icon,who);
  return tag;
}

// Roll-call card introducing every seated player. Fired once the game has
// actually finished loading (the first real game_state has arrived and been
// rendered — see the game_state branch in onMsg, which calls this right
// after renderState) rather than at game_start itself, so the card never
// covers a "still dealing" board — the table underneath is already fully
// dealt, just hidden behind this card's opaque scrim until it clears.
// Reuses roundStartBanner's own gate (roundStartBannerActive/
// pendingBannerGameState, checked in onMsg) rather than a parallel one —
// both need the identical "hold further game_state until this card clears"
// behavior, just for a different card.
// Each row is the player's profile identity (icon, name, title, tier — see
// playerTag) rather than their in-game .np nameplate. Self's tier class is
// copied straight off the User Profile hub's own element, which is kept
// current all session (updateNameplateTier).
function gameStartIntro(m){
  const layer=$('gs-layer'); if(!layer) return;
  layer.innerHTML='';
  // Cancel any chime still queued from an interrupted previous call (see
  // clearActiveBanners, which clears this same array on an early leave) —
  // defensive, since gameStartIntro only ever fires once per game in
  // practice, but a queued playNameplateSfx() firing into a NEW roll call
  // would otherwise land on the wrong row's timing.
  gsChimeTimers.forEach(clearTimeout); gsChimeTimers.length=0;
  const scrim=document.createElement('div');scrim.className='gs-scrim';
  const plate=document.createElement('div');plate.className='gs-plate';
  // Same heading as the win cutscene's standings card (.re-st-head): a
  // brush stamp with spaced romaji under it and the game type above.
  const seatCount=m.numPlayers||4;
  const title=document.createElement('div');title.className='gs-head';
  title.innerHTML=`<div class="gs-sub">${m.gameMode==='hanchan'?'半荘戦':'東風戦'} · ${seatCount===3?'三人麻雀':'四人麻雀'}</div>`
    +'<div class="gs-kanji">対局開始</div><div class="gs-romaji">MATCH START</div>';
  const rows=document.createElement('div');rows.className='gs-rows';
  const windLabels=['東','南','西','北'];
  const dealer=m.dealer??0;
  const seats=m.seats||[];
  const isSelfGuest=$('iname').value==='Guest';
  const selfTierEl=document.querySelector('#userprofile-modal .up-nameplate');
  const selfTierCls=selfTierEl&&['tier-silver','tier-gold','tier-platinum','tier-diamond'].find(c=>selfTierEl.classList.contains(c));
  for(let i=0;i<seatCount;i++){
    const abs=(mySeat+i)%seatCount, p=seats[abs], isMe=i===0;
    const row=document.createElement('div');
    // Ink strip per seat; the dealer (always 東) gets a gold wind, and my own
    // row the gold underline the standings card uses.
    const isDealer=abs===dealer;
    row.className='gs-row'+(isDealer?' gs-dealer':'')+(isMe?' gs-me':'');
    const delayMs=500+i*180;
    row.style.animationDelay=(delayMs/1000)+'s';
    gsChimeTimers.push(setTimeout(playNameplateSfx,delayMs)); // lines the chime up with this row's own fade-in
    const wind=document.createElement('div');wind.className='gs-wind';
    wind.textContent=windLabels[(abs-dealer+seatCount)%seatCount];
    // Self reads its tier off the User Profile hub's own live element;
    // opponents/bots get theirs from m.seats[abs].wins (see _seatInfo in
    // room.js) — both drive the tier metal of the unboxed player tag.
    const np=playerTag({
      iconHtml:isMe?(isSelfGuest?guestIconSvg:iconSvg(currentPlayerIcon)):iconSvg(p?.icon||'default'),
      name:isMe?($('iname').value.trim()||'Player'):(p?.name||'—'),
      title:isMe?(isSelfGuest?'':currentPlayerTitle):(p?.isBot?'CPU':(p?.title||'')),
      tierCls:isMe?selfTierCls:nameplateTierClass(p?.wins||0)});
    row.appendChild(wind);row.appendChild(np);
    rows.appendChild(row);
  }
  plate.appendChild(title);plate.appendChild(rows);
  layer.appendChild(scrim);layer.appendChild(plate);
  layer.classList.add('blocking');
  roundStartBannerActive=true;
  setTimeout(()=>{
    scrim.remove();plate.remove();layer.classList.remove('blocking');
    roundStartBannerActive=false;
    // Game music starts right as the card clears, not back in startGame —
    // see that function's own comment. Guarded on inGame since this timer
    // isn't cancelled by an early leave (see clearActiveBanners, which only
    // cancels the per-row chime timers) — without the guard, leaving during
    // the roll call would still have this fire 5s later and cut in over
    // whatever's playing on the lobby screen by then.
    if(inGame) playGameMusic();
    if(pendingBannerGameState){
      const st=pendingBannerGameState; pendingBannerGameState=null;
      const prev=lastState; lastState=st; discarding=false; renderState(st,prev);
    }
  },5000);
}

// GAME START
function startGame(m){
  stopLobbyMusic();
  // Game music itself is deferred to gameStartIntro()'s own completion —
  // starting it here would have it playing underneath the "配牌中" loading
  // screen and the whole roll call, instead of kicking in once the card
  // actually clears.
  inGame=true;selId=null;lastState=null;
  clearTimeout(betweenRoundsTimer); // stale re-arm from the prior game's last round_end
  pendingCoinReward=null; $('coin-reward').textContent=''; // any unrendered payout belongs to the finished game
  // A stuck `discarding=true` from the PREVIOUS game (see sendDiscardAction
  // — the watchdog there recovers within 4s on its own, but this closes the
  // gap for the one path that skips it entirely: hostStartPlayAgain/
  // playAgain restarting the SAME room straight into a fresh game_start,
  // with no resetLobby() round-trip to have already cleared it — see the
  // "no lobby round-trip" comment further down) would otherwise carry
  // straight into the new game and block discarding from turn one.
  discarding=false; pendingDiscardTileId=null; discardRetryArmed=false; suppressDiscardSfxOnce=false; clearTimeout(discardWatchdog);
  declareWarningShown=false; // chonbo's declare-confirm message shows once per game, not once per browser session
  hideRoundReady(); // between-rounds Ready corner (see startRoundReadyCountdown)
  const menuBtn=$('bend-menu'); if(menuBtn) menuBtn.style.display='none';
  const vrBtn=$('bview-results'); if(vrBtn) vrBtn.style.display='none';
  pendingGameOver=null;
  const status=$('ready-status'); if(status) status.textContent='';
  // Play Again panel — reachable here via hostStartPlayAgain restarting
  // the SAME room straight into a fresh game_start (no lobby round-trip),
  // so it needs resetting same as the buttons above.
  const paBtn=$('bplay-again'); if(paBtn){ paBtn.style.display='none'; paBtn.disabled=false; paBtn.textContent='Play Again'; }
  const startBtn=$('bplay-again-start'); if(startBtn){ startBtn.style.display='none'; startBtn.disabled=true; }
  const paStatus=$('play-again-status'); if(paStatus) paStatus.textContent='';
  playAgainSeats=[]; lastGameOverNames=null;
  // numSeats/P are fixed for the whole game — set once here from
  // game_start's numPlayers (3=sanma, 4=yonma default).
  numSeats=m.numPlayers||4;
  P=numSeats===3?['b','r','l']:['b','r','t','l'];
  document.querySelector('.table')?.classList.toggle('sanma',numSeats===3);
  // Consumed by onMsg's game_state handler the moment the game has actually
  // finished loading (first real state rendered) — see gameStartIntro's own
  // comment on why the roll call waits for that instead of firing here.
  // A cold resume (full reload back into a game in progress) skips the
  // dealing animation / roll-call intro entirely — the board is rebuilt
  // directly from the game_state that follows. (A warm resume never gets
  // here — the server sends only game_state for those.)
  if(!m.resumed) pendingGameStartIntro=m;
  const seats=m.seats;
  inGameSeatInfo={};
  for(let i=0;i<numSeats;i++){
    const abs=(mySeat+i)%numSeats,id=P[i],p=seats[abs];
    const selfName=$('iname').value.trim()||'Player';
    const pn=$('pn'+id); pn.textContent=i===0?selfName:(p?.name||'—');
    fitNameplateText(pn);
    // Defensive reset, not load-bearing — room.js's typing()/
    // TYPING_TIMEOUT_MS always pairs a typing:true with a later
    // typing:false once it clears, but this guards against a leftover
    // .typing-dots surviving a reconnect/edge case where that pairing
    // broke, onto a nameplate DOM node that's reused game to game rather
    // than recreated.
    $('np'+id)?.querySelector('.typing-dots')?.remove();
    // Stashed for openPlayerCardInGame (nameplate click) — self is never a
    // bot, and always has a name (falls back to 'Player' same as the
    // nameplate text itself above); an opponent seat can be null (empty
    // seat) mid-game in theory, hence the p?.name guard leaving it
    // undefined rather than the literal '—' placeholder shown on-screen.
    inGameSeatInfo[id]=i===0?{name:selfName,isBot:false}:{name:p?.name,isBot:!!p?.isBot,friendId:p?.friendId||null};
    // Title under the name — self shows currentPlayerTitle (kept live by
    // applyPlayerTitle, so this never goes stale even if changed moments
    // before starting) UNLESS playing as Guest, who has no profile to hold
    // a title at all — same isGuest check refreshProfileDisplay uses for
    // the lobby nameplate, otherwise a stale title left over in
    // localStorage from a previous real profile would show under "Guest"
    // in-game even though the server never sent one for this seat (see
    // assignIdentity in server/index.js, which sets title:null for guests).
    // Opponents show whatever the server sent for their seat (see title in
    // room.js's _seatInfo — blank for guests/bots, which have no profile
    // to hold one).
    const isSelfGuest=$('iname').value==='Guest';
    const pt=$('pt'+id); if(pt){ pt.textContent=i===0?(isSelfGuest?'':currentPlayerTitle):(p?.title||''); fitTitleText(pt); }
    if(i>0){const bt=$('bt'+id);if(bt)bt.textContent=p?.isBot?'CPU':'';}
    // Nameplate skin, visible to everyone at the table for the whole game
    // (not just the lobby/5s roll-call — see gameStartIntro, and
    // renderState below for mid-game re-syncs via seatNameplateSkins).
    // Self mirrors refreshProfileDisplay's own isGuest handling — Guest
    // always shows the plain skin regardless of whatever a
    // previously-unlocked real profile had picked.
    applyNameplateSkinClass($('np'+id),i===0?(isSelfGuest?'default':currentNameplateSkin):(p?.nameplateSkin||'default'));
    $('rs'+id).style.display='none';
  }
  // The fitNameplateText/fitTitleText calls above just measured against
  // whatever font is ACTIVE right now — on the very first game after a
  // fresh page load, 'Cinzel Decorative'/'Noto Sans JP' (see the <link> in
  // index.html) can still be mid-download, so that measurement runs against
  // the browser's temporary fallback-font metrics rather than the real
  // glyphs. If a title's one-line-vs-two-line fit decision was made against
  // those bogus (usually narrower) metrics, it can wrongly pick .one-line,
  // which then visibly overflows once the real, wider font swaps in a
  // moment later — read as "shows clipped, then fixes itself" rather than
  // being wrong forever, since nothing re-checks it once the swap happens.
  // refitAllNameplates (below document.fonts.ready's OTHER, page-load-time
  // subscription) closes that gap once, globally, the very first time fonts
  // finish — which only helps if this is that first game. Re-subscribing
  // here too means every game start gets its own correction once fonts are
  // actually ready, not just the first one; a no-op extra re-fit (already
  // fonts.ready by now, as is true for every game after the first) costs
  // nothing.
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(refitAllNameplates);
  // Clear board (same as onRoundStart) — clears all 4 positions unconditionally
  // even in sanma (the 'top' ones are simply hidden via CSS, but stay clean
  // in case the tab later starts a 4-player game).
  ['hdb','hdt','hdl','hdr','mlb','mlt','mll','mlr'].forEach(id=>{const el=$(id);if(el)el.innerHTML='';});
  ['dzb','dzt','dzl','dzr'].forEach(id=>{const el=$(id);if(el)el.innerHTML='';});
  // Clear leftover kita (pei-nuki) tiles from a previous sanma game — renderState()
  // only repopulates these when m.sanma is true, so a stale sanma game's banked
  // North tiles would otherwise stay on screen through a subsequent yonma game.
  ['kb','kt','kl','kr'].forEach(id=>{const el=$(id);if(el)el.innerHTML='';});
  table3d?.clear(); syncTable3d();
  // Action bar (Tsumo/Riichi/discard/pon/chi/kan buttons) and any open
  // chi/riichi/ankan/declare picker are otherwise left showing whatever the
  // PREVIOUS game's last turn put up — drawActions() (called from
  // renderState) is the only thing that normally clears/rebuilds them, and
  // that doesn't run until this new game's first game_state arrives, well
  // after this loading screen/roll call are already on screen. Same
  // stale-picker cleanup drawActions() itself does, since those are
  // appended to document.body rather than inside #actbar.
  const bar=$('actbar'); if(bar){bar.innerHTML='';bar.classList.remove('visible');}
  ['chi-picker','riichi-picker','ankan-picker','declare-picker'].forEach(id=>{const el=$(id);if(el)el.remove();});
  setSeatWinds(m.dealer??0); // seat-wind badges on the nameplates
  // Paint starting scores immediately from game_start's own scores (all
  // equal — 25000 yonma / 35000 sanma, see room.js's start()) rather than
  // leaving the centre panel blank until the first game_state arrives —
  // that's delayed a couple seconds server-side (see the setTimeout in
  // room.js's start()) for the round-start banner/dealing animation, so
  // without this the points display visibly lagged the rest of the loading
  // screen by those same couple seconds.
  const ctrIds={b:'ctr-s-b',r:'ctr-s-r',t:'ctr-s-t',l:'ctr-s-l'};
  if(m.scores){
    for(let i=0;i<numSeats;i++){
      const abs=(mySeat+i)%numSeats,id=P[i];
      const ctrEl=$(ctrIds[id]);
      if(ctrEl&&m.scores[abs]!==undefined) ctrEl.textContent=m.scores[abs];
    }
  }
  // Show game mode in topbar
  const modeLabel=m.gameMode==='hanchan'?'半荘戦':'東風戦';
  $('tb-mode').textContent=modeLabel;
  $('chat-bar').style.display='flex'; chatOpen=false; unreadCount=0; $('chat-history').innerHTML='';
  // Clear dora panel — same as onRoundStart. Without this, starting a new
  // game (Main Menu -> Find Match again in the same tab) shows the PREVIOUS
  // game's dora tiles during this loading screen, since this is the only
  // path into a round that never went through onRoundStart's own clear.
  // Riichi-stick/honba counts need the same treatment — they're only ever
  // written from real game_state data (renderState), never reset here or
  // in onRoundStart, so a leftover "2 Honba" from the previous game would
  // otherwise sit there until this new game's first game_state arrives.
  const doraPanel=$('dora-panel');
  if(doraPanel) doraPanel.querySelectorAll('.dora-slot').forEach(s=>{s.innerHTML='';s.className='dora-slot';});
  const riichiCountEl0=$('stick-riichi-count'); if(riichiCountEl0) riichiCountEl0.textContent='0';
  const honbaCountEl0=$('stick-honba-count'); if(honbaCountEl0) honbaCountEl0.textContent='0';
  $('dora-panel').style.display='flex';
  // Same stale-leftover problem as the dora/riichi/honba reset above, for
  // the center wind/round readout (#cw-wind/#cw-kyoku) — only ever written
  // by renderState (game_state) and onRoundStart (round_start), neither of
  // which fires until after this loading screen, so without this a
  // multi-round previous game's last "東2局" would sit there, visible
  // through/around the loading overlay, until the new game's first
  // game_state quietly swaps it out.
  $('cw-wind').textContent='—';
  $('cw-kyoku').textContent='';
  show('s-game');
  // Show loading overlay until first game_state arrives — except on a cold
  // resume, where that state is already on its way; also clears any stale
  // deal overlay that was frozen on screen when the tab was suspended.
  $('game-loading').style.display=m.resumed?'none':'flex';
}

// Absolute seat -> screen position id ('b'/'r'/'t'/'l'). The inverse of the
// `abs=(mySeat+i)%numSeats` pattern used everywhere else — use this one when
// you have an absolute seat number and need to know where on screen it lives.
function pid(abs){return P[(abs-mySeat+numSeats)%numSeats];}

// Shows/hides the chat "is typing…" indicator on a seat's nameplate —
// 3 real dot spans (.typing-dots, see style.css's own comment on why a
// single CSS `content` string can't bounce each dot independently),
// created/removed on demand rather than living permanently in index.html's
// markup for all 4 seats, same "no extra DOM per seat unless actually
// needed" reasoning .status-dot's own comment gives for why only bottom's
// markup has one. Server sends an absolute seat index (same convention as
// every other in-game broadcast — see pid() above).
function onTypingStatus(m){
  const np=$('np'+pid(m.seat));
  if(!np) return;
  const existing=np.querySelector('.typing-dots');
  if(m.typing){
    if(existing) return; // already showing — nothing to do
    const dots=document.createElement('span');
    dots.className='typing-dots';
    dots.innerHTML='<span></span><span></span><span></span>';
    np.appendChild(dots);
  }else if(existing){
    existing.remove();
  }
}

// A real human actually left the room (see removeHuman in room.js — fires
// once, right when their seat gets swapped over to a bot) — surfaced as a
// plain toast rather than a persistent nameplate badge, since unlike
// typing this isn't a live state to keep displaying: the moment matters,
// not an ongoing status (the seat just permanently reads as CPU from here
// on, via the existing .btag bot tag — see startGame).
function onPlayerLeft(m){
  toast(`${m.name} left the room`);
}


// Tile placement animations (.tile-drop / .meld-slide in style.css — keep
// these durations in sync with the CSS). renderState rebuilds every tile
// from scratch on each game_state, and a follow-up state (a reaction
// prompt, the next draw, the server echo of an optimistic discard) often
// lands well inside an animation's run time — so instead of just tagging
// the element once, each placement's start time is remembered here by key
// and every rebuild re-applies the class with a negative animation-delay,
// letting the fresh element pick the animation up exactly where the old one
// left off rather than snapping to its end (or restarting it).
// Keys: 'd'+tileId discard, 'n'+tileId kita, 'm'/'k'+seat+'-'+meldIndex
// meld slide / kakan drop, 'w'+tileId my draw, 'w'+seat+'-'+wall+'-'+count
// an opponent's draw (.tile-draw). Tile ids and meld indices only repeat in a later
// hand, so an `isNew` placement re-arms its key only once the old entry is
// PLACE_REARM_MS stale — not merely finished — otherwise an optimistic
// discard whose server echo is slower than the animation (still "new"
// relative to the last real state) would play the drop a second time.
const PLACE_DROP_MS=340, PLACE_SLIDE_MS=420, PLACE_DRAW_MS=300, PLACE_REARM_MS=8000;
// Kan dora reveal (.dora-flip / .dora-new in style.css).
const DORA_FLIP_MS=480, DORA_GLOW_MS=1000;
const placeAnims=new Map();
// The tile at a seat's own right-hand end of its hand row — by direction,
// not DOM order, since each opponent's row is rotated differently (see
// handDest in playRonSnatch). Their right is screen-right turned by their
// facing.
function handRightEnd(row,id){
  const a=row.firstElementChild,b=row.lastElementChild;
  if(!a||a===b) return b;
  const th=screenRotation($('dz'+id))*Math.PI/180;
  const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
  return (rb.left-ra.left)*Math.cos(th)+(rb.top-ra.top)*Math.sin(th)>=0?b:a;
}
function animatePlaced(el,key,cls,dur,isNew){
  if(!el) return;
  const now=performance.now();
  let t0=placeAnims.get(key);
  if(isNew&&(t0==null||now-t0>=PLACE_REARM_MS)){
    t0=now; placeAnims.set(key,t0);
    for(const [k,t] of placeAnims) if(now-t>=PLACE_REARM_MS) placeAnims.delete(k);
  }
  if(t0==null) return;
  const elapsed=now-t0;
  if(elapsed>=dur) return;
  el.classList.add(cls);
  el.style.animationDelay=`${-elapsed}ms`;
}

// Centre panel (see .ctr / .cd-* in style.css): the round and remaining
// wall in the middle inside a gauge ring that drains as the wall runs down
// (measured against the largest wall count seen this hand — a new hand is
// spotted by the wall count going back up), and the current player's score
// lit along its edge.
let cdWallMax=0;
// Seat-wind badges on the nameplates (.wb). windOf(abs) → 0-3 (東南西北).
function setSeatWindsBy(windOf){
  const winds=['東','南','西','北'];
  for(let i=0;i<numSeats;i++){
    const abs=(mySeat+i)%numSeats, wb=$('wb'+P[i]);
    if(wb) wb.textContent=winds[windOf(abs)]??'';
  }
}
// Before a round's first game_state (game/round start), from the dealer.
function setSeatWinds(dealer){ setSeatWindsBy(abs=>(abs-dealer+numSeats)%numSeats); }
// Turns the panel's lit wedge (#ctr-turn) to the seat whose turn it is.
// The angle only ever grows the same way (play passes counter-clockwise:
// me, right, top, left), so the wedge always sweeps forward, also across
// a call that jumps the turn. The first placement is instant.
const CTR_TURN_ROT={b:0,r:-90,t:-180,l:-270};
let ctrTurnAngle=null;
function setCtrTurn(m){
  const el=$('ctr-turn'); if(!el) return;
  if(m.turn==null){ el.classList.add('off'); return; }
  el.classList.remove('off');
  const target=CTR_TURN_ROT[P[(m.turn-mySeat+numSeats)%numSeats]]??0;
  if(ctrTurnAngle===null){
    ctrTurnAngle=target;
    el.classList.add('no-anim'); el.style.transform=`rotate(${target}deg)`;
    void el.offsetWidth; el.classList.remove('no-anim');
    return;
  }
  const back=(((ctrTurnAngle-target)%360)+360)%360; // how far to turn, always forward
  if(back) ctrTurnAngle-=back;
  el.style.transform=`rotate(${ctrTurnAngle}deg)`;
}
// The gauge's full mark: the largest wall count seen this hand.
function trackWallMax(m,prev){
  const wall=m.wallCount||0;
  if(!prev||wall>(prev.wallCount??-1)) cdWallMax=wall;
  cdWallMax=Math.max(cdWallMax,wall);
}
function updateCenterPanel(v){
  // Server sends seatWinds[absIndex] = wind index (0=East..3=North).
  if(v.seatWinds) setSeatWindsBy(abs=>v.seatWinds[abs]);
  for(const s of v.seats) $('ctr-s-'+s.id)?.parentElement.classList.toggle('cd-on',s.active);
  setCtrTurn(v);
  $('cd-arc')?.style.setProperty('--p',v.wallMax?(v.wall/v.wallMax*100).toFixed(1):0);
}

// RENDER STATE — called every time a game_state message arrives (`m` = new
// state, `prev` = the previous game_state, or undefined on the first call).
// Four steps, so a second table renderer (3D) can take over the drawing
// without copying any game logic:
//   1. buildTableView — works out WHAT the table shows and what just changed,
//      as plain data. Touches no DOM.
//   2. syncSelection / scheduleRiichiAutoDiscard / playStateSfx — turn logic
//      and sounds, the same whatever draws the table.
//   3. draw2D / draw3D — draw that view as a table. The only steps that know
//      how it looks. 3D is table3d.js (see syncTable3d).
//   4. drawActions    — the action buttons.
// `prev` only ever answers "what just changed" (sounds, placement
// animations); passing the same state twice redraws silently.
function renderState(m, prev){
  // Hide loading overlay on first state
  const loader=$('game-loading');
  if(loader) loader.style.display='none';
  syncTable3d();
  trackWallMax(m,prev);
  const v=buildTableView(m,prev);
  syncSelection(v);
  scheduleRiichiAutoDiscard(m);
  playStateSfx(v);
  draw2D(v);
  draw3D(v,!prev||prev===m);
  drawActions(m);
}

// The table as plain data, from my seat. Reads the seat globals
// (mySeat/numSeats/P), so call it synchronously (see rpAsSeat).
//   seats[]   in screen order from me (P): {abs,id,isMe,active,score,riichi,
//             skin,handSize,open,drew,discards[],melds[],kita[]}
//   hand      my own tiles: {tiles,drawTile,drawnNew,interactive,riichi,marks}
//   *.isNew   placed since the last state, so it should animate in. Always
//             false without a `prev` (first state, reconnect).
//   sounds[]  what to play, in order: {call:'pon',seat} or {discard:true}
function buildTableView(m,prev){
  const seats=[];
  for(let i=0;i<numSeats;i++){
    const abs=(mySeat+i)%numSeats, isMe=i===0;
    const handSize=m.oppHandSizes?.[abs], prevSize=prev?.oppHandSizes?.[abs];
    // New tiles are matched by id, not by count, since a called tile leaves
    // the pile (room.js filters it out) and a count diff would then miss the
    // next discard.
    const fresh=(now,before)=>{
      const ids=new Set((before||[]).map(t=>t.id));
      return (now||[]).map(t=>({tile:t,isNew:!!prev&&!ids.has(t.id)}));
    };
    // A meld is new if its index wasn't there last state (melds only ever
    // append within a hand); a pon at the same index turning into a kakan
    // is just an added 4th tile, not a new meld.
    const prevMelds=isMe?prev?.myMelds:prev?.melds?.[abs];
    const melds=((isMe?m.myMelds:m.melds?.[abs])||[]).map((meld,idx)=>{
      const was=prevMelds?.[idx];
      return {meld,isNew:!!prev&&!was,addedTile:meld.kanType==='kakan'&&!!was&&was.kanType!=='kakan'};
    });
    seats.push({abs,id:P[i],isMe,active:m.turn===abs,score:m.scores?.[abs],riichi:!!m.riichi?.[abs],
      skin:m.seatNameplateSkins?.[abs],
      // Concealed tile count (opponents only). `drew`: it grew since the last
      // state — a kan's replacement tile included.
      // open: their tiles, face up (replays only).
      handSize:isMe?null:handSize,open:m.openHands?.[abs]||null,drew:!isMe&&prevSize!=null&&handSize>prevSize,
      discards:fresh(m.discards?.[abs],prev?.discards?.[abs]),
      melds,kita:fresh(m.kita?.[abs],prev?.kita?.[abs])});
  }
  const drawTile=m.drawTile||null, dora=m.dora||[];
  return {
    seats,turn:m.turn,seatWinds:m.seatWinds,
    wind:m.displayWind||m.roundWind||1,round:m.displayRound||m.round||1,
    wall:m.wallCount||0,wallMax:cdWallMax,honba:m.honba||0,riichiSticks:m.riichiSticks||0,
    // A newly revealed (kan) dora: indices only grow within a hand, so "past
    // the last state's count" is new; the first indicator of a hand never
    // counts (prev is the previous hand, with at least as many).
    dora:dora.map((tile,i)=>({tile,isNew:!!prev&&i>=(prev.dora||[]).length})),
    myTurn:m.turn===mySeat,reacting:!!m.pending?.isForMe,
    hand:{tiles:m.myHand||[],drawTile,
      drawnNew:!!drawTile&&!!prev&&prev.drawTile?.id!==drawTile.id,
      // The hand stays selectable (hover-lift, tap-to-highlight) even when
      // it's not our turn — only the discard itself is gated (see clickTile /
      // canDiscardNow). Riichi still locks the hand entirely.
      riichi:!!m.riichi?.[mySeat],interactive:!m.riichi?.[mySeat],
      marks:m.marks||null},   // {tileId:'you'|'best'}, replays only
    showKita:!!(m.sanma&&m.kita),
    // With rules.chonbo on, these hints would defeat the point of the rule —
    // furiten in particular would tell the player in advance that a ron
    // attempt is unsafe, removing the actual risk the rule exists to
    // introduce. Suppressed outright rather than left accurate, since
    // chonbo is meant to make the player track their own hand the way a
    // real physical game would require.
    // Furiten in this ruleset only ever happens WHILE tenpai (see
    // .status-dot's own comment in style.css) — checked first so it takes
    // priority over the plain tenpai state rather than the two competing.
    // Riichi still suppresses the plain-tenpai case (redundant once you're
    // locked into a declared wait) but NOT furiten — that's still critical
    // to know mid-riichi, same as the old furiten-badge never suppressed it.
    status:m.chonbo?'':m.furiten?'furiten':m.waits?.length>0&&!m.riichi?.[mySeat]?'tenpai':'',
    sounds:stateSounds(m,prev),
  };
}

// What to play for the change from `prev` to `m` (see playStateSfx).
function stateSounds(m,prev){
  const out=[], total=lists=>(lists||[]).reduce((n,l)=>n+(l?.length||0),0);
  if(total(m.discards)>total(prev?.discards)) out.push({discard:true});
  // Calls — did anyone's meld count of this type go up? Mine first.
  for(const [type,call] of [['pon','pon'],['chi','chii'],['kan','kan']]){
    const count=ms=>(ms||[]).filter(ml=>ml?.type===type).length;
    if(count(m.myMelds)>count(prev?.myMelds)) out.push({call,seat:mySeat});
    else if(count((m.melds||[]).flat())>count((prev?.melds||[]).flat())){
      const seat=m.melds.findIndex((ms,i)=>i!==mySeat&&count(ms)>count(prev?.melds?.[i]));
      out.push({call,seat:seat>=0?seat:null});
    }
  }
  // Kita (sanma only) — one seat's banked-tile count went up
  if(m.sanma&&m.kita&&total(m.kita)>total(prev?.kita)){
    const seat=m.kita.findIndex((arr,i)=>(arr?.length||0)>(prev?.kita?.[i]?.length||0));
    out.push({call:'kita',seat:seat>=0?seat:null});
  }
  const on=a=>(a||[]).filter(Boolean).length;
  if(on(m.riichi)>on(prev?.riichi)){
    const seat=m.riichi.findIndex((x,i)=>x&&!prev?.riichi?.[i]);
    out.push({call:on(m.doubleRiichi)>on(prev?.doubleRiichi)?'double-riichi':'riichi',seat:seat>=0?seat:null});
  }
  return out;
}
function playStateSfx(v){
  // suppressDiscardSfxOnce: optimisticDiscard already played the click for
  // the player's own just-sent discard — don't play it a second time when
  // that discard's authoritative game_state lands. Released either way: no
  // new discard here means that one was a no-op/rejected.
  const muted=suppressDiscardSfxOnce; suppressDiscardSfxOnce=false;
  for(const s of v.sounds){
    if(s.discard){ if(!muted) playDiscardLanding(); continue; }
    playSfx('sfx-'+s.call,s.seat);
    if(s.call==='kita') playDiscardLanding();   // the North is set down just like a discard
  }
}

// Keeps selId pointing at a tile I can still act on.
function syncSelection(v){
  const {tiles,drawTile,riichi}=v.hand;
  // Clear selId if selected tile no longer in hand (e.g. after meld)
  if(selId!=null&&selId!==drawTile?.id&&!tiles.some(t=>t.id===selId)) selId=null;
  // Auto-select draw tile when in riichi, so the DISCARD button is
  // immediately available without an extra tap, which matters once chonbo
  // disables the auto-discard timer (below) and a manual discard becomes the
  // only way to pass.
  if(drawTile&&v.myTurn&&riichi) selId=drawTile.id;
}

// Auto-discard after riichi — unless tsumo/ankan/kyuushu/kita is
// available. canKita is included since it's still legal mid-riichi
// (see _kita's comment in room.js) — without this check, drawing a
// North tile while in riichi would get auto-discarded before the
// player ever saw the KITA button, silently forfeiting a free han.
// Also skipped whenever canAttemptTsumo is set (chonbo only): with
// chonbo on, the server never confirms whether this draw is actually a
// win (canTsumo alone can't be used to gate this — see the tsumo/ron
// hint removal elsewhere), so if this timer kept auto-discarding every
// *non*-winning draw while only holding off on the winning one, the
// presence/absence of the auto-discard itself would silently tell the
// player which draw won — exactly the hint chonbo is meant to remove.
// Skipping it unconditionally under chonbo means the player must
// always manually choose Declare vs. Discard, so timing reveals nothing.
function scheduleRiichiAutoDiscard(m){
  if(!m.drawTile||m.turn!==mySeat||!m.riichi?.[mySeat]) return;
  if(m.canTsumo||m.canAttemptTsumo||m.canAnkan?.length||m.canKyuushu||m.canKita?.length) return;
  setTimeout(()=>{
    // Same one-shot `discarding` latch clickTile/the DISCARD button use
    // (see clickTile's comment) — without it, a manual tap landing in
    // this same 600ms window wasn't blocked at all (this timer never
    // set the flag), so it could fire its own extra 'discard' for
    // whatever tile happened to be selected at that moment.
    if(lastState===m && !discarding){ sendDiscardAction(m.drawTile.id); }
  }, 600);
}

// Draws a table view (buildTableView) as the 2D table. A full re-render, not
// a diff/patch — every seat's UI panel, hand, discards, and melds are rebuilt
// from scratch each call. Roughly in order: topbar (wind/round/wall
// count/honba) -> dora -> per-seat scores/turn indicator -> my hand ->
// opponent hands (face-down count only) -> discard piles -> melds -> kita ->
// furiten/tenpai dot.
function draw2D(v){
  $('cw-wind').textContent = ['東','南','西','北'][v.wind-1];
  $('cw-kyoku').textContent = v.round;
  $('ci').textContent = '';
  $('cwl').innerHTML=`${v.wall}<span class="cwl-unit">tiles</span>`;
  updateCenterPanel(v);
  const riichiCountEl=$('stick-riichi-count'); if(riichiCountEl) riichiCountEl.textContent=v.riichiSticks;
  const honbaCountEl=$('stick-honba-count'); if(honbaCountEl) honbaCountEl.textContent=v.honba;

  // Dora
  // Fill up to 5 fixed dora slots
  for(let di=0;di<5;di++){
    const slot=$('dora-slot-'+di);
    if(!slot) continue;
    const d=v.dora[di];
    if(d?.tile){
      slot.innerHTML='';slot.className='dora-slot filled';
      const dEl=mkElDora(d.tile);
      slot.appendChild(dEl);
      // A newly revealed dora flips face-up and its slot flashes gold.
      animatePlaced(dEl,'dora'+di,'dora-flip',DORA_FLIP_MS,d.isNew);
      animatePlaced(slot,'dora'+di,'dora-new',DORA_GLOW_MS,d.isNew);
    } else {
      slot.innerHTML='';slot.className='dora-slot';
    }
  }
  $('dora-panel').style.display='flex';

  // Scores in centre panel (compass layout: b=bottom=me, t=top, l=left, r=right)
  for(const s of v.seats){
    if(s.score!==undefined){
      const ctrEl=$('ctr-s-'+s.id);
      if(ctrEl) ctrEl.textContent=s.score;
    }
    $('np'+s.id).classList.toggle('active',s.active);
    if(s.riichi) $('rs'+s.id).style.display='block';
    // Re-applies nameplate skin from THIS state tick's seatNameplateSkins
    // (already sent every game_state — see room.js) — startGame's own
    // game_start values are only a starting point; this is what makes a
    // mid-hand equip (see equip_nameplate in index.js) actually show up for
    // opponents without waiting for the next hand. Skipped for my own seat
    // — self already reflects the equip instantly via applyNameplateSkin,
    // and seatNameplateSkins is keyed the same for every seat so there's
    // nothing this would add for my own.
    if(!s.isMe&&s.skin!==undefined) applyNameplateSkinClass($('np'+s.id),s.skin);
  }

  // Status bar
  const si=$('tst');
  si.className=v.myTurn||v.reacting?'tb-st my':'tb-st';
  si.textContent=($('pn'+pid(v.turn))?.textContent||'—')+"'s turn";

  // My hand — server sends mainHand (13 tiles) and drawTile separately
  const hc=$('hdb');hc.innerHTML='';
  const {tiles:mainHand,drawTile,interactive}=v.hand;
  const root=document.documentElement;
  const tw=parseInt(root.style.getPropertyValue('--tlg-w'))||40;
  const th=parseInt(root.style.getPropertyValue('--tlg-h'))||56;
  mainHand.forEach(t=>{
    const el=mkEl(t,'tlg',tw,th);
    if(interactive) el.classList.add('play');
    if(t.id===selId) el.classList.add('sel');
    el.dataset.tid=t.id;
    if(interactive) el.onclick=()=>clickTile(t.id);
    hc.appendChild(el);
  });
  if(drawTile&&v.myTurn){
    // Separator gap between main hand and draw tile
    const sep=document.createElement('div');sep.className='draw-sep';hc.appendChild(sep);
    const el=mkEl(drawTile,'tlg',tw,th);
    el.classList.add('play','drw');
    el.dataset.tid=drawTile.id;
    el.onclick=()=>clickTile(drawTile.id);
    if(v.hand.riichi) el.classList.add('sel'); // auto-selected (see syncSelection)
    hc.appendChild(el);
    animatePlaced(el,'w'+drawTile.id,'tile-draw',PLACE_DRAW_MS,v.hand.drawnNew);
  }

  // Keep the magnifier (if open) showing the same hand/selection as the
  // compact row above — a new game_state (a draw, an opponent's discard,
  // riichi's auto-select) would otherwise leave it showing a stale hand
  // until the player closes and reopens it.
  if($('magnify-overlay')?.classList.contains('visible')) renderMagnifyHand();

  // Opponent hands — back tiles
  // top: rot180. left/right: now column-layout rotated in CSS, tiles horizontal
  // (sanma has no 'top'/toimen opponent — P.slice(1) is just ['r','l'] there)
  for(const s of v.seats){
    if(s.isMe) continue;
    const hd=$('hd'+s.id);
    if(!hd) continue;
    hd.innerHTML='';
    const cnt=s.handSize;
    if(cnt==null||cnt<=0) continue;
    for(let j=0;j<Math.min(cnt,16);j++){
      const b=document.createElement('div');
      b.className='tile tsm';
      hd.appendChild(b);
    }
    // A draw animates the tile at the owner's right-hand end.
    const key='w'+s.abs+'-'+v.wall+'-'+cnt;
    if(s.drew||placeAnims.has(key))
      animatePlaced(handRightEnd(hd,s.id),key,'tile-draw',PLACE_DRAW_MS,s.drew);
  }

  // Discards — 6 tiles per row, riichi tile rotated 90° from player's perspective
  for(const s of v.seats){
    const dz=$('dz'+s.id);dz.innerHTML='';
    let row=null;
    s.discards.forEach(({tile:t,isNew},idx)=>{
      if(idx%6===0){
        row=document.createElement('div');
        row.className='dz-row';
        dz.appendChild(row);
      }
      const el=mkElMd(t);
      pondJitter(el,t.id);
      if(t.riichi){
        // Wrap in a rotated container — the 90° rotation is in player's own perspective
        // CSS class handles the rotation; margin compensates for size change
        el.classList.add('dz-riichi');
      }
      animatePlaced(el,'d'+t.id,'tile-drop',PLACE_DROP_MS,isNew);
      row.appendChild(el);
    });
    layoutPond(dz);
    fitDiscardZone(dz,s.id);
  }

  // Melds. Each seat's row is anchored at its owner's right-hand corner with
  // the first meld outermost, so later ones go in front of it in the DOM.
  // No extra flip needed for opponents — renderMeld's dir is computed against
  // the meld owner's own kamicha/shimocha regardless of which screen
  // position they're rendered at, and each opponent container's CSS
  // rotation (.ml-t 180°, .ml-l 90°, .ml-r -90°) already carries that
  // row to the correct on-screen position on its own (see renderMeld).
  for(const s of v.seats){
    const ml=$('ml'+s.id);
    if(!ml) continue;
    ml.innerHTML='';
    s.melds.forEach(({meld,isNew,addedTile},idx)=>{
      const g=document.createElement('div');g.className='mg';
      renderMeld(g, meld, s.abs);
      animatePlaced(g,'m'+s.abs+'-'+idx,'meld-slide',PLACE_SLIDE_MS,isNew);
      // A pon turned kakan drops just the added 4th tile.
      if(meld.kanType==='kakan')
        animatePlaced(g.querySelector('.kakan-add'),'k'+s.abs+'-'+idx,'tile-drop',PLACE_DROP_MS,addedTile);
      ml.prepend(g);
    });
  }

  // Kita (sanma only) — banked North tiles, shown face-up in their own
  // strip (.kita-strip, id 'k'+seat) rather than mixed into the meld row,
  // since kita tiles aren't melds — they don't affect hand shape/fu and
  // mixing them in made the meld row harder to read at a glance. Tiles are
  // appended oldest-first; .kita-strip in style.css rotates each seat's
  // strip to face that seat so the order reads oldest→newest from there.
  if(v.showKita) for(const s of v.seats){
    const kEl=$('k'+s.id); if(!kEl) continue;
    kEl.innerHTML='';
    for(const {tile:t,isNew} of s.kita){
      const g=document.createElement('div');g.className='mg';
      g.appendChild(mkElMd(t));
      animatePlaced(g,'n'+t.id,'tile-drop',PLACE_DROP_MS,isNew);
      kEl.appendChild(g);
    }
  }

  // Furiten/tenpai dot (see `status` in buildTableView)
  $('statusdot-b').className='status-dot'+(v.status?' '+v.status:'');
}

// Pending recovery timer for the LAST discard sent — see sendDiscardAction.
let discardWatchdog=null;
// The tile id of a discard that's been sent but not yet confirmed by a
// game_state. Kept so it can be re-sent once after a reconnect if the
// original send fell into a dead socket (see the game_state handler in
// onMsg). discardRetryArmed gates that re-send to exactly once per drop.
let pendingDiscardTileId=null, discardRetryArmed=false;
// Set by optimisticDiscard so renderState's own "discard count went up →
// play the click" doesn't double up with the one optimisticDiscard already
// played for this same tile.
let suppressDiscardSfxOnce=false;

// Immediately reflect the player's own discard on the board — pull the tile
// out of the hand, drop it into their river, clear the action bar, play the
// click — WITHOUT waiting for the server's game_state to echo back. On a
// slow/degraded mobile connection that round trip could be seconds; the
// authoritative game_state still arrives and renderState rebuilds
// everything from scratch, so this is purely a "feels instant" layer that
// gets reconciled (or rolled back, if the discard is lost — see the
// watchdog) the moment real data lands.
function optimisticDiscard(tileId){
  if(!lastState) return;
  const hc=$('hdb'); if(!hc) return;
  const el=[...hc.querySelectorAll('.tlg')].find(e=>parseInt(e.dataset.tid)===tileId);
  const tileObj=(lastState.myHand||[]).find(t=>t.id===tileId)
    ||(lastState.drawTile&&lastState.drawTile.id===tileId?lastState.drawTile:null);
  if(!el||!tileObj) return;
  el.remove();
  hc.querySelector('.draw-sep')?.remove();
  // Stop the rest of the hand looking playable until the real state lands.
  hc.querySelectorAll('.tlg').forEach(e=>{ e.classList.remove('play','sel'); e.onclick=null; });
  selId=null;
  // Drop it into my own river, mirroring renderState's 6-per-row layout.
  const dz=$('dzb');
  if(dz){
    const count=(lastState.discards&&lastState.discards[mySeat]||[]).length;
    let row=dz.lastElementChild;
    if(!row||count%6===0){ row=document.createElement('div'); row.className='dz-row'; dz.appendChild(row); }
    // Starts the drop now; the authoritative renderState picks it up
    // mid-flight via the same key rather than replaying it.
    const tEl=mkElMd(tileObj);
    pondJitter(tEl,tileId);
    animatePlaced(tEl,'d'+tileId,'tile-drop',PLACE_DROP_MS,true);
    row.appendChild(tEl);
    layoutPond(dz);
  }
  const bar=$('actbar'); if(bar){ bar.innerHTML=''; bar.classList.remove('visible'); }
  ['chi-picker','riichi-picker','ankan-picker','declare-picker'].forEach(id=>$(id)?.remove());
  if(isT3d()){
    const s=lastState, mine=t=>t&&t.id!==tileId;
    const v=buildTableView({...s,myHand:(s.myHand||[]).filter(mine),drawTile:mine(s.drawTile)?s.drawTile:null,
      discards:s.discards.map((d,i)=>i===mySeat?[...d,tileObj]:d)},s);
    v.hand.interactive=false;
    draw3D(v,false);
  }
  $('npb')?.classList.remove('active');
  const si=$('tst'); if(si) si.className='tb-st';
  if(discardSfxEnabled){ playDiscardLanding(); suppressDiscardSfxOnce=true; }
}

// Sends a discard action, renders it optimistically, and arms a recovery
// timer. Normally the resulting game_state resets `discarding` (see its
// reset sites in onMsg/gameStartIntro/roundStartBanner) — but room.js's
// _discard() silently no-ops with NO reply at all if this tileId's already
// gone from the hand, or _handleAction ignores the whole action if it's no
// longer actually this seat's turn (see myTurnOpen there) — either can
// happen to a stale click, and on mobile the send can also vanish into a
// half-dead socket that still reports OPEN. Without this timer that left
// `discarding` stuck true forever, permanently locking the player out of
// discarding. 4s is comfortably longer than a normal round trip (incl. the
// reaction-window case — _sendState() fires immediately either way), so it
// never trips during ordinary play.
function sendDiscardAction(tileId){
  const live=!!(ws&&ws.readyState===1);
  wss({type:'action',action:{type:'discard',tileId}});
  optimisticDiscard(tileId);
  discarding=true;
  pendingDiscardTileId=tileId;
  clearTimeout(discardWatchdog);
  discardWatchdog=setTimeout(()=>{
    if(!discarding) return;
    discarding=false;
    // No confirmation — roll the optimistic discard back from the last
    // authoritative state, and if the socket looks wedged rebuild it
    // (resume re-syncs; the pending discard is re-sent once we're back).
    if(lastState) renderState(lastState,lastState);
    if(!ws||ws.readyState!==1){ discardRetryArmed=pendingDiscardTileId!=null; reconnectNow(); }
    else { pendingDiscardTileId=null; discardRetryArmed=false; } // stale click, socket fine — just drop it
  },4000);
  // Socket already down when we tried to send — don't sit on it for 4s.
  if(!live){ discardRetryArmed=true; reconnectNow(); }
}

// Tap-to-select, tap-again-to-discard: first click on a tile just selects
// it (highlights + shows available action buttons for that selection);
// clicking the SAME tile again is what actually sends the discard. `discarding`
// is a one-shot latch to swallow extra clicks between sending the action and
// the next game_state confirming it, so a slow network can't double-discard.
// True only when the server would actually accept a discard from us right
// now: our own turn, no reaction window open, not locked into riichi. Tile
// SELECTION is allowed any time (see clickTile) — only the discard is gated.
function canDiscardNow(){
  return !!(lastState && lastState.turn===mySeat && !lastState.pending && !lastState.riichi?.[mySeat]);
}
function clickTile(id){
  if(discarding) return;
  if(selId===id){
    if(canDiscardNow()){
      sendDiscardAction(id);
      selId=null;
    } else {
      // Waiting for our turn — a second tap just clears the highlight
      // instead of discarding.
      selId=null;
      $('hdb').querySelectorAll('.tlg').forEach(el=>el.classList.remove('sel'));
    }
  } else {
    selId=id;
    $('hdb').querySelectorAll('.tlg').forEach(el=>{
      el.classList.toggle('sel',parseInt(el.dataset.tid)===id);
    });
    drawActions(lastState);
  }
  if(isT3d()) table3d.select(selId);
}

// ── Magnifier ────────────────────────────────────────────────────────────────
// A full-screen, dimmed-backdrop view of the player's own hand at a much
// larger tile size — for reading fine detail (a red 5's dot, a 6 vs 8 pin
// pattern) that the compact in-table hand row is too small for on a
// crowded board. Same tap-to-select/tap-again-to-discard interaction as
// the compact row (both ultimately call clickTile — this isn't a separate
// discard path, just a bigger view onto the same one), so selecting here
// stays in sync with the compact row and vice versa.
// 1 = every tile in a single row spanning the table's full width (壱),
// 2 = split evenly into two rows instead (弐) — see setMagnifyRows below.
// Persists across opens within the session (not saved/synced anywhere),
// same as any other pure display preference.
let magnifyRows=1;
function setMagnifyRows(n){
  magnifyRows=n;
  $('magnify-mode-1').classList.toggle('active',n===1);
  $('magnify-mode-2').classList.toggle('active',n===2);
  renderMagnifyHand();
}
// Pan-out/zoom-in open, matching zoom-back-in close — the enlarged hand
// visually grows out of (and shrinks back into) wherever the compact hand
// row (#hdb) currently sits, rather than just appearing/disappearing.
// Implemented as a single transform+opacity transition on #magnify-content
// (computed fresh each time from the two elements' actual
// getBoundingClientRect()s, not a canned animation), since the compact
// row's on-screen position varies by seat layout/window size and the
// enlarged content's own size varies by tile count and row mode.
const MAGNIFY_ANIM_MS=280;
// Transform that would shrink #magnify-content down onto #hdb's current
// footprint — shared by both open (animate FROM this) and close (animate
// TO this) so the two directions are exact mirrors of each other.
function _magnifyShrinkTransform(content){
  const src=$('hdb');
  if(!src) return 'scale(0.4)';
  const srcRect=src.getBoundingClientRect();
  const dstRect=content.getBoundingClientRect();
  if(!srcRect.width||!dstRect.width) return 'scale(0.4)';
  const scale=Math.min(1,srcRect.width/dstRect.width,srcRect.height/dstRect.height);
  const dx=(srcRect.left+srcRect.width/2)-(dstRect.left+dstRect.width/2);
  const dy=(srcRect.top+srcRect.height/2)-(dstRect.top+dstRect.height/2);
  return `translate(${dx}px,${dy}px) scale(${scale})`;
}
function openMagnify(){
  if(!inGame||!lastState) return;
  const overlay=$('magnify-overlay'),content=$('magnify-content');
  renderMagnifyHand();
  overlay.style.display='flex';
  overlay.classList.add('visible');
  overlay.style.transition='none';overlay.style.opacity='0';
  content.style.transition='none';
  // Clear any shrink transform left over from a previous close BEFORE
  // measuring — _magnifyShrinkTransform reads content's current
  // getBoundingClientRect(), which would otherwise still reflect that old
  // transform's shrunk physical size rather than the content's true
  // natural size, corrupting every scale/offset computed from it.
  content.style.transform='none';
  content.style.opacity='1';
  void content.offsetHeight;
  content.style.transform=_magnifyShrinkTransform(content);
  content.style.opacity='0';
  void content.offsetHeight; // force the above starting state to apply before animating away from it
  overlay.style.transition=`opacity ${MAGNIFY_ANIM_MS}ms ease`;
  content.style.transition=`transform ${MAGNIFY_ANIM_MS}ms cubic-bezier(.2,.8,.2,1),opacity ${MAGNIFY_ANIM_MS}ms ease`;
  requestAnimationFrame(()=>{
    overlay.style.opacity='1';
    content.style.transform='translate(0,0) scale(1)';
    content.style.opacity='1';
  });
}
function closeMagnify(){
  const overlay=$('magnify-overlay'),content=$('magnify-content');
  if(!overlay.classList.contains('visible')) return;
  overlay.classList.remove('visible');
  overlay.style.transition=`opacity ${MAGNIFY_ANIM_MS}ms ease`;
  content.style.transition=`transform ${MAGNIFY_ANIM_MS}ms cubic-bezier(.4,0,.6,1),opacity ${MAGNIFY_ANIM_MS}ms ease`;
  overlay.style.opacity='0';
  content.style.transform=_magnifyShrinkTransform(content);
  content.style.opacity='0';
  setTimeout(()=>{ if(!overlay.classList.contains('visible')) overlay.style.display='none'; },MAGNIFY_ANIM_MS);
}
function renderMagnifyHand(){
  const m=lastState;
  const content=$('magnify-content');
  const hc=$('magnify-hand');
  if(!m||!hc) return;
  hc.innerHTML='';
  const mainHand=m.myHand||[];
  const drawTile=m.drawTile||null;
  const allTiles=[...mainHand,...(drawTile?[drawTile]:[])];
  if(!allTiles.length) return;
  // Selectable under the same conditions as the compact hand row — any time
  // outside riichi, whether or not it's our turn. The discard itself is
  // still gated (canDiscardNow); off-turn this is select-only.
  const clickable=!m.riichi?.[mySeat];

  // "The whole width of the table" means the visible green felt (.felt) —
  // NOT .table, which is a full-viewport wrapper (left:0;right:0) that
  // .felt sits centered inside and is usually much NARROWER than on a
  // wide/landscape window (.felt is a square sized off the smaller of
  // vw/vh — see --felt-size). Sizing off .table was silently sizing off
  // the raw window instead, letting tiles span edge-to-edge past the
  // table's actual visible boundary (and, wide enough, past the window
  // itself). maxWidth is set on #magnify-content itself (a hard px cap,
  // not a vw guess) so the row genuinely cannot exceed the felt's own
  // footprint regardless of rounding below.
  const tableEl=document.querySelector('.felt');
  const tableWidth=tableEl?tableEl.clientWidth:window.innerWidth;
  if(content) content.style.maxWidth=tableWidth+'px';
  // Magnify exists mainly to make tiles more readable on a SMALL screen —
  // every px spent on margin/gap there is a px NOT going toward tile size,
  // and matters far more on a narrow phone felt than on a spacious desktop
  // one. sidePad/hGap tighten on a narrow felt (phone-width territory)
  // instead of using the same fixed breathing room everywhere.
  const isNarrow=tableWidth<480;
  const sidePad=isNarrow?6:16; // breathing room so tiles don't touch the felt's own edges
  // hGap (within a row, between tiles) — single source of truth, applied
  // as the ACTUAL gap below too so the budget math and the rendered gap
  // can never drift apart (a mismatch there is what pushed tiles past the
  // felt's edge before).
  const hGap=isNarrow?1:3;
  // vGap (between the two rows in 弐 mode) is deliberately much bigger —
  // a selected tile lifts via .tlg.sel's translateY(-1vmin), and with two
  // rows packed close together that lift can visually overlap the row
  // above it. Scaled off the viewport's own vmin (matching the CSS lift
  // exactly) plus a fixed margin, so the clearance stays enough on any
  // screen size rather than a flat px guess that's too small on a large
  // display where 1vmin itself is bigger.
  const vGap=Math.min(window.innerWidth,window.innerHeight)*0.01+10;
  const availWidth=Math.max(0,tableWidth-sidePad*2);

  const rows=magnifyRows===1
    ? [allTiles]
    : [allTiles.slice(0,Math.ceil(allTiles.length/2)),allTiles.slice(Math.ceil(allTiles.length/2))];
  // Both rows share one tile size (computed off the WIDER row) rather than
  // each row sizing independently — otherwise a 7/6 split in 弐 mode would
  // render two visibly different tile sizes, reading as a mistake rather
  // than a deliberate two-row layout.
  const widestRow=Math.max(...rows.map(r=>r.length));
  let tw=widestRow>0?Math.floor((availWidth-(widestRow-1)*hGap)/widestRow):48;
  // Capped above (raised from 150 — a tighter hGap already frees up more
  // room per tile, so the ceiling needed raising too or it'd just cap out
  // at the same size as before on tables with few tiles) so a handful of
  // tiles on a huge table don't balloon absurdly large, but deliberately
  // NOT floored below — a floor here was exactly what pushed tiles past
  // the table's edges on a narrow screen with many tiles (the fit-inside-
  // the-table budget above already gives the correct size; overriding it
  // upward with a minimum broke that guarantee). A crowded narrow screen
  // just gets small tiles instead.
  // The rows also have to fit .magnify-hand's height (78vh, less its 16px
  // top padding), or it scrolls and the scroll bar covers the last tile. On a
  // short screen they are held lower still, clear of the ✕ and 壱/弐 (which end
  // 57px down) even when the selected tile lifts: the hand is centred, so each
  // pixel of room at the top costs two.
  const btnRoom=57+8+Math.min(window.innerWidth,window.innerHeight)*.01;
  const availHeight=Math.min(window.innerHeight*.78,window.innerHeight-2*(btnRoom-16))-16-(rows.length-1)*vGap;
  tw=Math.max(1,Math.min(tw,190,Math.floor((availHeight/rows.length-1)/1.4)));
  const th=Math.round(tw*1.4);

  hc.style.gap=vGap+'px';
  rows.forEach(rowTiles=>{
    if(!rowTiles.length) return;
    const rowEl=document.createElement('div');rowEl.className='magnify-row';rowEl.style.gap=hGap+'px';
    rowTiles.forEach(t=>{
      const el=mkEl(t,'tlg',tw,th);
      if(drawTile&&t.id===drawTile.id) el.classList.add('drw');
      if(clickable) el.classList.add('play');
      if(t.id===selId) el.classList.add('sel');
      el.dataset.tid=t.id;
      if(clickable) el.onclick=e=>{e.stopPropagation();magnifyTileClick(t.id);};
      rowEl.appendChild(el);
    });
    hc.appendChild(rowEl);
  });
}
function magnifyTileClick(id){
  // Only a real discard (our turn) should close the magnifier — an off-turn
  // second tap just deselects, so keep the view open and re-render.
  const willDiscard=selId===id && canDiscardNow();
  clickTile(id);
  if(willDiscard) closeMagnify();
  else renderMagnifyHand();
}


// MELD RENDERING
// Draws chi/pon/kan groups with correct orientation per player. Real riichi
// tables sideways-rotate the called tile within the group to show which
// neighbor it was called from, in terms of the meld OWNER's own seat (as if
// sitting in their chair looking at their own hand) — dir 1=shimocha
// (their right) -> called tile at the END of the row, 2=toimen (across) ->
// MIDDLE, 3=kamicha (their left) -> START of the row. `viewerSeat` is the
// OWNER of the meld (not the person looking at the screen) — ankan has no
// `fromSeat` (self-declared) so it defaults to dir=1, though ankan's
// rendering below doesn't actually use dir since all 4 tiles are drawn
// face-down/symmetric anyway.
//
// This dir/row-order is computed once, independent of which screen
// position (bottom/right/top/left) the owner is actually rendered at — the
// CSS rotation each opponent's meld container carries (.ml-t 180°, .ml-l
// 90°, .ml-r -90°) is a pure rotation with no mirroring, so it already
// carries the owner's own left-to-right row to the correct on-screen
// position by itself. An earlier version of this code additionally
// swapped dir 1<->3 for every rotated container ("flipped"), on the theory
// that all three needed it — verified directly (rendering real melds at
// each position and measuring on-screen distance to the calling seat) that
// this swap is wrong for all three, not just some: it's what caused a
// sanma left-seat pon called from the bottom player to render with the
// sideways tile on the wrong end. Removed.
function renderMeld(container, meld, viewerSeat){
  const tiles = meld.tiles;
  const calledId = meld.calledTileId;
  const fromSeat = meld.fromSeat;
  // Determined explicitly against numSeats rather than via a flat
  // (fromSeat-viewerSeat+4)%4, which only worked by coincidence for a
  // 4-seat table. In sanma (numSeats=3) a kamicha call lands on the SAME
  // raw offset (2) that a 4-seat table uses for toimen — a position that
  // doesn't exist in sanma — so without this, a call from the left renders
  // with the "called from across" (middle) styling instead of "from the
  // left" (start). Sanma only ever has kamicha/shimocha (dir 1 or 3); dir
  // 2/toimen is only reachable at all when numSeats===4.
  let dir = 1;
  if(fromSeat !== undefined){
    const kamicha=(viewerSeat-1+numSeats)%numSeats, shimocha=(viewerSeat+1)%numSeats;
    if(fromSeat===shimocha) dir=1;
    else if(fromSeat===kamicha) dir=3;
    else dir=2;
  }
  const add = (el) => container.appendChild(el);
  const mkC = t => { const el=mkElMd(t); el.classList.add('called'); return el; };

  if(meld.type === 'chi'){
    const called = tiles.find(t=>t.id===calledId) || tiles[0];
    const own = tiles.filter(t=>t.id!==calledId);
    add(mkC(called));
    own.forEach(t=>add(mkElMd(t)));

  } else if(meld.type === 'pon'){
    const called = tiles.find(t=>t.id===calledId) || tiles[2];
    const own = tiles.filter(t=>t.id!==calledId);
    const ownEls = own.map(t=>mkElMd(t));
    const calledEl = mkC(called);
    if(dir===1){ ownEls.forEach(el=>add(el)); add(calledEl); }
    else if(dir===2){ add(ownEls[0]); add(calledEl); add(ownEls[1]); }
    else { add(calledEl); ownEls.forEach(el=>add(el)); }

  } else if(meld.type === 'kan'){
    const kanType = meld.kanType;
    if(kanType === 'ankan'){
      const back = () => { const d=document.createElement('div'); d.className='kan-back'; return d; };
      add(back());
      add(mkElMd(meld.tiles[1]));
      add(mkElMd(meld.tiles[2]));
      add(back());

    } else if(kanType === 'kakan'){
      const kakanAdded = meld.tiles[3];
      const ponCalled = meld.tiles[2];
      const ponOwn = meld.tiles.slice(0, 2); // always first 2 tiles
      const stack = document.createElement('div');
      stack.className = 'called-stack';
      const baseEl = mkElMd(ponCalled); baseEl.classList.add('kakan-base');
      const addEl = mkElMd(kakanAdded); addEl.classList.add('kakan-add');stack.appendChild(baseEl); stack.appendChild(addEl);// ponOwn should have 2 tiles (original pon had 3, minus the called = 2)
      const ownEls = ponOwn.map(t=>mkElMd(t));
      if(dir===1){ ownEls.forEach(el=>add(el)); add(stack); }
      else if(dir===2){ add(ownEls[0]); add(stack); if(ownEls[1]) add(ownEls[1]); }
      else { add(stack); ownEls.forEach(el=>add(el)); }

    } else {
      const called = tiles.find(t=>t.id===calledId) || tiles[3];
      const own = tiles.filter(t=>t.id!==calledId);
      const ownEls = own.map(t=>mkElMd(t));
      const calledEl = mkC(called);
      if(dir===1){ ownEls.forEach(el=>add(el)); add(calledEl); }
      else if(dir===2){ add(ownEls[0]); add(calledEl); ownEls.slice(1).forEach(el=>add(el)); }
      else { add(calledEl); ownEls.forEach(el=>add(el)); }
    }
  } else {
    tiles.forEach(t=>add(mkElMd(t)));
  }
}


// ACTION BAR — buttons shown on player's turn. Two mutually-exclusive
// branches driven straight off server-computed flags (this file never
// re-derives legality itself, it just renders whatever the server already
// said is available — see _sendState in room.js for canTsumo/canRiichi/
// canAnkan/canKakan/canKyuushu, and _checkReactions for pending.options):
//   mine   it's your own turn — tsumo/ankan/kakan/riichi/discard/kyuushu
//   react  someone else just discarded and you can ron/pon/kan/chi/pass
function drawActions(m){
  const bar=$('actbar'); bar.innerHTML='';
  const stalePicker=$('chi-picker'); if(stalePicker) stalePicker.remove();
  const staleAnkan=$('ankan-picker'); if(staleAnkan) staleAnkan.remove();
  const staleDeclare=$('declare-picker'); if(staleDeclare) staleDeclare.remove();
  const staleRiichi=$('riichi-picker'); if(staleRiichi) staleRiichi.remove();
  if(!m) return;
  bar.className='act-overlay';
  // `mine` requires !m.pending, matching the server's own `myTurnOpen`
  // gate (g.turn===seat && !g.pending) in room.js action(). While a
  // reaction window is open the server leaves g.turn pointing at the
  // player who caused it — the discarder, or the seat that just declared
  // kakan/kita — so m.turn===mySeat stays true even though every own-turn
  // action (discard/tsumo/riichi/ankan/kakan/kita) is now rejected until
  // that window resolves. Without the !m.pending check the full own-turn
  // button set (KAN included) kept rendering and stayed tappable through
  // the whole chankan window after declaring kakan, every press silently
  // dropped server-side — "pressing the kan button did nothing".
  const mine=m.turn===mySeat && !m.pending, react=m.pending?.isForMe;

  if(mine){
    // LEFT: TSUMO — the safe one-tap button only exists without chonbo;
    // with chonbo on, the server never confirms a win at all (see
    // canAttemptTsumo in room.js), so every tsumo goes through the manual
    // declare+confirm path below instead, valid or not.
    if(m.canTsumo&&!m.chonbo)
      ab(bar,'TSUMO','btsu',()=>act({type:'tsumo'}));
    // LEFT: chonbo-only "attempt" declare — deliberately NOT a normal
    // one-tap button (see showDeclareConfirm), since unlike canTsumo this
    // isn't actually confirmed valid; a stray tap here can end the hand
    // and cost real points, so it needs a second, explicit confirmation.
    else if(m.canAttemptTsumo)
      ab(bar,'⚠ Declare…','bchonbo',()=>showDeclareConfirm('tsumo'));

    // LEFT: ANKAN — a single candidate skips straight to a one-tap plain
    // button (the player's own hand already shows which tile it is, same
    // as TSUMO/RIICHI's one-tap buttons never showing a tile either); more
    // than one candidate (rare, but possible) opens the same tile-picker
    // overlay CHI/RIICHI use below instead of piling up several
    // identically-labeled buttons — that picker is where a tile face is
    // actually needed, to tell the candidates apart.
    const canAnkan=m.canAnkan||[];
    if(canAnkan.length===1){
      ab(bar,'ANKAN','bkan',()=>act({type:'ankan',tileKey:canAnkan[0]}));
    } else if(canAnkan.length>1){
      ab(bar,'ANKAN','bkan',()=>showAnkanPicker(canAnkan));
    }

    // LEFT: KAKAN — must show whenever canKakan is non-empty, same as
    // ANKAN above never depending on selId. The old version only rendered
    // when selId happened to already be a kakan candidate, or when nothing
    // else was selected at all — any OTHER tile being selected (e.g. just
    // idly tapped while looking at the hand) fell into neither branch and
    // silently hid the button even though kakan was legal, making it look
    // like kakan "randomly" stopped working depending on unrelated
    // selection state.
    const canKakan=m.canKakan||[];
    if(canKakan.length===1){
      ab(bar,'KAN','bkan',()=>act({type:'kakan',tileId:canKakan[0]}));
    } else if(canKakan.length>1){
      const tid=(selId!=null&&canKakan.includes(selId))?selId:canKakan[0];
      ab(bar,'KAN','bkan',()=>act({type:'kakan',tileId:tid}));
    }

    // LEFT: KITA (sanma only) — banks a North tile for a +1 han bonus later;
    // any candidate tile is functionally identical (they're all 4z), so a
    // single button covers however many copies happen to be in hand.
    const canKita=m.canKita||[];
    if(canKita.length>0)
      ab(bar,'KITA','bkita',()=>act({type:'kita',tileId:canKita[0]}));

    // LEFT: RIICHI — like CHI's sequence picker, pick which tile to
    // discard when more than one keeps the hand tenpai; a single option
    // skips the picker for a normal one-tap button. Doesn't require a
    // tile to already be selected — the button itself is the entry point
    // into choosing one, the same as CHI never requires pre-selecting the
    // hand tiles that make up a sequence.
    const canRiichi=m.canRiichi||[];
    if(canRiichi.length===1){
      ab(bar,'RIICHI','brii',()=>{act({type:'riichi',tileId:canRiichi[0]});selId=null;});
    } else if(canRiichi.length>1){
      ab(bar,'RIICHI','brii',()=>showRiichiPicker(canRiichi,m.myHand||[],m.drawTile||null));
    }

    // RIGHT: DISCARD
    if(selId!=null)
      ab(bar,'DISCARD','bdis',()=>{if(discarding)return;sendDiscardAction(selId);selId=null;});

    // RIGHT: KYUUSHU
    if(m.canKyuushu)
      ab(bar,'Kyuushu Kyuuhai','bkyu',()=>act({type:'kyuushu'}));

    if(bar.children.length>0) bar.classList.add('visible');

  } else if(react){
    const opts=m.pending.options||[];
    // LEFT: RON, PON, KAN, CHI
    // valid:false is a chonbo-only "attempt" option (rules.chonbo) — the
    // server hasn't confirmed this ron is actually legal, so it gets the
    // same recessed/confirm-required treatment as the tsumo attempt above
    // instead of the normal one-tap RON button.
    if(opts.some(o=>o.type==='ron'&&o.valid!==false))
      ab(bar,'RON','bron',()=>act({type:'ron'}));
    else if(opts.some(o=>o.type==='ron'&&o.valid===false))
      ab(bar,'⚠ Declare…','bchonbo',()=>showDeclareConfirm('ron'));
    if(opts.some(o=>o.type==='pon'))
      ab(bar,'PON','bpon',()=>act({type:'pon'}));
    if(opts.some(o=>o.type==='kan'))
      ab(bar,'KAN','bkan',()=>act({type:'kan'}));
    if(opts.some(o=>o.type==='chi')){
      const c=opts.find(o=>o.type==='chi');
      const discTile=m.pending.discard;
      const myHand=m.myHand||[];
      if(c.sequences.length===1){
        ab(bar,'CHI','bchi',()=>act({type:'chi',tileIds:c.sequences[0]}));
      } else {
        ab(bar,'CHI','bchi',()=>showChiPicker(c.sequences,discTile,myHand));
      }
    }
    // RIGHT: SKIP
    ab(bar,'SKIP','bpas',()=>act({type:'pass'}));
    if(bar.children.length>0) bar.classList.add('visible');
  }
  if(!bar.classList.contains('visible')) bar.classList.remove('visible');
  fitActionBarWidth(bar);
}

// Sizes the action bar to exactly what its own buttons need, capped at
// whatever room is actually left beside the nameplate — see .act-overlay's
// own comment in style.css for why this has to be inline JS rather than a
// CSS max-width (shrink-to-fit ancestor ambiguity), and why it's capped at
// the SMALLER of the two rather than always the full budget (avoiding an
// invisible pointer-events:auto dead zone over the felt for a short,
// non-wrapping button set). Runs on every drawActions call — i.e. every
// turn/reaction — so it's always measuring the CURRENT nameplate width,
// with no separate resize hook needed.
function fitActionBarWidth(bar){
  if(!bar.children.length||isT3d()){ bar.style.width=''; placeTable3dButtons(); return; } // 3D: its own max-width in CSS
  const gapPx=parseFloat(getComputedStyle(bar).columnGap)||0;
  let natural=0;
  [...bar.children].forEach((b,i)=>{ natural+=b.getBoundingClientRect().width; if(i>0) natural+=gapPx; });
  const npWrap=document.querySelector('.np-wrap-b');
  const npInner=npWrap?.querySelector('.np-inner');
  let budget=natural;
  const margin=8; // small buffer so a wrapped row's own edge isn't flush against whichever boundary binds
  if(npWrap&&npInner){
    const wrapLeft=npWrap.getBoundingClientRect().left;
    const npWidth=npInner.getBoundingClientRect().width;
    const wrapGap=parseFloat(getComputedStyle(npWrap).gap)||0;
    budget=window.innerWidth-wrapLeft-npWidth-wrapGap-margin;
    // The viewport edge isn't the only thing this can run into — on a
    // tall/narrow phone the felt (and everything on it) can end up nearly
    // as wide as the viewport itself, meaning the right seat's own
    // nameplate (.np-wrap-r) sits well before window.innerWidth, not at
    // it. Measured: a long self-name/title (which shifts where this bar
    // STARTS, see the width-budget math above) combined with a full
    // 5-button reaction came within ~11px of overlapping it — close enough
    // that ordinary label/font variance could tip it over, the same
    // "technically fits, but only barely" issue the drawn-tile fix above
    // ran into. Cap the budget at whichever boundary is actually closer.
    const npWrapR=document.querySelector('.np-wrap-r');
    if(npWrapR){
      const barLeft=bar.getBoundingClientRect().left;
      const rBudget=npWrapR.getBoundingClientRect().left-barLeft-margin;
      budget=Math.min(budget,rBudget);
    }
  }
  // Floor at roughly one button's width — a budget smaller than a single
  // button would force-wrap every button onto its own row, which is worse
  // than just letting one row run slightly tight.
  bar.style.width=Math.min(natural,Math.max(budget,70))+'px';
}

// Builds a short readable label for a chi sequence button, e.g. "3-4-5m"
// so the player can tell multiple sequence options apart (e.g. 3m4m5m vs
// 5m6m7m when discarding 5m and holding both 3m4m and 6m7m).
const SUIT_LABEL={m:'m',p:'p',s:'s'};
function chiSeqLabel(seqTileIds,discTile,myHand){
  const tiles=seqTileIds.map(id=>myHand.find(t=>t.id===id)).filter(Boolean);
  if(tiles.length<2||!discTile) return 'CHI';
  const vals=[...tiles.map(t=>t.v),discTile.v].sort((a,b)=>a-b);
  const suit=SUIT_LABEL[discTile.s]||'';
  return `${vals[0]}-${vals[1]}-${vals[2]}${suit}`;
}

// Shows a small overlay letting the player pick which chi sequence to call
// when a discard offers more than one valid combination. Each option is
// rendered as the actual three tiles (the two hand tiles + the discard)
// rather than a text label.
function showChiPicker(sequences,discTile,myHand){
  let picker=$('chi-picker');
  if(picker) picker.remove();
  picker=document.createElement('div');
  picker.id='chi-picker';
  picker.className='chi-picker';
  sequences.forEach(seq=>{
    const tiles=seq.map(id=>myHand.find(t=>t.id===id)).filter(Boolean);
    const group=[...tiles,discTile].sort((a,b)=>a.v-b.v);
    const optBtn=document.createElement('button');
    optBtn.className='chi-picker-opt';
    optBtn.onclick=()=>{
      act({type:'chi',tileIds:seq});
      picker.remove();
    };
    group.forEach(t=>{
      const el=mkElMd(t);
      if(t.id===discTile.id) el.classList.add('chi-picker-disc');
      optBtn.appendChild(el);
    });
    picker.appendChild(optBtn);
  });
  const cancelBtn=document.createElement('button');
  cancelBtn.className='ba bpas chi-picker-cancel';
  cancelBtn.textContent='✕';
  cancelBtn.onclick=()=>picker.remove();
  picker.appendChild(cancelBtn);
  document.body.appendChild(picker);
}

// Shows a small overlay letting the player pick which tile to discard when
// declaring riichi, whenever more than one discard keeps the hand tenpai —
// same overlay pattern as showChiPicker, just one tile per option instead
// of a 3-tile sequence. tileIds can include the just-drawn tile (server's
// canRiichi checks the full post-draw hand), which isn't in myHand — that's
// why drawTile is looked up as a fallback.
function showRiichiPicker(tileIds,myHand,drawTile){
  let picker=$('riichi-picker');
  if(picker) picker.remove();
  picker=document.createElement('div');
  picker.id='riichi-picker';
  picker.className='chi-picker';
  tileIds.forEach(id=>{
    const t=myHand.find(x=>x.id===id)||(drawTile&&drawTile.id===id?drawTile:null);
    if(!t) return;
    const optBtn=document.createElement('button');
    optBtn.className='chi-picker-opt';
    optBtn.onclick=()=>{
      act({type:'riichi',tileId:id});
      selId=null;
      picker.remove();
    };
    optBtn.appendChild(mkElMd(t));
    picker.appendChild(optBtn);
  });
  const cancelBtn=document.createElement('button');
  cancelBtn.className='ba bpas chi-picker-cancel';
  cancelBtn.textContent='✕';
  cancelBtn.onclick=()=>picker.remove();
  picker.appendChild(cancelBtn);
  document.body.appendChild(picker);
}

// Shows a small overlay letting the player pick which tile rank to ankan
// when more than one is available at once (rare, but possible) — same
// overlay pattern as showChiPicker/showRiichiPicker, one option per
// candidate rank, each shown as the tile's actual face via keyToTile.
function showAnkanPicker(tileKeys){
  let picker=$('ankan-picker');
  if(picker) picker.remove();
  picker=document.createElement('div');
  picker.id='ankan-picker';
  picker.className='chi-picker';
  tileKeys.forEach(tileKey=>{
    const optBtn=document.createElement('button');
    optBtn.className='chi-picker-opt';
    optBtn.onclick=()=>{
      act({type:'ankan',tileKey});
      picker.remove();
    };
    optBtn.appendChild(mkElMd(keyToTile(tileKey)));
    picker.appendChild(optBtn);
  });
  const cancelBtn=document.createElement('button');
  cancelBtn.className='ba bpas chi-picker-cancel';
  cancelBtn.textContent='✕';
  cancelBtn.onclick=()=>picker.remove();
  picker.appendChild(cancelBtn);
  document.body.appendChild(picker);
}

// Chonbo (rules.chonbo) confirmation popup — a genuine second tap, not
// just a bigger button, since the "⚠ Declare…" control it's behind covers
// hands the server hasn't actually confirmed are winning. Deliberately
// mirrors showChiPicker's overlay pattern rather than the normal one-tap
// action bar buttons, specifically so an accidental tap on the recessed
// declare control can't by itself end the hand / cost points. The
// explanatory message only shows the first time this fires in a given
// game (see declareWarningShown, reset in startGame) — the confirm/cancel
// buttons themselves stay every time, so the "requires a second, deliberate
// tap" protection never goes away, just the repeated explanation of why.
let declareWarningShown=false;
function showDeclareConfirm(type){
  let picker=$('declare-picker');
  // Re-tapping the "⚠ Declare…" button while its own popup is already
  // open closes it (a toggle) rather than tearing it down and rebuilding
  // an identical one — see also the document click-outside handler below,
  // which covers dismissing it any other way.
  if(picker){ picker.remove(); return; }
  picker=document.createElement('div');
  picker.id='declare-picker';
  picker.className='chi-picker declare-picker';
  if(!declareWarningShown){
    const msg=document.createElement('div');
    msg.className='declare-picker-msg';
    msg.textContent=`Declare ${type==='tsumo'?'Tsumo':'Ron'}? If this hand isn't actually valid, you'll pay a chonbo penalty.`;
    picker.appendChild(msg);
    declareWarningShown=true;
  }
  const confirmBtn=document.createElement('button');
  confirmBtn.className='ba bchonbo declare-picker-confirm';
  confirmBtn.textContent=`Yes, Declare ${type==='tsumo'?'Tsumo':'Ron'}`;
  confirmBtn.onclick=()=>{
    act({type});
    picker.remove();
  };
  picker.appendChild(confirmBtn);
  const cancelBtn=document.createElement('button');
  cancelBtn.className='ba bpas chi-picker-cancel';
  cancelBtn.textContent='✕';
  cancelBtn.onclick=()=>picker.remove();
  picker.appendChild(cancelBtn);
  document.body.appendChild(picker);
}
// Click-outside-to-dismiss for the declare-confirm popup — excludes the
// "⚠ Declare…" button itself (.bchonbo) so the SAME click that opens it
// (this listener also sees that click, since it bubbles to document)
// doesn't immediately close it again; re-tapping that button is instead
// handled as an explicit toggle inside showDeclareConfirm above.
document.addEventListener('click',e=>{
  const picker=$('declare-picker');
  if(picker&&!e.target.closest('#declare-picker')&&!e.target.closest('.bchonbo')) picker.remove();
});
// Same click-outside-to-dismiss for the long-press message-reaction
// picker — it has no toggle button of its own to re-click (unlike the
// colour/emoji swatch pickers), so this is its only way to close without
// picking one.
document.addEventListener('click',e=>{
  const picker=$('msg-react-picker');
  if(!picker||e.target.closest('#msg-react-picker')) return;
  if(Date.now()-Number(picker.dataset.openedAt||0)<300) return; // see openReactionPicker's comment
  picker.remove();
});

// Each action's kanji, ghosted behind its label (.ba-kj in style.css).
const BA_KANJI={btsu:'摸',brii:'立',bron:'和',bpon:'碰',bchi:'吃',bkan:'槓',bkita:'北',bdis:'打',bpas:'過',bkyu:'九',bchonbo:'宣'};
function ab(c,l,cls,fn){
  const b=document.createElement('button');b.className='ba '+cls;b.textContent=l;
  const k=BA_KANJI[cls];
  if(k){ const i=document.createElement('i'); i.className='ba-kj'; i.setAttribute('aria-hidden','true'); i.textContent=k; b.appendChild(i); }
  b.onclick=fn;c.appendChild(b);
}
function hint(c,t){const h=document.createElement('span');h.className='hint';h.textContent=t;c.appendChild(h);}

// "<v><suit>" tile key (e.g. "3m") -> a plain tile object usable by tsvg/mkEl.
function keyToTile(k){ return {v:parseInt(k), s:k.slice(-1)}; }

// Natural ponds: each discard lands with a slight lean and a small up/down
// nudge, like a tile set down by hand. Derived from the tile's id, so a tile
// keeps the same lie on every re-render (no jitter between states) and the
// optimistic drop in my own pond matches the server's copy. Read by
// `.dz .tmd` in style.css; delete that rule (and layoutPond's spacing
// rules beside it) to go back to a grid.
function pondJitter(el,id){
  const r=k=>{ const x=Math.sin((id+1)*12.9898+k*78.233)*43758.5453; return x-Math.floor(x)-.5; };
  el.dataset.rz=(r(1)*2.4).toFixed(2);   // lean, ±1.2°
  el.dataset.dy=(r(3)*.015).toFixed(4);  // nudge, ±0.75% of its height
  el.style.setProperty('--rz',el.dataset.rz+'deg');
  el.style.setProperty('--dy',el.dataset.dy);
}
// Tiles are solid: they may touch but never overlap. Instead of a fixed gap,
// layoutPond spaces each tile from its neighbour (--gx, before the tile) and
// each row from the one above (--gy) by exactly what their leans need, so
// straight tiles sit flush. Works in tile widths (a pond tile is 1 wide x H
// tall), on each tile's real tilted outline. The riichi tile lies sideways
// along the top of its row.
function pondQuad(cx,cy,w,h,deg){
  const t=deg*Math.PI/180, c=Math.cos(t), s=Math.sin(t);
  return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]);
}
// Separating-axis test: true when two convex outlines overlap (touching is fine).
function pondOverlap(A,B){
  for(const P of [A,B]) for(let i=0;i<4;i++){
    const [x1,y1]=P[i],[x2,y2]=P[(i+1)%4], nx=y2-y1, ny=x1-x2;
    const pa=A.map(([x,y])=>x*nx+y*ny), pb=B.map(([x,y])=>x*nx+y*ny);
    if(Math.min(Math.max(...pa),Math.max(...pb))-Math.max(Math.min(...pa),Math.min(...pb))<=1e-9) return false;
  }
  return true;
}
function layoutPond(dz){
  const EPS=.002; // a hair of rounding room, so "touching" never rounds into overlap
  const rs=document.documentElement.style, H=(parseFloat(rs.getPropertyValue('--tmd-h'))/parseFloat(rs.getPropertyValue('--tmd-w')))||1.38;
  let above=null; // the previous row's tiles: {x0,x1,quad(yTop)}
  [...dz.children].forEach((row,ri)=>{
    // Across the row: each tile's leaning box reaches out (bw-w)/2 each side.
    let x=0, prevX=null; const tiles=[];
    [...row.children].forEach(el=>{
      if(!el.dataset.rz) return;
      const deg=+el.dataset.rz||0, side=el.classList.contains('dz-riichi'), t=Math.abs(deg)*Math.PI/180;
      const fw=side?H:1, bw=side?Math.sin(t)+H*Math.cos(t):Math.cos(t)+H*Math.sin(t), reach=(bw-fw)/2;
      const gx=prevX===null?0:prevX+reach+EPS;
      el.style.setProperty('--gx',gx.toFixed(4));
      x+=gx; const cx=x+fw/2; x+=fw; prevX=reach;
      const dy=(+el.dataset.dy||0)*H;
      // Outline with the row's top at yTop: an upright tile is centred in the row,
      // the sideways riichi tile lies along the row's top.
      tiles.push({x0:cx-bw/2, x1:cx+bw/2, quad:yTop=>side?pondQuad(cx,yTop+.5+dy,1,H,-90+deg):pondQuad(cx,yTop+H/2+dy,1,H,deg)});
    });
    // Down the pond: the least drop below the row above at which no tile that
    // actually sits over another one overlaps it.
    let gy=0;
    if(above) for(const a of above) for(const b of tiles){
      if(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)<=0) continue;
      const A=a.quad(0); let lo=0, hi=.15;
      if(!pondOverlap(A,b.quad(H+lo))) continue;
      for(let k=0;k<14;k++){ const mid=(lo+hi)/2; if(pondOverlap(A,b.quad(H+mid))) lo=mid; else hi=mid; }
      gy=Math.max(gy,hi+EPS);
    }
    row.style.setProperty('--gy',gy.toFixed(4));
    above=tiles;
  });
}
function mkEl(tile,cls,w,h){
  const el=document.createElement('div');el.className='tile '+cls;
  // If w/h not provided, read from CSS vars
  const root=document.documentElement;
  const explicit=!!(w&&h);
  if(!w) w=parseInt(root.style.getPropertyValue('--tmd-w'))||26;
  if(!h) h=parseInt(root.style.getPropertyValue('--tmd-h'))||36;
  // The wrapper's box size normally comes from its class (.tlg/.tmd/.tdora,
  // each hardcoded to a global --t*-w/h CSS var) — independent of the SVG's
  // own width/height attributes below. Callers passing an explicit w/h
  // that deliberately differs from that global var (see fitEndTileSize)
  // need the box itself to shrink too, or the smaller SVG just gets
  // centered/clipped inside the old, unchanged box.
  if(explicit){el.style.width=w+'px';el.style.height=h+'px';}
  const svgStr=tsvg(tile,w,h);
  el.innerHTML=svgStr?svgStr.replace('<svg ','<svg style="pointer-events:none" '):'';
  return el;
}
function mkElMd(tile){
  const r=document.documentElement;
  const w=parseInt(r.style.getPropertyValue('--tmd-w'))||26;
  const h=parseInt(r.style.getPropertyValue('--tmd-h'))||36;
  return mkEl(tile,'tmd',w,h);
}
function mkElDora(tile){
  const r=document.documentElement;
  const w=parseInt(r.style.getPropertyValue('--tlg-w'))||46;
  const h=parseInt(r.style.getPropertyValue('--tlg-h'))||64;
  return mkEl(tile,'tdora',w,h);
}

// Shared meld renderer for the round-end panel (winner's hand reveal, and
// tenpai-hand reveal at an exhaustive draw) — flat, no rotation, since
// there's no "seat" to orient toward here. Ankan stays half face-down even
// at final reveal, matching table convention; every other meld type shows
// fully face-up with the originally-called tile marked.
function appendEndPanelMeld(container,meld,w,h){
  const calledId=meld.calledTileId;
  const tile=t=>w?mkEl(t,'tmd',w,h):mkElMd(t);
  if(meld.kanType==='ankan'){
    // Same size as the face-up tiles, which may be fitted smaller than --tmd-w/h.
    const back=()=>{const d=document.createElement('div');d.className='kan-back re-kan-back';if(w){d.style.width=w+'px';d.style.height=h+'px';}return d;};
    container.appendChild(back());
    container.appendChild(tile(meld.tiles[1]));
    container.appendChild(tile(meld.tiles[2]));
    container.appendChild(back());
  } else {
    for(const t of meld.tiles){
      const el=tile(t);
      if(t.id===calledId) el.classList.add('called');
      container.appendChild(el);
    }
  }
}

// Shrinks the winning-hand/tenpai-reveal tile size (which normally reuses
// --tmd-w/h, the discard-pile size tuned for 6 tiles per row) so a full
// 14-tile hand plus any melds still fits on one line inside the round-end
// panel. --tmd-w/h scales with the felt/window size with no ceiling, while
// the panel itself (#s-end's --ui-vmin) is deliberately capped for
// readability — on a large/4K display the two scales diverge enough that
// the uncapped tile size no longer fits the capped panel width, wrapping
// the hand onto a second line. Falls back to --tmd-w/h whenever it already
// fits (small screens, short hands), so normal sizing is unaffected.
function fitEndTileSize(container,count){
  const root=document.documentElement;
  const defaultW=parseInt(root.style.getPropertyValue('--tmd-w'))||26;
  const defaultH=parseInt(root.style.getPropertyValue('--tmd-h'))||36;
  if(!count||!container) return {w:defaultW,h:defaultH};
  const avail=container.clientWidth;
  if(!avail) return {w:defaultW,h:defaultH};
  const gapTotal=(count-1)*3; // matches .re-tile-row's own gap:3px
  const fitW=Math.floor((avail-gapTotal)/count);
  const w=Math.max(14,Math.min(defaultW,fitW));
  const h=Math.round(w*(defaultH/defaultW));
  return {w,h};
}


// CHAT
// Palette for the swatch picker next to the chat bar — message text colour
// (both the floating danmaku and the "<name>:" tag in history) is white
// by default, overridable per-player via this picker.
const CHAT_COLORS=['#ffffff','#f0d080','#ff6b6b','#6bff8f','#6bb6ff','#ff8fd6','#6bfff0','#ffb366'];
let myChatColor=CHAT_COLORS[0];
let chatOpen=false, unreadCount=0, colorPickerOpen=false;

// $() guards below: the colour swatch button/popup may not be present in
// every build of index.html. A thrown error here would abort the rest of
// the startup script — including connect() — leaving every button that
// depends on the websocket silently non-functional, so each function
// bails out early instead of assuming the elements exist.
function initColorPicker(){
  const picker=$('chat-color-picker'), btn=$('chat-color-btn');
  if(!picker||!btn) return;
  picker.innerHTML='';
  CHAT_COLORS.forEach(c=>{
    const sw=document.createElement('button');
    sw.className='chat-color-swatch'+(c===myChatColor?' selected':'');
    sw.style.background=c;
    sw.type='button';
    sw.setAttribute('aria-label','Set message colour to '+c);
    sw.onclick=()=>selectChatColor(c);
    picker.appendChild(sw);
  });
  // The button is a glass tile; the colour shows as a dot inside it (see
  // .chat-color-btn::after in style.css).
  btn.style.setProperty('--chat-col',myChatColor);
}

function selectChatColor(c){
  myChatColor=c;
  const btn=$('chat-color-btn'); if(btn) btn.style.setProperty('--chat-col',c);
  toggleColorPicker(false);
  initColorPicker();
}

function toggleColorPicker(force){
  colorPickerOpen=force!==undefined?force:!colorPickerOpen;
  const picker=$('chat-color-picker'), btn=$('chat-color-btn');
  if(!picker||!btn) return;
  picker.classList.toggle('open',colorPickerOpen);
  btn.classList.toggle('open',colorPickerOpen);
  btn.setAttribute('aria-expanded',String(colorPickerOpen));
  // Mutual exclusion with the emoji picker right next to it — both are
  // small popups anchored to the same corner, so leaving both open at once
  // would just overlap.
  if(colorPickerOpen) toggleEmojiPicker(false);
}

// SEAT-EMOJI REACTIONS (an effect around your own hand tiles, see
// playHandFx below) — distinct from MSG_REACTIONS further down, which
// react to a specific chat message instead. Must match SEAT_EMOJI in
// room.js. Faces grouped first, then non-face reactions (👍/🔥/🏆/❤️/🙏) —
// keep new entries sorted into that same split rather than just appended.
const SEAT_EMOJI=['😂','😢','😠','😱','😊','🤯','😏','👍','🔥','🏆','❤️','🙏'];
let emojiPickerOpen=false;

function initEmojiPicker(){
  const picker=$('chat-emoji-picker'), btn=$('chat-emoji-btn');
  if(!picker||!btn) return;
  picker.innerHTML='';
  SEAT_EMOJI.forEach(e=>{
    const sw=document.createElement('button');
    sw.className='emoji-swatch';
    sw.type='button';
    sw.textContent=e;
    sw.setAttribute('aria-label','React with '+e);
    sw.onclick=()=>sendEmojiReact(e);
    picker.appendChild(sw);
  });
}

function sendEmojiReact(emoji){
  wss({type:'emoji_react',emoji});
  toggleEmojiPicker(false);
}

function toggleEmojiPicker(force){
  emojiPickerOpen=force!==undefined?force:!emojiPickerOpen;
  const picker=$('chat-emoji-picker'), btn=$('chat-emoji-btn');
  if(!picker||!btn) return;
  picker.classList.toggle('open',emojiPickerOpen);
  btn.classList.toggle('open',emojiPickerOpen);
  btn.setAttribute('aria-expanded',String(emojiPickerOpen));
  if(emojiPickerOpen) toggleColorPicker(false);
}

// A reaction plays as an effect around that player's hand tiles, on every
// client: flames, floating hearts… (handfx.js). The emoji itself isn't shown, so
// the effect has to say which one it was. My own tiles are kept clear of all of
// them.
let handFx=null;
function handOutlines(id){
  if(isT3d()) return table3d.handTiles(id);
  return [...$('hd'+id).children].map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
    .map(r=>[{x:r.left,y:r.top},{x:r.right,y:r.top},{x:r.right,y:r.bottom},{x:r.left,y:r.bottom}]);
}
function playHandFx(seat,emoji){
  handFx??=window.HandFx?.create({host:()=>document.querySelector('#s-game .felt'),shapes:handOutlines,keep:()=>handOutlines('b'),plate:()=>document.querySelector('#s-game .np-wrap-b .np')?.getBoundingClientRect()});
  handFx?.play(pid(seat),emoji);
}

function toggleChat(){
  chatOpen=!chatOpen;
  $('chat-panel').classList.toggle('open',chatOpen);
  $('chat-hist-btn').classList.toggle('open',chatOpen);
  if(chatOpen){
    unreadCount=0;
    const badge=$('chat-badge');
    badge.classList.remove('show');
    badge.textContent='0';
    const h=$('chat-history');
    h.scrollTop=h.scrollHeight;
  }
}

function sendChat(){
  const inp=$('chat-input');
  const text=inp.value.trim();
  if(!text) return;
  wss({type:'chat',text,color:myChatColor});
  inp.value='';
}

function showChatMsg(name,text,color,id){
  // Server validates color against its own copy of the palette and falls
  // back to white — see room.js chat().
  const msgColor=color||'#fff';

  // ── Floating danmaku message — random height, slides right-to-left ──
  const cf=$('chat-float');
  const div=document.createElement('div');
  div.className='chat-msg';
  div.style.color=msgColor;
  div.style.top=(10+Math.random()*72)+'%'; // stay clear of the topbar and action bar
  div.textContent=text; // no sender name — that's already visible in chat history
  cf.appendChild(div);
  setTimeout(()=>div.remove(),7100);

  // ── History entry ──
  const history=$('chat-history');
  const now=new Date();
  const time=now.getHours().toString().padStart(2,'0')+':'+now.getMinutes().toString().padStart(2,'0');
  const entry=document.createElement('div');
  entry.className='chat-entry';
  // `id` is the server's per-room monotonic chatSeq (see chat() in
  // room.js) — the stable handle msg_react broadcasts reference, so a
  // reaction lands on the right message on every client. Reactions are
  // purely relayed same as chat itself (no server-side history), so a
  // message with no id (older client, or some future non-chat caller of
  // this function) simply can't carry a reaction — attachLongPress below
  // bails out for those instead of guessing an id.
  if(id!=null) entry.dataset.msgId=id;
  // Reaction pills sit in the same flex row as the text bubble (rather
  // than their own line below it) so they visually read as attached to
  // the end of THIS message, not a separate block for the whole entry.
  entry.innerHTML=
    `<span class="chat-entry-who" style="color:${msgColor}">${escHtml(name)}</span>`+
    `<span class="chat-entry-msg-row">`+
      `<span class="chat-entry-text">${escHtml(text)}</span>`+
      `<span class="chat-entry-reactions" id="reactions-${id}"></span>`+
    `</span>`+
    `<span class="chat-entry-time">${time}</span>`;
  history.appendChild(entry);
  history.scrollTop=history.scrollHeight;
  if(id!=null) attachLongPress(entry,id);

  // ── Unread badge ──
  if(!chatOpen){
    unreadCount++;
    const badge=$('chat-badge');
    badge.textContent=unreadCount;
    badge.classList.add('show');
  }
}

// MESSAGE REACTIONS — long-press a history entry to react (or edit/clear
// your own existing reaction by long-pressing again). Distinct from
// SEAT_EMOJI above; must match MSG_REACTIONS in room.js.
const MSG_REACTIONS=['👍','❤️','😂','😮','😢'];
// {[msgId]: {[seat]: emoji}} — built entirely from msg_react broadcasts as
// they arrive (including echoes of this client's own reactions), never
// fetched/replayed — consistent with chat itself having no server-side
// history (see room.js's reactToMessage comment). Lost on reload, same as
// the chat history it annotates.
const msgReactions={};

const LONG_PRESS_MS=500;
function attachLongPress(el,msgId){
  let timer=null;
  const start=()=>{
    cancel();
    timer=setTimeout(()=>{
      timer=null;
      el.classList.remove('pressing');
      openReactionPicker(el,msgId);
    },LONG_PRESS_MS);
    el.classList.add('pressing');
  };
  const cancel=()=>{
    if(timer){clearTimeout(timer);timer=null;}
    el.classList.remove('pressing');
  };
  el.addEventListener('mousedown',start);
  el.addEventListener('mouseup',cancel);
  el.addEventListener('mouseleave',cancel);
  el.addEventListener('touchstart',start,{passive:true});
  el.addEventListener('touchend',cancel);
  el.addEventListener('touchmove',cancel);
}

// Opens the 5-emoji picker near `entry` (a long-pressed .chat-entry).
// Re-long-pressing a message you've already reacted to opens the SAME
// picker with your current pick highlighted — clicking it again clears
// your reaction, clicking a different one swaps it. That's the whole
// "editable by long-pressing again" behavior; there's no separate edit
// mode, just re-opening the same picker.
function openReactionPicker(entry,msgId){
  $('msg-react-picker')?.remove();
  const mine=mySeat>=0?msgReactions[msgId]?.[mySeat]?.emoji:undefined;
  const picker=document.createElement('div');
  picker.className='msg-react-picker';
  picker.id='msg-react-picker';
  MSG_REACTIONS.forEach(e=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=e;
    b.className=e===mine?'selected':'';
    b.setAttribute('aria-label','React with '+e);
    b.onclick=ev=>{
      ev.stopPropagation();
      wss({type:'msg_react',msgId,emoji:e===mine?null:e});
      picker.remove();
    };
    picker.appendChild(b);
  });
  // Timestamp guard for the outside-click dismiss handler below — the
  // mouseup/touchend that ends the long-press which OPENED this picker
  // fires its own synthetic 'click' on document right afterward, at the
  // pressed message's location (outside the picker, since the picker
  // wasn't there when the press started). Without this guard that trailing
  // click would immediately close the picker it just opened.
  picker.dataset.openedAt=Date.now();
  document.body.appendChild(picker);
  const rect=entry.getBoundingClientRect();
  const pw=picker.offsetWidth;
  let left=rect.left+rect.width/2-pw/2;
  left=Math.max(6,Math.min(left,window.innerWidth-pw-6));
  picker.style.left=left+'px';
  // Prefer just above the message; if that would run off the top of the
  // viewport (e.g. the very first entry in a scrolled-to-top history),
  // drop it below instead.
  const above=rect.top-picker.offsetHeight-8;
  picker.style.top=(above>4?above:rect.bottom+8)+'px';
}

// Applies an incoming msg_react broadcast (from ANY player, including
// echoes of this client's own — server relays to everyone, see
// reactToMessage in room.js) and re-renders that message's pill row.
// Stores {emoji, name} per seat (not just the emoji) so a pill long-press
// can list WHO reacted, not just how many.
function onMsgReact(m){
  const bucket=msgReactions[m.msgId]=msgReactions[m.msgId]||{};
  if(m.emoji) bucket[m.seat]={emoji:m.emoji,name:m.name}; else delete bucket[m.seat];
  renderMessageReactions(m.msgId);
}

// Groups the raw {seat: {emoji,name}} bucket into one pill per DISTINCT
// emoji — two people reacting with the same emoji still show just one
// pill (per request), not a count. Long-pressing a pill lists who's
// behind it (see attachPillLongPress/showReactionNames) instead of a
// number doing that job. .mine marks a pill that includes my own seat's
// reaction (openReactionPicker reads mySeat's entry directly, not this
// rendering, for its own "which one is currently selected" state).
function renderMessageReactions(msgId){
  const row=$('reactions-'+msgId);
  if(!row) return;
  const bucket=msgReactions[msgId]||{};
  const byEmoji={};
  for(const [seat,r] of Object.entries(bucket)){
    byEmoji[r.emoji]=byEmoji[r.emoji]||{names:[],mine:false};
    byEmoji[r.emoji].names.push(r.name);
    if(Number(seat)===mySeat) byEmoji[r.emoji].mine=true;
  }
  row.innerHTML='';
  for(const [emoji,{names,mine}] of Object.entries(byEmoji)){
    const pill=document.createElement('span');
    pill.className='reaction-pill'+(mine?' mine':'');
    pill.textContent=emoji;
    row.appendChild(pill);
    attachPillLongPress(pill,names);
  }
}

// Long-press on a reaction pill (distinct from long-pressing the message
// itself, which opens the react-with picker) shows who's behind it.
// stopPropagation on start/cancel keeps this from ALSO bubbling up into
// the message-level long-press handler on the parent .chat-entry — without
// it, pressing a pill would fire both handlers at once.
function attachPillLongPress(pill,names){
  let timer=null;
  const start=e=>{
    e.stopPropagation();
    timer=setTimeout(()=>{timer=null;showReactionNames(pill,names);},LONG_PRESS_MS);
  };
  const cancel=e=>{
    if(e) e.stopPropagation();
    if(timer){clearTimeout(timer);timer=null;}
  };
  pill.addEventListener('mousedown',start);
  pill.addEventListener('mouseup',cancel);
  pill.addEventListener('mouseleave',cancel);
  pill.addEventListener('touchstart',start,{passive:true});
  pill.addEventListener('touchend',cancel);
  pill.addEventListener('touchmove',cancel);
}

// Small popup listing everyone who reacted with this particular emoji —
// e.g. "Alice, Bob" when more than one person picked the same reaction.
function showReactionNames(pill,names){
  $('reaction-names-popup')?.remove();
  const popup=document.createElement('div');
  popup.className='reaction-names-popup';
  popup.id='reaction-names-popup';
  popup.textContent=names.join(', ');
  // Same trailing-click guard as openReactionPicker — see its comment.
  popup.dataset.openedAt=Date.now();
  document.body.appendChild(popup);
  const rect=pill.getBoundingClientRect();
  const pw=popup.offsetWidth;
  let left=rect.left+rect.width/2-pw/2;
  left=Math.max(6,Math.min(left,window.innerWidth-pw-6));
  popup.style.left=left+'px';
  const above=rect.top-popup.offsetHeight-8;
  popup.style.top=(above>4?above:rect.bottom+8)+'px';
}
document.addEventListener('click',e=>{
  const popup=$('reaction-names-popup');
  if(!popup||e.target.closest('#reaction-names-popup')) return;
  if(Date.now()-Number(popup.dataset.openedAt||0)<300) return;
  popup.remove();
});

function escHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}


// NOTIFICATIONS — riichi announcements, toasts
function onRiichi(m){
  const stick=$('rs'+pid(m.seat));
  stick.style.display='block';
  // Drop the stick onto the table (.rs-drop animates the inner svg, since
  // the wrapper's own transform positions it).
  const svg=stick.querySelector('svg');
  if(svg){ svg.classList.remove('rs-drop'); void svg.getBoundingClientRect(); svg.classList.add('rs-drop'); }
  // No リーチ banner — the stick dropping (plus the riichi voice line from
  // renderState) is the whole announcement.
}
function toast(msg){
  const tc=$('tc'),t=document.createElement('div');
  t.className='toast';t.textContent=msg;
  tc.appendChild(t);setTimeout(()=>t.remove(),3000);
}

// Pon/chi/kan/kita cue — a quick, local signal rather than a full-screen
// banner, since calls happen constantly: the caller's edge of the felt glows
// in the call's colour (gold pon, green chi, purple kan, teal kita), behind
// their tiles. No text — the side says who called and the colour says what.
// See .cg-edge in style.css. Wins get the cutscene instead (playWinCutscene);
// riichi just drops its stick (onRiichi).
function callGlow(type,seat){
  const felt=document.querySelector('#s-game .felt'); if(!felt||seat==null) return;
  const side=pid(seat); // 'b' (you) | 'r' | 't' | 'l'
  if(side!=='b'&&isT3d()){ table3d.callGlow(side,type); return; } // mine stays on screen, just above my hand
  // One glow per seat at a time — a second call from the same seat replaces it.
  felt.querySelectorAll('.cg-'+side).forEach(el=>el.remove());
  const glow=document.createElement('div'); glow.className='cg-edge cg-'+side+' cg-'+type;
  felt.prepend(glow); // first child, so the seat's tiles paint over it
  setTimeout(()=>glow.remove(),1600);
}

// Round-start title card, in the cutscene/standings style (see .rs-plate):
// the game type, a brush 東二局 stamp with spaced romaji under it, and one
// ink strip with the dealer and the honba count. wind is 1-4 (東南西北),
// round 1-4. Separate from callGlow() since this fires once per hand and is
// meant to be read together with the "dealing tiles" loading overlay rather
// than as a reactive notification.
function roundStartBanner(wind,round,honba,dealerName){
  const layer=$('rs-layer'); if(!layer) return;
  layer.innerHTML='';
  const scrim=document.createElement('div');scrim.className='rs-scrim';
  const plate=document.createElement('div');plate.className='rs-plate';
  const mode=$('tb-mode')?.textContent||'';
  const kanji=['東','南','西','北'][wind-1]+(['一','二','三','四'][round-1]||round)+'局';
  const romaji=`${['EAST','SOUTH','WEST','NORTH'][wind-1]} ROUND ${round}`;
  plate.innerHTML=(mode?`<div class="rs-sub">${escHtml(mode)}</div>`:'')
    +`<div class="rs-kanji">${kanji}</div><div class="rs-romaji">${romaji}</div>`
    +'<div class="rs-strip">'
    +(dealerName?`<span><b>親</b><span class="rs-v">${escHtml(dealerName)}</span></span><i></i>`:'')
    +`<span><span class="rs-v">${honba}</span><b>本場</b></span></div>`;
  layer.appendChild(scrim);layer.appendChild(plate);
  // Block interaction with the board underneath for exactly as long as
  // this card is visible — otherwise the round becomes playable (game_state
  // usually arrives well under a second after round_start) while "東2局"
  // is still animating on top, letting an early tap/discard go through
  // before the player's actually had a chance to see the new hand.
  layer.classList.add('blocking');
  roundStartBannerActive=true;
  setTimeout(()=>{
    scrim.remove();plate.remove();layer.classList.remove('blocking');
    roundStartBannerActive=false;
    // Reveal whatever actually happened underneath (bots don't wait for
    // this card) the instant it clears, rather than mid-animation.
    if(pendingBannerGameState){
      const m=pendingBannerGameState; pendingBannerGameState=null;
      const prev=lastState; lastState=m; discarding=false; renderState(m,prev);
    }
  },3400);
}


// ════════════════════════════════════════════════════════════
// ROUND READY
// ════════════════════════════════════════════════════════════
// Between rounds the results panel counts down ROUND_READY_MS in the
// bottom-right corner (#re-next) and then readies the player by itself;
// tapping Ready (or Space/Enter) readies them early. The server starts the
// next round as soon as every human seat is ready (see the round_ready
// action in room.js), so if everyone taps, it starts right away. The
// countdown runs on each client from when ITS panel appears, since one
// client can tap past a win cutscene's final hold sooner than another.
const ROUND_READY_MS=8000;
let roundReadyTimer=null, roundReadySent=false;
function startRoundReadyCountdown(){
  clearTimeout(roundReadyTimer);
  roundReadySent=false;
  const box=$('re-next'), btn=$('bround-ready'), bar=$('re-next-bar');
  if(!box||!btn) return;
  box.hidden=false; box.classList.remove('waiting');
  btn.disabled=false; btn.textContent='Ready';
  $('ready-status').textContent='';
  if(bar){ bar.style.animation='none'; void bar.offsetWidth; bar.style.animation=''; bar.style.animationDuration=ROUND_READY_MS+'ms'; }
  roundReadyTimer=setTimeout(sendRoundReady,ROUND_READY_MS);
}
function hideRoundReady(){
  hideTenpaiHands();
  clearTimeout(roundReadyTimer);
  const box=$('re-next'); if(box) box.hidden=true;
  const status=$('ready-status'); if(status) status.textContent='';
}
function sendRoundReady(){
  if(roundReadySent) return;
  roundReadySent=true;
  clearTimeout(roundReadyTimer);
  act({type:'round_ready'});
  const btn=$('bround-ready');
  if(btn){ btn.disabled=true; btn.textContent='Waiting…'; }
  $('re-next')?.classList.add('waiting');
}
document.addEventListener('keydown',e=>{
  if(e.key!==' '&&e.key!=='Enter') return;
  const box=$('re-next');
  if(!box||box.hidden||roundReadySent||$('s-end').classList.contains('hidden')) return;
  if(e.target.closest?.('input,textarea,button,select')) return; // let focused controls handle their own keys
  e.preventDefault(); sendRoundReady();
});

function onReadyStatus(m){
  const status=$('ready-status');
  if(status) status.textContent=`${m.count}/${m.total} players ready`;
}

// ════════════════════════════════════════════════════════════
// ROUND LIFECYCLE — start / end / game over
// ════════════════════════════════════════════════════════════
// Handle for the delayed "re-arm inGame" timer a BETWEEN-rounds round_end
// schedules (see onEnd). Cleared whenever the next round actually starts or
// the game ends, so a short final round can't let this fire AFTER game over
// and wrongly put the "Leave Game? progress will be lost" confirm on the
// game-over panel (goLobby only shows that while inGame is true).
let betweenRoundsTimer=null;

function onRoundStart(m){
  clearTimeout(betweenRoundsTimer);
  inGame=true;
  discarding=false; pendingDiscardTileId=null; discardRetryArmed=false; suppressDiscardSfxOnce=false; clearTimeout(discardWatchdog);
  show('s-game');
  hideRoundReady();
  $('chat-bar').style.display='flex';
  $('dora-panel').style.display='flex';
  // Deliberately NOT showing #game-loading here (unlike startGame()) — the
  // round-start card below (roundStartBanner) already covers this same
  // "hand is being dealt" gap with its own opaque scrim, at a HIGHER
  // z-index (.rs-layer:210 vs #game-loading:200). Turning the loader on
  // here just hides it completely behind that scrim for the card's entire
  // ~3.4s run, then flashes it briefly the instant the card clears if
  // game_state hasn't arrived yet — i.e. the loading spinner would visibly
  // appear AFTER the round-start card instead of before/during it.

  // ── Update seat winds (nameplate badges) for the new dealer ──────────────
  const dealer=m.dealer??0;
  setSeatWinds(dealer);

  // ── Full board reset ──────────────────────────────────────────────────────
  // Clear all hand tiles
  $('hdb').innerHTML='';
  $('hdt').innerHTML='';
  $('hdl').innerHTML='';
  $('hdr').innerHTML='';
  // Clear all meld tiles
  $('mlb').innerHTML='';
  $('mlt').innerHTML='';
  $('mll').innerHTML='';
  $('mlr').innerHTML='';
  // Clear all discard zones
  ['dzb','dzt','dzl','dzr'].forEach(id=>{ const el=$(id); if(el) el.innerHTML=''; });
  // Clear leftover kita (pei-nuki) tiles from a previous sanma game (see startGame)
  ['kb','kt','kl','kr'].forEach(id=>{ const el=$(id); if(el) el.innerHTML=''; });
  table3d?.clear();
  // Clear riichi sticks
  ['b','r','t','l'].forEach(p=>{ const el=$('rs'+p); if(el) el.style.display='none'; });
  // Clear dora panel
  const doraPanel=$('dora-panel');
  if(doraPanel) doraPanel.querySelectorAll('.dora-slot').forEach(s=>{s.innerHTML='';s.className='dora-slot';});
  // Clear action bar
  const bar=$('actbar'); if(bar){bar.innerHTML='';bar.classList.remove('visible');}
  // Clear selection
  selId=null;
  // Same reasoning as startGame's own identical reset — a `discarding=true`
  // stuck from the round that just ended (see sendDiscardAction's watchdog,
  // which recovers within 4s regardless, but there's no reason to wait on
  // it here when a new round is starting anyway) would otherwise block
  // discarding for the entire next round too.
  discarding=false; pendingDiscardTileId=null; discardRetryArmed=false; suppressDiscardSfxOnce=false; clearTimeout(discardWatchdog);
  // Furiten/tenpai status dot (see renderState's own comment on it) — only
  // renderState ever sets this, based on the state it's currently
  // rendering, so without an explicit reset here it just keeps showing
  // whatever it last was at the END of the PREVIOUS round (e.g. still
  // "furiten") all the way through this round's start banner, until the
  // new round's first game_state finally re-evaluates it.
  const dot0=$('statusdot-b'); if(dot0) dot0.className='status-dot';
  // Paint this round's actual post-payout scores immediately, same
  // reasoning as startGame's own identical block — round_start's `scores`
  // already reflects the just-settled tsumo/ron/draw payout, but without
  // this the centre panel would keep showing the PREVIOUS round's numbers
  // (whatever the last game_state left there) all through the round-start
  // banner below, only catching up once the new round's first game_state
  // arrives well after the banner's already been read.
  const ctrIds0={b:'ctr-s-b',r:'ctr-s-r',t:'ctr-s-t',l:'ctr-s-l'};
  if(m.scores){
    for(let i=0;i<numSeats;i++){
      const abs=(mySeat+i)%numSeats,id=P[i];
      const ctrEl=$(ctrIds0[id]);
      if(ctrEl&&m.scores[abs]!==undefined) ctrEl.textContent=m.scores[abs];
    }
  }

  // ── Round announcement ────────────────────────────────────────────────────
  const windChar=['東','南','西','北'];
  const wind=m.displayWind||m.roundWind||1;
  const rnd=m.displayRound||m.round||1;
  $('cw-wind').textContent = windChar[wind-1];
  // The kanji numeral with no 「局」 (東二) — matches what renderState writes
  // here once the round's first game_state lands, so the hub doesn't change
  // form during the round-load transition.
  $('cw-kyoku').textContent = rnd;
  $('ci').textContent = '';
  const dealerName=m.dealer==null?'':m.dealer===mySeat?($('iname').value.trim()||'You'):(m.playerNames?.[m.dealer]||'');
  roundStartBanner(wind, rnd, m.honba||0, dealerName);
}

function onGameOver(m){
  inGame=false;
  // A short final round can leave a between-rounds re-arm timer still
  // pending from the previous round_end — kill it so it can't flip inGame
  // back to true under the game-over panel (see betweenRoundsTimer).
  clearTimeout(betweenRoundsTimer);
  const loader=$('game-loading'); if(loader) loader.style.display='none';
  // Hide Ready, show Main Menu — game fully over
  hideRoundReady();
  const vrBtn=$('bview-results'); if(vrBtn) vrBtn.style.display='none';
  const menuBtn=$('bend-menu'); if(menuBtn) menuBtn.style.display='';
  const status=$('ready-status'); if(status) status.textContent='';
  // Play Again vote/start UI — private rooms (create_room/join_room) only,
  // see isPrivateRoomGame's own comment. Quick_match keeps the plain
  // solo-requeue button (onPlayAgainClick below falls back to that).
  playAgainSeats=[];
  lastGameOverNames=m.playerNames||null;
  const paBtn=$('bplay-again');
  const startBtn=$('bplay-again-start');
  // The host is never actually undecided — they're the one who'll choose
  // WHEN to start, so there's no point making them click a separate
  // "Play Again" first. Skip straight to sending that vote for them and
  // show only the gold Start button (initially disabled until the vote
  // round-trip lands — see onPlayAgainStatus), instead of showing both
  // buttons at once (green Play Again + gold Start + red Leave Room felt
  // cluttered for what's really one decision for the host).
  const isHostRematch=isPrivateRoomGame&&isRoomHost;
  if(paBtn){ paBtn.style.display=isHostRematch?'none':''; paBtn.disabled=false; paBtn.textContent='Play Again'; }
  if(startBtn){ startBtn.style.display=isHostRematch?'':'none'; startBtn.disabled=true; }
  const paStatus=$('play-again-status'); if(paStatus) paStatus.textContent='';
  if(isHostRematch) wss({type:'play_again'});
  stopGameMusic();
  playLobbyMusic();
  $('chat-bar').style.display='none';$('chat-panel').classList.remove('open');chatOpen=false;
  $('dora-panel').style.display='none';
  const sorted=[...((m.scores||[]).map((s,i)=>({s,i})))].sort((a,b)=>b.s-a.s);
  $('ret').textContent=m.reason==='tobi'?'飛び - Bankruptcy':'終局 - Game Over';
  $('rehn').textContent='';$('reyl').innerHTML='';$('rewt').innerHTML='';
  // The standings card's look (see setEndStandings), headed 終局 with how
  // the game ended underneath.
  const mode=$('tb-mode')?.textContent||'';
  setEndStandings(true,{final:true,kanji:'終局',romaji:'FINAL RESULTS',
    sub:m.reason==='tobi'?'飛び · Bankruptcy':(mode?`${mode} · Game Over`:'Game Over')});
  // Both left over from whatever the FINAL round's own onEnd() call put up
  // (a tenpai reveal if that round was an exhaustive draw, or a double/
  // triple-ron prev/next nav) — neither is redrawn by anything below, so
  // without clearing them here they'd stay stuck on top of/around the
  // final standings table instead of this panel starting clean.
  $('re-tenpai').innerHTML='';
  renderWinnerNav(null);
  // Final standings — laid out like the game-start roll call (.re-final in
  // style.css): per ink strip, a brush placement numeral where the roll call
  // has the seat wind, the player's unboxed tag (playerTag), and the final
  // score; first place in gold, my own row with the gold underline. Self's
  // tier class is read straight off the User Profile hub's own element;
  // opponents/bots use their own m.seats[i].wins (see _seatInfo in
  // room.js) through the same nameplateTierClass lookup.
  const isSelfGuestFinal=$('iname').value==='Guest';
  const selfTierElFinal=document.querySelector('#userprofile-modal .up-nameplate');
  const selfTierClsFinal=selfTierElFinal&&['tier-silver','tier-gold','tier-platinum','tier-diamond'].find(c=>selfTierElFinal.classList.contains(c));
  const tbl=$('rest'); tbl.innerHTML='';
  sorted.forEach(({s,i},rank)=>{
    const isMe=i===mySeat;
    const p=m.seats?.[i];
    const name=isMe?($('iname').value.trim()||'You'):(p?.name||m.playerNames?.[i]||`Seat ${i}`);
    const row=document.createElement('tr');
    if(isMe) row.className='re-row-me';
    const cell=document.createElement('td');
    cell.innerHTML='<span class="re-ord-jp" aria-hidden="true"></span><span class="re-ord"></span>';
    cell.appendChild(playerTag({
      iconHtml:isMe?(isSelfGuestFinal?guestIconSvg:iconSvg(currentPlayerIcon)):iconSvg(p?.icon||'default'),
      name,
      title:isMe?(isSelfGuestFinal?'':currentPlayerTitle):(p?.isBot?'CPU':(p?.title||'')),
      tierCls:isMe?selfTierClsFinal:nameplateTierClass(p?.wins||0)}));
    const scoreCell=document.createElement('td');scoreCell.textContent=s.toLocaleString();
    row.append(cell,scoreCell);
    setEndRank(row,rank);
    tbl.appendChild(row);
  });
  // Coin payout for this game (see the 'coins' message handler / server
  // _finishGame). Called here AND from that handler since either can be the
  // one that runs with data ready — whichever is second paints the line.
  showCoinReward();
  // m.winSfxLine is picked server-side once per game (see _finishGame in
  // room.js) so every client plays the SAME line for this win, rather than
  // each rolling its own random pick.
  playWinSfx(m.winSfxLine);
  show('s-end');
}

// 'Play Again' button on the game-over panel — quick_match keeps its old
// solo-requeue behaviour (playAgain() below, unchanged); a create_room/
// join_room game instead casts this seat's vote to the room (see
// Room.playAgain in server/room.js) and waits on onPlayAgainStatus to hear
// back who else is in. Only the host (isRoomHost) additionally gets a
// '#bplay-again-start' button, enabled once THEY'VE voted too (mirrors the
// server-side guard in hostStartPlayAgain).
function onPlayAgainClick(){
  if(!isPrivateRoomGame){ playAgain(); return; }
  wss({type:'play_again'});
  const btn=$('bplay-again');
  if(btn){ btn.disabled=true; btn.textContent='Waiting for others…'; }
}

function onPlayAgainStatus(m){
  playAgainSeats=m.seats||[];
  const status=$('play-again-status');
  if(status){
    const names=playAgainSeats.map(seat=>seat===mySeat?($('iname').value.trim()||'You'):(lastGameOverNames?.[seat]||`Seat ${seat}`));
    status.textContent=names.length?`Want to play again: ${names.join(', ')}`:'';
  }
  if(playAgainSeats.includes(mySeat)){
    const btn=$('bplay-again');
    if(btn){ btn.disabled=true; btn.textContent='Waiting for others…'; }
  }
  if(isRoomHost){
    const startBtn=$('bplay-again-start');
    if(startBtn) startBtn.disabled=!playAgainSeats.includes(mySeat);
  }
}

// Sent to any seat that didn't vote play_again once the host started the
// rematch anyway (see hostStartPlayAgain) — this connection's seat was
// already handed to a bot server-side, so there's nothing left to rejoin;
// just explain what happened and drop back to the lobby.
function onPlayAgainLeftBehind(){
  toast('The host started a new game without you.');
  resetLobby();
}

function limitLabel(han,fu){
  if(han>=26) return {label:'ダブル役満',en:'Double Yakuman',cls:'lbl-double-yakuman'};
  if(han>=13) return {label:'役満',en:'Yakuman',cls:'lbl-yakuman'};
  if(han>=11) return {label:'三倍満',en:'Sanbaiman',cls:'lbl-sanbaiman'};
  if(han>=8)  return {label:'倍満',en:'Baiman',cls:'lbl-baiman'};
  if(han>=6)  return {label:'跳満',en:'Haneman',cls:'lbl-haneman'};
  if(han>=5)  return {label:'満貫',en:'Mangan',cls:'lbl-mangan'};
  if(han===4&&fu>=40) return {label:'満貫',en:'Mangan',cls:'lbl-mangan'}; // kiriage mangan: 4han/40fu already hits the 2000-base cap
  if(han===3&&fu>=70) return {label:'満貫',en:'Mangan',cls:'lbl-mangan'}; // ditto, 3han/70fu
  return null;
}


// Hand tiles + dora (#rewt) and the tenpai reveal (#re-tenpai) on the
// round-end panel — every tile here is an mkElMd() SVG, same "size baked
// in at draw time" deal as the live board's tiles (see mkEl's own
// comment), so this needs to be re-runnable on its own: onEnd (below)
// calls it as part of a normal round_end, and scheduleTileRedraw calls it
// again on resize (using the last round_end message, see lastEndState)
// WITHOUT going through the rest of onEnd, which has one-time side effects
// (win/tsumo sound, the score count-up animation) that must not replay
// just because the window resized. winnerIdx selects which entry of
// m.winners (double/triple ron — see renderWinnerNav) supplies the hand/
// melds/ura-dora-eligibility; defaults to whichever tab is currently
// showing so a plain renderEndTiles(m) call (resize, the initial reveal)
// redraws the RIGHT winner rather than always reverting to the first.
function renderEndTiles(m,winnerIdx=currentEndWinnerIdx){
  const wt=$('rewt'); if(!wt) return;
  wt.innerHTML='';
  const w=m.winners?.[winnerIdx];
  // Ura dora tiles are the same physical indicators for every winner (they
  // come off the shared dead wall, not per-hand), but only actually apply
  // to THIS winner's score if they personally were in riichi — m.uraDora
  // being non-empty just means at least one of the (possibly several)
  // simultaneous winners qualified (see anyRiichiWinner in room.js), not
  // necessarily this one.
  const showUra=(m.uraDora||[]).length>0&&(w?w.riichi:true);
  if((m.dora||[]).length||showUra){
    const dr=document.createElement('div');dr.className='re-dora-row';
    if((m.dora||[]).length){
      const lbl=document.createElement('span');lbl.className='re-dora-lbl';lbl.textContent='Dora';
      dr.appendChild(lbl);
      for(const t of m.dora) dr.appendChild(mkElMd(t));
    }
    if(showUra){
      const lbl2=document.createElement('span');lbl2.className='re-dora-lbl re-ura-lbl';lbl2.textContent='Ura Dora';
      dr.appendChild(lbl2);
      for(const t of m.uraDora) dr.appendChild(mkElMd(t));
    }
    wt.appendChild(dr);
  }
  const tileRow=document.createElement('div');tileRow.className='re-tile-row';
  const handTiles=(w?w.hand:m.hand||[]).filter(Boolean);
  const melds=w?w.melds:m.melds;
  const meldTileCount=(melds||[]).reduce((n,meld)=>n+(meld.kanType==='ankan'?4:meld.tiles.length),0);
  const {w:hw,h:hh}=fitEndTileSize(wt,handTiles.length+meldTileCount);
  for(const t of handTiles) tileRow.appendChild(mkEl(t,'tmd',hw,hh));
  // Render melds right of closed hand, separated by a gap
  for(const meld of(melds||[])) appendEndPanelMeld(tileRow,meld,hw,hh);
  wt.appendChild(tileRow);
  // Strip section above the standings rows (#re-tenpai, shown by .re-strips
  // — see END_CARD_HEADS): one ink strip per line, a brush label then the
  // player's name, optionally a note under it. --i staggers their slide-in.
  //   draw:    each tenpai hand (noten hands stay private — the server sends
  //            null for those seats), or one 全員不聴 strip if none.
  //   chonbo:  the offender (passed as `winner`, see _chonboPenalty).
  //   nagashi: each nagashi mangan seat.
  const tp=$('re-tenpai'); if(!tp) return;
  tp.innerHTML='';
  const nameOf=seat=>seat===mySeat?($('iname').value.trim()||'You'):(m.playerNames?.[seat]||`Seat ${seat}`);
  let shown=0;
  const strip=(label,name,note,cls)=>{
    const row=document.createElement('div');row.className='re-tenpai-row'+(cls?' '+cls:'');
    row.style.setProperty('--i',shown++);
    const nameEl=document.createElement('div');nameEl.className='re-tenpai-name';
    const b=document.createElement('b');b.textContent=label;
    nameEl.append(b,document.createTextNode(name));
    row.appendChild(nameEl);
    if(note){ const n=document.createElement('div');n.className='re-strip-note';n.textContent=note;row.appendChild(n); }
    tp.appendChild(row);
    return row;
  };
  if(m.reason==='chonbo'&&m.winner!=null){
    strip('チョンボ',nameOf(m.winner),'Declared a false win · paid the penalty','re-strip-bad');
  } else if(m.reason==='nagashi'){
    (m.nagashiSeats||[]).forEach((ok,seat)=>{ if(ok) strip('流し満貫',nameOf(seat),'Only terminals and honours discarded, none called · paid as a mangan tsumo'); });
  } else if(m.reason==='draw'&&Array.isArray(m.tenpaiHands)){
    if(!m.tenpaiHands.some(Boolean)) strip('全員不聴','','No one was tenpai');
    const rows=[];
    m.tenpaiHands.forEach((hand,seat)=>{
      if(!hand) return;
      const row=strip('聴牌',nameOf(seat));
      const tiles=document.createElement('div');tiles.className='re-tile-row';
      row.appendChild(tiles);
      rows.push({tiles,hand,melds:m.tenpaiMelds?.[seat]||[]});
    });
    if(!rows.length) return;
    // One tile size for every hand: as large as the longest hand allows, then
    // smaller until all of them fit the screen's height.
    const count=Math.max(...rows.map(r=>r.hand.length+r.melds.reduce((n,meld)=>n+(meld.kanType==='ankan'?4:meld.tiles.length),0)));
    const fill=({w,h})=>rows.forEach(({tiles,hand,melds})=>{
      tiles.innerHTML='';
      for(const t of hand) tiles.appendChild(mkEl(t,'tmd',w,h));
      for(const meld of melds) appendEndPanelMeld(tiles,meld,w,h);
    });
    const size=csTileSize(count), ratio=size.h/size.w, screen=$('s-end'), pad=getComputedStyle(rows[0].tiles.parentNode);
    const avail=tp.clientWidth-parseFloat(pad.paddingLeft)-parseFloat(pad.paddingRight);
    size.w=Math.max(14,Math.min(size.w,Math.floor((avail-(count-1)*3)/count))); // 3: .re-tile-row's gap
    size.h=Math.round(size.w*ratio);
    fill(size);
    while(size.w>14&&screen.scrollHeight>screen.clientHeight){ size.w--; size.h=Math.round(size.w*ratio); fill(size); }
  }
}

// Populates #rehn (winner name + limit/han-fu) and #reyl (yaku pills) for
// ONE entry of m.winners — the per-winner half of the results panel that
// isn't the hand tile artwork (renderEndTiles handles that, keyed off the
// same winnerIdx via currentEndWinnerIdx). Called once for the primary
// winner right when onEnd first processes a tsumo/ron, and again by
// stepWinnerNav for whichever winner the prev/next arrows just selected.
function renderWinnerInfo(m,winnerIdx){
  const w=m.winners?.[winnerIdx]; if(!w) return;
  currentEndWinnerIdx=winnerIdx;
  const name=w.winSeat===mySeat?($('iname').value.trim()||'You'):(m.playerNames?.[w.winSeat]||`Seat ${w.winSeat}`);
  // FIX 1: strip han count from handLabel line — it's shown in the yaku pills below.
  // Only show fu here; total han is redundant.
  const limit=limitLabel(w.han||0,w.fu||0);
  const limitHtml=limit?`<span class="re-limit ${limit.cls}">${limit.en} · ${limit.label}</span>`:'';
  const handInfo=w.fu?`<span class="re-hand"> · ${w.han} Han · ${w.fu} Fu</span>`:'';
  $('rehn').innerHTML=`<span class="re-winner">${escHtml(name)}</span>${limitHtml}${handInfo}`;
  // FIX 2: yaku pills only — dora tiles sit in renderEndTiles, directly above the winning hand tiles
  const yl=$('reyl');yl.innerHTML='';
  for(const y of(w.yakuList||[])){
    const c=document.createElement('div');c.className='yc';
    c.innerHTML=`${escHtml(y.name)}<span class="yh">${y.han}Han</span><span class="yj">${escHtml(y.jp||'')}</span>`;
    yl.appendChild(c);
  }
}

// Double/triple ron prev/next nav (see #re-winner-nav in index.html) —
// shows/hides the whole arrows+indicator strip; hidden for a single winner
// or no winners at all, so an ordinary tsumo/single ron/draw/chonbo looks
// exactly as it did before this existed. Pass null (see onEnd's draw/
// chonbo/other branches) to just hide a stale nav left over from a
// PREVIOUS round's double ron.
function renderWinnerNav(m){
  const nav=$('re-winner-nav'); if(!nav) return;
  if(!m||!m.winners||m.winners.length<=1){ nav.classList.remove('visible'); return; }
  nav.classList.add('visible');
  updateWinnerIndicator(m);
}

// "1 / 2" position readout between the arrows — separate from
// renderWinnerNav (which only runs once per round_end) since stepWinnerNav
// needs to refresh just this text on every click without re-deciding
// whether the whole nav should be visible at all.
function updateWinnerIndicator(m){
  const ind=$('re-winner-indicator'); if(!ind||!m?.winners) return;
  ind.textContent=`${currentEndWinnerIdx+1} / ${m.winners.length}`;
}

// Wired to #re-winner-prev/#re-winner-next's onclick in index.html. Reads
// lastEndState directly (rather than a closure, the way the old per-tab
// buttons captured `m`) since these two arrow buttons are static markup,
// not created fresh per round_end. Wraps around at both ends (Math with
// +length before %, so a negative dir never goes negative overall).
function stepWinnerNav(dir){
  const m=lastEndState;
  if(!m||!m.winners||m.winners.length<=1) return;
  const idx=(currentEndWinnerIdx+dir+m.winners.length)%m.winners.length;
  renderWinnerInfo(m,idx);
  renderEndTiles(m,idx);
  updateWinnerIndicator(m);
  // Restart the slide-in (see .re-win-content's own comment in style.css)
  // — it's declared unconditionally on the element, so just having
  // re-rendered its contents above doesn't replay it on its own; toggling
  // to 'none' and forcing a reflow before clearing it back is the standard
  // way to re-trigger an already-applied CSS animation.
  const wrap=$('re-win-content');
  if(wrap){ wrap.style.animation='none'; void wrap.offsetWidth; wrap.style.animation=''; }
}

// After a tsumo/ron the win cutscene has already shown everything about the
// hand (who won, who dealt in, hand, dora, yaku, han/fu, payments), so the
// round-end panel becomes a standings card: placement, score and gain/loss,
// then Ready. Styled to continue the cutscene (see .re-standings in
// style.css): a brush 順位 stamp over the hand that just ended, rebuilt
// each time so its entrance animation replays. Every other end reason
// (draws, chonbo, nagashi — see END_CARD_HEADS) and game over use the same
// card with their own heading — o.kanji/o.romaji/o.sub replace 順位/
// STANDINGS/the round line; o.final adds .re-final, o.strips adds
// .re-strips (the strip section above the rows).
// Heading per non-win end reason; strips:true also shows the strip section
// above the rows (#re-tenpai — see renderEndTiles): tenpai hands, the
// chonbo offender, or the nagashi mangan seats.
const END_CARD_HEADS={
  draw:{kanji:'流局',romaji:'EXHAUSTIVE DRAW',strips:true},
  kyuushu:{kanji:'九種九牌',romaji:'ABORTIVE DRAW'},
  suukaikan:{kanji:'四開槓',romaji:'ABORTIVE DRAW'},
  chonbo:{kanji:'チョンボ',romaji:'CHONBO',strips:true},
  nagashi:{kanji:'流し満貫',romaji:'NAGASHI MANGAN',strips:true},
};
// Holds the tenpai hands of an exhaustive draw on screen (.re-hands hides the
// rest of the card) until "Tap to continue" or CS_FINAL_HOLD, the same as the
// end of a win cutscene, then calls next(). hideTenpaiHands drops it without
// next() when the player leaves or a new round starts.
let tenpaiHandsTimer=null;
function showTenpaiHands(next){
  const box=$('re-hands-next'), bar=box.querySelector('.re-next-bar');
  const go=()=>{ hideTenpaiHands(); try{ next(); }catch(e){ show('s-end'); } };
  box.hidden=false; $('bhands-next').onclick=go;
  bar.style.animation='none'; void bar.offsetWidth; bar.style.animation=''; bar.style.animationDuration=CS_FINAL_HOLD+'ms';
  clearTimeout(tenpaiHandsTimer); tenpaiHandsTimer=setTimeout(go,CS_FINAL_HOLD);
}
function hideTenpaiHands(){ clearTimeout(tenpaiHandsTimer); $('re-hands-next').hidden=true; }
function setEndStandings(on,o={}){
  const rec=document.querySelector('#s-end .rec'); if(!rec) return;
  rec.classList.toggle('re-standings',on);
  rec.classList.toggle('re-final',!!(on&&o.final));
  rec.classList.toggle('re-strips',!!(on&&o.strips)); // shows #re-tenpai's strips
  rec.classList.toggle('re-hands',!!(on&&o.hands)); // only the strips (see showTenpaiHands)
  $('s-end').classList.toggle('re-standings-screen',on);
  rec.querySelector('.re-st-head')?.remove();
  if(!on) return;
  const s=lastState||{};
  const wind=['東','南','西','北'][(s.displayWind||s.roundWind||1)-1]||'東';
  const round=s.displayRound||s.round;
  const sub=o.sub??(round?`${wind}${round}局 · ${s.honba||0}本場`:'');
  const head=document.createElement('div'); head.className='re-st-head'; head.setAttribute('aria-hidden','true');
  head.innerHTML=`<div class="re-st-text"><div class="re-st-kanji">${escHtml(o.kanji||'順位')}</div><div class="re-st-romaji">${escHtml(o.romaji||'STANDINGS')}</div>`
    +(sub?`<div class="re-st-round">${escHtml(sub)}</div>`:'')+'</div>';
  rec.prepend(head);
}

// Placement label for a results-table row: the ordinal ("1st", medal
// colour) and the brush numeral (一二三四) the standings card shows.
const END_ORDINALS=['1st','2nd','3rd','4th'], END_ORD_JP=['一','二','三','四'];
const END_RANK_COLOURS=['#f0d080','#c0c0c0','#cd7f32','var(--cream)'];
function setEndRank(row,rank){
  const ord=row.querySelector('.re-ord'), jp=row.querySelector('.re-ord-jp');
  ord.textContent=END_ORDINALS[rank]||`${rank+1}th`;
  ord.style.color=END_RANK_COLOURS[rank]||'var(--cream)';
  jp.textContent=END_ORD_JP[rank]||'';
}

// Moves the results rows from the previous placement order into the new
// one (FLIP: measure, reorder, play each row back from where it was), and
// relabels and pops the placement of every row that changed. No-op when
// the order didn't change, or when the table has since been redrawn.
function reorderEndStandings(tbl,rowsBySeat,newOrder){
  const rows=[...tbl.children];
  if(!rows.length||rowsBySeat[newOrder[0]]?.parentNode!==tbl) return;
  if(rows.every((r,i)=>r===rowsBySeat[newOrder[i]])) return;
  const before=new Map(rows.map(r=>[r,r.getBoundingClientRect().top]));
  newOrder.forEach((seat,rank)=>{
    const r=rowsBySeat[seat]; tbl.appendChild(r);
    if(rows.indexOf(r)!==rank){
      setEndRank(r,rank);
      r.querySelectorAll('.re-ord,.re-ord-jp').forEach(el=>{ el.classList.remove('re-rank-pop'); void el.offsetWidth; el.classList.add('re-rank-pop'); });
      r.classList.toggle('re-rank-up',rank<rows.indexOf(r));
    }
  });
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  for(const r of rows){
    // The standings card's entrance animation holds transform/opacity and
    // would override the inline transform below — it has finished by now.
    r.style.animation='none'; r.style.opacity='1';
    const dy=before.get(r)-r.getBoundingClientRect().top;
    if(!dy||reduce) continue;
    // Rows cross each other on the way, so climbers draw on top of fallers.
    r.style.zIndex=dy>0?'2':'1';
    r.style.transition='none'; r.style.transform=`translateY(${dy}px)`;
    void r.offsetWidth;
    r.style.transition='transform .6s cubic-bezier(.2,.9,.3,1)'; r.style.transform='';
    setTimeout(()=>{ r.style.zIndex=''; },700);
  }
}

// Round-end panel (win/draw/abortive-draw/nagashi) — purely presentational,
// just formats whatever room.js already computed and sent in the round_end
// message (yakuList, han/fu, dora, scores, ...). No scoring logic lives
// here; if a number on this panel looks wrong, the bug is almost certainly
// in server/mahjong.js or server/room.js, not this rendering.
function onEnd(m){
  try{
  inGame=false;
  lastEndState=m;
  $('coin-reward').textContent=''; // round-result panel never shows a payout
  const cardHead=END_CARD_HEADS[m.reason];
  hideTenpaiHands();
  if(cardHead) setEndStandings(true,{...cardHead,hands:m.reason==='draw'&&!!m.tenpaiHands?.some(Boolean)});
  else setEndStandings(m.reason==='tsumo'||m.reason==='ron');
  const loader=$('game-loading'); if(loader) loader.style.display='none';
  $('chat-bar').style.display='none';$('chat-panel').classList.remove('open');chatOpen=false;
  $('dora-panel').style.display='none';
  const reasonLabels={draw:'流局 - Exhaustive Draw',suukaikan:'四開槓 - Suukaikan',nagashi:'流し満貫 - Mangan at Draw',kyuushu:'九種九牌 - Kyuushu Kyuuhai',chonbo:'チョンボ - Chonbo'};
  // A win's own title (ツモ/ロン) was the cutscene's opening; the card that
  // follows it is just the standings.
  $('ret').textContent=(m.reason==='tsumo'||m.reason==='ron')?'順位 - Standings':(reasonLabels[m.reason]||'Round Over');
  if(m.reason==='tsumo'||m.reason==='ron'){
    if(m.reason==='ron') playSfx('sfx-ron', m.winner);
    if(m.reason==='tsumo') playSfx('sfx-tsumo', m.winner);
    // The win itself is announced by the cutscene (playWinCutscene, run
    // at the bottom of onEnd), which also defers the results panel.
    // Winner info (name/limit/han-fu/yaku pills/hand tiles) comes from
    // m.winners (see _endRound in room.js — always populated for tsumo/ron,
    // even a single winner) via renderWinnerNav/renderWinnerInfo below,
    // rather than the old m.han/m.fu/m.yakuList/m.hand top-level fields
    // directly — those only ever described the PRIMARY winner, silently
    // dropping any simultaneous ron winner's own hand entirely.
    currentEndWinnerIdx=0;
    renderWinnerNav(m);
    renderWinnerInfo(m,0);
  } else {
    // Draws, chonbo and nagashi: who did what shows as strips above the
    // standings (renderEndTiles) and as row tags below.
    $('rehn').textContent='';
    $('reyl').innerHTML='';
    renderWinnerNav(null);
  }
  // Hand/dora/tenpai tile artwork, score table, and the panel reveal itself
  // are grouped into this one closure so a tsumo/ron win can delay all of
  // it uniformly behind the win cutscene (see the bottom of onEnd) instead
  // of the panel popping up underneath it. Every other end reason (draw/
  // chonbo/etc, no cutscene) just calls this immediately.
  const reveal=()=>{
  // Hand/dora/tenpai tile artwork — split into its own function (below)
  // since a resize needs to redraw just this part (see scheduleTileRedraw)
  // without replaying onEnd's one-time side effects (win/tsumo sound, the
  // score count-up animation further down). show() moves up here (rather
  // than staying at the bottom) because renderEndTiles measures #rewt/
  // #re-tenpai's actual layout width to size the winning-hand tiles (see
  // fitEndTileSize) — both are display:none until the screen is shown, so
  // measuring before this would always read 0 and silently fall back to
  // the uncapped --tmd-w/h size the fit logic exists to override.
  show('s-end');
  renderEndTiles(m);
  // Tenpai hands first, on their own; the standings follow on their own card.
  if(m.reason==='draw'&&m.tenpaiHands?.some(Boolean)) showTenpaiHands(()=>{ setEndStandings(true); showStandings(); });
  else showStandings();
  };
  const showStandings=()=>{
  // Score table with delta column. Rows start in the PREVIOUS placement
  // order (by prevScores) with their old placement labels, the scores count
  // up, then the rows slide into the new order (reorderEndStandings) so a
  // placement change is something players actually see happen.
  const tbl=$('rest');tbl.innerHTML='';
  const placeOrder=scores=>(scores||[]).map((sc,seat)=>({sc,seat})).sort((a,b)=>b.sc-a.sc).map(e=>e.seat);
  const newOrder=placeOrder(m.scores);
  const startOrder=m.prevScores?placeOrder(m.prevScores):newOrder;
  const rowsBySeat={};
  startOrder.forEach((seat,rank)=>{
    const sc=m.scores[seat];
    const name=seat===mySeat?($('iname').value.trim()||'You'):(m.playerNames?.[seat]||`Seat ${seat}`);
    // reason==='chonbo' reuses the `winner` field for the OFFENDER (see
    // _chonboPenalty in room.js) — they just paid a penalty, not won, so
    // that row gets the loss (red) styling instead of the winner gold.
    const row=document.createElement('tr');
    if(seat===m.winner) row.className=m.reason==='chonbo'?'l':'w';
    const delta=m.prevScores?sc-m.prevScores[seat]:null;
    const startScore=m.prevScores?m.prevScores[seat]:sc;
    const scoreSpanId=`re-sc-${seat}`;
    const deltaHtml=delta!=null&&delta!==0
      ?`<span class="re-delta ${delta>0?'re-delta-pos':'re-delta-neg'}">${delta>0?'+':''}${delta.toLocaleString()}</span>`
      :`<span class="re-delta re-delta-nil">—</span>`;
    // Win tag, so the standings card alone still says who won; the player
    // who dealt in only gets the row's red underline (.re-row-dealin).
    const isWinSeat=(m.reason==='tsumo'||m.reason==='ron')&&(m.winners||[]).some(w=>w.winSeat===seat);
    if(isWinSeat) row.classList.add('re-row-win');
    else if(m.reason==='ron'&&seat===m.loser) row.classList.add('re-row-dealin');
    // The other reasons tag the seats their strips above name: gold 聴牌 for
    // an exhaustive draw's tenpai hands, gold 流満 for nagashi mangan, and a
    // red 罰 for the chonbo offender (room.js's _chonboPenalty passes the
    // offender as `winner`).
    const isTenpai=m.reason==='draw'&&!!m.tenpaiHands?.[seat];
    const isNagashi=m.reason==='nagashi'&&!!m.nagashiSeats?.[seat];
    const isChonbo=m.reason==='chonbo'&&seat===m.winner;
    const tagHtml=isWinSeat?'<span class="re-tag re-tag-win"><b>和了</b>Win</span>'
      :isTenpai?'<span class="re-tag re-tag-tenpai"><b>聴牌</b>Tenpai</span>'
      :isNagashi?'<span class="re-tag re-tag-tenpai"><b>流満</b>Nagashi</span>'
      :isChonbo?'<span class="re-tag re-tag-chonbo"><b>罰</b>Penalty</span>':'';
    // .re-ord-jp is the brush placement numeral the standings card shows in
    // place of the plain ordinal (hidden on every other panel).
    row.innerHTML=`<td><span class="re-ord-jp" aria-hidden="true"></span><span class="re-ord"></span><span class="re-pname">${escHtml(name)}</span>${tagHtml}</td><td><span id="${scoreSpanId}">${startScore.toLocaleString()}</span></td><td class="re-td-delta">${deltaHtml}</td>`;
    setEndRank(row,rank);
    rowsBySeat[seat]=row;
    tbl.appendChild(row);
  });
  // Animate score count-up after a short delay, then move rows to their
  // new placements once the numbers have landed.
  const COUNT_DELAY=400, COUNT_MS=1400;
  setTimeout(()=>{
    (m.scores||[]).forEach((sc,seat)=>{
      const startScore=m.prevScores?m.prevScores[seat]:sc;
      if(startScore===sc) return;
      const span=document.getElementById(`re-sc-${seat}`);
      if(!span) return;
      const start=performance.now();
      const ease=t=>t<.5?2*t*t:(-1+(4-2*t)*t);
      function frame(now){
        const t=Math.min((now-start)/COUNT_MS,1);
        const val=Math.round(startScore+(sc-startScore)*ease(t));
        span.textContent=val.toLocaleString();
        if(t<1) requestAnimationFrame(frame);
        else span.textContent=sc.toLocaleString();
      }
      requestAnimationFrame(frame);
    });
  }, COUNT_DELAY);
  setTimeout(()=>reorderEndStandings(tbl,rowsBySeat,newOrder),COUNT_DELAY+COUNT_MS+150);
  // Drop any still-pending re-arm from a previous round_end — a new
  // round_end supersedes it either way (this one either ends the game or
  // schedules its own below).
  clearTimeout(betweenRoundsTimer);
  if(m.gameOver){
    hideRoundReady();
    const vrBtn=$('bview-results'); if(vrBtn) vrBtn.style.display=pendingGameOver?'':'none';
    // Game's actually over — leave inGame false so "Leave Room" here just
    // leaves (there's no progress left to lose, so no confirm — see
    // goLobby/showLeaveConfirm). Only a BETWEEN-rounds results panel
    // re-arms inGame below, since the game there really is still going.
  } else {
    startRoundReadyCountdown();
    betweenRoundsTimer=setTimeout(()=>{ inGame=true; },5500);
  }
  };
  // A tsumo/ron plays the win cutscene first (see playWinCutscene) and
  // reveals the panel when it ends; every other reason
  // reveals immediately.
  if(m.reason==='tsumo'||m.reason==='ron'){
    // reveal() firing here is OUTSIDE this function's own try (it runs
    // long after this synchronous block has already returned), so the
    // outer catch below can't reach it — needs its own, same
    // show('s-end') fallback.
    // On a ron the cutscene's ロン call (with the sfx-ron voice above) plays
    // first, then the tile snatch (see playRonSnatch), then the hand
    // reveal; the snatched copies are cleared once the cutscene ends.
    playWinCutscene(m,()=>{ clearRonSnatch(); try{ reveal(); }catch(e){ show('s-end'); } });
  } else reveal();
  }catch(e){ show('s-end'); }
}

function showGameOverResults(){
  if(!pendingGameOver) return;
  const m=pendingGameOver; pendingGameOver=null;
  onGameOver(m);
}

// Re-queues a new Quick Match with the same gameMode/variant/rules the
// just-finished game used — those are module-level globals set by the
// Match Settings modal (see setMode/setVariant/toggleRule) and never
// touched by onGameOver/goLobby, so they're still exactly what the player
// last picked. resetLobby() first for the same "clean slate" reasons
// every other new-match entry point already goes through (fresh mySeat/
// lastState/discarding/etc., and re-enables #bfind, which findMatch()
// itself no-ops on if left disabled from the game that just ended).
// quick_match's own server-side handler already leaves whatever room this
// connection was just seated in, so no explicit {type:'leave'} is needed
// here — same reasoning findMatch() itself relies on from the lobby.
function playAgain(){
  resetLobby();
  findMatch();
}



// RESPONSIVE TILE SIZING
// Recalculates --tlg/tmd/tsm CSS vars on window resize
function updateTileSizes(){
  // Read felt size from CSS variable — available immediately, no layout needed
  const root=document.documentElement;
  const feltSizeStr=getComputedStyle(root).getPropertyValue('--felt-size').trim();
  // Parse the computed value (may be in px after calc resolution)
  // In 3D .felt covers the whole table area, so work from the hidden wood
  // table instead (--felt-size is 86% of it).
  const felt=document.querySelector(isT3d()?'.wood-table':'.felt');
  const feltSize=felt?felt.getBoundingClientRect().width*(isT3d()?.86:1):
    parseFloat(feltSizeStr)||Math.min(window.innerWidth,window.innerHeight)*0.86;
  const base=feltSize>0?feltSize:Math.min(window.innerWidth,window.innerHeight)*0.86;
  // Max 14 tiles must fit in ~70% of felt width (was 74% — measured on a
  // tall/narrow phone where this term, not the 6%-of-base term below, was
  // the binding constraint: a full 14-tile hand's own draw tile came within
  // ~12px of the right seat's nameplate (.np-wrap-r), close enough that
  // ordinary device/font rendering variance could tip it into actually
  // overlapping. Only affects sizing on screens where THIS term already
  // wins over the 6%-of-base cap below — i.e. exactly the narrow/tall
  // screens where the collision risk exists; wider screens (where the 6%
  // term binds instead) render identically to before.
  const maxByFit=Math.floor((base*0.70)/14);
  // Cap at 6% of base for aesthetics
  const lgW=Math.round(Math.min(base*0.060,maxByFit));
  const lgH=Math.round(lgW*1.38);
  const dzWidth=base*0.26;          // discard zone is ~26% of felt width
  const mdW=Math.floor(dzWidth/6);  // 6 tiles per row
  const mdH=Math.round(mdW*1.38);   // maintain tile aspect ratio
  // Opponent tiles are seen from the top, so they're the same WIDTH as the
  // player's own tiles (--tlg-w) but shallower — only ~65% as tall, since the
  // face is foreshortened at that viewing angle.
  const smW=lgW;
  const smH=Math.round(lgH*0.65);
  root.style.setProperty('--tlg-w',lgW+'px');
  root.style.setProperty('--tlg-h',lgH+'px');
  root.style.setProperty('--tmd-w',mdW+'px');
  root.style.setProperty('--tmd-h',mdH+'px');
  root.style.setProperty('--tsm-w',smW+'px');
  root.style.setProperty('--tsm-h',smH+'px');
}
// Every tile face (mkEl/tsvg — the number/suit glyph, not just its box) is
// an inline SVG whose width/height/viewBox/text coordinates are baked in
// as plain numbers at the moment it's drawn, from whatever --tlg/tmd/tsm
// were at the time — unlike a CSS-sized box, it does NOT redraw itself
// just because those custom properties change underneath it. So updating
// the vars above alone (e.g. after a phone rotation mid-game) resizes any
// CSS-only elements immediately but leaves every tile already on screen
// rendered at its old pixel size until something else happens to trigger a
// fresh renderState() — normally the next game_state message, which might
// not arrive for a while if it's not this player's turn. Forcing that
// redraw here closes the gap. Debounced (resize can fire many times in a
// row during an animated rotation/drag-resize, and this rebuilds the whole
// board each time) and passes lastState as BOTH arguments — renderState's
// `prev` param only drives "what just changed" sound-effect/banner diffing
// (see its own comment), so prev===m makes every one of those checks come
// back "nothing changed" instead of spuriously replaying them.
let tileRedrawDebounce=null;
function scheduleTileRedraw(){
  if(syncTable3d()) redrawTable(); else updateTileSizes();
  clearTimeout(tileRedrawDebounce);
  tileRedrawDebounce=setTimeout(()=>{
    if(inGame&&lastState) renderState(lastState,lastState);
    // Round-end screen has its own tiles (dora/hand/tenpai) with the same
    // baked-in-size problem — redraw those too if it's what's showing,
    // via renderEndTiles alone (NOT onEnd(m) again — see its comment for
    // why replaying the whole thing would be wrong here).
    if(lastEndState&&!$('s-end').classList.contains('hidden')) renderEndTiles(lastEndState);
    // Nameplate name/title have the exact same baked-in-size problem as the
    // tiles above, but renderState never touches them (name/title don't
    // change mid-game, so it has no reason to) — fitNameplateText/
    // fitTitleText (see refitAllNameplates' own comment) only ever ran once,
    // at startGame, against whatever viewport was active then. Resizing
    // afterward (phone rotation, or a devtools mobile-emulation toggle)
    // changes --table-size under it without re-running that decision, so a
    // title that picked .one-line's bigger size for the old viewport stays
    // stuck in .one-line at the new, smaller one — CSS still shrinks its
    // font via the clamp() formula, but the one-line-vs-two-line CHOICE
    // itself goes stale, and once the shrunk one-line text no longer fits,
    // nothing but the plain nowrap+ellipsis fallback is left to catch it.
    // Re-running the same fit used at game start closes that gap.
    if(inGame) refitAllNameplates();
  },150);
}
window.addEventListener('resize',scheduleTileRedraw);
updateTileSizes();
setTimeout(updateTileSizes,100);


// BOOT — initialise on page load
// Restore music & volume preferences
try{
  const savedMusic=localStorage.getItem('mj-music');
  const savedVol=localStorage.getItem('mj-vol');
  if(savedVol){
    const v=parseInt(savedVol);
    musicVolume=v/100;
    const sl=$('vol-slider'); if(sl) sl.value=v;
    const lbl=$('vol-label'); if(lbl) lbl.textContent=v+'%';
  }
  if(savedMusic==='0'){
    musicEnabled=false;
    const b=$('bmute'); if(b) b.classList.add('off');
  }
  const savedFx=localStorage.getItem('mj-fx');
  const savedFxVol=localStorage.getItem('mj-fx-vol');
  if(savedFxVol){
    const v=parseInt(savedFxVol);
    fxVolume=(v/100)*4;
    if(fxGainNode) fxGainNode.gain.value=fxVolume;
    const sl=$('fx-vol-slider'); if(sl) sl.value=v;
    const lbl=$('fx-vol-label'); if(lbl) lbl.textContent=v+'%';
  }
  if(savedFx==='0'){
    fxEnabled=false;
    const b=$('bfx'); if(b) b.classList.add('off');
  }
  const savedDiscardSfx=localStorage.getItem('mj-discard-sfx');
  const savedDiscardVol=localStorage.getItem('mj-discard-vol');
  if(savedDiscardVol){
    const v=parseInt(savedDiscardVol);
    discardSfxVolume=(v/100)*2;
    const sl=$('discard-vol-slider'); if(sl) sl.value=v;
    const lbl=$('discard-vol-label'); if(lbl) lbl.textContent=v+'%';
  }
  if(savedDiscardSfx==='0'){
    discardSfxEnabled=false;
    const b=$('bdiscard-sfx'); if(b) b.classList.add('off');
  }
  localStorage.removeItem('mj-table3d');   // the old on/off setting
  const savedGameTracks=localStorage.getItem('mj-game-tracks');
  if(savedGameTracks){
    // Own try — a corrupt/legacy value here must not abort the rest of this
    // block (it used to skip the identity-pref restore below, which for
    // voice theme then got overwritten with 'Default' by the first
    // renderVoiceThemes() — icon/title survived only because the server
    // re-sends them on profile unlock).
    try{
      const parsed=JSON.parse(savedGameTracks);
      if(Array.isArray(parsed)&&parsed.length&&parsed.every(id=>gameTracks.some(t=>t.id===id))){
        selectedGameTracks=parsed;
      }
    }catch(e){}
  }
  if(localStorage.getItem('mj-game-shuffle')==='1'){
    gameMusicShuffle=true;
    const b=$('bgame-music-shuffle'); if(b) b.classList.remove('off');
  }
}catch(e){}
// Identity prefs (voice theme / icon / title) — separate try so nothing in
// the audio-pref restore above can stop these from loading.
try{
  const savedTheme=localStorage.getItem('mj-voice-theme');
  if(savedTheme) currentVoiceTheme=savedTheme;
  const savedIcon=localStorage.getItem('mj-player-icon');
  if(savedIcon) currentPlayerIcon=savedIcon;
  const savedTitle=localStorage.getItem('mj-player-title');
  if(savedTitle) currentPlayerTitle=savedTitle;
}catch(e){}
renderVoiceThemes();
renderPlayerIcons();
renderTitles();

// Restore last-picked match settings (game mode, player count, rule
// toggles) — same "remember what you last used" treatment as the audio/
// voice-theme prefs above. setMode/setVariant already update their own
// buttons + localStorage + the header summary, so just feed them
// whatever was saved (or leave the built-in defaults if nothing was).
try{
  const savedGameMode=localStorage.getItem('mj-game-mode');
  if(savedGameMode==='hanchan'||savedGameMode==='tonpuu') setMode(savedGameMode);
  const savedVariant=localStorage.getItem('mj-variant');
  if(savedVariant==='sanma'||savedVariant==='yonma') setVariant(savedVariant);
  const savedRules=localStorage.getItem('mj-rules');
  if(savedRules){
    const parsed=JSON.parse(savedRules);
    for(const k of Object.keys(rules)){
      if(k==='chonbo') continue; // no toggle to turn it off again
      if(typeof parsed[k]==='boolean') rules[k]=parsed[k];
      applyRuleButton(k);
    }
  }
}catch(e){}
updateMatchSummary();
// The lobby has the start screen's background art too: a copy, with its own
// ids (an SVG id inside a hidden screen can't be used from a visible one).
function lobbyArt(){
  const art=document.querySelector('#s-start .st-art').cloneNode(true);
  art.innerHTML=art.innerHTML.replace(/\bst-([st][ab]|[mc][ab]\d?)(?=["')])/g,'lb-$1');
  $('s-lobby').prepend(art);
}
lobbyArt();
// Start -> lobby logo hand-off: the start screen's 雀心 flies to where the
// lobby's sits (a little lower; smaller and further left on a phone) and lands
// on it, so the two logos read as one. Each character is its own fixed-
// position copy (.logo-fly span), moved with translate+scale from its glyph
// box on the start screen to its glyph box in the lobby; both real logos
// stay hidden until it lands, then the lobby logo flashes (.burst). The
// lobby is laid out for one frame, invisible, just to measure its logo.
// Returns false (caller falls back to the old flash) if anything is
// missing or the player prefers reduced motion.
function flyLogoToLobby(){
  const src=document.querySelector('#s-start .st-logo');
  const lobby=$('s-lobby');
  const dst=lobby.querySelector('.logo-k');
  if(!src||!dst||matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const glyphs=el=>{
    const t=el.firstChild,out=[];
    if(!t||t.nodeType!==3) return out;
    for(let i=0;i<t.data.length;i++){
      if(!t.data[i].trim()) continue;
      const r=document.createRange(); r.setStart(t,i); r.setEnd(t,i+1);
      out.push({ch:t.data[i],rect:r.getBoundingClientRect()});
    }
    return out;
  };
  lobby.classList.remove('hidden'); lobby.style.opacity='0'; lobby.style.pointerEvents='none';
  const to=glyphs(dst);
  lobby.classList.add('hidden'); lobby.style.opacity=''; lobby.style.pointerEvents='';
  const from=glyphs(src);
  if(!from.length||from.length!==to.length) return false;
  const fontSize=getComputedStyle(src).fontSize;
  const layer=document.createElement('div');
  layer.className='logo-fly'; layer.setAttribute('aria-hidden','true');
  const moves=from.map((f,i)=>{
    const s=document.createElement('span');
    s.textContent=f.ch;
    s.style.left=f.rect.left+'px'; s.style.top=f.rect.top+'px'; s.style.fontSize=fontSize;
    layer.appendChild(s);
    const t=to[i].rect;
    return [s,`translate(${t.left-f.rect.left}px,${t.top-f.rect.top}px) scale(${t.height/f.rect.height})`];
  });
  document.body.appendChild(layer);
  src.style.visibility='hidden'; dst.style.visibility='hidden';
  Promise.all(moves.map(([s,end])=>s.animate([{transform:'none'},{transform:end}],
    {duration:640,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished)).then(()=>{
    dst.style.visibility=''; src.style.visibility='';
    layer.remove();
    dst.classList.add('burst'); setTimeout(()=>dst.classList.remove('burst'),450);
  });
  return true;
}
// Start music on first user interaction — via Press Start button
function enterLobby(){
  const btn=$('bstart');
  btn.classList.add('pressed');
  setTimeout(()=>btn.classList.remove('pressed'),135);
  if(!flyLogoToLobby()){
    const logoK=document.querySelector('#s-start .st-logo');
    if(logoK){ logoK.classList.add('burst'); setTimeout(()=>logoK.classList.remove('burst'),450); }
  }
  $('s-start').classList.add('screen-out');
  setTimeout(()=>{
    playLobbyMusic();
    show('s-lobby');
    $('s-start').classList.remove('screen-out');
    $('s-lobby').classList.add('screen-in');
    setTimeout(()=>$('s-lobby').classList.remove('screen-in'),360);
    if(pendingDailyBonus){ showCoinBonus(pendingDailyBonus); pendingDailyBonus=null; }
    showPendingGift();
  },252);
}
// Back to the start screen from the lobby — sends 'leave' unconditionally
// (a no-op server-side if we hadn't actually joined a room yet, e.g. before
// ever pressing Find Match) and reuses resetLobby()'s cleanup, then
// redirects the screen it lands on from s-lobby to s-start.
function backToMenu(){
  wss({type:'leave'});
  resetLobby();
  stopLobbyMusic();
  show('s-start');
}
$('bstart').onclick=enterLobby;
$('gift-note').hidden=Date.now()>=NEW_YEAR_GIFT_UNTIL;
initReleaseNotes();
$('about-version').onclick=handleVersionTap;
// Landscape only (.turn in style.css covers the game while it is upright).
// Phones that let a page turn the screen itself (Android; it has to be full
// screen for that) also get a button, which works even with rotation locked,
// and one in the game's top bar (#bfull) that hides the browser's own bars:
// those take about a quarter of the height of a phone on its side.
// The same phones also go full screen and sideways by themselves on the first
// tap (a page may not do it without one), unless the player switched it off.
{
  const canFull=matchMedia('(pointer:coarse)').matches&&document.fullscreenEnabled&&!!screen.orientation?.lock;
  const goFull=async()=>{ if(!document.fullscreenElement) await document.documentElement.requestFullscreen({navigationUI:'hide'}); };
  // Opened from the home screen it already fills the screen (manifest).
  const appFull=matchMedia('(display-mode:fullscreen)').matches;
  let autoFull=canFull&&!appFull, byButton=false;
  document.addEventListener('click',async e=>{
    // Not on a text box: the change of size would put the keyboard away.
    if(!autoFull||document.fullscreenElement||e.target.closest('#bfull,#turn-btn,#exit-yes,input,textarea,select')) return;
    try{ await goFull(); }catch(err){ autoFull=false; return; }
    screen.orientation.lock('landscape').catch(()=>{});
  });
  const upright=matchMedia('(orientation:portrait)');
  // Put the keyboard away, or it would stay up over the notice.
  const onTurn=()=>{ if(upright.matches) document.activeElement?.blur?.(); };
  upright.addEventListener('change',onTurn);
  const btn=$('turn-btn');
  btn.hidden=!canFull;
  btn.onclick=async()=>{
    try{
      await goFull();
      await screen.orientation.lock('landscape');
    }catch(e){
      // Not allowed here after all: leave them the instructions.
      btn.hidden=true; byButton=true;
      if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    }
  };
  const full=$('bfull');
  full.hidden=!canFull||appFull;
  full.onclick=async()=>{
    if(document.fullscreenElement){ byButton=true; document.exitFullscreen().catch(()=>{}); return; }
    try{ await goFull(); }catch(e){ toast('Full screen is not available here'); return; }
    // Already sideways, so staying full screen is still worth it if this fails.
    screen.orientation.lock('landscape').catch(()=>{});
  };
  // Also left with the phone's own back gesture, so follow the real state.
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement, label=on?'Exit full screen':'Full screen';
    // Left with our own button: don't pull them back in. Otherwise it was the
    // phone's back gesture, which leaves full screen before anything else, so
    // ask now; or the game went to the background. The next tap (Stay, for
    // one) is full screen again.
    if(!on&&byButton) autoFull=false;
    else if(!on) setTimeout(()=>{
      if(!document.fullscreenElement&&document.visibilityState==='visible'&&document.hasFocus()) onBack();
    },300);
    byButton=false;
    full.classList.toggle('on',on); full.title=label; full.setAttribute('aria-label',label);
  });
  // iPhone and iPad let no page do either, but the game has no browser bars
  // when opened from the home screen (navigator.standalone: theirs only).
  const tips=document.querySelectorAll('.home-tip');
  const inBrowser=navigator.standalone===false&&navigator.maxTouchPoints>0;
  let tipOff=false; try{ tipOff=localStorage.getItem('mj-home-tip')==='off'; }catch(e){}
  tips.forEach(el=>{ el.hidden=!inBrowser||tipOff; });
  $('home-tip-close').onclick=()=>{
    tips.forEach(el=>{ el.hidden=true; });
    try{ localStorage.setItem('mj-home-tip','off'); }catch(e){}
  };
}
$('bfind').onclick=findMatch;
$('bready').onclick=pressReady;
$('bcancel').onclick=()=>{wss({type:'leave'});resetLobby();};
$('bleave').onclick=goLobby;
$('bsettings').onclick=toggleSettings;
$('iname').onkeydown=e=>{if(e.key==='Enter')findMatch();};
$('dev-secret').onkeydown=e=>{if(e.key==='Enter')submitDevKey();};
$('lobby-identifier').onkeydown=e=>{if(e.key==='Enter')submitLobbyLogin();};
$('lobby-password').onkeydown=e=>{if(e.key==='Enter')submitLobbyLogin();};
$('lobby-signup-password2').onkeydown=e=>{if(e.key==='Enter')submitLobbySignup();};
$('chat-send').onclick=sendChat;
$('chat-input').onkeydown=e=>{if(e.key==='Enter')sendChat();};
// Pings room.js's typing()/TYPING_TIMEOUT_MS on every keystroke — no
// client-side throttling needed, the server already collapses a burst of
// these into a single typing:true broadcast (see typing()'s own comment)
// and self-clears after a few quiet seconds, so there's nothing extra to
// debounce here. inGame-gated since the indicator only has anywhere to
// render (a nameplate) once a game's actually showing; an empty field
// (e.g. after clearing it without sending) doesn't need to keep the
// indicator alive either.
$('chat-input').oninput=()=>{
  if(inGame&&$('chat-input').value.trim()) wss({type:'typing'});
};
$('chat-hist-btn').onclick=toggleChat;
$('chat-close').onclick=toggleChat;
if($('chat-color-btn')) $('chat-color-btn').onclick=()=>toggleColorPicker();
if($('chat-emoji-btn')) $('chat-emoji-btn').onclick=()=>toggleEmojiPicker();
initColorPicker();
initEmojiPicker();
connect();

startTable3d();
