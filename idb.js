(()=>{if(!window.indexedDB)return;const had=!!localStorage.getItem(KEY);
const db=new Promise(ok=>{const q=indexedDB.open('kwe',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result)});
if(!had)db.then(d=>{const g=d.transaction('s').objectStore('s').get('save');g.onsuccess=()=>{if(g.result){S=clean(g.result);save();home()}}});
const base=save;save=()=>{base();const copy={...S};db.then(d=>d.transaction('s','readwrite').objectStore('s').put(copy,'save'))};})();
