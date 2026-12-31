/* ETHIO EXAM PREP: Supabase Auth + the project's existing RLS-protected schema. */
const store={get:(k,d=null)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch{return d}},set:(k,v)=>{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}};
const cfg=()=>window.ETHIO_CONFIG||{};
const configured=()=>/^https:\/\/[\w.-]+\.supabase\.co\/?$/.test(cfg().SUPABASE_URL||'')&&!!cfg().SUPABASE_ANON_KEY;
let activeUser=null,session=store.get('sb_session');
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
const Backend={
 isConfigured:configured,
 user:()=>activeUser||store.get('profile_cache'),
 async request(path,{method='GET',body,token,prefer}={}){
  if(!configured())throw Error('The Supabase connection is not configured.');
  const headers={'apikey':cfg().SUPABASE_ANON_KEY,'Content-Type':'application/json'};
  if(token||session?.access_token)headers.Authorization='Bearer '+(token||session.access_token);
  if(prefer)headers.Prefer=prefer;
  if(window.EthioNative?.request){return await new Promise((resolve,reject)=>{const id='r'+Date.now()+Math.random().toString(36).slice(2);window.__ethioPending=window.__ethioPending||{};window.__ethioPending[id]=(code,raw)=>{delete window.__ethioPending[id];let parsed=null;try{parsed=raw?JSON.parse(raw):null}catch{parsed=raw}if(code>=200&&code<300)resolve(parsed);else reject(Error(parsed?.msg||parsed?.message||parsed?.error_description||parsed?.error||`Supabase request failed (${code||'network'})`));};window.EthioNative.request(cfg().SUPABASE_URL.replace(/\/$/,'')+path,method,body===undefined?'':JSON.stringify(body),token||session?.access_token||'',prefer||'',cfg().SUPABASE_ANON_KEY,id);});}
  let res;try{res=await fetch(cfg().SUPABASE_URL.replace(/\/$/,'')+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});}catch(e){throw Error('Cannot reach Supabase. Check your internet connection.');}
  const raw=await res.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{data=raw}
  if(!res.ok)throw Error(data?.msg||data?.message||data?.error_description||data?.error||`Supabase request failed (${res.status})`);return data;
 },
 async loadProfile(authUser){
  const id=authUser.id;
  let rows=await this.request('/rest/v1/profiles?select=id,display_name,username,grade,stream,national_id,terms_accepted_at,terms_version,preferred_language,created_at&id=eq.'+encodeURIComponent(id));
  let p=rows?.[0];
  if(!p){p={id,display_name:authUser.user_metadata?.display_name||authUser.user_metadata?.name||'',username:(authUser.user_metadata?.username||('student_'+String(id).replace(/-/g,'').slice(0,8))).toLowerCase(),grade:Number(authUser.user_metadata?.grade)||12,stream:authUser.user_metadata?.stream==='social'?'social':'natural',national_id:authUser.user_metadata?.national_id||null,terms_accepted_at:authUser.user_metadata?.terms_accepted_at||null,terms_version:authUser.user_metadata?.terms_version||null,preferred_language:'en'};await this.request('/rest/v1/profiles',{method:'POST',body:p,prefer:'return=minimal'});}
  else {
   const patch={};
   const displayName=authUser.user_metadata?.display_name||authUser.user_metadata?.name||'';
   if(!p.display_name&&displayName)patch.display_name=displayName;
   if(!p.username&&authUser.user_metadata?.username)patch.username=String(authUser.user_metadata.username).toLowerCase();
   if(Number(authUser.user_metadata?.grade)>=9&&Number(authUser.user_metadata?.grade)<=12)patch.grade=Number(authUser.user_metadata.grade);
   if(['natural','social'].includes(authUser.user_metadata?.stream))patch.stream=authUser.user_metadata.stream;
   if(Object.keys(patch).length){await this.request('/rest/v1/profiles?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:patch,prefer:'return=minimal'});p={...p,...patch};}
  }
  const [attempts,bookmarks]=await Promise.all([
   this.request('/rest/v1/student_exam_attempts?select=attempt_id,mode,subject,question_count,correct_count,completed_at&user_id=eq.'+encodeURIComponent(id)+'&order=completed_at.desc'),
   this.request('/rest/v1/student_bookmarks?select=question_id&user_id=eq.'+encodeURIComponent(id)+'&is_bookmarked=eq.true')
  ]);
  const history=(attempts||[]).map(a=>({id:a.attempt_id,sub:a.subject,score:Number(a.correct_count)||0,total:Number(a.question_count)||0,secs:0,date:a.completed_at?new Date(a.completed_at).toLocaleDateString():''}));
  activeUser={id,email:authUser.email,name:p.display_name||authUser.user_metadata?.name||'',username:p.username||'',grade:p.grade||12,stream:p.stream||'natural',nationalId:p.national_id||'',role:authUser.app_metadata?.role||'',permissions:authUser.app_metadata?.permissions||[],history,marks:(bookmarks||[]).map(x=>x.question_id),joined:p.created_at||''};
  store.set('profile_cache',activeUser);store.set('saved_marks',activeUser.marks);return activeUser;
 },
 async persistSession(s){session=s||null;store.set('sb_session',session);if(!session){activeUser=null;store.set('profile_cache',null);store.set('saved_marks',[]);}},
 async restore(){if(!configured()||!session?.access_token){activeUser=null;store.set('profile_cache',null);return null;}try{if(session.expires_at&&Date.now()/1000>session.expires_at-60){if(!session.refresh_token)throw Error('Session expired');const n=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}});session={...n,expires_at:Math.floor(Date.now()/1000)+(n.expires_in||3600)};store.set('sb_session',session);}const u=await this.request('/auth/v1/user',{token:session.access_token});if(session.refresh_token&&(session.user?.app_metadata?.role!==u.app_metadata?.role||JSON.stringify(session.user?.app_metadata?.permissions||[])!==JSON.stringify(u.app_metadata?.permissions||[]))){const n=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}});session={...n,expires_at:Math.floor(Date.now()/1000)+(n.expires_in||3600)};store.set('sb_session',session);return await this.loadProfile(n.user||u);}return await this.loadProfile(u);}catch(e){if(/invalid|expired|session/i.test(e.message)){await this.persistSession(null);return null;}throw e;}},
 async register({name,username,nationalId,email,pw,grade,stream,termsAccepted}){if(!nationalId||!termsAccepted)throw Error('National ID and acceptance of the Terms and Privacy Policy are required.');const d=await this.request('/auth/v1/signup',{method:'POST',body:{email,password:pw,data:{name,display_name:name,username,national_id:nationalId,grade,stream,terms_accepted_at:new Date().toISOString(),terms_version:'2026-12-29'}}});if(!d?.access_token){if(!d?.user)throw Error('Signup did not return an account. Check your details and try again.');if(Array.isArray(d.user.identities)&&d.user.identities.length===0)throw Error('An account with this email may already exist. Try signing in or reset your password.');return {needsVerification:true,email};}session={...d,expires_at:Math.floor(Date.now()/1000)+(d.expires_in||3600)};store.set('sb_session',session);await this.loadProfile(d.user);return activeUser;},
 async verifySignupOtp(email,token){const d=await this.request('/auth/v1/verify',{method:'POST',body:{type:'signup',email,token}});if(!d?.access_token||!d?.user)throw Error('The code was not accepted. Request a new code and try again.');session={...d,expires_at:Math.floor(Date.now()/1000)+(d.expires_in||3600)};store.set('sb_session',session);await this.loadProfile(d.user);return activeUser;},
 async resendSignupOtp(email){await this.request('/auth/v1/resend',{method:'POST',body:{type:'signup',email}});},
 async login(email,pw){if(!email.includes('@'))throw Error('Sign in using your registered email address.');let d;try{d=await this.request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:pw}});}catch(e){if(/email not confirmed|email_not_confirmed/i.test(e.message))throw Error('Verify your email using the 6-digit code before signing in.');throw e;}session={...d,expires_at:Math.floor(Date.now()/1000)+(d.expires_in||3600)};store.set('sb_session',session);await this.loadProfile(d.user);return activeUser;},
 async resetPassword(email){if(!/^\S+@\S+\.\S+$/.test(email))throw Error('Enter a valid email address.');await this.request('/auth/v1/recover',{method:'POST',body:{email}});},
 async save(x){if(!session?.access_token||!x?.id)throw Error('Your session has expired. Please sign in again.');await this.request('/rest/v1/profiles?id=eq.'+encodeURIComponent(x.id),{method:'PATCH',body:{display_name:x.name,username:x.username,grade:x.grade,stream:x.stream||'natural'},prefer:'return=minimal'});
  const old=store.get('saved_marks',[]),next=x.marks||[];const removed=old.filter(q=>!next.includes(q)),added=next.filter(q=>!old.includes(q));
  for(const q of removed)await this.request('/rest/v1/student_bookmarks?user_id=eq.'+encodeURIComponent(x.id)+'&question_id=eq.'+encodeURIComponent(q),{method:'DELETE'});
  if(added.length)await this.request('/rest/v1/student_bookmarks',{method:'POST',body:added.map(question_id=>({user_id:x.id,question_id,is_bookmarked:true})),prefer:'resolution=merge-duplicates,return=minimal'});
  activeUser={...x};store.set('profile_cache',activeUser);store.set('saved_marks',next);return activeUser;
 },
 async listPublishedAnnouncements(){const rows=await this.request('/rest/v1/announcements?select=id,title,body,published_at&not.published_at.is.null&order=published_at.desc&limit=5');return Array.isArray(rows)?rows:[];},
 async listPublishedPapers({grade,stream}={}){
  const q=new URLSearchParams({select:'id,title,exam_year,calendar_system,exam_type,grade,stream,subject_id,session_label,source_title,source_url,storage_path,original_filename,duration_minutes,total_marks',verification_status:'eq.published',order:'exam_year.desc,title.asc'});
  if(grade)q.set('grade','eq.'+Number(grade));
  if(stream)q.set('or','(stream.eq.'+stream+',stream.eq.both,stream.is.null)');
  const rows=await this.request('/rest/v1/papers?'+q.toString());
  return Array.isArray(rows)?rows:[];
 },
 async listPublishedTextbooks({grade}={}) {
  const q=new URLSearchParams({select:'id,grade,subject,title,source_name,source_url,file_size_label,storage_path,original_filename,sha256,content_type',is_published:'eq.true',order:'grade.asc,subject.asc'});
  if(grade)q.set('grade','eq.'+Number(grade));
  const rows=await this.request('/rest/v1/textbook_catalog?'+q.toString());
  return Array.isArray(rows)?rows:[];
 },
 async listPublishedNotes({grade,subject}={}) {
  const q=new URLSearchParams({select:'id,grade,subject,title,body',is_published:'eq.true',order:'grade.asc,subject.asc,title.asc'});
  if(grade)q.set('grade','eq.'+Number(grade));
  if(subject)q.set('subject','eq.'+subject);
  const rows=await this.request('/rest/v1/revision_notes?'+q.toString());
  return Array.isArray(rows)?rows:[];
 },
 async listPublishedExamSources({grade}={}) {
  const q=new URLSearchParams({select:'id,title,grade,exam_year,calendar_system,paper_count,subject_count,question_count,subjects,source_title,source_url',is_published:'eq.true',order:'exam_year.desc,title.asc'});
  if(grade)q.set('grade','eq.'+Number(grade));
  const rows=await this.request('/rest/v1/exam_sources?'+q.toString());
  return Array.isArray(rows)?rows:[];
 },
 async recordExam(user,exam,score,total){if(!session?.access_token)throw Error('Your session has expired. Please sign in again.');const row={attempt_id:exam._attempt_id||(exam._attempt_id=uuid()),user_id:user.id,mode:exam.mode==='past_paper'?'past_paper':(exam.sub==='Mixed'?'mock_exam':'practice'),subject:exam.sub,question_count:total,correct_count:score,completed_at:exam._completed_at||(exam._completed_at=new Date().toISOString())};await this.request('/rest/v1/student_exam_attempts',{method:'POST',body:row,prefer:'resolution=merge-duplicates,return=minimal'});return row;},
 async recordProgress(user,exam){if(!session?.access_token)throw Error('Your session has expired. Please sign in again.');const answered=exam.q.map((item,index)=>({item,index})).filter(x=>Number.isInteger(exam.a[x.index]));exam._progress_ids=exam._progress_ids||exam.q.map(()=>uuid());const rows=answered.map(({item,index})=>({event_id:exam._progress_ids[index],user_id:user.id,question_id:item[0],selected_answer:exam.a[index],is_correct:exam.a[index]===item[2]}));if(rows.length)await this.request('/rest/v1/student_progress_events',{method:'POST',body:rows,prefer:'resolution=merge-duplicates,return=minimal'});return rows.length;},
 async logout(){try{if(session?.access_token&&configured())await this.request('/auth/v1/logout',{method:'POST'});}finally{await this.persistSession(null);}}
 ,
 async uploadPdf(file,folder){
  if(!session?.access_token)throw Error('Sign in again before uploading.');
  if(!file||!(file.type==='application/pdf'||/\.pdf$/i.test(file.name||'')))throw Error('Choose a PDF file.');
  if(file.size>50*1024*1024)throw Error('PDF must be 50 MB or smaller.');
  const safe=String(file.name||'document.pdf').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-+|-+$/g,'').slice(-100)||'document.pdf';
  const path=String(folder||'documents')+'/'+uuid()+'-'+safe;
  let sha256=null;if(globalThis.crypto?.subtle){const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());sha256=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('')}
  const url=cfg().SUPABASE_URL.replace(/\/$/,'')+'/storage/v1/object/exam-documents/'+path.split('/').map(encodeURIComponent).join('/');
  const res=await fetch(url,{method:'POST',headers:{apikey:cfg().SUPABASE_ANON_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/pdf','x-upsert':'false'},body:file});
  const raw=await res.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{data=raw}
  if(!res.ok)throw Error(data?.message||data?.error||'PDF upload failed ('+res.status+').');
  return {path,url:cfg().SUPABASE_URL.replace(/\/$/,'')+'/storage/v1/object/public/exam-documents/'+path.split('/').map(encodeURIComponent).join('/'),sha256,filename:file.name,content_type:'application/pdf'};
 },
 async deletePdf(path){
  if(!path||!session?.access_token)return;
  const res=await fetch(cfg().SUPABASE_URL.replace(/\/$/,'')+'/storage/v1/object/exam-documents/'+String(path).split('/').map(encodeURIComponent).join('/'),{method:'DELETE',headers:{apikey:cfg().SUPABASE_ANON_KEY,Authorization:'Bearer '+session.access_token}});
  if(!res.ok&&res.status!==404){const raw=await res.text();throw Error(raw||'PDF delete failed ('+res.status+').')}
 },
 async adminAccounts(){return await this.request('/rest/v1/rpc/admin_list_accounts',{method:'POST',body:{}});},
 async adminStudents(){return await this.request('/rest/v1/rpc/admin_list_students',{method:'POST',body:{}});},
 async updateStudent(userId,displayName,username,grade,stream){return await this.request('/rest/v1/rpc/admin_update_student_profile',{method:'POST',body:{target_user:userId,new_display_name:displayName,new_username:username,new_grade:Number(grade),new_stream:stream}})},
 async setAdminRole(userId,role,permissions){return await this.request('/rest/v1/rpc/admin_set_account_role',{method:'POST',body:{target_user:userId,new_role:role,new_permissions:permissions||[]}});}

};