// Every build in the arcade. Each one gets a box to live in and returns a cleanup function.
window.BUILDS = {};
(function(){
const C = { night:"#1f1830", room:"#2b2140", panel:"#382a52", line:"#4a3a68", ink:"#f4eefa", mute:"#b9abcf", lamp:"#ffb07c", mint:"#7fe0c2", red:"#ff6f86" };
const best = (k, v) => { try { const o = +localStorage.getItem("vc_best_"+k) || 0; if (v != null && v > o) { localStorage.setItem("vc_best_"+k, v); return v; } return o; } catch(e) { return v || 0; } };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s||"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const xShare = t => `https://x.com/intent/tweet?text=${encodeURIComponent(t)}`;
const site = () => (window.VIBE && window.VIBE.SITE) ? "https://" + window.VIBE.SITE : location.origin + location.pathname;

function canvasBox(box){
  const wrap = el("div","gwrap"); const cv = el("canvas","gcv"); wrap.appendChild(cv); box.appendChild(wrap);
  const ctx = cv.getContext("2d");
  const W = 360, H = 480; const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  return { cv, ctx, W, H };
}
function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function text(ctx, s, x, y, size, color, align, weight){ ctx.fillStyle = color; ctx.font = `${weight||800} ${size}px "Baloo 2", system-ui, sans-serif`; ctx.textAlign = align||"center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); }

/* ---------------- Bug Dodger ---------------- */
BUILDS.bugs = function(box){
  const { cv, ctx, W, H } = canvasBox(box);
  let st, raf, last = 0, keys = {}, pointerX = null;
  function reset(){ st = { mode:"ready", x:W/2, t:0, score:0, lives:3, bugs:[], cups:[], spawn:0, cupSpawn:2, hit:0 }; }
  reset();
  const lvl = () => 1 + Math.floor(st.t/10);
  function drawBug(b){
    ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(Math.sin(b.t*8)*.15);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    for (const s of [-1,1]) for (const k of [-6,0,6]) { ctx.beginPath(); ctx.moveTo(s*7,k); ctx.lineTo(s*14,k+Math.sin(b.t*20+k)*3); ctx.stroke(); }
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.ellipse(0,0,9,12,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = C.night; ctx.beginPath(); ctx.ellipse(0,-10,6,5,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = C.night; ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(0,11); ctx.stroke();
    ctx.restore();
  }
  function drawCup(c){
    ctx.save(); ctx.translate(c.x,c.y);
    ctx.fillStyle = C.lamp; roundRect(ctx,-10,-9,20,20,4); ctx.fill();
    ctx.strokeStyle = C.lamp; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(11,1,5,-Math.PI/2,Math.PI/2); ctx.stroke();
    ctx.strokeStyle = "rgba(244,238,250,.6)"; ctx.lineWidth = 2;
    for (const dx of [-4,3]) { ctx.beginPath(); ctx.moveTo(dx,-13); ctx.quadraticCurveTo(dx+4,-18,dx,-23); ctx.stroke(); }
    ctx.restore();
  }
  function drawPlayer(){
    const x = st.x, y = H-46, blink = st.hit > 0 && Math.floor(st.hit*12)%2;
    if (blink) return;
    ctx.fillStyle = C.panel; roundRect(ctx,x-30,y-20,60,38,6); ctx.fill();
    ctx.fillStyle = C.mint; roundRect(ctx,x-25,y-15,50,28,4); ctx.fill();
    ctx.fillStyle = C.night; ctx.font = `700 11px "JetBrains Mono", monospace`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("</>", x, y-1);
    ctx.fillStyle = C.line; roundRect(ctx,x-38,y+18,76,8,3); ctx.fill();
  }
  function frame(now){
    const dt = Math.min(.033, (now - (last||now))/1000); last = now;
    ctx.fillStyle = C.room; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle = "rgba(255,255,255,.04)"; for (let y=0;y<H;y+=24){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    if (st.mode === "play") {
      st.t += dt; st.hit = Math.max(0, st.hit - dt);
      const sp = 1 + (lvl()-1)*.35;
      if (keys.ArrowLeft || keys.a) st.x -= 300*dt; if (keys.ArrowRight || keys.d) st.x += 300*dt;
      if (pointerX != null) st.x += (pointerX - st.x) * Math.min(1, dt*14);
      st.x = Math.max(32, Math.min(W-32, st.x));
      st.spawn -= dt; if (st.spawn <= 0) { st.bugs.push({ x:20+Math.random()*(W-40), y:-20, v:(110+Math.random()*70)*sp, t:Math.random()*9, w:(Math.random()-.5)*60 }); st.spawn = Math.max(.18, .7 - lvl()*.07) * (.6+Math.random()*.8); }
      st.cupSpawn -= dt; if (st.cupSpawn <= 0) { st.cups.push({ x:20+Math.random()*(W-40), y:-20, v:120 }); st.cupSpawn = 2.5 + Math.random()*2.5; }
      for (const b of st.bugs) { b.y += b.v*dt; b.t += dt; b.x += Math.sin(b.t*2)*b.w*dt; }
      for (const c of st.cups) c.y += c.v*dt;
      const py = H-46;
      st.bugs = st.bugs.filter(b => {
        if (st.hit <= 0 && Math.abs(b.x-st.x) < 34 && Math.abs(b.y-py) < 26) { st.lives--; st.hit = 1.2; if (st.lives <= 0) { st.mode = "over"; st.best = best("bugs", Math.floor(st.score)); } return false; }
        return b.y < H+30;
      });
      st.cups = st.cups.filter(c => { if (Math.abs(c.x-st.x) < 36 && Math.abs(c.y-py) < 28) { st.score += 25; st.pop = { x:c.x, y:c.y, t:.8 }; return false; } return c.y < H+30; });
      st.score += dt*10;
    }
    st.cups.forEach(drawCup); st.bugs.forEach(drawBug); drawPlayer();
    if (st.pop && st.pop.t > 0) { st.pop.t -= dt; text(ctx,"+25 caffeine", st.pop.x, st.pop.y - (1-st.pop.t)*30, 15, C.lamp); }
    text(ctx, `${Math.floor(st.score)}`, 16, 24, 22, C.ink, "left");
    text(ctx, "♥".repeat(Math.max(0,st.lives)), W-16, 24, 20, C.red, "right");
    if (st.mode === "play") text(ctx, `level ${lvl()}`, W/2, 24, 14, C.mute, "center", 700);
    if (st.mode !== "play") {
      ctx.fillStyle = "rgba(31,24,48,.82)"; ctx.fillRect(0,0,W,H);
      if (st.mode === "ready") { text(ctx,"Bug Dodger",W/2,H/2-60,38,C.ink); text(ctx,"Dodge the bugs. Catch the coffee.",W/2,H/2-20,16,C.mute,"center",600); text(ctx,"Tap or press space to start",W/2,H/2+30,18,C.lamp); text(ctx,"Drag or use arrow keys to move",W/2,H/2+60,14,C.mute,"center",600); }
      else { text(ctx,"Shipped with bugs",W/2,H/2-60,32,C.ink); text(ctx,`Score ${Math.floor(st.score)}`,W/2,H/2-16,24,C.lamp); text(ctx,`Best ${st.best}`,W/2,H/2+16,16,C.mute,"center",600); text(ctx,"Tap to try again",W/2,H/2+60,18,C.mint); }
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (st.mode !== "play") { reset(); st.mode = "play"; } };
  const pos = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  const down = e => { e.preventDefault(); start(); pointerX = pos(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); };
  const move = e => { if (pointerX != null || e.pointerType === "mouse") pointerX = pos(e); };
  const up = () => { pointerX = null; };
  const kd = e => { if (e.key === " ") { e.preventDefault(); start(); } keys[e.key] = true; };
  const ku = e => { keys[e.key] = false; };
  cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
};

/* ---------------- Ship It (stacker) ---------------- */
BUILDS.ship = function(box){
  const { cv, ctx, W, H } = canvasBox(box);
  const FEATURES = ["login","dark mode","AI chat","payments","leaderboard","notifications","onboarding","referrals","airdrop","token gate","mobile app","web3 login","staking","DAO","metaverse","AI agent","another AI agent","rebrand"];
  const BH = 30; let st, raf, last = 0;
  function reset(){ st = { mode:"ready", stack:[{ x:W/2-90, w:180, name:"hello world" }], cur:null, dir:1, speed:140, cam:0, falling:[], perfect:0 }; next(); }
  function next(){ const top = st.stack[st.stack.length-1]; const n = st.stack.length; st.cur = { x: n%2 ? -top.w*.3 : W - top.w*.7, w: top.w, name: FEATURES[(n-1)%FEATURES.length] }; st.dir = n%2 ? 1 : -1; st.speed = 140 + n*9; }
  function drop(){
    const top = st.stack[st.stack.length-1], c = st.cur;
    const l = Math.max(top.x, c.x), r = Math.min(top.x+top.w, c.x+c.w);
    if (r - l <= 2) { st.falling.push({ ...c, y: yOf(st.stack.length), vy:0 }); st.mode = "over"; st.best = best("ship", st.stack.length-1); return; }
    if (Math.abs(c.x - top.x) < 4) { c.x = top.x; st.perfect = .7; }
    else {
      const cutL = c.x < l ? { x:c.x, w:l-c.x } : null, cutR = c.x+c.w > r ? { x:r, w:c.x+c.w-r } : null;
      for (const cut of [cutL,cutR]) if (cut) st.falling.push({ ...cut, name:"", y: yOf(st.stack.length), vy:0 });
      c.x = l; c.w = r - l;
    }
    st.stack.push({ x:c.x, w:c.w, name:c.name }); next();
  }
  const yOf = i => H - 60 - i*BH;
  const color = i => i === 0 ? C.line : [C.mint, C.lamp, "#c9a7ff", "#8fc8ff", "#ff9fb8"][i%5];
  function frame(now){
    const dt = Math.min(.033, (now - (last||now))/1000); last = now;
    ctx.fillStyle = C.room; ctx.fillRect(0,0,W,H);
    const target = Math.max(0, (st.stack.length - 9) * BH); st.cam += (target - st.cam) * Math.min(1, dt*6);
    ctx.save(); ctx.translate(0, st.cam);
    ctx.fillStyle = C.line; ctx.fillRect(0, yOf(0)+BH, W, 60);
    st.stack.forEach((b,i) => { ctx.fillStyle = color(i); roundRect(ctx,b.x,yOf(i),b.w,BH-3,5); ctx.fill(); if (b.w > 40) { ctx.fillStyle = i ? C.night : C.ink; ctx.font = `700 12px "JetBrains Mono", monospace`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(b.name, b.x+b.w/2, yOf(i)+BH/2-1); } });
    if (st.mode === "play" && st.cur) {
      const c = st.cur; c.x += st.dir * st.speed * dt;
      if (c.x > W - c.w*.7) st.dir = -1; if (c.x < -c.w*.3) st.dir = 1;
      const i = st.stack.length; ctx.fillStyle = color(i); roundRect(ctx,c.x,yOf(i),c.w,BH-3,5); ctx.fill();
      if (c.w > 40) { ctx.fillStyle = C.night; ctx.font = `700 12px "JetBrains Mono", monospace`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(c.name, c.x+c.w/2, yOf(i)+BH/2-1); }
    }
    for (const f of st.falling) { f.vy += 900*dt; f.y += f.vy*dt; ctx.fillStyle = "rgba(255,111,134,.85)"; roundRect(ctx,f.x,f.y,f.w,BH-3,5); ctx.fill(); }
    st.falling = st.falling.filter(f => f.y < H + st.cam + 100);
    ctx.restore();
    text(ctx, `${st.stack.length-1} features`, 16, 24, 20, C.ink, "left");
    if (st.perfect > 0) { st.perfect -= dt; text(ctx, "Perfect merge", W/2, 60, 20, C.mint); }
    if (st.mode !== "play") {
      ctx.fillStyle = "rgba(31,24,48,.84)"; ctx.fillRect(0,0,W,H);
      if (st.mode === "ready") { text(ctx,"Ship It",W/2,H/2-60,40,C.ink); text(ctx,"Stack features. Don't break prod.",W/2,H/2-20,16,C.mute,"center",600); text(ctx,"Tap or press space to drop",W/2,H/2+30,18,C.lamp); }
      else { const n = st.stack.length-1; text(ctx,"Broke in production",W/2,H/2-70,30,C.red); text(ctx,`at "${st.falling.length ? (st.cur && st.cur.name) : ""}"`,W/2,H/2-36,16,C.mute,"center",600); text(ctx,`${n} features shipped`,W/2,H/2+2,24,C.lamp); text(ctx,`Best ${st.best}`,W/2,H/2+32,16,C.mute,"center",600); text(ctx,"Tap to try again",W/2,H/2+74,18,C.mint); }
    }
    raf = requestAnimationFrame(frame);
  }
  const act = () => { if (st.mode === "ready") st.mode = "play"; else if (st.mode === "over") { reset(); st.mode = "play"; } else drop(); };
  const down = e => { e.preventDefault(); act(); };
  const kd = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); act(); } };
  cv.addEventListener("pointerdown", down); addEventListener("keydown", kd);
  reset(); raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener("keydown", kd); };
};

/* ---------------- Vibe Check ---------------- */
BUILDS.vibe = function(box){
  const VERDICTS = [
    [0, "Vibes not found. Have you tried turning yourself off and on again?"],
    [20, "Writes code by hand. On purpose. Concerning."],
    [40, "Still reading the docs. The AI already shipped it."],
    [55, "Mid vibes. Prompts start with 'please'."],
    [70, "Solid vibes. Has shipped at least one app nobody asked for."],
    [82, "Big vibes. Ships before they finish the sentence."],
    [92, "Elite vibes. The AI asks this person for prompts."]
  ];
  const ui = el("div","tool",
    `<label class="tlab" for="vh">Whose vibes are we checking?</label>
     <div class="trow"><span class="at">@</span><input id="vh" maxlength="15" placeholder="x handle" autocomplete="off" spellcheck="false"><button class="tbtn" id="vgo" type="button">Check</button></div>
     <div class="vout" id="vout" aria-live="polite"></div>`);
  box.appendChild(ui);
  const hash = s => { let h = 2166136261; for (const c of s.toLowerCase()) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function run(){
    const h = (ui.querySelector("#vh").value||"").replace(/^@+/,"").replace(/[^A-Za-z0-9_]/g,"").slice(0,15);
    const out = ui.querySelector("#vout");
    if (!h) { out.innerHTML = `<p class="tmsg">Type a handle first.</p>`; return; }
    const score = hash(h) % 101;
    const verdict = VERDICTS.filter(v => score >= v[0]).pop()[1];
    out.innerHTML = `<div class="vscore"><b>${score}</b><span>/100</span></div><div class="vbar"><i style="width:${score}%"></i></div><p class="vhandle">@${esc(h)}</p><p class="vverdict">${esc(verdict)}</p><a class="tbtn ghost" target="_blank" rel="noopener" href="${xShare(`@${h} got a ${score}/100 on the vibe check. ${verdict}\n\n${site()}`)}">Post it on X</a>`;
    const bar = out.querySelector(".vbar i"); bar.style.width = "0%"; requestAnimationFrame(()=>requestAnimationFrame(()=> bar.style.width = score + "%"));
  }
  ui.querySelector("#vgo").onclick = run;
  ui.querySelector("#vh").addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  setTimeout(()=>ui.querySelector("#vh").focus(), 50);
  return () => {};
};

/* ---------------- Weekend Idea Machine ---------------- */
BUILDS.idea = function(box){
  const A = ["Tinder","Uber","Spotify","Duolingo","LinkedIn","Strava","Airbnb","Google Maps","Notion","Shazam","Pokédex","Tamagotchi"];
  const B = ["for memecoins","for your cat","for gym bros","for people who reply 'gm'","for houseplants","for bad traders","for rugged devs","for your nan","for group chats","for dogs on X","for people who never sell","for exit liquidity"];
  const D = ["but it's run by an AI agent","but every button is a meme","that pays you in vibes","with a leaderboard nobody asked for","that roasts you daily","but it only works after midnight","with a token, obviously","that ships itself","but it's a Roblox game","that tells you when to sell (it's always now)"];
  const ui = el("div","tool",
    `<p class="tlab">Your weekend build is</p>
     <div class="idea" id="idea" aria-live="polite">Tap the button.</div>
     <div class="trow wrapgap"><button class="tbtn" id="igo" type="button">Give me an idea</button><a class="tbtn ghost hidden" id="ishare" target="_blank" rel="noopener" href="#">Post it on X</a></div>`);
  box.appendChild(ui);
  const pick = a => a[Math.floor(Math.random()*a.length)];
  ui.querySelector("#igo").onclick = () => {
    const s = `${pick(A)} ${pick(B)}, ${pick(D)}.`;
    const out = ui.querySelector("#idea"); out.textContent = s; out.classList.remove("pop"); void out.offsetWidth; out.classList.add("pop");
    const sh = ui.querySelector("#ishare"); sh.classList.remove("hidden");
    sh.href = xShare(`My weekend vibecoding project: ${s}\n\nGenerated by the Weekend Idea Machine on ${site()}`);
  };
  return () => {};
};
})();
