// ===================================================
//  ROMANTIC WEB APP — Definitive Version
//  12 Screens | Real Content | 3 Games | Voice | Music
// ===================================================
const screens = document.querySelectorAll('.screen');
let currentScreen = 0, isTransitioning = false;

// ============ URL PARSER ============
const URLParser = (() => {
  let n='',m='';
  function parse(){const p=new URLSearchParams(location.search);n=p.get('name')||'';m=p.get('msg')||''}
  return{parse,getName:()=>n,getMessage:()=>m,hasName:()=>n.trim().length>0,hasMessage:()=>m.trim().length>0};
})();

// ============ PERSONALIZATION ============
const Personalization = (() => {
  function apply(){
    URLParser.parse();
    const el=document.getElementById('display-name');
    if(el&&URLParser.hasName()) el.textContent=URLParser.getName()+' 💙';
    const wm=document.getElementById('personal-watermark');
    if(wm&&URLParser.hasName()){wm.textContent=`Made just for you, ${URLParser.getName()} 💙`;setTimeout(()=>wm.classList.add('visible'),2000)}
  }
  return{apply};
})();

// ============ NAVIGATION ============
function goToScreen(i){
  if(i<0||i>=screens.length||i===currentScreen||isTransitioning)return;
  isTransitioning=true;MusicController.tryAutoplay();
  const cur=screens[currentScreen],nxt=screens[i];
  cur.classList.remove('active');cur.classList.add('exiting');
  setTimeout(()=>{cur.classList.remove('exiting');nxt.classList.add('active');
    restartAnims(nxt);currentScreen=i;isTransitioning=false;onEnter(i)},400);
}
function nextScreen(){goToScreen(currentScreen+1)}
function restartAnims(s){
  s.querySelectorAll('.screen-title,.screen-subtitle,.btn:not(.btn-hidden),.message-container,.music-card,.gifts-row,.catch-area,.game-hud,.teddy-grid,.match-grid,.secret-card,.generator-card,.reward-letter .reward-line,.voice-card').forEach(el=>{el.style.animation='none';void el.offsetHeight;el.style.animation=''});
}
function onEnter(i){
  const id=screens[i].id;
  if(id==='screen-message')TypingEngine.start();
  if(id==='screen-music')MusicPlayer.onEnter();
  if(id==='screen-gifts')GiftSystem.init();
  if(id==='screen-catch')CatchGame.init();
  if(id==='screen-teddy')TeddyGame.init();
  if(id==='screen-memory-match')MemoryMatch.init();
  if(id==='screen-yesno')YesNoGame.init();
  if(id==='screen-reward')RewardScreen.init();
  if(id==='screen-secret')SecretUnlock.focus();
}

// ============ TYPING ENGINE (REAL CONTENT) ============
const TypingEngine = (() => {
  const realLines = [
    "Even if we're far from each other sometimes…",
    "I still feel you in every little thing I do.",
    "",
    "In the songs I listen to,",
    "in the silence at night,",
    "in the random moments when I just stop and think about you.",
    "",
    "You're not just someone I love…",
    "you're someone who feels like home to me 💙",
    "",
    "And no matter what happens,",
    "I'll always choose you.",
  ];
  const SP=45,PA=1200,DL=600;
  let done=false;

  function getLines(){
    if(URLParser.hasMessage()){const l=URLParser.getMessage().split(/\\n|\n/).filter(x=>x.trim());return l.length?l:[URLParser.getMessage()]}
    return realLines;
  }

  function start(){
    if(done)return;done=true;
    const o=document.getElementById('typing-output'),c=document.getElementById('typing-cursor');
    if(!o||!c)return;o.innerHTML='';c.style.display='inline-block';
    const lines=getLines();
    setTimeout(()=>typeLine(o,c,lines,0),DL);
  }

  function typeLine(cont,cur,lines,li){
    if(li>=lines.length){
      setTimeout(()=>{const b=document.getElementById('btn-after-typing');if(b)b.classList.add('show')},700);return;
    }
    // Empty line = just a line break + pause
    if(lines[li]===''){
      cont.appendChild(document.createElement('br'));
      setTimeout(()=>typeLine(cont,cur,lines,li+1),600);
      return;
    }
    const span=document.createElement('span');span.classList.add('typed-line');
    if(li>0)cont.appendChild(document.createElement('br'));
    cont.appendChild(span);cont.appendChild(cur);
    typeChar(span,lines[li],0,()=>setTimeout(()=>typeLine(cont,cur,lines,li+1),PA));
  }

  function typeChar(el,t,i,d){
    if(i>=t.length){d();return}
    el.textContent+=t[i];
    // Slight pause on punctuation for natural feel
    let delay = SP + Math.random()*20-10;
    if('.,…—'.includes(t[i])) delay += 120;
    setTimeout(()=>typeChar(el,t,i+1,d),delay);
  }
  return{start};
})();

// ============ MUSIC CONTROLLER (bg ambient) ============
const MusicController = (() => {
  let ctx,gain,playing=false,started=false;
  const tog=document.getElementById('sound-toggle');
  function create(){
    ctx=new(window.AudioContext||window.webkitAudioContext)();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
    [130.81,164.81,196,246.94,329.63].forEach((f,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;o.detune.value=(Math.random()-.5)*8;
      g.gain.value=.06-i*.008;o.connect(g);g.connect(gain);o.start();
      const l=ctx.createOscillator(),lg=ctx.createGain();l.type='sine';l.frequency.value=.15+i*.05;lg.gain.value=f*.003;
      l.connect(lg);lg.connect(o.frequency);l.start()});
    const bs=ctx.sampleRate*2,nb=ctx.createBuffer(1,bs,ctx.sampleRate),d=nb.getChannelData(0);
    for(let i=0;i<bs;i++)d[i]=(Math.random()*2-1)*.008;
    const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;
    const nf=ctx.createBiquadFilter();nf.type='lowpass';nf.frequency.value=800;ns.connect(nf);nf.connect(gain);ns.start()}
  function fi(t=3){if(!gain)return;gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(gain.gain.value,ctx.currentTime);gain.gain.linearRampToValueAtTime(.7,ctx.currentTime+t)}
  function fo(t=1.5){if(!gain)return;gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(gain.gain.value,ctx.currentTime);gain.gain.linearRampToValueAtTime(0,ctx.currentTime+t)}
  function toggle(){if(!started){create();started=true}if(ctx?.state==='suspended')ctx.resume();
    if(playing){fo();playing=false;if(tog)tog.textContent='🔇'}else{fi();playing=true;if(tog)tog.textContent='🔊'}}
  function tryAutoplay(){if(started)return;create();started=true;if(ctx?.state==='suspended')ctx.resume();fi(4);playing=true;if(tog)tog.textContent='🔊'}
  if(tog)tog.addEventListener('click',e=>{e.stopPropagation();toggle()});
  return{tryAutoplay,toggle};
})();

// ============ MUSIC PLAYER (screen — real MP3) ============
const MusicPlayer = (() => {
  // Place your MP3 file in the same folder as index.html and name it "song.mp3"
  const audio = new Audio('song.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  let playing = false, iv = null;

  function fmt(sec) {
    if (!sec || !isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function onEnter() { setTimeout(() => { if (!playing) toggle(); }, 1000); }

  function toggle() {
    const btn = document.getElementById('music-play-btn');
    const disc = document.getElementById('music-disc');
    if (playing) {
      playing = false; audio.pause();
      if (btn) btn.textContent = '▶';
      if (disc) disc.classList.remove('spinning');
      clearInterval(iv);
    } else {
      playing = true; audio.play().catch(() => {});
      if (btn) btn.textContent = '⏸';
      if (disc) disc.classList.add('spinning');
      iv = setInterval(tick, 400);
    }
  }

  function tick() {
    const fill = document.getElementById('music-progress-fill');
    const cur = document.getElementById('music-time-current');
    const tot = document.getElementById('music-time-total');
    if (!audio.duration) return;
    if (fill) fill.style.width = (audio.currentTime / audio.duration * 100) + '%';
    if (cur) cur.textContent = fmt(audio.currentTime);
    if (tot) tot.textContent = fmt(audio.duration);
  }

  // Reset when song ends (if not looping)
  audio.addEventListener('ended', () => {
    playing = false; clearInterval(iv);
    const btn = document.getElementById('music-play-btn');
    const disc = document.getElementById('music-disc');
    if (btn) btn.textContent = '▶';
    if (disc) disc.classList.remove('spinning');
  });

  return { toggle, onEnter };
})();

// ============ VOICE MESSAGE ============
const VoiceMessage = (() => {
  // Will use a local file `voice.mp3` when available
  // For now: simulates playback with progress animation
  let playing=false,progress=0,iv=null;const DUR=30;
  function toggle(){
    const b=document.getElementById('voice-play-btn');
    if(playing){playing=false;if(b)b.textContent='▶';clearInterval(iv)}
    else{playing=true;if(b)b.textContent='⏸';iv=setInterval(()=>{
      progress++;if(progress>=DUR){clearInterval(iv);playing=false;if(b)b.textContent='▶';progress=0}
      const f=document.getElementById('voice-progress-fill');if(f)f.style.width=(progress/DUR*100)+'%'
    },1000)}}
  return{toggle};
})();

// ============ SFX ============
const SFX = (() => {
  let ctx;
  function gc(){if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}
  function p(f,d,t='sine',v=.12){const c=gc(),o=c.createOscillator(),g=c.createGain();
    o.type=t;o.frequency.setValueAtTime(f,c.currentTime);g.gain.setValueAtTime(v,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d)}
  return{
    giftOpen(){p(523,.12);setTimeout(()=>p(659,.12,'sine',.1),100);setTimeout(()=>p(784,.2,'sine',.08),200)},
    catchH(){p(600,.08,'sine',.08)},
    correct(){p(523,.12);setTimeout(()=>p(784,.15,'sine',.08),120)},
    wrong(){p(200,.12,'triangle',.06)},
    yes(){p(523,.1);setTimeout(()=>p(659,.1,'sine',.08),80);setTimeout(()=>p(784,.1,'sine',.08),160);setTimeout(()=>p(1047,.25,'sine',.06),240)},
    no(){p(280,.08,'triangle',.05)},
    reward(){p(523,.1);setTimeout(()=>p(659,.1,'sine',.08),100);setTimeout(()=>p(784,.1,'sine',.07),200);setTimeout(()=>p(1047,.25,'sine',.05),300)}
  };
})();

// ============ GIFT SYSTEM ============
const GiftSystem = (() => {
  const opened=new Set();let inited=false;
  function init(){if(inited)return;inited=true}
  function open(id){if(opened.has(id))return;opened.add(id);
    const b=document.getElementById('gift-'+id);if(b)b.classList.add('opened');
    SFX.giftOpen();if(navigator.vibrate)navigator.vibrate(50);
    if(opened.size>=3)setTimeout(()=>{const btn=document.getElementById('btn-after-gifts');if(btn)btn.classList.add('show')},800)}
  return{init,open};
})();

// ============ CATCH HEARTS GAME (❤️ ONLY) ============
const CatchGame = (() => {
  let score=0,active=false,spawnIv=null,timerIv=null,timeLeft=15,inited=false;

  function init(){
    if(inited)return;inited=true;
    const area=document.getElementById('catch-area'),st=document.getElementById('catch-start');
    if(!area||!st)return;
    st.addEventListener('click',()=>{st.style.display='none';startGame()});
    area.addEventListener('click',e=>{
      if(!active)return;const h=e.target.closest('.catch-heart');
      if(!h||h.classList.contains('caught'))return;
      h.classList.add('caught');score++;document.getElementById('catch-score').textContent=score;
      SFX.catchH();if(navigator.vibrate)navigator.vibrate(15)});
  }

  function startGame(){
    score=0;timeLeft=15;active=true;
    document.getElementById('catch-score').textContent='0';
    document.getElementById('catch-timer').textContent='15';
    spawnIv=setInterval(spawn,650);
    timerIv=setInterval(()=>{
      timeLeft--;document.getElementById('catch-timer').textContent=timeLeft;
      if(timeLeft<=0)endGame()},1000);
  }

  function spawn(){
    const area=document.getElementById('catch-area');if(!area)return;
    const h=document.createElement('span');h.classList.add('catch-heart');
    h.textContent='❤️';
    h.style.left=(10+Math.random()*(area.offsetWidth-50))+'px';
    h.style.fontSize=(1.3+Math.random()*.7)+'rem';
    h.style.animationDuration=(2.2+Math.random()*1.3)+'s';
    area.appendChild(h);h.addEventListener('animationend',()=>h.remove());
  }

  function endGame(){
    active=false;clearInterval(spawnIv);clearInterval(timerIv);
    const area=document.getElementById('catch-area');
    if(area)area.querySelectorAll('.catch-heart').forEach(h=>h.remove());
    const r=document.getElementById('catch-result'),t=document.getElementById('catch-result-text');
    if(r&&t){
      if(score>=10)t.textContent=`${score} hearts! You caught my heart ❤️`;
      else if(score>=5)t.textContent=`${score} hearts! Almost all of them ❤️`;
      else t.textContent=`${score} hearts! My heart is yours anyway ❤️`;
      r.classList.add('show')}SFX.reward();
  }
  return{init};
})();

// ============ FIND THE TEDDY 🧸 ============
const TeddyGame = (() => {
  let inited=false,revealed=false;
  function init(){
    if(inited)return;inited=true;
    const grid=document.getElementById('teddy-grid');if(!grid)return;
    const items=['❌','❌','❌','❌','❌','🧸'];
    // Shuffle
    for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
    grid.innerHTML='';
    items.forEach(item=>{
      const c=document.createElement('div');c.classList.add('teddy-card');
      c.innerHTML=`<span class="card-front">❓</span><span class="card-back">${item}</span>`;
      c.addEventListener('click',()=>flip(c,item));grid.appendChild(c)});
  }
  function flip(c,item){
    if(revealed||c.classList.contains('flipped'))return;c.classList.add('flipped');
    if(item==='🧸'){revealed=true;c.classList.add('correct');SFX.correct();if(navigator.vibrate)navigator.vibrate([50,30,50]);
      setTimeout(()=>{const r=document.getElementById('teddy-result'),t=document.getElementById('teddy-result-text');
        if(r&&t){t.textContent='You found me! 💙🧸';r.classList.add('show')}},600)}
    else{SFX.wrong();if(navigator.vibrate)navigator.vibrate(80);setTimeout(()=>c.classList.remove('flipped'),800)}}
  return{init};
})();

// ============ MEMORY MATCH 💌 ============
const MemoryMatch = (() => {
  let inited=false,flipped=[],matched=0,locked=false;
  const symbols=['❤️','❤️','🧸','🧸','💙','💙','✨','✨'];

  function init(){
    if(inited)return;inited=true;
    const grid=document.getElementById('match-grid');if(!grid)return;
    // Shuffle
    const cards=[...symbols];
    for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
    grid.innerHTML='';
    cards.forEach((sym,idx)=>{
      const c=document.createElement('div');c.classList.add('match-card');c.dataset.sym=sym;c.dataset.idx=idx;
      c.innerHTML=`<span class="m-front">❓</span><span class="m-back">${sym}</span>`;
      c.addEventListener('click',()=>flipMatch(c));grid.appendChild(c)});
  }

  function flipMatch(c){
    if(locked||c.classList.contains('flipped')||c.classList.contains('matched'))return;
    c.classList.add('flipped');SFX.catchH();flipped.push(c);
    if(flipped.length===2){locked=true;
      const[a,b]=flipped;
      if(a.dataset.sym===b.dataset.sym){
        // Match!
        setTimeout(()=>{a.classList.add('matched');b.classList.add('matched');SFX.correct();
          if(navigator.vibrate)navigator.vibrate([30,20,30]);
          matched++;document.getElementById('match-pairs').textContent=matched;
          flipped=[];locked=false;
          if(matched>=4){setTimeout(()=>{const r=document.getElementById('match-result'),t=document.getElementById('match-result-text');
            if(r&&t){t.textContent='Perfect match! Just like us 💙';r.classList.add('show')}SFX.reward()},500)}
        },500)}
      else{
        // No match
        setTimeout(()=>{a.classList.remove('flipped');b.classList.remove('flipped');SFX.wrong();flipped=[];locked=false},900)}}
  }
  return{init};
})();

// ============ YES / NO GAME (FIXED) ============
const YesNoGame = (() => {
  let attempts=0,inited=false;
  const texts=['No','Are you sure?','Really? 🥺','Think again 💙','Please? 🥺',"I'll cry 😢",'Pretty please 💙','Fine… 😢'];

  function init(){
    if(inited)return;inited=true;
    const nb=document.getElementById('btn-no');if(!nb)return;
    // Position No button initially to the right of Yes
    positionNoInitial();
    nb.addEventListener('mouseenter',evade);
    nb.addEventListener('touchstart',e=>{e.preventDefault();evade()},{passive:false});
  }

  function positionNoInitial(){
    const nb=document.getElementById('btn-no'),area=document.getElementById('yesno-area'),yb=document.getElementById('btn-yes');
    if(!nb||!area||!yb)return;
    // Place to the right of Yes
    const aR=area.getBoundingClientRect(),yR=yb.getBoundingClientRect();
    const x=yR.right-aR.left+20;
    const y=(aR.height-nb.offsetHeight)/2;
    nb.style.transform=`translate(${x}px, ${y}px)`;
    nb.style.left='0';nb.style.top='0';
  }

  function evade(){
    attempts++;
    const nb=document.getElementById('btn-no'),area=document.getElementById('yesno-area'),yb=document.getElementById('btn-yes');
    if(!nb||!area||!yb)return;

    SFX.no();if(navigator.vibrate)navigator.vibrate(25);

    const aR=area.getBoundingClientRect();
    const yR=yb.getBoundingClientRect();
    const nW=nb.offsetWidth,nH=nb.offsetHeight;

    // Safe margins
    const pad=10;
    const maxX=aR.width-nW-pad;
    const maxY=aR.height-nH-pad;

    // Yes button relative bounds (to avoid overlap)
    const yRelL=yR.left-aR.left-nW-15;
    const yRelR=yR.right-aR.left+15;
    const yRelT=yR.top-aR.top-nH-10;
    const yRelB=yR.bottom-aR.top+10;

    // Find position that doesn't overlap Yes button
    let newX,newY,safe=false,tries=0;
    while(!safe&&tries<30){
      newX=pad+Math.random()*maxX;
      newY=pad+Math.random()*maxY;
      // Check not overlapping Yes
      const overlapX=newX<yRelR&&(newX+nW)>yRelL+nW+15? false : true;
      const overlapY=newY<yRelB&&(newY+nH)>yRelT+nH+10? false : true;
      // Simple overlap check
      const noOverlap = newX+nW < (yR.left-aR.left) || newX > (yR.right-aR.left) ||
                         newY+nH < (yR.top-aR.top) || newY > (yR.bottom-aR.top);
      if(noOverlap) safe=true;
      tries++;
    }
    if(!safe){newX=pad;newY=pad} // fallback to top-left corner

    nb.style.transform=`translate(${newX}px, ${newY}px)`;

    // Update text
    if(attempts<texts.length)nb.textContent=texts[attempts];

    // Speed up transition
    const sp=Math.max(.15,.4-attempts*.03);
    nb.style.transitionDuration=sp+'s';

    // Grow Yes button subtly
    if(yb){const s=Math.min(1.15,1+attempts*.015);yb.style.transform=`scale(${s})`}
  }

  function yesClicked(){
    const yb=document.getElementById('btn-yes'),a=document.getElementById('yesno-area'),s=document.getElementById('yesno-success');
    SFX.yes();if(navigator.vibrate)navigator.vibrate([50,30,50,30,100]);
    if(yb)yb.classList.add('celebrate');
    setTimeout(()=>{if(a)a.style.display='none';if(s)s.classList.add('show');heartExplosion();confetti()},600);
  }

  function heartExplosion(){
    const c=document.getElementById('yesno-hearts');if(!c)return;
    for(let i=0;i<30;i++){const h=document.createElement('span');h.classList.add('falling-heart');
      h.textContent='💙';h.style.left=Math.random()*100+'%';h.style.fontSize=(.8+Math.random()*1.5)+'rem';
      h.style.animationDuration=(2+Math.random()*3)+'s';h.style.animationDelay=Math.random()*1.5+'s';c.appendChild(h)}
    setTimeout(()=>c.innerHTML='',6000)}

  function confetti(){
    const o=document.getElementById('celebration-overlay');if(!o)return;
    const cl=['#3b82f6','#60a5fa','#93c5fd','#dbeafe','#818cf8','#a78bfa','#fff'];
    for(let i=0;i<50;i++){const p=document.createElement('div');p.classList.add('confetti-piece');
      p.style.left=Math.random()*100+'%';p.style.width=(5+Math.random()*8)+'px';p.style.height=(5+Math.random()*8)+'px';
      p.style.background=cl[Math.floor(Math.random()*cl.length)];p.style.borderRadius=Math.random()>.5?'50%':'2px';
      p.style.animationDuration=(2+Math.random()*3)+'s';p.style.animationDelay=Math.random()+'s';o.appendChild(p)}
    setTimeout(()=>o.innerHTML='',6000)}
  return{init,yesClicked};
})();

// ============ REWARD SCREEN ============
const RewardScreen = (() => {
  let inited=false;
  function init(){if(inited)return;inited=true;SFX.reward()}
  return{init};
})();

// ============ SECRET UNLOCK ============
const SecretUnlock = (() => {
  const PW='aamora';
  function focus(){setTimeout(()=>{const i=document.getElementById('secret-input');if(i)i.focus()},800)}
  function attempt(){
    const i=document.getElementById('secret-input'),w=document.getElementById('secret-input-wrap'),
      e=document.getElementById('secret-error'),l=document.getElementById('secret-locked'),
      r=document.getElementById('secret-revealed'),b=document.getElementById('btn-to-final');
    if(!i)return;
    if(i.value.trim().toLowerCase()===PW){l.style.display='none';r.classList.add('show');
      if(navigator.vibrate)navigator.vibrate([50,30,50,30,100]);setTimeout(()=>{if(b)b.classList.add('show')},1200)}
    else{i.classList.add('error');w.classList.add('shake');e.classList.add('visible');
      if(navigator.vibrate)navigator.vibrate(150);setTimeout(()=>w.classList.remove('shake'),500);
      setTimeout(()=>{i.classList.remove('error');e.classList.remove('visible')},2500)}}
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&document.getElementById('secret-input')===document.activeElement){e.preventDefault();attempt()}});
  return{attempt,focus};
})();

// ============ LINK GENERATOR ============
const LinkGenerator = (() => {
  let url='';
  function generate(){const n=document.getElementById('gen-name'),m=document.getElementById('gen-msg'),
    o=document.getElementById('gen-output'),b=document.getElementById('gen-link-box');
    if(!n||!b||!o)return;if(!n.value.trim()){n.focus();return}
    const base=location.origin+location.pathname,p=new URLSearchParams();
    p.set('name',n.value.trim());if(m?.value.trim())p.set('msg',m.value.trim());url=base+'?'+p.toString();
    b.textContent=url;o.classList.add('show');const s=document.getElementById('gen-success');if(s)s.classList.remove('visible')}
  function copy(){if(!url)return;const ss=()=>{const s=document.getElementById('gen-success');
    if(s){s.classList.add('visible');setTimeout(()=>s.classList.remove('visible'),2500)}};
    navigator.clipboard.writeText(url).then(ss).catch(()=>{const ta=document.createElement('textarea');
      ta.value=url;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();
      document.execCommand('copy');document.body.removeChild(ta);ss()})}
  return{generate,copy};
})();

// ============ PARTICLES ============
function createParticles(){
  const c=document.getElementById('particles-bg');if(!c)return;
  for(let i=0;i<18;i++){const s=document.createElement('span');s.classList.add('star-particle');
    if(Math.random()>.5)s.classList.add('dim');s.style.left=Math.random()*100+'%';
    s.style.animationDuration=15+Math.random()*25+'s';s.style.animationDelay=Math.random()*15+'s';c.appendChild(s)}
  const stickers=['🧸','✨','💙','🦋'];
  for(let i=0;i<6;i++){const st=document.createElement('span');st.classList.add('floating-sticker');
    st.textContent=stickers[Math.floor(Math.random()*stickers.length)];st.style.left=Math.random()*100+'%';
    st.style.fontSize=(.7+Math.random()*.5)+'rem';st.style.animationDuration=20+Math.random()*20+'s';
    st.style.animationDelay=Math.random()*15+'s';c.appendChild(st)}
}

// ============ RIPPLE ============
function initRipple(){document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;
  const r=document.createElement('span');r.classList.add('ripple');const rc=b.getBoundingClientRect(),sz=Math.max(rc.width,rc.height);
  r.style.width=r.style.height=sz+'px';r.style.left=e.clientX-rc.left-sz/2+'px';r.style.top=e.clientY-rc.top-sz/2+'px';
  b.appendChild(r);r.addEventListener('animationend',()=>r.remove())})}

// ============ INTRO SEQUENCE ============
function playIntro(){
  const s=document.getElementById('screen-intro');if(!s)return;
  const t=s.querySelector('.screen-title'),su=s.querySelector('.screen-subtitle'),b=s.querySelector('.btn');
  [t,su,b].forEach(el=>{if(el){el.style.animation='none';el.style.opacity='0';el.style.transform='translateY(25px)'}});
  setTimeout(()=>{if(t)t.style.animation='fadeUp .9s ease forwards'},400);
  setTimeout(()=>{if(su)su.style.animation='fadeUp .9s ease forwards'},1400);
  setTimeout(()=>{if(b)b.style.animation='fadeUp .8s ease forwards, btnPulse 3s ease-in-out 1.5s infinite'},2400);
}

// ============ INIT ============
document.addEventListener('DOMContentLoaded',()=>{
  Personalization.apply();
  if(screens.length)screens[0].classList.add('active');
  const tog=document.getElementById('sound-toggle');if(tog)setTimeout(()=>tog.classList.add('visible'),1500);
  createParticles();initRipple();setTimeout(playIntro,200);
});
