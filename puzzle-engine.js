const DIRS=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
function levelInfo(n){
 const t=n<=20?[5,4,'Mudah']:n<=100?[6,5,'Normal']:n<=250?[8,7,'Menengah']:n<=400?[10,9,'Sulit']:[12,11,'Expert'];
 return{n,size:t[0],count:t[1],diff:t[2],cat:(n-1)%CATS.length,reward:10+t[0]*2,region:Math.floor((n-1)/50)%REGIONS.length};
}
function makePuzzle(size,count,cat,seed){
 const R=rng(seed),mix=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const pool=mix(CATS[cat].words.filter(w=>w.length<=size));
 for(let tries=0;tries<50;tries++){
  const g=Array(size*size).fill(''),placed=[];
  for(const w of mix([...pool]).sort((a,b)=>b.length-a.length)){
   if(placed.length>=count)break;
   const rev=[...w].reverse().join('');
   if(placed.some(p=>p.word.includes(w)||p.word.includes(rev)))continue;
   const spots=[];
   for(let r=0;r<size;r++)for(let c=0;c<size;c++)for(const[dr,dc]of DIRS){
    const er=r+dr*(w.length-1),ec=c+dc*(w.length-1);
    if(er<0||ec<0||er>=size||ec>=size)continue;
    const cells=[...w].map((_,i)=>(r+dr*i)*size+c+dc*i);
    if(cells.every((x,i)=>!g[x]||g[x]===w[i]))spots.push(cells);
   }
   if(!spots.length)continue;
   const cells=spots[R()*spots.length|0];
   cells.forEach((x,i)=>g[x]=w[i]);placed.push({word:w,cells});
  }
  if(placed.length>=Math.min(count,pool.length)||(tries>20&&placed.length>=3)){
   const A='AAAIIUUEEOBCDGHJKLMNNPRRSSTTY';
   return{size,grid:g.map(x=>x||A[R()*A.length|0]),words:placed};
  }
 }
 throw Error('Puzzle gagal: '+cat);
}
