const ALL=[...new Set(CATS.flatMap(c=>c.words))];
const ACH=[['a1','Kata pertama',()=>S.found>=1,10],['a2','100 kata',()=>S.found>=100,50],['a3','1000 kata',()=>S.found>=1000,200],['a4','10 level selesai',()=>S.wins>=10,50],['a5','100 level selesai',()=>S.wins>=100,300],['a6','50 bintang',()=>total()>=50,75],['a7','50 kartu koleksi',()=>S.seen.length>=50,75],['a8','Time attack 30 kata',()=>S.attack>=30,100]];
function check(){for(const[id,name,ok,r]of ACH)if(!S.claimed.includes(id)&&ok()){S.claimed=[...S.claimed,id];S.coins+=r;toast(`Pencapaian: ${name} (+${r} koin)`)}save()}
function mission(){if(S.mday!==today()){S.mday=today();S.mcount=0;S.mclaim=false;save()}}
const _found=found;
found=(k,cells)=>{const w=G.p.words[k].word;mission();S.mcount++;if(!S.seen.includes(w))S.seen=[...S.seen,w];
 if(G.mode==='learn')toast(w+'. '+meaning(w));_found(k,cells);check()};
const _win=win;
win=()=>{if(G.mode!=='learn'){_win();return check()}const c=G.info.cat;sfx.win();modal('Selesai belajar',G.p.words.map(w=>w.word+': '+meaning(w.word)).join('<br>'),'Papan baru',()=>learnPlay(c))};
const _modal=modal;
modal=(t,b,l,f)=>{if(t==='Waktu habis'){S.scores=[...S.scores,{n:G.score,d:today()}].sort((a,b)=>b.n-a.n).slice(0,10);save()}_modal(t,b,l,f)};
function learnPlay(c){
 start(1,'learn');G.info={...G.info,cat:c};G.p=makePuzzle(6,5,c,Date.now()|0);draw();
 $('header h2').textContent='Belajar';$('.meta span').textContent=CATS[c].name;
}
function picker(title,fn){
 screen(head(title)+`<div class="grid2" style="margin-top:14px">${CATS.map((c,i)=>`<button data-c="${i}">${c.name}<small>${c.words.filter(w=>S.seen.includes(w)).length}/${c.words.length}</small></button>`).join('')}</div>`);
 on({back:home});app.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>fn(+e.dataset.c));
}
const learn=()=>picker('Belajar',learnPlay),collection=()=>picker('Koleksi',c=>cards(CATS[c].name,CATS[c].words,collection));
function cards(title,words,back){
 screen(head(title)+words.map(w=>S.seen.includes(w)||S.fav.includes(w)?`<div class="card"><b>${w}</b><span>${meaning(w)}</span><button data-w="${w}">${S.fav.includes(w)?'★ Favorit':'☆ Jadikan favorit'}</button></div>`:'<div class="card">Kartu terkunci. Temukan katanya untuk membuka.</div>').join(''));
 on({back});app.querySelectorAll('[data-w]').forEach(e=>e.onclick=()=>{const w=e.dataset.w;S.fav=S.fav.includes(w)?S.fav.filter(x=>x!==w):[...S.fav,w];save();cards(title,words,back)});
}
function dictionary(){
 screen(head('Kamus')+`<input id="q" class="search" placeholder="Cari kata" aria-label="Cari kata"><div class="card" id="out"></div><button class="big" id="fav">Kata favorit (${S.fav.length})</button>`);
 const show=()=>{const q=$('#q').value.trim().toUpperCase();$('#out').innerHTML=ALL.filter(w=>w.startsWith(q)).slice(0,30).map(w=>`<p><b>${w}</b>. ${meaning(w)}</p>`).join('')||'Kata tidak ditemukan.'};
 on({back:home,fav:()=>cards('Favorit',ALL.filter(w=>S.fav.includes(w)),dictionary)});$('#q').oninput=show;show();
}
function goals(){
 mission();const ready=S.mcount>=15&&!S.mclaim;
 screen(head('Misi dan pencapaian')+`<div class="card"><b>Misi hari ini: temukan 15 kata</b><span>${Math.min(S.mcount,15)}/15</span><button id="claim" ${ready?'':'disabled'}>${S.mclaim?'Sudah diambil':'Ambil 40 koin'}</button></div>
 <div class="card">${ACH.map(a=>`<p>${S.claimed.includes(a[0])?'🏆':'🔒'} ${a[1]} (${a[3]} koin)</p>`).join('')}</div>`);
 on({back:home,claim:()=>{S.mclaim=true;S.coins+=40;save();goals()}});
}
function board(){
 screen(head('Peringkat di HP ini')+`<div class="card">${S.scores.map((s,i)=>`<p>${i+1}. ${+s.n} kata, ${String(s.d).replace(/[<>&]/g,'')}</p>`).join('')||'Belum ada skor. Mainkan Time attack.'}</div>`);on({back:home});
}
const _home=home;
home=()=>{_home();const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),w=ALL[day%ALL.length];
 $('.grid2').insertAdjacentHTML('beforeend','<button id="learn">🎓 Belajar</button><button id="col">🃏 Koleksi</button><button id="goal">🏆 Misi</button><button id="rank">🥇 Peringkat</button><button id="dict">📖 Kamus</button>');
 $('.home').insertAdjacentHTML('beforeend',`<div class="card"><b>Kata hari ini: ${w}</b><span>${meaning(w)}</span></div>`);
 on({learn,col:collection,goal:goals,rank:board,dict:dictionary});};
home();
