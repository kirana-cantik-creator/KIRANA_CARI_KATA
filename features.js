const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function notes(edit=-1){
 const n=S.notes[edit];
 screen(head('Catatan Kirana')+`<div class="card"><textarea id="txt" class="search" rows="4" maxlength="2000" placeholder="Tulis catatan" aria-label="Tulis catatan">${n?esc(n.t):''}</textarea><button id="add">${n?'Simpan perubahan':'Simpan catatan'}</button></div>`+
 S.notes.map((x,i)=>`<div class="card"><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x&&x.t)}</p><small>${esc(x&&x.d)}</small><div class="row"><button data-e="${i}">Ubah</button><button data-x="${i}">Hapus</button></div></div>`).join(''));
 on({back:home,add:()=>{const t=$('#txt').value.trim();if(!t)return toast('Catatan masih kosong');const item={t,d:today()};S.notes=n?S.notes.map((x,i)=>i===edit?item:x):[item,...S.notes];save();notes()}});
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>notes(+b.dataset.e));
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>modal('Hapus catatan?','Catatan ini akan hilang.','Hapus',()=>{S.notes=S.notes.filter((_,i)=>i!==+b.dataset.x);save();notes()}));
}
const FILE='kirana-save.json';
async function api(path,method='GET',body){
 const r=await fetch('https://api.github.com'+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+localStorage.getItem('kwe-token'),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
 if(!r.ok)throw Error(r.status===401?'Token salah atau kedaluwarsa':'GitHub menolak ('+r.status+')');return r.json();
}
async function findGist(){
 let id=localStorage.getItem('kwe-gist');
 if(!id){const g=(await api('/gists?per_page=100')).find(x=>x.files[FILE]);if(g)localStorage.setItem('kwe-gist',id=g.id)}
 return id;
}
function gist(){
 screen(head('Sinkron GitHub Gist')+`<div class="card"><p>Buat token di GitHub dengan izin <b>gist</b> saja, lalu tempel di sini. Token hanya disimpan di HP ini. Secret gist bisa dibuka siapa pun yang punya tautannya.</p>
 <input id="tok" type="password" class="search" placeholder="${localStorage.getItem('kwe-token')?'Token tersimpan':'Tempel token'}" aria-label="Token GitHub">
 <button id="keep">Simpan token</button><button id="up">Unggah ke Gist</button><button id="down">Ambil dari Gist</button><button id="out">Hapus token</button></div>`);
 const run=async fn=>{if(!localStorage.getItem('kwe-token'))return toast('Simpan token dulu');toast('Menyinkronkan...');try{await fn()}catch(e){toast(navigator.onLine?e.message:'Tidak ada internet')}};
 on({back:home,
 keep:()=>{const t=$('#tok').value.trim();if(t){localStorage.setItem('kwe-token',t);localStorage.removeItem('kwe-gist');gist();toast('Token disimpan')}},
 out:()=>{localStorage.removeItem('kwe-token');localStorage.removeItem('kwe-gist');gist()},
 up:()=>modal('Unggah progres?','Simpanan di Gist akan diganti dengan progres HP ini.','Unggah',()=>run(async()=>{const id=await findGist(),body={description:'Kirana Word Explorer',files:{[FILE]:{content:JSON.stringify(S)}}};
  const g=await api(id?'/gists/'+id:'/gists',id?'PATCH':'POST',id?body:{...body,public:false});localStorage.setItem('kwe-gist',g.id);toast('Progres terunggah')})),
 down:()=>modal('Ambil progres?','Progres HP ini akan diganti.','Ambil',()=>run(async()=>{const id=await findGist();if(!id)throw Error('Belum ada simpanan di Gist');const o=JSON.parse((await api('/gists/'+id)).files[FILE].content);if(typeof o.level!=='number')throw Error('File tidak valid');S=clean(o);save();toast('Progres diambil')}))});
}
function info(){
 screen(head('Informasi')+`<div class="card" style="text-align:center"><h3>Kirana Word Explorer</h3><p>Versi ${VERSION}</p><p>Game dibuat oleh <b>KIRANA CANTIK</b></p><p>Kritik dan saran:<br><a href="https://wa.me/6285604987866" target="_blank" rel="noopener">085604987866</a></p><p>KIRANA CANTIK © 2026</p></div>`);on({back:home});
}
const SCENE=['🌋🛕🌴','⛩️🌸🗻','🏯🍁🌉','🐼🏮🎋','🐘🛺🌺','🗼🏰🌷','🏜️🗽🌵','🦒🦁🌳','🦘🐨🌊','🦄🏰🌈'];
const _map=worldMap;
worldMap=p=>{_map(p);const r=$('.region'),i=+r.className.match(/r(\d)/)[1];r.insertAdjacentHTML('beforeend',`<div class="scene">${SCENE[i]}</div>`)};
const _home2=home;
home=()=>{_home2();$('.grid2').insertAdjacentHTML('beforeend','<button id="note">📝 Catatan Kirana</button><button id="sync">☁️ Sinkron Gist</button><button id="about">ℹ️ Informasi</button>');on({note:()=>notes(),sync:gist,about:info})};
home();
