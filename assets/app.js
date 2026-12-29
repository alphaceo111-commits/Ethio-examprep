const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),app=$('#app'),go=h=>location.hash=h;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),ICON={Mathematics:I('calculator'),Physics:I('atom'),Chemistry:I('flask-conical'),Biology:I('leaf'),English:I('languages'),History:I('landmark'),Geography:I('globe'),Mixed:I('shuffle')};
const LESSON={Mathematics:{t:'Chapter 1: Algebraic Expressions',Lesson:'An algebraic expression combines variables, numbers and operations, for example 3x + 5.\n\nLike terms have the same variable part and can be added: 2x + 4x = 6x.',Exercises:'1. Simplify 5a + 2a − 3a.\n2. Simplify 4x + 7 − x.\n\nAnswers: 4a, 3x + 7',Summary:'Identify like terms, then combine their coefficients.'}};
const logo='<img class="logo" src="logo.svg" alt="">',brand=`<h1>ETHIO<span>EXAM PREP</span></h1>`;
const head=(t,r='')=>`<div class="top"><a href="javascript:history.back()">${I('chevron-left')}</a>${t}<span>${r}</span></div>`;
const nav=p=>`<nav class="nav" aria-label="Main">${[['profile','user','Profile'],['mission','target','Mission'],['home','graduation-cap','Study'],['exams','clipboard-check','Exam'],['learn','book-open','Learn']].map(([k,i,l])=>`<a class="${k===p?'on':''} ${k==='home'?'mid':''}" href="#${k}" ${k===p?'aria-current="page"':''}><b>${I(i)}</b>${l}</a>`).join('')}</nav>`;
const field=(id,icon,ph,t='text')=>`<label class="field">${icon}<input id="${id}" type="${t}" placeholder="${ph}" aria-label="${ph}">${t==='password'?'<button type="button" class="eye" aria-label="Show password">'+I('eye')+'</button>':''}</label>`;
const row=(href,icon,name,sub='')=>`<a class="row" href="#${href}"><i>${icon}</i><span>${name}<small>${sub}</small></span>${I('chevron-right')}</a>`;
let timer,result,tab='Lesson';
function auth(reg){
 app.innerHTML=`<div class="scene"><div class="page c">${logo}${brand}<h2>${reg?'Create Account':'Welcome Back!'}</h2><p>${reg?'Start your learning journey':'Sign in to continue your journey'}</p>
 ${reg?field('name',I('user'),'Display Name')+field('username',I('id-card'),'Username')+field('email',I('mail'),'Email Address','email'):field('email',I('mail'),'Email or Username')}${field('pw',I('lock'),'Password','password')}
 ${reg?field('pw2',I('lock'),'Confirm Password','password')+`<label class="field">${I('graduation-cap')}<select id="grade"><option value="">Select Grade</option>${[9,10,11,12].map(g=>`<option value="${g}">Grade ${g}</option>`).join('')}</select></label>`:'<div class="flex"><label><input type="checkbox" id="rem" checked> Remember me</label><a href="#forgot">Forgot Password?</a></div>'}
 <p id="msg" role="status"></p><button class="btn" id="ok">${reg?'Sign Up':'Sign In'} ${I('arrow-right')}</button>
 ${reg?'<p>Already have an account? <a href="#login">Sign In</a></p>':'<p><small>Other sign-in options are not available yet</small></p><div class="flex" style="justify-content:center">'+['Google','Telegram','Apple'].map(x=>`<button class="btn ghost" disabled>${x}</button>`).join('')+'</div><p>Don’t have an account? <a href="#register">Sign Up</a></p>'}</div></div>`;
 $$('.eye').forEach(e=>e.onclick=()=>{const i=e.previousElementSibling;i.type=i.type==='text'?'password':'text'});
 $$('.soc').forEach(b=>b.onclick=()=>$('#msg').textContent='This sign-in is not set up yet. It needs Supabase.');
 $('#ok').onclick=async()=>{const b=$('#ok');b.disabled=true;b.classList.add('loading');const v=id=>$('#'+id).value.trim(),pw=$('#pw').value;try{
  if(!reg){await Backend.login(v('email').toLowerCase(),pw);store.set('remember',$('#rem').checked);return go('home')}
  const d={name:v('name'),username:v('username').toLowerCase(),email:v('email').toLowerCase(),pw,grade:+v('grade')};
  if(!d.name||!/^[\w]{3,20}$/.test(d.username))throw Error('Enter a name and a username of 3–20 letters or numbers.');
  if(!/^\S+@\S+\.\S+$/.test(d.email))throw Error('Enter a valid email.');if(pw.length<8)throw Error('Password needs 8 or more characters.');if(pw!==$('#pw2').value)throw Error('Passwords do not match.');if(!d.grade)throw Error('Select your grade.');
  await Backend.register(d);store.set('remember',true);go('home')}catch(x){$('#msg').textContent=x.message}finally{b.disabled=false;b.classList.remove('loading')}}}
function stats(u){const h=u.history,c=h.reduce((n,x)=>n+x.score,0),t=h.reduce((n,x)=>n+x.total,0),days=new Set(h.map(x=>x.date));let streak=0;for(let d=new Date();days.has(d.toLocaleDateString());d.setDate(d.getDate()-1))streak++;
 return{pct:t?Math.round(100*c/t):0,streak,mins:Math.round(h.reduce((n,x)=>n+(x.secs||0),0)/60)}}
function start(sub){const q=[...(sub==='Mixed'?Object.values(BANK).flat():BANK[sub])].sort(()=>Math.random()-.5).slice(0,20);
 store.set('exam',{user:Backend.user().email,sub,q,a:{},f:{},i:0,start:Date.now(),end:Date.now()+q.length*60000});go('exam')}
function finish(){const e=store.get('exam'),u=Backend.user();if(!e)return;const score=e.q.filter((q,i)=>e.a[i]===q[2]).length,skip=e.q.filter((q,i)=>e.a[i]===undefined).length,secs=Math.round((Math.min(Date.now(),e.end)-e.start)/1000);
 result={...e,score,skip};u.history.unshift({sub:e.sub,score,total:e.q.length,secs,date:new Date().toLocaleDateString()});Backend.save(u);store.set('exam',null);location.replace('#result')}
const clock=s=>[s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
function exam(){const e=store.get('exam'),u=Backend.user();if(!e||e.user!==u.email)return go('exams');if(Date.now()>=e.end)return finish();
 const [q,o]=e.q[e.i],m=u.marks.includes(q),last=e.i===e.q.length-1,set=x=>{store.set('exam',{...e,...x});render()};
 app.innerHTML=head(e.sub+' Practice',`<button class="iconbtn ${m?'on':''}" id="mk" aria-label="Bookmark">${I(m?'bookmark-check':'bookmark')}</button>`)+`<div class="page"><p class="c">${I('clock')} <b id="t"></b></p><div class="sheet"><h3>Q.${e.i+1} ${esc(q)}</h3>${o.map((x,n)=>`<button class="opt ${e.a[e.i]===n?'on':''}"><b>${'ABCD'[n]}</b>${esc(x)}</button>`).join('')}<p class="c"><button class="opt" id="fl" style="width:auto">${I('flag')} ${e.f[e.i]?'Flagged':'Flag'}</button></p><div class="nums">${e.q.map((x,n)=>`<button class="${e.a[n]!==undefined?'on':''} ${e.f[n]||n===e.i?'f':''}">${n+1}</button>`).join('')}</div></div>
 <div class="flex"><button class="btn ghost" id="p" ${e.i?'':'disabled'}>${I('chevron-left')} Previous</button><button class="btn" id="n">${last?'Submit':'Next '+I('chevron-right')}</button></div></div>`;
 $$('.opt:not(#fl)').forEach((b,n)=>b.onclick=()=>set({a:{...e.a,[e.i]:n}}));$$('.nums button').forEach((b,n)=>b.onclick=()=>set({i:n}));
 $('#fl').onclick=()=>set({f:{...e.f,[e.i]:!e.f[e.i]}});$('#mk').onclick=()=>{u.marks=m?u.marks.filter(x=>x!==q):[...u.marks,q];Backend.save(u);render()};
 $('#p').onclick=()=>set({i:e.i-1});$('#n').onclick=()=>last?finish():set({i:e.i+1});
 const tick=()=>{const s=Math.ceil((e.end-Date.now())/1000);if(s<=0)return finish();$('#t').textContent=clock(s)};timer=setInterval(tick,500);tick()}
function render(){clearInterval(timer);const [p,arg]=location.hash.slice(1).split('/'),u=Backend.user();
 if(p==='register')return auth(true);
 if(p==='forgot'){app.innerHTML=`<div class="scene"><div class="page c">${logo}<h2>Forgot Password?</h2><p>Email reset needs the Supabase connection, which is not set up yet.</p><a class="btn" href="#login">Back to Sign In</a></div></div>`;return}
 if(!u)return auth(false);
 if(p==='exam')return exam();
 const s=stats(u),ring=(v,t=v+'%')=>`<div class="ring" style="--p:${v}"><b>${t}</b></div>`,av=`<div class="avatar">${esc(u.name[0].toUpperCase())}</div>`;
 const marks=u.marks.map(q=>`<div class="row">${I('bookmark')} ${esc(q)}</div>`).join(''),list=(to,names)=>names.map(n=>row(to+'/'+n,ICON[n],n,n==='Mixed'?'All subjects':`${BANK[n].length} sample questions`)).join('');
 let h;
 const today=u.history.filter(x=>x.date===new Date().toLocaleDateString()),goals=[['Finish one exam today',today.length,1,'exams'],['Answer 10 questions today',today.reduce((n,x)=>n+x.total,0),10,'exams'],['Save 3 questions to review',u.marks.length,3,'exams']];
 if(p==='mission')h=head('Daily Mission')+`<div class="page">${goals.map(([t,v,g,to])=>row(to,I(v>=g?'check':'target'),t,`${Math.min(v,g)} of ${g}`)).join('')}${row('progress',I('chart-column'),'My Progress','Accuracy and exam history')}</div>`;
 else if(p==='learn')h=head('My Subjects')+`<div class="page"><label class="field">${I('search')}<input id="find" placeholder="Search subjects…"></label>${list('lesson',Object.keys(BANK))}</div>`;
 else if(p==='lesson'){const l=LESSON[arg];h=head(esc(arg))+`<div class="page"><div class="sheet">${l?`<h3>${l.t}</h3><div class="flex">${['Lesson','Exercises','Summary'].map(t=>`<button class="opt tab ${t===tab?'on':''}" style="justify-content:center">${t}</button>`).join('')}</div><div class="banner c" style="background:#0b1d55;color:#fff">3x + 5</div><p style="white-space:pre-line">${l[tab]}</p><small>Sample lesson, not official curriculum.</small>`:'<h3>Lessons pending</h3><p>No verified lesson has been added for this subject yet.</p>'}</div><a class="btn" href="#mock/${arg}">Practice questions ${I('arrow-right')}</a></div>`}
 else if(p==='exams')h=head('Examinations')+`<div class="page">${list('mock',['Mixed',...Object.keys(BANK)])}</div>`;
 else if(p==='mock'){const n=BANK[arg]?arg:'Mixed';h=head(n+' Exam')+`<div class="page c"><div class="hero">${I('trophy')}</div><h2>Ready?</h2><p>One minute per question, instant results.</p><button class="btn" id="go" data-s="${n}">Start Exam ${I('arrow-right')}</button></div>`}
 else if(p==='result'&&result){const r=result,t=r.q.length,pct=Math.round(100*r.score/t);h=`<div class="page c"><div class="hero">${I('trophy')}</div><h1><span>Exam Completed!</span></h1><div style="display:flex;justify-content:center">${ring(pct)}</div><p>${r.score} / ${t}</p><div class="glass flex" style="padding:14px;justify-content:space-around"><div>${I('check')}<br>${r.score}<br>Correct</div><div>${I('x')}<br>${t-r.score-r.skip}<br>Incorrect</div><div>${I('minus')}<br>${r.skip}<br>Skipped</div></div><button class="btn ghost" id="rv">Review Answers</button><a class="btn" href="#home">Back to Dashboard</a><div id="rev"></div></div>`}
 else if(p==='progress')h=head('My Progress')+`<div class="page"><div class="glass flex" style="padding:16px">${ring(s.pct)}<span>Average accuracy<br>${u.history.length} exams taken</span></div>${u.history.map(x=>`<div class="row"><i>${I('trophy')}</i><span>${x.sub}: ${x.score}/${x.total}<small>${x.date}</small></span></div>`).join('')||'<p>No results yet. Take an exam to start.</p>'}</div>`;
 else if(p==='marks')h=head('Bookmarks')+`<div class="page">${marks||'<p>Tap the bookmark button during practice to save a question.</p>'}</div>`;
 else if(p==='papers')h=head('Past Papers')+'<div class="page c"><p>No verified past papers have been added yet.</p></div>';
 else if(p==='profile')h=head('My Profile')+`<div class="page c"><div style="display:grid;place-items:center">${av}</div><h2>${esc(u.name)}</h2><p>${esc(u.username||'')}</p><div class="glass" style="padding:14px;text-align:left">${I('graduation-cap')} Grade ${u.grade||'–'}<br>${I('mail')} ${esc(u.email)}<br>Joined ${u.joined||'–'}</div>${row('progress',I('chart-column'),'My Progress')}${row('marks',I('bookmark'),'Bookmarks')}<button class="row" id="out"><i>${I('log-out')}</i><span>Logout</span></button></div>`;
 else h=`<div class="page"><div class="flex" style="justify-content:flex-start">${av}<div><b>${esc(u.name)}</b><br>Grade ${u.grade||'–'}</div></div><div class="glass" style="padding:14px;margin-top:12px"><b>Your Progress</b><div class="flex">${ring(s.pct)}<div>${I('flame')} Streak<br><b>${s.streak} days</b></div><div>${I('clock')} Exam time<br><b>${s.mins} min</b></div></div></div><div class="banner">Dream Big<b>Prepare Well!</b><small>Be ready for your examination</small></div><h2>Quick Access</h2><div class="grid">${[['learn',I('book-open'),'Study Materials'],['exams',I('circle-help'),'Practice Questions'],['mock/Mixed',I('list-checks'),'Examinations'],['papers',I('folder-open'),'Past Papers']].map(x=>`<a class="glass" href="#${x[0]}"><b>${x[1]}</b>${x[2]}</a>`).join('')}</div></div>`;
 const act={learn:'learn',lesson:'learn',exams:'exams',mock:'exams',papers:'exams',result:'exams',mission:'mission',progress:'mission',profile:'profile',marks:'profile'}[p]||'home';
 app.innerHTML=h+nav(act);
 $$('.tab').forEach(b=>b.onclick=()=>{tab=b.textContent;render()});
 $('#find')?.addEventListener('input',e=>$$('a.row').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none'));
 $('#go')?.addEventListener('click',e=>start(e.target.dataset.s));
 $('#out')?.addEventListener('click',()=>{Backend.logout();go('login')});
 $('#rv')?.addEventListener('click',()=>$('#rev').innerHTML=result.q.map(([q,o,c],i)=>`<div class="row"><span>${esc(q)}<small>Yours: ${esc(o[result.a[i]]??'Skipped')}<br>Correct: ${esc(o[c])}</small></span></div>`).join(''))}
if(store.get('remember')===false)Backend.logout();
app.innerHTML=`<div class="splash">${logo}${brand}<p>Learn • Practice • Excel</p><div class="spin"></div><p>Loading your future…</p><p class="by">Powered by <b>ALPHA</b></p></div>`;
setTimeout(()=>{onhashchange=render;render()},2000);
addEventListener('pointerdown',e=>{const t=e.target.closest('button,a');if(t&&!t.disabled)navigator.vibrate?.(10)});