let AC,musicT;
function tone(f,d=.12,delay=0,v=1){
 if(!S.sound)return;
 AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
 const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+delay;
 o.frequency.value=f;o.type='triangle';
 g.gain.setValueAtTime(.25*S.volume*v+.0001,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);
}
const sfx={pick:n=>tone(330+n*40,.07),word:()=>[523,659,784].forEach((f,i)=>tone(f,.15,i*.08)),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.25,i*.12))};
function music(){clearInterval(musicT);let i=0;const n=[262,330,392,440,392,330,294,349];
 if(S.music)musicT=setInterval(()=>{if(!document.hidden)tone(n[i++%8],.7,0,.3)},600)}
