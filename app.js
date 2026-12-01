const $=s=>document.querySelector(s),chat=$('#chat'),promptEl=$('#prompt');
const V='5.3';
function updateGreeting(){const h=new Date().getHours();let text;if(h>=5&&h<11)text='Guten Morgen, Nikolaus';else if(h>=11&&h<14)text='Hallo Nikolaus';else if(h>=14&&h<18)text='Guten Nachmittag, Nikolaus';else if(h>=18&&h<23)text='Guten Abend, Nikolaus';else text='Hallo Nikolaus';const el=document.querySelector('#greeting');if(el)el.textContent=text;}
updateGreeting();setInterval(updateGreeting,60000);
let mode=localStorage.getItem('nikai_mode')||'Beruf';
if(!localStorage.getItem('nikai_model')||localStorage.getItem('nikai_model')==='gemini-2.5-flash')localStorage.setItem('nikai_model','gemini-3.8-flash');
let chats=JSON.parse(localStorage.getItem('nikai_chats')||'[]');let activeId=localStorage.getItem('nikai_active_chat')||'';
let memories=JSON.parse(localStorage.getItem('nikai_memories')||'[]');
const profiles={Beruf:'Fokus: professionelle Kommunikation, Führung, Automotive, Requirements Engineering, Automotive SPICE, ALM und Cybersecurity. Formuliere präzise und diplomatisch.',Immobilien:'Fokus: Hausverwaltung, Handwerker, Angebote, WEG, Banken und Versicherungen. Arbeite sachlich, bestimmt und kostenbewusst. Keine verbindliche Rechtsberatung.',Privat:'Fokus: Familie, Reisen, Alltag und persönliche Organisation. Antworte praktisch, freundlich und kompakt.'};
function save(){localStorage.setItem('nikai_chats',JSON.stringify(chats));localStorage.setItem('nikai_active_chat',activeId);localStorage.setItem('nikai_memories',JSON.stringify(memories))}
function current(){return chats.find(c=>c.id===activeId)}
function newChat(){const c={id:String(Date.now()),title:'Neuer Chat',mode,created:Date.now(),messages:[]};chats.unshift(c);activeId=c.id;save();renderChat();renderHistory();return c}
function addMessage(text,kind,persist=true){const d=document.createElement('div');d.className='message '+kind;d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;if(persist){let c=current()||newChat();c.messages.push({text,kind,time:Date.now()});if(kind==='user'&&c.title==='Neuer Chat')c.title=text.slice(0,42);save();renderHistory()}return d}
function renderChat(){chat.innerHTML='';const c=current();if(!c||!c.messages.length)addMessage('Hallo Nikolaus, ich bin NIKAI V5. Wobei kann ich dich unterstützen?','ai',false);else c.messages.forEach(m=>addMessage(m.text,m.kind,false))}
function renderHistory(){const el=$('#historyList');if(!el)return;el.innerHTML='';chats.slice(0,20).forEach(c=>{const b=document.createElement('button');b.className='historyItem'+(c.id===activeId?' selected':'');b.innerHTML=`<strong>${escapeHtml(c.title)}</strong><small>${c.mode} · ${new Date(c.created).toLocaleDateString('de-DE')}</small>`;b.onclick=()=>{activeId=c.id;mode=c.mode||mode;save();syncMode();renderChat();renderHistory();closePanels()};el.appendChild(b)})}
function escapeHtml(x){return x.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function syncMode(){document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))}
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;localStorage.setItem('nikai_mode',mode);const c=current();if(c)c.mode=mode;save();syncMode()});syncMode();
function systemPrompt(){const mem=memories.length?memories.map(x=>'• '+x).join('\n'):'Keine gespeicherten Angaben.';return `Du bist NIKAI, der persönliche deutschsprachige Assistent von Nikolaus. Aktueller Bereich: ${mode}. ${profiles[mode]} Antworte professionell, freundlich, direkt und strukturiert. Bei kurzen Schreibaufgaben liefere 2 Varianten. Erfinde keine Fakten. Gespeicherte, vom Nutzer freigegebene Erinnerungen:\n${mem}`}
async function ask(text){
  addMessage(text,'user');
  const wait=addMessage('NIKAI denkt …','ai',false);
  const key=(localStorage.getItem('nikai_key')||'').trim();
  const preferred=(localStorage.getItem('nikai_model')||'gemini-3.8-flash').trim();
  if(!key){wait.textContent='Demo-Modus: Hinterlege unter Einstellungen deinen Gemini API-Key.';return}
  const c=current(),history=(c?.messages||[]).slice(-12).map(m=>({role:m.kind==='user'?'user':'model',parts:[{text:m.text}]}));
  const fallbackCandidates=['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
  let available=[];
  try{
    const lr=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{headers:{'x-goog-api-key':key}});
    const ld=await lr.json();
    if(lr.ok) available=(ld.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>(m.name||'').replace(/^models\//,''));
  }catch(e){}
  const ordered=[];
  [preferred,...fallbackCandidates].forEach(m=>{if(!ordered.includes(m)&&(!available.length||available.includes(m)))ordered.push(m)});
  if(available.length&&!ordered.length){available.filter(m=>/flash/i.test(m)).slice(0,4).forEach(m=>ordered.push(m))}
  if(!ordered.length)ordered.push(preferred);
  let last='',lastStatus=0;
  for(let mi=0;mi<ordered.length;mi++){
    const model=ordered[mi];
    const delays=[0,1800,4500];
    for(let i=0;i<delays.length;i++){
      if(delays[i]){wait.textContent=`${model} ist ausgelastet. Neuer Versuch ${i} von 2 …`;await new Promise(r=>setTimeout(r,delays[i]))}
      try{
        const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({system_instruction:{parts:[{text:systemPrompt()}]},contents:history,generationConfig:{temperature:.4,maxOutputTokens:1400}})});
        lastStatus=r.status;const d=await r.json().catch(()=>({}));
        if(r.ok){const answer=d?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'Keine Antwort erhalten.';wait.remove();addMessage(answer,'ai');if(model!==preferred)localStorage.setItem('nikai_last_fallback',model);return}
        last=d?.error?.message||`HTTP ${r.status}`;
        const capacity=r.status===503||/high demand|overloaded|temporar|unavailable/i.test(last);
        if(!capacity)break;
      }catch(e){last=e.message||String(e);lastStatus=0}
    }
    const capacity=lastStatus===503||/high demand|overloaded|temporar|unavailable/i.test(last);
    if(capacity&&mi<ordered.length-1){wait.textContent=`Wechsle automatisch von ${model} zu ${ordered[mi+1]} …`;continue}
    if(!capacity)break;
  }
  if(lastStatus===429||/resource exhausted|rate limit|quota/i.test(last))wait.textContent='Das kostenlose Gemini-Kontingent bzw. ein Rate-Limit ist erreicht. Bitte später erneut versuchen.';
  else if(lastStatus===503||/high demand|overloaded|temporar|unavailable/i.test(last))wait.textContent='Alle für dein Projekt verfügbaren Flash-Modelle sind momentan ausgelastet. NIKAI hat automatisch Alternativen getestet. Bitte später erneut versuchen.';
  else if(/API key not valid|API_KEY_INVALID/i.test(last))wait.textContent='Der gespeicherte Gemini API-Key wurde von Google abgelehnt. Bitte unter NK → Einstellungen prüfen.';
  else wait.textContent='NIKAI konnte die Anfrage nicht abschließen: '+last;
}
$('#chatForm').onsubmit=e=>{e.preventDefault();const t=promptEl.value.trim();if(t){promptEl.value='';ask(t)}};
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{promptEl.value=b.dataset.prompt;promptEl.focus()});
$('#newChat').onclick=()=>{newChat();promptEl.focus()};
const settings=$('#settings');function openSettings(){$('#apiKey').value=localStorage.getItem('nikai_key')||'';$('#model').value=localStorage.getItem('nikai_model')||'gemini-3.8-flash';settings.showModal()};$('#settingsBtn').onclick=openSettings;$('#footerSettings').onclick=openSettings;$('#saveSettings').onclick=()=>{localStorage.setItem('nikai_key',$('#apiKey').value.trim());localStorage.setItem('nikai_model',$('#model').value.trim()||'gemini-3.8-flash')};
const templates={mail:'Formuliere eine professionelle E-Mail zu folgendem Thema: ',reminder:'Formuliere eine freundliche, aber verbindliche Erinnerung zu: ',complaint:'Formuliere eine sachliche und bestimmte Beschwerde zu: ',english:'Formuliere folgende Nachricht in natürlichem Business-Englisch: ',offer:'Analysiere dieses Angebot nach Preis, Leistungsumfang, Risiken und offenen Fragen: '};
$('#templatesBtn').onclick=()=>$('#templatesPanel').classList.add('open');$('#chatTab').onclick=()=>{$('#historyPanel').classList.add('open');renderHistory()};
document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>{promptEl.value=templates[b.dataset.template];closePanels();promptEl.focus()});
function closePanels(){document.querySelectorAll('.sidePanel').forEach(p=>p.classList.remove('open'))}document.querySelectorAll('.closePanel').forEach(b=>b.onclick=closePanels);
$('#memoryBtn').onclick=()=>{renderMemories();$('#memoryPanel').classList.add('open')};function renderMemories(){const l=$('#memoryList');l.innerHTML='';memories.forEach((m,i)=>{const d=document.createElement('div');d.className='memoryItem';d.innerHTML=`<span>${escapeHtml(m)}</span><button aria-label="Löschen">×</button>`;d.querySelector('button').onclick=()=>{memories.splice(i,1);save();renderMemories()};l.appendChild(d)})}
$('#addMemory').onclick=()=>{const v=$('#memoryInput').value.trim();if(v&&!memories.includes(v)){memories.push(v);$('#memoryInput').value='';save();renderMemories()}};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({version:V,chats,memories,mode},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NIKAI-Backup.json';a.click();URL.revokeObjectURL(a.href)};
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(SpeechRecognition){const rec=new SpeechRecognition();rec.lang='de-DE';rec.onresult=e=>{promptEl.value=e.results[0][0].transcript;promptEl.focus()};$('#mic').onclick=()=>rec.start()}else $('#mic').onclick=()=>alert('Spracheingabe wird von diesem Browser nicht unterstützt.');
if(!activeId||!current())newChat();else{renderChat();renderHistory()}if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
