const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),app=$('#app'),go=h=>location.hash=h;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),ICON={Mathematics:I('calculator'),Physics:I('atom'),Chemistry:I('flask-conical'),Biology:I('leaf'),English:I('languages'),History:I('landmark'),Geography:I('globe'),Mixed:I('shuffle')};
const LESSON={Mathematics:{t:'Chapter 1: Algebraic Expressions',Lesson:'An algebraic expression combines variables, numbers and operations, for example 3x + 5.\n\nLike terms have the same variable part and can be added: 2x + 4x = 6x.',Exercises:'1. Simplify 5a + 2a − 3a.\n2. Simplify 4x + 7 − x.\n\nAnswers: 4a, 3x + 7',Summary:'Identify like terms, then combine their coefficients.'}};
const logo='',brand=`
ETHIOEXAM PREP
`;
const head=(t,r='')=>`
${I('chevron-left')}${t}${r}
`;
const nav=p=>`
${[['profile','user','Profile'],['mission','target','Mission'],['home','graduation-cap','Study'],['exams','clipboard-check','Exam'],['learn','book-open','Learn']].map(([k,i,l])=>`${I(i)}${l}`).join('')}
`;
const field=(id,icon,ph,t='text')=>`${icon}${t==='password'?''+I('eye')+'':''}`;
const row=(href,icon,name,sub='')=>`${icon}${name}${sub}${I('chevron-right')}`;
let timer,result=store.get('last_result'),tab='Lesson',bookGrade=null;
store.set('exam_finishing',false);
function auth(reg){
app.innerHTML=`
${logo}${brand}
${reg?'Create Account':'Welcome Back!'}
${reg?'Start your learning journey':'Sign in to continue your journey'}
${reg?field('name',I('user'),'Display Name')+field('username',I('id-card'),'Username')+field('nationalId',I('id-card'),'Ethiopian National ID (Fayda or other)','text')+field('email',I('mail'),'Email Address','email'):field('email',I('mail'),'Email Address','email')}${field('pw',I('lock'),'Password','password')}
${reg?field('pw2',I('lock'),'Confirm Password','password')+`${I('graduation-cap')}Select Grade${[9,10,11,12].map(g=>`Grade ${g}`).join('')}${I('book-open')}Select StreamNatural ScienceSocial ScienceI have read and agree to the Terms of Use and Privacy Policy. I understand my National ID is collected for account identity and stored in my student profile.`:'
Remember meForgot Password?
'}
${reg?'Sign Up':'Sign In'} ${I('arrow-right')}
${reg?'
Already have an account? Sign In
':'
Other sign-in options are not available yet
'+['Google','Telegram','Apple'].map(x=>`${x}`).join('')+'
Don’t have an account? Sign Up
'}
`;
$$('.eye').forEach(e=>e.onclick=()=>{const i=e.previousElementSibling;i.type=i.type==='text'?'password':'text'});
$$('.soc').forEach(b=>b.onclick=()=>$('#msg').textContent='This sign-in is not set up yet. It needs Supabase.');
$('#ok').onclick=async()=>{const b=$('#ok');b.disabled=true;b.classList.add('loading');const v=id=>$('#'+id).value.trim(),pw=$('#pw').value;try{
if(!reg){await Backend.login(v('email').toLowerCase(),pw);store.set('remember',$('#rem').checked);return go('home')}
const d={name:v('name'),username:v('username').toLowerCase(),nationalId:v('nationalId').replace(/[\s-]/g,'').toUpperCase(),email:v('email').toLowerCase(),pw,grade:+v('grade'),stream:v('stream'),termsAccepted:$('#policyAccept').checked};
if(!d.name||!/^\w{3,20}$/.test(d.username))throw Error('Enter a name and a username of 3–20 letters or numbers.');
if(!/^[A-Z0-9]{6,32}$/.test(d.nationalId))throw Error('Enter a valid Ethiopian National ID (6–32 letters or numbers).');if(!d.termsAccepted)throw Error('You must accept the Terms of Use and Privacy Policy to create an account.');if(!/^\S+@\S+\.\S+$/.test(d.email))throw Error('Enter a valid email.');if(pw.length<8)throw Error('Password needs 8 or more characters.');if(pw!==$('#pw2').value)throw Error('Passwords do not match.');if(!d.grade)throw Error('Select your grade.');if(!d.stream)throw Error('Select Natural or Social Science.');
await Backend.register(d);store.set('remember',true);go('home')}catch(x){$('#msg').textContent=x.message}finally{b.disabled=false;b.classList.remove('loading')}}}
function stats(u){const h=u.history,c=h.reduce((n,x)=>n+x.score,0),t=h.reduce((n,x)=>n+x.total,0),days=new Set(h.map(x=>x.date));let streak=0;for(let d=new Date();days.has(d.toLocaleDateString());d.setDate(d.getDate()-1))streak++;
return{pct:t?Math.round(100*c/t):0,streak,mins:Math.round(h.reduce((n,x)=>n+(x.secs||0),0)/60)}}
function start(sub){const q=[...(sub==='Mixed'?Object.values(BANK).flat():BANK[sub])].sort(()=>Math.random()-.5).slice(0,20);
store.set('exam',{user:Backend.user().email,sub,q,a:{},f:{},i:0,start:Date.now(),end:Date.now()+q.length*60000});go('exam')}
async function finish(){const e=store.get('exam'),u=Backend.user();if(!e||store.get('exam_finishing'))return;store.set('exam_finishing',true);const score=e.q.filter((q,i)=>e.a[i]===q[2]).length,skip=e.q.filter((q,i)=>e.a[i]===undefined).length,secs=Math.round((Math.min(Date.now(),e.end)-e.start)/1000);
result={...e,score,skip};store.set('last_result',result);const historyItem={sub:e.sub,score,total:e.q.length,secs,date:new Date().toLocaleDateString()};u.history.unshift(historyItem);store.set('profile_cache',u);try{await Backend.recordExam(u,e,score,e.q.length);await Backend.recordProgress(u,e);}catch(err){const pending=store.get('pending_exam_sync',[]);pending.push({exam:e,score,total:e.q.length,progress:true});store.set('pending_exam_sync',pending);console.warn('Exam result queued for sync:',err.message);}store.set('exam',null);store.set('exam_finishing',false);location.replace('#result')}
const clock=s=>[s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
function exam(){const e=store.get('exam'),u=Backend.user();if(!e||e.user!==u.email)return go('exams');if(Date.now()>=e.end)return finish();
const [q,o]=e.q[e.i],m=u.marks.includes(q),last=e.i===e.q.length-1,set=x=>{store.set('exam',{...e,...x});render()};
app.innerHTML=head(e.sub+' Practice',`${I(m?'bookmark-check':'bookmark')}`)+`
${I('clock')}
Q.${e.i+1} ${esc(q)}
${o.map((x,n)=>`${'ABCD'[n]}${esc(x)}`).join('')}
${I('flag')} ${e.f[e.i]?'Flagged':'Flag'}
${e.q.map((x,n)=>`${n+1}`).join('')}
${I('chevron-left')} Previous${last?'Submit':'Next '+I('chevron-right')}
`;
$$('.opt:not(#fl)').forEach((b,n)=>b.onclick=()=>set({a:{...e.a,[e.i]:n}}));$$('.nums button').forEach((b,n)=>b.onclick=()=>set({i:n}));
$('#fl').onclick=()=>set({f:{...e.f,[e.i]:!e.f[e.i]}});$('#mk').onclick=async()=>{u.marks=m?u.marks.filter(x=>x!==q):[...u.marks,q];try{await Backend.save(u);}catch(err){$('#t').textContent=err.message;return;}render()};
$('#p').onclick=()=>set({i:e.i-1});$('#n').onclick=()=>last?finish():set({i:e.i+1});
const tick=()=>{const s=Math.ceil((e.end-Date.now())/1000);if(s<=0)return finish();$('#t').textContent=clock(s)};timer=setInterval(tick,500);tick()}
function render(){clearInterval(timer);const [p,arg]=location.hash.slice(1).split('/'),u=Backend.user();
if(p==='register')return auth(true);
if(p==='terms'){app.innerHTML=head('Terms of Use')+`
Effective date: 29 December 2026
Terms of Use
By creating an ETHIO EXAM PREP account, you agree to these terms. If you do not agree, do not create or use an account.
1. Educational service
The app provides study tools, practice questions, revision notes, links to textbooks and links to external learning resources. It is an educational aid, not an official examination authority and does not guarantee examination results.
2. Account information
You must provide accurate registration details, including your Ethiopian National ID, and keep your password confidential. You are responsible for activity under your account. Do not create an account using another person's identity.
3. Learning materials
Some books, videos and examination resources are hosted by third parties. Their availability, terms and content are controlled by those providers. Respect copyright and do not redistribute materials without permission.
4. Acceptable use
Do not misuse the service, attempt unauthorized access, disrupt the platform, upload unlawful content or interfere with other learners' accounts or data.
5. Availability and accuracy
We work to keep the app and its materials useful, but cannot guarantee uninterrupted service or that every external resource remains available or error-free. Verify important examination information with official education authorities.
6. Account suspension and deletion
Accounts may be restricted when necessary to protect users, service integrity or comply with law. You may request account deletion through the app operator; certain records may be retained where legally required.
7. Changes
These terms may be updated. The current version and effective date will be shown in the app.
8. Contact
For account or privacy requests, use the official ETHIO EXAM PREP support channel provided by the app operator.
Back to registration
`;return}
if(p==='privacy'){app.innerHTML=head('Privacy Policy')+`
Effective date: 29 December 2026
Privacy Policy
This policy explains how ETHIO EXAM PREP handles information when you use the app.
1. Information collected
Registration information includes your display name, username, email address, Ethiopian National ID, grade, stream and password credential. Supabase Authentication handles your password; the app does not store your plaintext password. Study activity may include bookmarks, exam attempts, answers and learning progress.
2. Why we use it
We use account details to create and secure your account, associate learning progress with you, provide grade-appropriate content, prevent duplicate or fraudulent accounts and respond to support or legal requests.
3. Where information is stored
Account and learning records are stored in the ETHIO EXAM PREP Supabase project. The app uses authenticated access and database row-level security for student records. Your National ID is sensitive personal information; it is stored as a profile field and should only be accessed by authorized services and personnel. Never share your password or ID publicly.
4. Sharing
We do not sell your personal information. Information may be processed by our infrastructure provider (Supabase) and by external websites you choose to open. Those third parties have their own privacy policies.
5. Retention and deletion
Information is retained while your account is active and for a reasonable period afterward where needed for security, dispute resolution or legal obligations. You may request account deletion through the app operator.
6. Security
We use authenticated sessions and access controls, but no internet service can guarantee absolute security. Use a unique password and keep your device protected.
7. Children and guardians
If you are under the age required to consent to online services in your jurisdiction, use the app only with the involvement and permission of a parent or legal guardian.
8. Your choices
You may stop using the app and request correction or deletion of account information. Some information may need to be retained where required by law.
9. Policy changes
We may update this policy and will show the current effective date in the app.
Back to registration
`;return}
if(p==='forgot'){app.innerHTML=`
${logo}
Forgot Password?
Enter your registered email address. We will send a password reset link.
${field('resetEmail',I('mail'),'Email Address','email')}
Send Reset LinkBack to Sign In
`;$('#resetBtn').onclick=async()=>{const b=$('#resetBtn');b.disabled=true;try{await Backend.resetPassword($('#resetEmail').value.trim());$('#msg').textContent='If the account exists, a password reset email has been sent.';}catch(e){$('#msg').textContent=e.message;}finally{b.disabled=false;}};return}
if(!u)return auth(false);
if(p==='exam')return exam();
const s=stats(u),ring=(v,t=v+'%')=>`
${t}
`,av=`
${esc(u.name[0].toUpperCase())}
`;
const marks=u.marks.map(q=>`
${I('bookmark')} ${esc(q)}
`).join(''),list=(to,names)=>names.map(n=>row(to+'/'+n,ICON[n],n,n==='Mixed'?'All subjects':`${BANK[n].length} sample questions`)).join('');
let h;
const today=u.history.filter(x=>x.date===new Date().toLocaleDateString()),goals=[['Finish one exam today',today.length,1,'exams'],['Answer 10 questions today',today.reduce((n,x)=>n+x.total,0),10,'exams'],['Save 3 questions to review',u.marks.length,3,'exams']];
if(p==='mission')h=head('Daily Mission')+`
${goals.map(([t,v,g,to])=>row(to,I(v>=g?'check':'target'),t,`${Math.min(v,g)} of ${g}`)).join('')}${row('progress',I('chart-column'),'My Progress','Accuracy and exam history')}
`;
else if(p==='learn')h=head('My Subjects')+`
${I('search')}${list('lesson',Object.keys(BANK))}
200 Short Revision Notes
Quick, grade-based revision across 13 school subjects. Search and filter notes by grade or subject.
Open Short Notes ${I('arrow-right')}
Video Lessons
Find topic-by-topic lessons from GlobeDock Academy. Choose your grade and subject.
Browse Video Lessons ${I('play-circle')}
Grade 9–12 Textbooks
Download textbooks as PDF and keep them on your device for offline study.
Browse Textbook Library ${I('arrow-right')}
`;
else if(p==='short-notes'){const parts=location.hash.slice(1).split('/'),g0=Number(parts[1])||Number(u.grade)||9,g=[9,10,11,12].includes(g0)?g0:9,subject=parts[2]?decodeURIComponent(parts[2]):'all',subjects=window.ETHIO_SHORT_NOTE_SUBJECTS,all=window.ETHIO_SHORT_NOTES,items=all.filter(x=>x.grade===g&&(subject==='all'||x.subject===subject));h=head('Short Revision Notes')+`
200 concise revision notes • 13 subjects${items.length} shown
Grade-specific key concepts, definitions and formulas for quick revision.
${I('graduation-cap')}${[9,10,11,12].map(x=>`Grade ${x}`).join('')}${I('book-open')}All subjects${subjects.map(x=>`${esc(x)}`).join('')}${I('search')}
${items.map((x,i)=>`
GRADE ${x.grade} • ${esc(x.subject.toUpperCase())}${String(i+1).padStart(2,'0')} / ${items.length}
${esc(x.title)}
${esc(x.body)}
`).join('')||'
No notes found for this selection.
'}
Study aid for revision. Use the matching grade textbook and teacher guidance for full explanations and curriculum coverage.
`;}
else if(p==='textbooks'){const g=Number(arg)||bookGrade||Number(u.grade)||9;bookGrade=[9,10,11,12].includes(g)?g:9;const books=window.ETHIO_TEXTBOOKS[bookGrade]||[];h=head('Textbook Library')+`
Grade 9–12 student textbooks. Choose a grade and open the source PDF page.
${[9,10,11,12].map(x=>`Grade ${x}`).join('')}
${books.length} verified catalogue entries • Grade ${bookGrade}PDFs are hosted by the source provider; internet is required to open/download them.
${books.map(([name,slug,size])=>`
${I('book-open')}${esc(name)}Grade ${bookGrade} • PDF • ${size}Open PDF
`).join('')}
More textbook resources
Some grades or subjects may not appear in the current catalogue. Browse the provider's complete catalogue rather than treating an unlisted title as available.
Browse all textbooks ${I('external-link')}
Source: EthiopiaTemari, which attributes its listed textbooks to the Ethiopian Ministry of Education.
`}
else if(p==='videos'){const parts=location.hash.slice(1).split('/'),g=[9,10,11,12].includes(Number(parts[1]))?Number(parts[1]):(Number(u.grade)||9),subjects=(window.ETHIO_TEXTBOOKS[g]||[]).map(x=>x[0]),sub=decodeURIComponent(parts[2]||subjects[0]||'Mathematics'),matches=window.ETHIO_VIDEOS.verified.filter(v=>v.grade===g&&v.subject.toLowerCase()===sub.toLowerCase()),searchUrl=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q),baseQuery=`Grade ${g} ${sub} Ethiopian new curriculum`,h=head('Video Lessons')+`
Video lessons for every available textbook subject. Browse the full subject catalogue, search any unit or topic, and watch verified lessons here.
${[9,10,11,12].map(x=>`Grade ${x}`).join('')}
${I('book-open')}${subjects.map(x=>`${esc(x)}`).join('')}${I('search')}Search all ${esc(sub)} units ${I('external-link')}
Grade ${g} • ${esc(sub)} • Verified embedded lessons${matches.length?matches.map(v=>`
${esc(v.title)}${esc(v.topic)}`).join(''):`
${I('play-circle')}No exact video ID has been verified for this subject yet.Use Search all units or enter a chapter/topic above. The search is restricted to GlobeDock Academy and this grade/subject.
`}${I('youtube')}GlobeDock Academy official channelOpen full video library${I('external-link')}
All subjects for Grade ${g}
${subjects.map(x=>`${esc(x)}`).join('')}
Only exact, checked video IDs are embedded. Other unit/topic matches are searched live on YouTube; unverified videos are not presented as confirmed matches.
`}
else if(p==='video'){const v=window.ETHIO_VIDEOS.verified.find(x=>x.id===arg);h=v?head('Video Lesson')+`
${esc(v.title)}
Back to ${esc(v.subject)} videos
`:head('Video unavailable')+'
This video is not in the verified catalogue.
'}
else if(p==='lesson'){const l=LESSON[arg];h=head(esc(arg))+`
${l?`
${l.t}
${['Lesson','Exercises','Summary'].map(t=>`${t}`).join('')}
3x + 5
${l[tab]}
Sample lesson, not official curriculum.`:'
Lessons pending
No verified lesson has been added for this subject yet.
'}
Practice questions ${I('arrow-right')}
`}
else if(p==='exams')h=head('Examinations')+`
${list('mock',['Mixed',...Object.keys(BANK)])}
`;
else if(p==='mock'){const n=BANK[arg]?arg:'Mixed';h=head(n+' Exam')+`
${I('trophy')}
Ready?
One minute per question, instant results.
Start Exam ${I('arrow-right')}
`}
else if(p==='result'&&result){const r=result,t=r.q.length,pct=Math.round(100*r.score/t);h=`
${I('trophy')}
Exam Completed!
${ring(pct)}
${r.score} / ${t}
${I('check')}
${r.score}
Correct
${I('x')}
${t-r.score-r.skip}
Incorrect
${I('minus')}
${r.skip}
Skipped
Review AnswersBack to Dashboard
`}
else if(p==='progress')h=head('My Progress')+`
${ring(s.pct)}Average accuracy
${u.history.length} exams taken
${u.history.map(x=>`
${I('trophy')}${x.sub}: ${x.score}/${x.total}${x.date}
`).join('')||'
No results yet. Take an exam to start.
'}
`;
else if(p==='marks')h=head('Bookmarks')+`
${marks||'
Tap the bookmark button during practice to save a question.
'}
`;
else if(p==='papers'){const years=window.ETHIO_PAPER_YEARS||[];h=head('Past Entrance Exams')+`
Grade 12 Ethiopian university entrance papers, organized by Ethiopian Calendar year. Open a year to browse the available subject papers, question PDFs and answer/explanation PDFs.
2016–2018 E.C. collection102 listed papers • 9–10 subjects per year • answer keys and worked explanations available from the source.
${years.map(y=>`
${y.ec} E.C. (${y.gc} G.C.)
${y.papers} papers • ${y.subjects} subjects • ${y.questions.toLocaleString()} questions with answers
Browse papers ${I('external-link')}
${y.subjectsList.map(s=>`${esc(s)}`).join('')}
Open the year to choose Natural Science, Social Science, or both-stream papers where available.
`).join('')}
More papers from the live library
Additional verified papers published by ETHIO EXAM PREP administrators will appear here when available.
Checking the ETHIO EXAM PREP library…
2019 E.C. is not included: it has not been released. Source collection: Temari.et. PDF papers and answer keys are opened on the source provider's site.
`;}
else if(p==='profile')h=head('My Profile')+`
${av}
${esc(u.name)}
${esc(u.username||'')}
${I('graduation-cap')} Grade ${u.grade||'–'}
${I('mail')} ${esc(u.email)}
Joined ${u.joined||'–'}
${row('progress',I('chart-column'),'My Progress')}${row('marks',I('bookmark'),'Bookmarks')}${I('log-out')}Logout
`;
else h=`
${av}
${esc(u.name)}
Grade ${u.grade||'–'}
Your Progress
${ring(s.pct)}
${I('flame')} Streak
${s.streak} days
${I('clock')} Exam time
${s.mins} min
Dream BigPrepare Well!Be ready for your examination
Quick Access
${[['learn',I('book-open'),'Study Materials'],['exams',I('circle-help'),'Practice Questions'],['mock/Mixed',I('list-checks'),'Examinations'],['papers',I('folder-open'),'Past Papers']].map(x=>`${x[1]}${x[2]}`).join('')}
`;
const act={learn:'learn',textbooks:'learn','short-notes':'learn',videos:'learn',video:'learn',lesson:'learn',exams:'exams',mock:'exams',papers:'exams',result:'exams',mission:'mission',progress:'mission',profile:'profile',marks:'profile'}[p]||'home';
app.innerHTML=h+nav(act);
$$('.tab').forEach(b=>b.onclick=()=>{tab=b.textContent;render()});
$('#find')?.addEventListener('input',e=>$$('a.row').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none'));
$('#noteGrade')?.addEventListener('change',e=>go('short-notes/'+e.target.value+'/'+encodeURIComponent($('#noteSubject').value)));$('#noteSubject')?.addEventListener('change',e=>go('short-notes/'+$('#noteGrade').value+'/'+encodeURIComponent(e.target.value)));$('#noteSearch')?.addEventListener('input',e=>{const q=e.target.value.toLowerCase();$$('.note-card').forEach(a=>a.style.display=a.dataset.search.includes(q)?'':'none');});
if(p==='papers'){const box=$('#paperList');Backend.listPublishedPapers({grade:u.grade,stream:u.stream}).then(rows=>{if(!box)return;if(!rows.length){box.innerHTML='No additional ETHIO EXAM PREP-hosted papers have been published yet. Use the verified year collections above.';return;}box.innerHTML=rows.map(x=>{const href=x.source_url||'';const safe=/^https:\/\//i.test(href);return `
${I('file-text')}${esc(x.title)}${x.exam_year} EC • Grade ${x.grade} • ${esc(x.subject_id||'All subjects')} • ${esc(x.calendar_system||'')}${safe?`Open PDF`:'PDF link unavailable'}
`;}).join('');}).catch(err=>{if(box)box.innerHTML=`
Could not load the past-paper library: ${esc(err.message)}
`;});}
$('#videoSubject')?.addEventListener('change',e=>go('videos/'+(Number(location.hash.split('/')[1])||Number(u.grade)||9)+'/'+encodeURIComponent(e.target.value)));
$('#videoTopic')?.addEventListener('input',e=>{const q=`Grade ${Number(location.hash.split('/')[1])||Number(u.grade)||9} ${decodeURIComponent(location.hash.split('/')[2]||'')} ${e.target.value} GlobeDock Academy`;const b=$('#videoSearch');if(b){b.href='https://www.youtube.com/results?search_query='+encodeURIComponent(q);b.textContent=e.target.value.trim()?'Search this topic on YouTube':'Search all units on YouTube';}});
$('#go')?.addEventListener('click',e=>start(e.target.dataset.s));
$('#out')?.addEventListener('click',async()=>{await Backend.logout();go('login')});
$('#rv')?.addEventListener('click',()=>$('#rev').innerHTML=result.q.map(([q,o,c],i)=>`
${esc(q)}Yours: ${esc(o[result.a[i]]??'Skipped')}
Correct: ${esc(o[c])}
`).join(''))}
if(store.get('remember')===false){store.set('sb_session',null);store.set('profile_cache',null);}
app.innerHTML=`
${logo}${brand}
Learn • Practice • Excel
Loading your future…
Powered by ALPHA
`;
setTimeout(async()=>{onhashchange=render;try{await Backend.restore();const pending=store.get('pending_exam_sync',[]);if(pending.length&&Backend.user()){const left=[];for(const item of pending){try{await Backend.recordExam(Backend.user(),item.exam,item.score,item.total);if(item.progress)await Backend.recordProgress(Backend.user(),item.exam);}catch(e){left.push(item);}}store.set('pending_exam_sync',left);}}catch(e){console.warn('Account restore:',e.message);}render()},1200);
addEventListener('pointerdown',e=>{const t=e.target.closest('button,a');if(t&&!t.disabled)navigator.vibrate?.(10)});