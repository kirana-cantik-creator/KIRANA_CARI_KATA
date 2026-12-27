const BASE=CATS.length,ENCATS=[];
CATS.slice(0,BASE).forEach(c=>{if(c.name.startsWith('Bahasa'))return;const words=[];
 c.words.forEach(id=>{const en=(EN[id]||'').toUpperCase();if(!/^[A-Z]{3,10}$/.test(en)||en===id||ALL.includes(en))return;words.push(en);CLUE[en]=`Bahasa Inggris dari "${id.toLowerCase()}"`;FOREIGN[en]=id.toLowerCase()});
 if(words.length>=5){ENCATS.push(CATS.length);CATS.push({name:'English: '+c.name,words:[...new Set(words)]})}});
const _info=levelInfo;
levelInfo=n=>{const i=_info(n);i.cat=(n-1)%BASE;if(n>1500){i.diff='Campuran';if(n%2===0)i.cat=ENCATS[(n/2)%ENCATS.length]}return i};
const PRAISE=['Semangat kamu!','Hebat kamu!','Pintar kamu!','Keren sekali!','Luar biasa!'];
const phrases=()=>S.praise.length?S.praise.map(String):PRAISE;
const vdb=new Promise((ok,no)=>{if(!window.indexedDB)return no();const q=indexedDB.open('kwe-voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>ok(q.result);q.onerror=no});vdb.catch(()=>{});
const vstore=(mode,fn)=>vdb.then(d=>new Promise((ok,no)=>{const t=d.transaction('v',mode),r=fn(t.objectStore('v'));t.oncomplete=()=>ok(r.result);t.onerror=no}));
async function say(text){
 if(!S.sound)return;
 let blob;try{blob=await vstore('readonly',s=>s.get(text))}catch(e){}
 if(blob){const url=URL.createObjectURL(blob),a=new Audio(url);a.volume=S.volume;a.onended=()=>URL.revokeObjectURL(url);a.play().catch(()=>{})}
 else if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';u.pitch=1.3;u.volume=S.volume;speechSynthesis.speak(u)}
}
function cheer(){
 const list=phrases(),t=list[Math.random()*list.length|0];
 let e=$('#praise');if(!e){e=document.createElement('div');e.id='praise';document.body.append(e)}
 e.textContent='🌸 '+t;e.className='on';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',1600);say(t);
}
const _found2=found;
found=(k,cells)=>{_found2(k,cells);cheer()};
let rec=null;
function greetings(){
 const list=phrases(),set=a=>{S.praise=a;save();greetings()};
 screen(head('Sapaan Kirana')+`<div class="card"><input id="new" class="search" maxlength="60" placeholder="Sapaan baru" aria-label="Sapaan baru"><button id="add">Tambah sapaan</button></div>`+
 list.map((t,i)=>`<div class="card"><input class="search" data-t="${i}" maxlength="60" value="${esc(t)}" aria-label="Teks sapaan"><div class="grid2"><button data-r="${i}">🎙️ Rekam</button><button data-p="${i}">▶️ Dengar</button><button data-d="${i}">Hapus rekaman</button><button data-x="${i}">Hapus sapaan</button></div><label>Pakai file audio<input type="file" accept="audio/*" data-f="${i}"></label></div>`).join(''));
 on({back:home,add:()=>{const t=$('#new').value.trim();if(t)set([...list,t])}});
 const each=(a,ev,fn)=>app.querySelectorAll(`[data-${a}]`).forEach(b=>b[ev]=()=>fn(+b.dataset[a],b));
 const keep=(t,blob)=>vstore('readwrite',s=>s.put(blob,t)).then(()=>toast('Rekaman disimpan'),()=>toast('Rekaman gagal disimpan'));
 each('t','onchange',async(i,b)=>{const t=b.value.trim();if(!t||t===list[i])return greetings();
  try{const blob=await vstore('readonly',s=>s.get(list[i]));if(blob)await vstore('readwrite',s=>s.put(blob,t))}catch(e){}set(list.map((x,j)=>j===i?t:x))});
 each('p','onclick',i=>{if(!S.sound)return toast('Nyalakan efek suara di Pengaturan');say(list[i])});
 each('d','onclick',i=>vstore('readwrite',s=>s.delete(list[i])).then(()=>toast('Rekaman dihapus')));
 each('x','onclick',i=>list.length>1?set(list.filter((_,j)=>j!==i)):toast('Sisakan minimal satu sapaan'));
 each('f','onchange',(i,b)=>{const f=b.files[0];if(f&&f.size<2e6)keep(list[i],f);else toast('Pilih audio di bawah 2 MB')});
 each('r','onclick',async(i,b)=>{if(rec){if(rec.state==='recording')rec.stop();return}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[],r=rec=new MediaRecorder(stream);
   r.ondataavailable=e=>parts.push(e.data);
   r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());rec=null;b.textContent='🎙️ Rekam';keep(list[i],new Blob(parts,{type:r.mimeType}))};
   r.start();b.textContent='⏹️ Berhenti';setTimeout(()=>{if(r.state==='recording')r.stop()},5000);
  }catch(e){rec=null;toast('Mikrofon tidak bisa dipakai. Izinkan mikrofon atau pakai file audio.')}});
}
const _home3=home;
home=()=>{if(rec&&rec.state==='recording')rec.stop();_home3();$('.grid2').insertAdjacentHTML('beforeend','<button id="hello">💬 Sapaan Kirana</button>');on({hello:greetings})};
const _picker=picker;
picker=(title,fn)=>{_picker(title,fn);app.querySelectorAll('[data-c]').forEach(b=>{if(+b.dataset.c>=BASE)b.remove()})};
home();
