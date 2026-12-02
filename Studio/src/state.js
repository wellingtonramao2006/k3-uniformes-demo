import {defaults,patterns,fonts,zones} from './catalog.js';
const key='k3.studio.shirt.v1';
export const hex=v=>/^#?[0-9a-f]{6}$/i.test(v)?'#'+v.replace(/^#/,'').toUpperCase():null;
function normalize(d){
 const s={...defaults};
 for(const k of Object.keys(zones))s[k]=hex(d[k])||defaults[k];
 for(const [k,set] of [['pattern',patterns],['font',fonts]])s[k]=Object.hasOwn(set,d[k])?d[k]:defaults[k];
 s.name=String(d.name??'').slice(0,16);s.number=String(d.number??'').replace(/\D/g,'').slice(0,2);
 s.position=['left','center','right'].includes(d.position)?d.position:defaults.position;
 for(const [k,min,max] of [['scale',45,170],['rotation',-45,45],['x',-65,65],['y',-90,90]])s[k]=Math.min(max,Math.max(min,Number.isFinite(Number(d[k]))?Number(d[k]):defaults[k]));
 if(typeof d.crest==='string'&&d.crest.length<1500000&&/^data:image\/webp;base64,[a-z0-9+/=]+$/i.test(d.crest))s.crest=d.crest;
 return Object.freeze(s)
}
export function createStore(listener){
 let state=defaults,undo=[],redo=[],saved=false,group=null;
 try{const data=JSON.parse(localStorage.getItem(key));if(data?.version===1){state=normalize(data.design);saved=true}}catch{}
 const emit=()=>listener(state,{undo:undo.length,redo:redo.length,saved});
 return {get:()=>state,emit,seal(){group=null},change(patch,editGroup=null){const next=normalize({...state,...patch});if(JSON.stringify(next)===JSON.stringify(state))return;if(!editGroup||group!==editGroup)undo=[...undo.slice(-39),state];group=editGroup;redo=[];state=next;saved=false;emit()},back(){group=null;if(!undo.length)return;redo.push(state);state=undo.pop();saved=false;emit()},forward(){group=null;if(!redo.length)return;undo.push(state);state=redo.pop();saved=false;emit()},
 save(){try{localStorage.setItem(key,JSON.stringify({version:1,design:state}));saved=true;emit();return true}catch{return false}}}
}

