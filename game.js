const $=s=>document.querySelector(s),app=$('#app');
const today=()=>new Date().toLocaleDateString('sv');
let G=null,timer;
const COL=['#ff5fa2','#8b5cf6','#2f9bea','#22b573','#f2a900'];
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',1800)}
function screen(html){clearInterval(timer);G=null;app.innerHTML=html;document.body.classList.toggle('dark',S.dark)}
function on(map){for(const id in map)$('#'+id).onclick=map[id]}
const head=t=>`<header><button id="back" aria-label="Kembali">‹</button><h2>${t}</h2><b>🪙 ${S.coins}</b></header>`;
const total=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
function home(){
 screen(`<div class="home"><img src="assets/icons/icon-512.png" alt="Kirana Word Explorer">
 <button class="big" id="play">Main level ${S.level}</button><div class="grid2">
 <button id="map">🗺️ Peta dunia</button><button id="day">📅 Harian</button><button id="atk">⏱️ Time attack</button>
 <button id="stat">📊 Statistik</button><button id="set">⚙️ Pengaturan</button><button id="help">❓ Bantuan</button></div></div>`);
 on({play:()=>start(S.level),map:worldMap,day:()=>start(0,'daily'),atk:()=>start(1,'attack'),stat:stats,set:settings,help});
 if(S.login!==today()){S.login=today();S.coins+=25;save();toast('Hadiah login harian: +25 koin')}
}
function worldMap(page){
 const max=S.level,p=typeof page==='number'?page:Math.floor((max-1)/50),r=REGIONS[p%REGIONS.length];
 let b='';for(let n=p*50+1;n<=p*50+50;n++)b+=`<button data-n="${n}" ${n>max?'disabled':''}>${n}<small>${'★'.repeat(S.stars[n]||0)}</small></button>`;
 screen(head('Peta dunia')+`<div class="region r${p%10}"><h3>${r[0]}</h3><p>${r[1]}${max>p*50+50?', stempel didapat ✅':''}</p></div>
 <div class="row"><button id="prev" ${p?'':'disabled'}>Sebelumnya</button><button id="next">Berikutnya</button></div><div class="levels">${b}</div>`);
 on({back:home,prev:()=>worldMap(p-1),next:()=>worldMap(p+1)});
 app.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>start(+e.dataset.n));
}
function start(n,mode='level'){
 let info=levelInfo(n||1),seed=n*7919;
 if(mode==='daily'){seed=+today().replace(/-/g,'');info={...info,size:8,count:7,cat:seed%CATS.length,reward:50}}
 if(mode==='attack'){seed=Date.now()|0;info={...info,size:6,count:5,cat:Math.abs(seed)%CATS.length}}
 screen(head(mode==='daily'?'Puzzle harian':mode==='attack'?'Time attack':'Level '+n+' ('+info.diff+')')+
 `<div class="meta"><span>${CATS[info.cat].name}</span><span id="prog"></span><span id="time"></span><button id="pause" aria-label="Jeda">⏸</button></div>
 <div class="bar"><i id="fill"></i></div><div id="board" style="--n:${info.size}"></div><ul id="words"></ul>
 <div class="tools"><button id="h1">Huruf<small>10 🪙</small></button><button id="h2">Lokasi<small>20 🪙</small></button><button id="h3">Jalur<small>30 🪙</small></button><button id="rev">Buka<small>50 🪙</small></button><button id="shf">Acak<small>gratis</small></button></div>`);
 G={n,mode,info,p:makePuzzle(info.size,info.count,info.cat,seed),done:[],sec:mode==='attack'?90:0,hints:0,score:0,paused:false,sel:[],combo:0,last:0};
 draw();
 on({back:home,pause:()=>pause(),h1:()=>hint(1,10),h2:()=>hint(2,20),h3:()=>hint(3,30),rev:()=>hint(4,50),shf:shuffle});
 timer=setInterval(tick,1000);tick(0);
}
function tick(d){
 if(!G||G.paused||document.hidden)return;
 G.sec+=(d===0?0:G.mode==='attack'?-1:1);
 $('#time').textContent=Math.floor(G.sec/60)+':'+String(G.sec%60).padStart(2,'0');
 if(G.mode==='attack'&&G.sec<=0){S.attack=Math.max(S.attack,G.score);save();modal('Waktu habis',`Kata ditemukan: ${G.score}<br>Rekor: ${S.attack}`,'Main lagi',()=>start(1,'attack'))}
}
function draw(){
 const{p}=G,b=$('#board');
 b.innerHTML=p.grid.map((c,i)=>`<div class="cell" data-i="${i}">${c}</div>`).join('')+`<svg viewBox="0 0 ${p.size} ${p.size}"></svg>`;
 b.onpointerdown=e=>{if(G.paused)return;const i=cellAt(e);if(i<0)return;b.setPointerCapture(e.pointerId);G.start=i;G.sel=[i];sfx.pick(0);lines()};
 b.onpointermove=e=>{if(G&&G.start!=null){const s=path(G.start,e);if(s.length!==G.sel.length)sfx.pick(s.length);G.sel=s;lines()}};
 b.onpointerup=()=>{if(!G||G.start==null)return;const t=G.sel.map(i=>p.grid[i]).join(''),r=[...t].reverse().join('');
  const k=p.words.findIndex((w,k)=>!G.done.some(d=>d.k===k)&&(w.word===t||w.word===r));
  const cells=G.sel;G.start=null;G.sel=[];if(k>=0)found(k,cells);else lines()};
 b.onpointercancel=()=>{G.start=null;G.sel=[];lines()};
 list();lines();
}
function point(e){const r=$('#board svg').getBoundingClientRect(),n=G.p.size;return[(e.clientX-r.left)/r.width*n,(e.clientY-r.top)/r.height*n]}
function cellAt(e){const[x,y]=point(e),n=G.p.size;return x<0||y<0||x>=n||y>=n?-1:(y|0)*n+(x|0)}
function path(a,e){
 const n=G.p.size,r=a/n|0,c=a%n,[x,y]=point(e),dx=x-c-.5,dy=y-r-.5;
 if(Math.hypot(dx,dy)<.5)return[a];
 const k=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),sx=Math.round(Math.cos(k*Math.PI/4)),sy=Math.round(Math.sin(k*Math.PI/4));
 const len=Math.round((dx*sx+dy*sy)/(sx*sx+sy*sy)),out=[a];
 for(let i=1;i<=len;i++){const rr=r+sy*i,cc=c+sx*i;if(rr<0||cc<0||rr>=n||cc>=n)break;out.push(rr*n+cc)}
 return out;
}
function lines(){
 const n=G.p.size,L=(cs,col)=>{const a=cs[0],z=cs[cs.length-1];return`<line x1="${a%n+.5}" y1="${(a/n|0)+.5}" x2="${z%n+.5}" y2="${(z/n|0)+.5}" stroke="${col}"/>`};
 $('#board svg').innerHTML=G.done.map((d,i)=>L(d.cells,COL[i%5])).join('')+(G.sel.length?L(G.sel,'#ff5fa2'):'');
}
function list(){
 $('#words').innerHTML=G.p.words.map((w,k)=>`<li class="${G.done.some(d=>d.k===k)?'ok':''}">${w.word}</li>`).join('');
 $('#prog').textContent=G.done.length+'/'+G.p.words.length;
 $('#fill').style.width=G.done.length/G.p.words.length*100+'%';
}
function found(k,cells){
 G.done.push({k,cells});S.found++;G.score++;sfx.word();
 const now=Date.now();G.combo=now-G.last<8000?G.combo+1:1;G.last=now;
 if(G.combo>1){S.coins+=G.combo;toast(`Combo ${G.combo}x, +${G.combo} koin`)}
 save();list();lines();
 if(G.done.length===G.p.words.length)win();
}
function win(){
 sfx.win();
 if(G.mode==='attack'){G.p=makePuzzle(6,5,Math.random()*CATS.length|0,Math.random()*1e9|0);G.done=[];G.sec+=15;draw();return toast('Papan baru, +15 detik')}
 clearInterval(timer);
 const limit=G.p.words.length*20,star=Math.max(1,3-(G.hints>0)-(G.sec>limit));
 let coin=0;const{mode,n,sec}=G;
 if(mode==='daily'){if(S.daily!==today()){S.daily=today();coin=G.info.reward}}
 else{if(!S.stars[n]){coin=G.info.reward;S.wins++}S.stars[n]=Math.max(S.stars[n]||0,star);S.best[n]=Math.min(S.best[n]||1e9,sec);S.level=Math.max(S.level,n+1)}
 S.coins+=coin;save();
 for(let i=0;i<40;i++){const e=document.createElement('i');e.className='confetti';e.style.cssText=`left:${Math.random()*100}vw;background:${COL[i%5]};animation-delay:${Math.random()*.5}s`;document.body.append(e);setTimeout(()=>e.remove(),2500)}
 modal('Hebat!',`<span class="stars">${'★'.repeat(star)}${'☆'.repeat(3-star)}</span><br>+${coin} koin, waktu ${sec} detik`,mode==='daily'?'Ke menu':'Level berikutnya',mode==='daily'?home:()=>start(n+1));
}
function hint(type,cost){
 if(G.paused)return;
 const k=G.p.words.findIndex((_,k)=>!G.done.some(d=>d.k===k));if(k<0)return;
 if(S.coins<cost)return toast('Koin belum cukup');
 S.coins-=cost;G.hints++;save();$('header b').textContent='🪙 '+S.coins;
 const cells=G.p.words[k].cells,el=$('#board').children;
 if(type===4)return found(k,cells);
 const show=type===1?[cells[0]]:type===2?[cells[0],cells[cells.length-1]]:cells;
 show.forEach(i=>{el[i].classList.add('hint');setTimeout(()=>el[i]&&el[i].classList.remove('hint'),2500)});
 toast('Petunjuk untuk '+G.p.words[k].word);
}
function shuffle(){
 const used=new Set(G.p.words.flatMap(w=>w.cells)),el=$('#board').children;
 G.p.grid.forEach((_,i)=>{if(!used.has(i))el[i].textContent=G.p.grid[i]='AAIUEEOBDGKLMNPRST'[Math.random()*18|0]});
}
function modal(title,body,label,fn){
 clearInterval(timer);if(G)G.paused=true;
 const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div><h2>${title}</h2><p>${body}</p><button class="big">${label}</button><button>Ke menu</button></div>`;
 app.append(m);const[a,b]=m.querySelectorAll('button');a.onclick=()=>{m.remove();fn()};b.onclick=home;
}
function pause(){if(G.paused)return;const t=timer;modal('Jeda','Permainan berhenti sebentar.','Lanjutkan',()=>{G.paused=false;timer=setInterval(tick,1000)})}
function stats(){
 screen(head('Statistik')+`<div class="card"><p>Level terbuka: ${S.level}</p><p>Level selesai: ${S.wins}</p><p>Total bintang: ${total()}</p><p>Kata ditemukan: ${S.found}</p><p>Rekor time attack: ${S.attack}</p></div>`);on({back:home});
}
function settings(){
 screen(head('Pengaturan')+`<div class="card">
 <label>Efek suara<input type="checkbox" id="sound" ${S.sound?'checked':''}></label>
 <label>Musik<input type="checkbox" id="music" ${S.music?'checked':''}></label>
 <label>Volume<input type="range" id="volume" min="0" max="1" step=".1" value="${S.volume}"></label>
 <label>Mode gelap<input type="checkbox" id="dark" ${S.dark?'checked':''}></label>
 <button id="exp">Ekspor data</button><label>Impor data<input type="file" id="imp" accept=".json"></label><button id="reset">Reset progres</button></div>`);
 on({back:home,
 exp:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='kirana-save.json';a.click()},
 reset:()=>modal('Reset progres?','Semua level, koin, dan bintang akan hilang.','Ya, reset',()=>{S=clean();save();music();home()})});
 for(const id of['sound','music','volume','dark'])$('#'+id).onchange=e=>{S[id]=id==='volume'?+e.target.value:e.target.checked;save();music();document.body.classList.toggle('dark',S.dark)};
 $('#imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());if(!o||typeof o.level!=='number'||typeof o.coins!=='number')throw 0;S=clean(o);save();music();toast('Data diimpor');home()}catch(x){toast('File tidak valid')}};
}
function help(){
 screen(head('Bantuan')+`<div class="card"><p>Geser jari dari huruf pertama ke huruf terakhir. Kata bisa mendatar, tegak, miring, atau terbalik.</p><p>Bintang berkurang jika memakai petunjuk atau terlalu lama.</p><h3>Informasi</h3><p>Kirana Word Explorer<br>Developer: KIRANA CANTIK<br>KIRANA CANTIK © 2026</p></div>`);on({back:home});
}
addEventListener('pointerdown',()=>music(),{once:true});
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('service-worker.js');
