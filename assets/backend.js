// Accounts and results are stored on this phone. Replace these functions with Supabase calls.
const store={get:(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set:(k,v)=>localStorage[k]=JSON.stringify(v)};
const hash=async s=>crypto.subtle?[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].join('.'):String([...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261));
const Backend={
 user:()=>store.get('users',{})[store.get('session')],
 async register({name,username,email,pw,grade}){const u=store.get('users',{});if(u[email])throw Error('That email already has an account.');if(Object.values(u).some(x=>x.username===username))throw Error('That username is taken.');u[email]={name,username,email,grade,pw:await hash(email+pw),history:[],marks:[],joined:new Date().toLocaleDateString()};store.set('users',u);store.set('session',email)},
 async login(id,pw){const x=Object.values(store.get('users',{})).find(x=>x.email===id||x.username===id);if(!x||x.pw!==await hash(x.email+pw))throw Error('Wrong login or password.');store.set('session',x.email)},
 save(x){const u=store.get('users',{});u[x.email]=x;store.set('users',u)},
 logout(){store.set('session',null)}};
