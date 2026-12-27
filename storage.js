const DEF={level:1,coins:100,stars:{},best:{},found:0,wins:0,sound:true,music:false,volume:.5,dark:false,login:'',daily:'',attack:0,seen:[],fav:[],claimed:[],scores:[],mday:'',mcount:0,mclaim:false,notes:[],praise:[]};
const KEY='kwe-save';
function clean(o){const s={...DEF};if(o&&typeof o==='object')for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&o[k]!==null&&Array.isArray(o[k])===Array.isArray(DEF[k]))s[k]=o[k];return s}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){S=clean()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
