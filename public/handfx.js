// Emoji reactions: an effect around the reacting player's hand (flames for 🔥,
// floating hearts for ❤️, …). It is all that is shown of a reaction, so each one
// has to be plain without the emoji. Everything is drawn on one canvas lying
// over the tiles and under the nameplates, buttons and chat. Each player's hand
// comes in as the outlines of its tiles on screen, so the same effects work on
// the 3D and the 2D table and follow the hand if it moves.
//
// Lengths are in `u`, the height of one of that hand's tiles on screen, and
// times in seconds, so an effect is in proportion to the hand on any screen.
(()=>{
  const TAU=Math.PI*2, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
  const MAX_PIXELS=2.2e6;   // the canvas's own size limit: soft shapes don't need more

  // ── Shapes, each drawn once on a small canvas (S wide, centre 0,0) ──
  const S=96, SHARP=2, cache=new Map();
  function sprite(name){
    let c=cache.get(name); if(c) return c;
    c=document.createElement('canvas'); c.width=c.height=S*SHARP;
    const g=c.getContext('2d'); g.scale(SHARP,SHARP); g.translate(S/2,S/2); g.lineJoin=g.lineCap='round';
    const [kind,...a]=name.split(' '); SHAPES[kind](g,...a); cache.set(name,c); return c;
  }
  const radial=(g,r,stops)=>{ const q=g.createRadialGradient(0,0,0,0,0,r); stops.forEach(([o,c])=>q.addColorStop(o,c)); return q; };
  const linear=(g,y0,y1,...cs)=>{ const q=g.createLinearGradient(0,y0,0,y1); cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c)); return q; };
  const heart=g=>{ g.beginPath(); g.moveTo(0,36); g.bezierCurveTo(-58,-2,-34,-44,0,-17); g.bezierCurveTo(34,-44,58,-2,0,36); g.closePath(); };
  const star=(g,r,q)=>{ g.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4-Math.PI/2, d=i%2?q:r; g.lineTo(Math.cos(a)*d,Math.sin(a)*d); } g.closePath(); };
  const SHAPES={
    glow(g,rgb){ g.fillStyle=radial(g,S/2,[[0,`rgba(${rgb},1)`],[.35,`rgba(${rgb},.45)`],[1,`rgba(${rgb},0)`]]); g.fillRect(-S/2,-S/2,S,S); },
    // A flame tongue: round at the foot, drawn out to a tip.
    flame(g,rgb){
      g.save(); g.beginPath(); g.moveTo(0,-46); g.bezierCurveTo(8,-22,27,-6,25,16); g.bezierCurveTo(23,38,-23,38,-25,16); g.bezierCurveTo(-27,-6,-8,-22,0,-46); g.clip();
      g.translate(0,13); g.scale(.46,1); g.fillStyle=radial(g,58,[[0,`rgba(${rgb},1)`],[.35,`rgba(${rgb},.62)`],[.7,`rgba(${rgb},.16)`],[1,`rgba(${rgb},0)`]]); g.fillRect(-60,-60,120,120); g.restore();
    },
    heart(g,top,bottom){
      heart(g); g.fillStyle=linear(g,-32,36,top,bottom); g.fill();
      g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=2.5; g.stroke();
      g.fillStyle='rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-17,-15,7,4.5,-.7,0,TAU); g.fill();
    },
    petal(g){
      g.beginPath(); g.moveTo(0,38); g.bezierCurveTo(-34,14,-26,-26,-9,-37); g.lineTo(0,-27); g.lineTo(9,-37); g.bezierCurveTo(26,-26,34,14,0,38); g.closePath();
      g.fillStyle=linear(g,-37,38,'#fff0f5','#ffb3cb','#ee7fa4'); g.fill();
      g.strokeStyle='rgba(214,92,134,.45)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(0,32); g.lineTo(0,-14); g.stroke();
    },
    spark(g,rgb){
      g.fillStyle=radial(g,30,[[0,`rgba(${rgb},.55)`],[1,`rgba(${rgb},0)`]]); g.fillRect(-S/2,-S/2,S,S);
      star(g,46,6); g.fillStyle=`rgba(${rgb},1)`; g.fill(); star(g,24,5); g.fillStyle='#fff'; g.fill();
    },
    drop(g){
      g.beginPath(); g.moveTo(0,-42); g.bezierCurveTo(9,-14,24,0,22,18); g.bezierCurveTo(20,42,-20,42,-22,18); g.bezierCurveTo(-24,0,-9,-14,0,-42); g.closePath();
      g.fillStyle=linear(g,-42,38,'#d9f1ff','#6fbdf5','#2a7fd6'); g.fill();
      g.fillStyle='rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-9,16,4,9,.25,0,TAU); g.fill();
    },
    // The four-cornered vein of an angry face.
    anger(g){
      const bow=()=>{ for(let i=0;i<4;i++){ g.save(); g.rotate(i*Math.PI/2); g.beginPath(); g.moveTo(9,-37); g.quadraticCurveTo(10,-10,37,-9); g.stroke(); g.restore(); } };
      g.strokeStyle='#5c0000'; g.lineWidth=17; bow(); g.strokeStyle='#ff3322'; g.lineWidth=10; bow();
    },
    bolt(g){
      g.beginPath(); [[10,-44],[-22,6],[-3,6],[-12,44],[22,-10],[3,-10]].forEach(p=>g.lineTo(...p)); g.closePath();
      g.strokeStyle='rgba(60,40,140,.8)'; g.lineWidth=7; g.stroke(); g.fillStyle=linear(g,-44,44,'#fffbd0','#ffd83a'); g.fill();
    },
    smoke(g,rgb){ [[-15,8,30],[15,10,30],[0,-10,34],[0,6,36]].forEach(([x,y,r])=>{ g.save(); g.translate(x,y); g.fillStyle=radial(g,r,[[0,`rgba(${rgb},.5)`],[1,`rgba(${rgb},0)`]]); g.fillRect(-r,-r,r*2,r*2); g.restore(); }); },
    text(g,s,fill,edge){
      g.font=`900 ${s.length>1?52:72}px 'Noto Serif JP','Yu Mincho',serif`; g.textAlign='center'; g.textBaseline='middle';
      g.strokeStyle=edge; g.lineWidth=11; g.strokeText(s,0,4); g.fillStyle=fill; g.fillText(s,0,4);
    },
    dot(g,c){ g.beginPath(); g.arc(0,0,30,0,TAU); g.fillStyle=c; g.fill(); },
  };

  // ── The hand's outline ──
  // tiles: [[{x,y}, …], …]. on(): a spot on the upper edge of some tile; side():
  // a spot beside either end; rim(): a spot on the outline of the whole hand,
  // with the direction out of it.
  // flat: whether the hand lies across the screen (mine, the across player's).
  function outline(tiles,flat){
    const all=tiles.flat(), cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
    const pts=[...all].sort((a,b)=>a.x-b.x||a.y-b.y), half=ps=>{ const h=[]; for(const p of ps){ while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0) h.pop(); h.push(p); } h.pop(); return h; };
    const hull=[...half(pts),...half(pts.reverse())];
    const box=tiles.map(t=>({l:Math.min(...t.map(p=>p.x)),r:Math.max(...t.map(p=>p.x)),t:Math.min(...t.map(p=>p.y)),b:Math.max(...t.map(p=>p.y))}));
    const l=Math.min(...box.map(b=>b.l)), r=Math.max(...box.map(b=>b.r)), t=Math.min(...box.map(b=>b.t)), b=Math.max(...box.map(b=>b.b));
    const u=box.reduce((s,q)=>s+q.b-q.t,0)/box.length, sum=[0]; hull.forEach((p,i)=>{ const q=hull[(i+1)%hull.length]; sum.push(sum[i]+Math.hypot(q.x-p.x,q.y-p.y)); });
    const row=[...box].sort((a,b)=>flat?a.l+a.r-b.l-b.r:a.t+a.b-b.t-b.b);
    return {tiles,hull,box,l,r,t,b,u,flat,cx:(l+r)/2,cy:(t+b)/2,length:Math.max(3,Math.hypot(r-l,b-t)/u),
      on(){ const q=pick(box); return {x:rnd(q.l,q.r),y:q.t}; },
      // The middle of the hand, k 0→1 along it (t: its upper edge there).
      along(k){ const p=row[0], q=row.at(-1), mid=n=>p[n]+(q[n]-p[n])*k; return {x:(mid('l')+mid('r'))/2,y:(mid('t')+mid('b'))/2,t:mid('t')}; },
      side(){ const q=pick(flat?[{x:l,s:-1},{x:r,s:1}]:box.flatMap(o=>[{x:o.l,s:-1,o},{x:o.r,s:1,o}])); return {x:q.x,y:q.o?rnd(q.o.t,q.o.b):rnd(t,b),s:q.s}; },
      around:sum.at(-1),
      rim(at=rnd(sum.at(-1))){
        let i=0; while(i<hull.length-1&&sum[i+1]<at) i++;
        const p=hull[i], q=hull[(i+1)%hull.length], d=sum[i+1]-sum[i]||1, k=(at-sum[i])/d;
        return {x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,nx:(q.y-p.y)/d,ny:-(q.x-p.x)/d};
      }};
  }

  // ── The effects ──
  // glow: the light around the hand. rate: pieces a second for every tile height
  // the hand is long. burst: how many at once at the start. make(o,k): one piece
  // (o the outline, k 0→1 through the effect). A piece starts at x,y (px) and
  // moves by vx,vy and gravity g (u); in,out: how much of its life it fades for.
  // sign: a shape that says which reaction it was; players who asked for less
  // motion get a row of it along the hand, standing still. word: spelled out
  // along the hand instead, its letters moving as hop(t,i) says (y in u, turn,
  // size). shafts: light falling on the hand from above.
  const gold='255,205,90';
  const FX={
    '🔥':{sign:'text 炎 #ffb03a #6b1500',glow:'255,95,15',pulse:9,rate:30,make(o){
      const c=Math.random();
      if(c<.06){ const p=o.on(); return {...p,img:'glow 255,190,80',add:1,size:rnd(.08,.15),vx:rnd(-.5,.5),vy:rnd(-1.9,-1.1),wave:rnd(.1,.3),life:rnd(.8,1.5)}; }
      const s=Math.random()<.2, p=s?o.side():o.on(), x=p.x+(s?p.s*.08*o.u:0), y=p.y+(s?0:.08*o.u);
      // The body of the fire, then the tongues licking up out of it.
      if(c<.45) return {x,y,img:'glow '+pick(['255,60,5','255,95,10','255,130,20']),add:1,size:rnd(.7,1),end:.15,vx:rnd(-.1,.1),vy:-rnd(.6,1.1),life:rnd(.4,.7),in:.2,out:.6,alpha:.6};
      const big=rnd(.6,1.3); return {x,y,img:'flame '+pick(['255,80,10','255,110,20','255,150,40','255,215,100']),add:1,size:big*.95,end:.1,tall:rnd(1.7,2.3),lick:1,
        vx:rnd(-.1,.1),vy:-rnd(.8,1.5)*big,wave:rnd(.03,.1),life:rnd(.4,.8),in:.15,out:.5}; }},
    '❤️':{sign:'heart #ff7d8f #d8123f',glow:'255,80,130',pulse:3,rate:2.2,burst:9,make(o){ const p=Math.random()<.3?o.side():o.on();
      return {...p,img:pick(['heart #ff9dbb #f0285f','heart #ffb6d2 #ff5a92','heart #ff7d8f #d8123f']),size:rnd(.24,.52),vx:rnd(-.12,.12),vy:rnd(-.85,-.45),wave:rnd(.12,.28),beat:1,tilt:rnd(-.3,.3),life:rnd(1.4,2.1),in:.12,out:.35}; }},
    '😂':{sign:'text 笑 #ffe48a #5a3600',glow:'255,215,90',pulse:7,rate:2,burst:8,make(o){
      if(Math.random()<.45){ const p=o.on(); return {...p,img:'text 笑 #ffe48a #5a3600',size:rnd(.42,.66),vx:rnd(-.5,.5),vy:rnd(-1.9,-1.3),g:1.7,shake:.16,life:rnd(1.1,1.5),in:.08,out:.3}; }
      const p=o.on(), s=Math.random()<.5?-1:1; return {...p,img:'drop',size:rnd(.22,.36),vx:s*rnd(.5,1.3),vy:rnd(-1.8,-1.1),g:3.4,aim:1,life:rnd(.8,1.1),in:.05,out:.25}; }},
    '😢':{sign:'drop',glow:'70,140,230',pulse:1.6,rate:6.5,make(o){ const p=o.on();
      if(Math.random()<.22) return {x:p.x,y:rnd(o.t,o.b),ring:'190,230,255',size:.1,end:.8,flat:.4,life:.6,in:.05,out:.7};
      const high=rnd(1.1,1.7); return {x:rnd(o.l-.4*o.u,o.r+.4*o.u),y:p.y-high*o.u,img:'drop',size:rnd(.22,.38),tall:1.3,vy:rnd(.9,1.3),g:2.2,life:rnd(.65,.9),in:.2,out:.25}; }},
    '😠':{sign:'anger',glow:'235,30,20',pulse:11,rate:3,burst:5,make(o){
      if(Math.random()<.4){ const p=o.on(); return {x:p.x,y:p.y-rnd(.1,.55)*o.u,img:'anger',size:.2,end:rnd(.42,.62),pop:1,shake:.12,life:rnd(.6,.95),in:.08,out:.25}; }
      const p=o.side(); return {...p,img:'smoke 255,235,225',size:.4,end:1.1,vx:p.s*rnd(.6,1.2),vy:rnd(-.9,-.4),life:rnd(.7,1.1),in:.1,out:.7,alpha:.75}; }},
    '😱':{sign:'bolt',glow:'110,80,220',pulse:14,rate:6,burst:6,make(o){
      if(Math.random()<.3){ const p=o.rim(); return {x:p.x+p.nx*.3*o.u,y:p.y+p.ny*.3*o.u,img:'bolt',size:rnd(.55,.9),turn:rnd(-.5,.5),flash:1,life:rnd(.3,.55),in:.05,out:.3}; }
      // The gloom falling on a shocked face: thin dark lines from above.
      const p=o.on(); return {x:p.x,y:p.y-rnd(.75,1)*o.u,line:'150,135,255',size:rnd(.7,1.15),vy:.25,life:rnd(.6,1),in:.15,out:.5}; }},
    '😊':{sign:'petal',glow:'255,150,190',pulse:1.4,rate:4,burst:12,make(o){
      return {x:rnd(o.l-.5*o.u,o.r+.3*o.u),y:rnd(o.t-1.3*o.u,o.b-.4*o.u),img:'petal',size:rnd(.26,.46),vx:rnd(.1,.45),vy:rnd(.2,.5),wave:rnd(.15,.3),spin:rnd(-1.6,1.6),turn:rnd(TAU),flip:rnd(2,4),life:rnd(1.5,2.3),in:.2,out:.35}; }},
    '🤯':{sign:'spark 255,170,60',glow:'255,150,50',pulse:6,rate:3,burst:44,shock:'255,190,110',make(o,k){ const p=o.rim();
      if(k>0&&Math.random()<.6) return {...p,img:'smoke 200,170,160',size:.35,end:1.05,vx:p.nx*.3,vy:-rnd(.4,.9),life:rnd(.9,1.4),in:.15,out:.65,alpha:.6};
      const v=rnd(1.4,3.4); return {...p,img:pick(['spark 255,170,60','spark 255,110,50','glow 255,220,130','spark 255,235,150']),add:1,size:rnd(.3,.75),end:.05,vx:p.nx*v+rnd(-.5,.5),vy:p.ny*v-.5,g:1.8,drag:1.6,life:rnd(.7,1.2),out:.5}; }},
    '😏':{sign:'spark 205,160,255',glow:'170,110,255',pulse:2.2,rate:2.4,sweep:1,make(o){ const p=Math.random()<.5?o.on():o.rim();
      return {x:p.x,y:p.y-rnd(0,.35)*o.u,img:pick(['spark 205,160,255','spark 255,225,150']),add:1,size:rnd(.28,.62),twinkle:1,turn:rnd(-.2,.2),vy:-.08,life:rnd(.5,1)}; }},
    // N-I-C-E-! hopping up letter by letter, with streaks of light shooting up.
    '👍':{word:'NICE!',ink:'#c9ffd9 #06391e',hop(t,i){ const j=Math.max(0,Math.sin(t*5.6-i*.7)); return {y:-.38*j,turn:-.07*j,size:1+.1*j}; },
      glow:'60,220,130',pulse:3,rate:3,burst:8,make(o){ const p=o.on();
        if(Math.random()<.4) return {...p,img:'spark 150,255,190',add:1,size:rnd(.22,.42),twinkle:1,vy:-.6,life:rnd(.6,1)};
        return {...p,img:'glow 90,255,160',add:1,size:rnd(.1,.16),tall:rnd(5,9),vy:-rnd(1.4,2.4),life:rnd(.5,.8),in:.2,out:.6}; }},
    '🏆':{sign:'text 勝 #ffe48a #5a3600',glow:gold,pulse:2,rate:5,burst:26,rays:gold,make(o,k){
      if(Math.random()<.25){ const p=o.rim(); return {...p,img:'spark '+gold,add:1,size:rnd(.25,.5),twinkle:1,life:rnd(.5,.9)}; }
      const p=o.on(); return {...p,paper:pick(['#ffd75e','#fff0b0','#e8a820','#ff6a5e','#5ec8ff','#8fe388']),size:rnd(.12,.2),vx:rnd(-.9,.9),vy:k?rnd(-1.9,-1.2):rnd(-2.9,-1.6),g:2.1,drag:1.1,wave:rnd(.05,.2),spin:rnd(-5,5),turn:rnd(TAU),flip:rnd(6,12),life:rnd(1.3,2),out:.25}; }},
    // A prayer: light falls on the hand from above, and 祈 rises through it.
    '🙏':{sign:'text 祈 #fff0b8 #6a4300',shafts:'255,228,150',
      glow:'255,215,130',pulse:1.2,rate:1.7,burst:2,make(o,k){
        if(!k||Math.random()<.28){   // each well away from the last one
          const k=o.next=((o.next??Math.random())+.382)%1, p=o.along(k); return {x:o.mine?o.from+(o.to-o.from)*(.06+.88*k):p.x,y:o.mine?p.t-.35*o.u:p.y+.3*o.u,img:'text 祈 #fff0b8 #6a4300',size:o.mine?.85:1.05,vy:-rnd(.3,.42),wave:.05,life:rnd(1.6,2.1),in:.2,out:.45}; }
        const p=o.rim(); return {...p,img:pick(['glow 255,235,170','glow 255,210,120','spark 255,240,190']),add:1,size:rnd(.18,.4),twinkle:1,vy:rnd(-.6,-.25),wave:rnd(.08,.2),life:rnd(1,1.7)}; }},
  };
  const RUN=2.6;   // how long an effect keeps adding pieces

  // host: the element the canvas goes in. shapes(id): the tile outlines of the
  // hand at 'b', 'r', 't' or 'l', in viewport pixels; keep(): outlines that must
  // stay in full view (my own tiles), cut out of every effect. plate(): where my
  // nameplate is, which would hide what stands behind it.
  function create({host,shapes,keep,plate}){
    const canvas=document.createElement('canvas'), g=canvas.getContext('2d'); canvas.className='hand-fx'; canvas.setAttribute('aria-hidden','true');
    const calm=matchMedia('(prefers-reduced-motion:reduce)'), live=new Map(); let raf=0, last=0, rect=null, zoom=1;
    // Drawn before its font was there, the lettering would stay in the fallback.
    document.fonts?.load("900 52px 'Noto Serif JP'",'笑祈炎勝NICE!').then(()=>{ for(const n of [...cache.keys()]) if(n.startsWith('text')) cache.delete(n); }).catch(()=>{});
    const local=ts=>ts.map(t=>t.map(p=>({x:p.x-rect.left,y:p.y-rect.top})));
    const path=pts=>{ pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); };

    function light(o,rgb,a){   // soft light around the outline, from many wide strokes
      g.lineJoin='round'; g.beginPath(); path(o.hull);
      for(let i=16;i>0;i--){ g.lineWidth=(i/16)**1.5*1.5*o.u; g.strokeStyle=`rgba(${rgb},${.05*a})`; g.stroke(); }
    }
    function rays(o,rgb,a,t){   // beams standing out from the outline, slowly going round it
      const n=Math.round(o.around/o.u*1.3), step=o.around/n;
      for(let i=0;i<n;i++){
        const p=o.rim((i*step+t*.35*o.u)%o.around), L=(i%2?.8:1.25)*(.85+.15*Math.sin(t*3+i*1.7))*o.u, w=.1*o.u, x=p.x+p.nx*L, y=p.y+p.ny*L;
        const q=g.createLinearGradient(p.x,p.y,x,y); q.addColorStop(0,`rgba(${rgb},${.5*a})`); q.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=q;
        g.beginPath(); path([{x:p.x-p.ny*w,y:p.y+p.nx*w},{x:p.x+p.ny*w,y:p.y-p.nx*w},{x:x+p.ny*w*2.4,y:y-p.nx*w*2.4},{x:x-p.ny*w*2.4,y:y+p.nx*w*2.4}]); g.fill();
      }
    }
    // The row of signs or letters: standing behind my hand, clear of my nameplate,
    // and on the backs of the others'.
    function signs(o,fx,mine,a,t,still){
      const size=Math.max((mine?1.05:1.25)*o.u,rect.height*.05), long=Math.hypot(o.r-o.l,o.b-o.t), n=fx.word?fx.word.length:Math.max(1,Math.min(9,Math.round(long/(size*1.45))));
      let from=o.along(0), to=o.along(1);
      if(mine){ from={x:o.from,y:from.t-size*.56}; to={x:o.to,y:to.t-size*.56}; }
      // Room for every letter, however short the hand has become; and a word stays together on a long one.
      const w=Math.hypot(to.x-from.x,to.y-from.y), need=fx.word?Math.min(Math.max(w,n*size*.8),n*size*1.35):w, ux=w>1?(to.x-from.x)/w:o.flat?1:0, uy=w>1?(to.y-from.y)/w:o.flat?0:1;
      const start=mine&&need>w?0:(w-need)/2, x0=from.x+ux*start, y0=from.y+uy*start;
      // …and on the screen.
      const inside=(a,b,max)=>{ const lo=Math.min(a,b)-size*.5, hi=Math.max(a,b)+size*.5; return lo<0?-lo:hi>max?max-hi:0; }, dx=inside(x0,x0+ux*need,rect.width), dy=o.flat?0:inside(y0,y0+uy*need,rect.height);
      g.globalCompositeOperation='source-over';
      for(let i=0;i<n;i++){
        const s=still?1:Math.min(1,Math.max(0,(t-i*.09)/.3)); if(!s) continue;
        const d=need*(i+.5)/n, m=still||!fx.hop?{}:fx.hop(t,i), z=size*(m.size||1)*(s+Math.sin(s*Math.PI)*.35);   // pops in, a little too big at first
        g.globalAlpha=a*s; g.save(); g.translate(x0+dx+ux*d,y0+dy+uy*d+(m.y||0)*o.u); if(m.turn) g.rotate(m.turn); g.drawImage(sprite(fx.word?`text ${fx.word[i]} ${fx.ink}`:fx.sign),-z/2,-z/2,z,z); g.restore();
      }
    }
    function shafts(o,rgb,a,t,mine){
      const n=Math.max(2,Math.round(o.length/2.4)), H=(mine?3.4:2.8)*o.u, w=(mine?.42:.34)*o.u;
      for(let i=0;i<n;i++){
        const p=o.along((i+.5)/n), foot=mine?o.b:p.y+.8*o.u, top=foot-H, lean=(.5+.25*Math.sin(t*.9+i))*o.u, b=a*Math.min(1,Math.max(0,(t-i*.06)/.5))*(.7+.3*Math.sin(t*1.7+i*2.1));
        const q=g.createLinearGradient(0,top,0,foot); q.addColorStop(0,`rgba(${rgb},0)`); q.addColorStop(.6,`rgba(${rgb},${.4*b})`); q.addColorStop(mine?1:.8,`rgba(${rgb},${.42*b})`); if(!mine) q.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=q;
        for(const k of [1,.5]){ g.beginPath(); path([{x:p.x+lean-w*k*.45,y:top},{x:p.x+lean+w*k*.45,y:top},{x:p.x+w*k*1.5,y:foot},{x:p.x-w*k*1.5,y:foot}]); g.fill(); }
      }
    }
    function piece(p,o,dt){
      p.t+=dt; const k=p.t/p.life; if(k>=1) return false;
      const u=o.u; p.vy+=(p.g||0)*dt; if(p.drag){ const d=Math.exp(-p.drag*dt); p.vx*=d; p.vy*=d; }
      p.x+=p.vx*u*dt; p.y+=p.vy*u*dt; p.turn+=(p.spin||0)*dt;
      let a=Math.min(1,k/(p.in||.1),(1-k)/(p.out||.4))*(p.alpha||1), size=(p.end===undefined?p.size:p.size+(p.end-p.size)*(p.pop?Math.min(1,k*4):k))*u;
      if(p.twinkle){ const s=Math.sin(k*Math.PI); a=s; size*=.4+.6*s; }
      if(p.flash) a*=Math.sin(p.t*70)>-.3?1:.25;
      if(p.lick) p.tall*=1+Math.sin(p.t*28+p.seed)*.025;
      if(p.beat) size*=1+.09*Math.sin(p.t*9+p.seed);
      const x=p.x+(p.wave||0)*u*Math.sin(p.t*4+p.seed)+(p.shake||0)*u*.4*Math.sin(p.t*45+p.seed), y=p.y;
      g.globalAlpha=Math.max(0,a); g.globalCompositeOperation=p.add?'lighter':'source-over';
      if(p.ring){ g.strokeStyle=`rgba(${p.ring},1)`; g.lineWidth=Math.max(1,.035*u); g.beginPath(); g.ellipse(x,y,size/2,size/2*p.flat,0,0,TAU); g.stroke(); return true; }
      if(p.line){ const q=g.createLinearGradient(0,y,0,y+size); q.addColorStop(0,`rgba(${p.line},.95)`); q.addColorStop(1,`rgba(${p.line},0)`); g.fillStyle=q; g.fillRect(x,y,Math.max(1.5,.045*u),size); return true; }
      const turn=(p.aim?Math.atan2(p.vx,-p.vy)+Math.PI:p.turn)+(p.tilt||0)+(p.shake?Math.sin(p.t*30+p.seed)*.2:0);
      g.save(); g.translate(x,y); if(turn) g.rotate(turn); if(p.flip) g.scale(Math.cos(p.t*p.flip+p.seed)*.8+.2,1);
      if(p.paper){ g.fillStyle=p.paper; g.fillRect(-size/2,-size*.8,size,size*1.6); }
      else{ const h=size*(p.tall||1); g.drawImage(sprite(p.img),-size/2,-h/2,size,h); }
      g.restore(); return true;
    }
    function add(e,o,k){ if(e.bits.length<240) e.bits.push({vx:0,vy:0,turn:0,seed:rnd(TAU),t:0,...e.fx.make(o,k)}); }

    function frame(now){
      raf=0; const dt=Math.min(.05,(now-last)/1000||0); last=now;
      rect=canvas.getBoundingClientRect(); if(!rect.width){ clear(); return; }
      const k=Math.min(devicePixelRatio||1,Math.sqrt(MAX_PIXELS/(rect.width*rect.height))), w=Math.round(rect.width*k), h=Math.round(rect.height*k);
      if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; } zoom=k;
      g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,w,h); g.setTransform(zoom,0,0,zoom,0,0);
      for(const [id,e] of live){
        const ts=local(shapes(id)); if(ts.length){
          const o=outline(ts,id==='b'||id==='t'), next=e.o?.next; e.o=Object.assign(o,{mine:id==='b',next,from:o.l,to:o.r});
          // What stands behind my hand starts clear of my nameplate.
          const np=o.mine&&plate?.(); if(np&&np.bottom-rect.top>o.t-1.1*o.u&&np.left-rect.left<o.r){ o.from=Math.max(o.l,np.right-rect.left); o.to=Math.max(o.r,o.from+3*o.u); }
        }
        if(!e.o){ live.delete(id); continue; }
        const o=e.o, first=!e.t; e.t+=dt||.001; const {fx,t}=e, a=Math.min(1,t/.25,(RUN+.7-t)/.9);
        if(a>0){
          g.globalAlpha=1; g.globalCompositeOperation='lighter';
          if(fx.rays&&!calm.matches) rays(o,fx.rays,a,t);
          if(fx.shafts&&!calm.matches) shafts(o,fx.shafts,a,t,id==='b');
          light(o,fx.glow,a*(calm.matches?1:.82+.18*Math.sin(t*fx.pulse*2)));
        }
        if(!calm.matches){
          if(first) for(let i=0;i<(fx.burst||0);i++) add(e,o,0);
          if(fx.shock&&t<.7){ const s=t/.7; g.globalAlpha=1-s; g.globalCompositeOperation='lighter'; g.strokeStyle=`rgba(${fx.shock},1)`; g.lineWidth=.16*o.u*(1-s)+1; g.beginPath(); g.ellipse(o.cx,o.cy,(o.r-o.l)/2+s*2.2*o.u,(o.b-o.t)/2+s*1.6*o.u,0,0,TAU); g.stroke(); }
          if(t<RUN){ e.due+=fx.rate*o.length*dt; while(e.due>=1){ e.due--; add(e,o,t/RUN); } }
          e.bits=e.bits.filter(p=>piece(p,o,dt));
          if(fx.sweep&&t<RUN){   // a glint running along the hand, over the backs or behind mine
            const s=(t%1.3)/.8; if(s<1){ const x=o.l+(o.r-o.l)*s, y=o.flat?o.cy:o.t+(o.b-o.t)*s; g.globalAlpha=Math.sin(s*Math.PI); g.globalCompositeOperation='lighter'; const z=2.6*o.u; g.drawImage(sprite('glow 215,180,255'),x-z/2,y-z/2,z,z); }
          }
        }
        if(a>0&&(calm.matches||fx.word)) signs(o,fx,id==='b',Math.min(1,a*1.4),t,calm.matches);
        if(t>RUN+.7&&!e.bits.length) live.delete(id);
      }
      const mine=local(keep());
      g.globalAlpha=1; g.globalCompositeOperation='destination-out'; g.fillStyle='#000';
      for(const t of mine){ g.beginPath(); path(t); g.fill(); }
      if(live.size) raf=requestAnimationFrame(frame); else clear();
    }
    function clear(){ live.clear(); if(raf) cancelAnimationFrame(raf); raf=0; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,canvas.width,canvas.height); canvas.remove(); }
    return {
      // Starts over if that player's last effect is still going.
      play(id,emoji){
        const fx=FX[emoji]; if(!fx) return;
        if(!canvas.isConnected) host().appendChild(canvas);
        live.set(id,{fx,t:0,due:0,bits:[],o:null});
        if(!raf){ last=performance.now(); raf=requestAnimationFrame(frame); }
      },
      clear,
    };
  }
  window.HandFx={create,emoji:Object.keys(FX)};
})();
