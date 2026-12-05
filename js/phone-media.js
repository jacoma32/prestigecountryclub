// User-scoped local media: videos never inflate the cloud save on a coin purchase.
export function mediaStore(username){
 let opening;
 function db(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   const req=indexedDB.open('pcc-camera-'+username.toLowerCase(),1);
   req.onupgradeneeded=()=>req.result.createObjectStore('media',{keyPath:'id'});
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>{opening=null;reject(req.error)};
  });return opening;
 }
 async function request(mode,fn){
  const conn=await db();return new Promise((resolve,reject)=>{
   const tx=conn.transaction('media',mode),q=fn(tx.objectStore('media'));
   tx.oncomplete=()=>resolve(q.result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Media could not be saved.'));
  });
 }
 return {all:()=>request('readonly',s=>s.getAll()),get:id=>request('readonly',s=>s.get(id)),add:(kind,blob)=>request('readwrite',s=>s.add({id:crypto.randomUUID(),date:new Date().toISOString(),kind,blob}))};
}
