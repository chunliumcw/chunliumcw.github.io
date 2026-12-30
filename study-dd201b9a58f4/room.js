(()=>{
'use strict';
const box=document.querySelector('#code'),go=document.querySelector('#go'),msg=document.querySelector('#msg'),main=document.querySelector('main');
const url=s=>new URL(s,location.href).href;
const name=n=>String(n).padStart(2,'0');
const file=n=>url(name(n)+'.bin');
const cacheName='study-'+location.pathname.split('/').slice(0,-1).join('/')+'-files-v1';
const registration='serviceWorker' in navigator?navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):null;
let active,job=0;
async function unpack(raw,key,n){
 const data=new Uint8Array(raw);
 const zipped=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:new TextEncoder().encode('room-v1-'+name(n)),tagLength:128},key,data.slice(12));
 const stream=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).text();
}
const pieces={"1":2,"3":2,"4":2,"5":2,"6":2,"7":5,"8":2,"9":3,"10":2,"11":4,"12":3,"13":2,"14":2,"15":2,"16":3,"17":3,"18":3,"19":3};
async function retrieve(n){
 let count=pieces[n]||1,parts=[];
 for(let i=0;i<count;i++){
 const item=count===1?file(n):url(name(n)+'-'+i+'.bin');
 const r=await fetch(item,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('download');
 parts.push(await r.arrayBuffer())
 }
 return new Blob(parts,{type:'application/octet-stream'}).arrayBuffer()
}
async function load(key,n,save){
 let cache,copy;
 if(n>0&&'caches' in window)try{cache=await caches.open(cacheName);copy=await cache.match(file(n))}catch{}
 const raw=copy?await copy.arrayBuffer():await retrieve(n);
 const html=await unpack(raw,key,n);
 if(save&&!copy){if(!cache)throw Error('storage');await cache.put(file(n),new Response(raw,{headers:{'Content-Type':'application/octet-stream'}}))}
 return html
}
function lock(){
 ++job;
 if(active){delete active.room;active.remove();active=null}
 main.hidden=false;box.value='';msg.textContent='';go.disabled=false;go.textContent='Unlock →'
}
async function unlock(){
 if(go.disabled||active)return;
 const ticket=++job;
 const hex=box.value.replace(/[\s-]/g,'');box.value='';
 if(!/^[a-f0-9]{32}$/i.test(hex)){msg.textContent='Paste the entire 32-character code.';return}
 if(!globalThis.crypto?.subtle||!window.DecompressionStream){msg.textContent='Use an up-to-date browser and the secure site address.';return}
 go.disabled=true;go.textContent='Opening…';msg.textContent='';
 try{
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),a=>parseInt(a,16)),'AES-GCM',false,['decrypt']);
 const html=await load(key,0,false);
 if(job!==ticket)return;
 const f=document.createElement('iframe');active=f;
 f.title='Study room';f.room={registration,cacheName,file,lock,load:(n,save=false)=>load(key,n,save)};
 main.hidden=true;f.srcdoc=html;document.body.append(f)
 }catch(e){
 if(job!==ticket)return;
 lock();msg.textContent=e.name==='OperationError'?'Unable to unlock. Check the code and try again.':'Cannot open the room. Connect to the internet and try again.'
 }
}
if(top!==self){go.disabled=box.disabled=true;msg.textContent='Open the link in a new tab.';return}
go.onclick=unlock;box.onkeydown=e=>{if(e.key==='Enter')unlock()};
window.addEventListener('pagehide',lock);window.addEventListener('pageshow',e=>{if(e.persisted)lock()})
})();
