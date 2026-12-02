const $=s=>document.querySelector(s),chat=$('#chat'),promptEl=$('#prompt');
const V='6.1';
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
function addMessage(text,kind,persist=true){const d=document.createElement('div');d.className='message '+kind;d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;if(persist){let c=current()||newChat();c.messages.push({text,kind,time:Date.now()});if(kind==='user'&&c.title==='Neuer Chat')c.title=text.slice(0,42);save();renderHistory()}if(kind==='ai'&&persist)speakAnswer(text);return d}
function renderChat(){chat.innerHTML='';const c=current();if(!c||!c.messages.length)addMessage('Hallo Nikolaus, ich bin NIKAI V5. Wobei kann ich dich unterstützen?','ai',false);else c.messages.forEach(m=>addMessage(m.text,m.kind,false))}
function renderHistory(){const el=$('#historyList');if(!el)return;el.innerHTML='';chats.slice(0,20).forEach(c=>{const b=document.createElement('button');b.className='historyItem'+(c.id===activeId?' selected':'');b.innerHTML=`<strong>${escapeHtml(c.title)}</strong><small>${c.mode} · ${new Date(c.created).toLocaleDateString('de-DE')}</small>`;b.onclick=()=>{activeId=c.id;mode=c.mode||mode;save();syncMode();renderChat();renderHistory();closePanels()};el.appendChild(b)})}
function escapeHtml(x){return x.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function syncMode(){document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))}
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;localStorage.setItem('nikai_mode',mode);const c=current();if(c)c.mode=mode;save();syncMode()});syncMode();
function systemPrompt(){const mem=memories.length?memories.map(x=>'• '+x).join('\n'):'Keine gespeicherten Angaben.';return `Du bist NIKAI, der persönliche deutschsprachige Assistent von Nikolaus. Aktueller Bereich: ${mode}. ${profiles[mode]} Antworte professionell, freundlich, direkt und strukturiert. Bei kurzen Schreibaufgaben liefere 2 Varianten. Erfinde keine Fakten. Gespeicherte, vom Nutzer freigegebene Erinnerungen:\n${mem}`}
async function getAvailableModels(key){
  const cacheKey='nikai_models_cache_v54';
  try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached&&Date.now()-cached.time<86400000&&Array.isArray(cached.models))return cached.models}catch(e){}
  try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{headers:{'x-goog-api-key':key}});const d=await r.json();if(r.ok){const models=(d.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>(m.name||'').replace(/^models\//,''));localStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),models}));return models}}catch(e){}
  return [];
}
function cooldownRemaining(model){return Math.max(0,Number(localStorage.getItem('nikai_429_until_'+model)||0)-Date.now())}
function setCooldown(model){localStorage.setItem('nikai_429_until_'+model,String(Date.now()+15*60000))}
function formatWait(ms){return `${Math.max(1,Math.ceil(ms/60000))} Minute(n)`}
let attachment=null;
const attachmentInput=$('#attachmentInput'),attachmentPreview=$('#attachmentPreview');
function clearAttachment(){attachment=null;attachmentInput.value='';attachmentPreview.hidden=true;attachmentPreview.replaceChildren()}
function showAttachment(){attachmentPreview.replaceChildren();if(!attachment){attachmentPreview.hidden=true;return}attachmentPreview.hidden=false;const name=document.createElement('span');name.textContent='📎 '+attachment.name+' ('+(attachment.size/1024/1024).toFixed(2)+' MB)';const remove=document.createElement('button');remove.type='button';remove.textContent='✕';remove.title='Anhang entfernen';remove.onclick=clearAttachment;attachmentPreview.append(name,remove)}
attachmentInput.onchange=()=>{const f=attachmentInput.files?.[0];if(!f)return;const allowed=['image/jpeg','image/png','image/webp','application/pdf','text/plain','text/csv'];if(!allowed.includes(f.type)){alert('Bitte PDF, JPG, PNG, WebP, TXT oder CSV auswählen.');clearAttachment();return}if(f.size>8*1024*1024){alert('Datei zu groß. Maximal 8 MB pro Datei.');clearAttachment();return}attachment=f;showAttachment()};
async function fileParts(file){if(!file)return[];if(file.type==='text/plain'||file.type==='text/csv'){const text=await file.text();return[{text:'Inhalt der Datei '+file.name+':\n'+text.slice(0,50000)}]}const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return[{inline_data:{mime_type:file.type,data:btoa(binary)}}]}
function weatherQuestion(text){return /\b(wetter|wettervorhersage|temperatur|regnet|regenwahrscheinlichkeit|sonnig|schneit|schnee morgen)\b/i.test(text)}
function weatherDescription(code){if(code===0)return 'klar';if([1,2,3].includes(code))return 'leicht bis stark bewölkt';if([45,48].includes(code))return 'neblig';if([51,53,55,56,57].includes(code))return 'Nieselregen';if([61,63,65,66,67,80,81,82].includes(code))return 'Regen oder Schauer';if([71,73,75,77,85,86].includes(code))return 'Schnee';if([95,96,99].includes(code))return 'Gewitter';return 'wechselhaft'}
function gpsPosition(){return new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(new Error('Standortzugriff wird von diesem Browser nicht unterstützt.'));return}navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude,name:'deinem aktuellen Standort'}),e=>reject(new Error(e.code===1?'Standortzugriff wurde nicht erlaubt. Du kannst stattdessen einen Ort in den Einstellungen eintragen.':'Standort konnte nicht ermittelt werden: '+e.message)),{enableHighAccuracy:false,timeout:12000,maximumAge:300000})})}
async function weatherLocation(){
 if(localStorage.getItem('nikai_location_enabled')==='true')return gpsPosition();
 const city=(localStorage.getItem('nikai_weather_city')||'').trim();
 if(!city)throw new Error('Standortfreigabe ist AUS. Bitte unter NK → Einstellungen einen Ort eintragen oder Standortfreigabe einschalten.');
 const u=new URL('https://geocoding-api.open-meteo.com/v1/search');u.searchParams.set('name',city);u.searchParams.set('count','1');u.searchParams.set('language','de');
 const r=await fetch(u);if(!r.ok)throw new Error('Ortssuche ist momentan nicht erreichbar.');const j=await r.json();const loc=j.results?.[0];if(!loc)throw new Error('Ort nicht gefunden: '+city);return {lat:loc.latitude,lon:loc.longitude,name:loc.name+(loc.country?', '+loc.country:'')};
}
async function answerWeather(text){
 addMessage(text,'user');const wait=addMessage('🌤️ Lade aktuelle Wetterdaten …','ai',false);
 try{
 const loc=await weatherLocation();
 const u=new URL('https://api.open-meteo.com/v1/forecast');u.searchParams.set('latitude',loc.lat);u.searchParams.set('longitude',loc.lon);u.searchParams.set('current','temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m');u.searchParams.set('daily','weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max');u.searchParams.set('timezone','auto');u.searchParams.set('forecast_days','4');
 const r=await fetch(u);if(!r.ok)throw new Error('Wetterdienst antwortet nicht (HTTP '+r.status+').');const d=await r.json();if(!d.daily?.time?.length)throw new Error('Keine Wetterdaten erhalten.');
 const tomorrow=/\bmorgen\b/i.test(text),after=/übermorgen/i.test(text),today=/\bheute\b/i.test(text);const indexes=after?[2]:tomorrow?[1]:today?[0]:[0,1,2];
 const lines=indexes.filter(i=>i<d.daily.time.length).map(i=>{const x=d.daily;return `${new Date(x.time[i]+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long',day:'2-digit',month:'2-digit'})}: ${weatherDescription(x.weather_code[i])}, ${Math.round(x.temperature_2m_min[i])} bis ${Math.round(x.temperature_2m_max[i])} °C, Regenwahrscheinlichkeit bis ${x.precipitation_probability_max[i]??'k. A.'} %.`});
 let answer=`🌤️ Wetter für ${loc.name}\n${lines.join('\n')}`;
 if(!tomorrow&&!after&&!today&&d.current)answer+=`\nAktuell: ${Math.round(d.current.temperature_2m)} °C, Wind ${Math.round(d.current.wind_speed_10m)} km/h.`;
 answer+='\nQuelle: Open-Meteo · Vorhersage, keine Garantie.';
 wait.remove();addMessage(answer,'ai');
 }catch(e){wait.textContent='Wetter konnte nicht geladen werden: '+e.message}
}
async function ask(text,file=null){
 if(!file&&weatherQuestion(text)){await answerWeather(text);return}
 const key=(localStorage.getItem('nikai_key')||'').trim();
 const preferred=(localStorage.getItem('nikai_model')||'gemini-3.5-flash-lite').trim();
 const preferredFallbacks=['gemini-3.5-flash-lite','gemini-3.6-flash','gemini-3.8-flash'];
 if(!key){addMessage('Bitte unter NK → Einstellungen deinen Gemini API-Key eintragen.','ai');return}
 // A previous global V5.4 lock is intentionally ignored. All new locks are model-specific.
 const available=await getAvailableModels(key);
 const candidates=[];
 [preferred,...preferredFallbacks].forEach(m=>{if(!candidates.includes(m)&&(!available.length||available.includes(m)))candidates.push(m)});
 if(!candidates.length)candidates.push(preferred);
 const usable=candidates.filter(m=>!cooldownRemaining(m));
 if(!usable.length){addMessage('Die konfigurierten Chatmodelle sind momentan gesperrt. Kürzeste verbleibende Pause: '+formatWait(Math.min(...candidates.map(cooldownRemaining)))+'. Es wurde keine Textanfrage gesendet.','ai');return}
 addMessage(text+(file?'\n📎 '+file.name:''),'user');const wait=addMessage('NIKAI analysiert …','ai',false);
 const c=current(),history=(c?.messages||[]).slice(-12).map(m=>({role:m.kind==='user'?'user':'model',parts:[{text:m.text}]}));
 if(file){try{const parts=await fileParts(file);history[history.length-1]={role:'user',parts:[{text:text+'\nAnalysiere den beigefügten Inhalt sorgfältig. Nenne Unsicherheiten.'},...parts]}}catch(e){wait.textContent='Datei konnte nicht gelesen werden: '+e.message;return}}
 async function call(model){try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({system_instruction:{parts:[{text:systemPrompt()}]},contents:history,generationConfig:{temperature:.4,maxOutputTokens:1400}})});const d=await r.json().catch(()=>({}));return {ok:r.ok,status:r.status,data:d,message:d?.error?.message||`HTTP ${r.status}`,model}}catch(e){return {ok:false,status:0,message:e.message||String(e),model}}}
 function success(r){const answer=r.data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'Keine Antwort erhalten.';wait.remove();addMessage(answer,'ai');if(r.model!==preferred)localStorage.setItem('nikai_last_fallback',r.model)}
 // Only one request per model; a 429 locks that model, not all models.
 // Other models can still be attempted, but only one fallback is allowed.
 let attempts=0,last='';
 for(const model of usable){if(attempts>=2)break;attempts++;wait.textContent=attempts===1?`Frage ${model} …`:`Wechsle zu ${model} …`;
 const r=await call(model);if(r.ok){success(r);return}
 last=r.message;
 if(r.status===429||/resource exhausted|rate limit|quota/i.test(r.message)){setCooldown(model);wait.textContent=`${model} hat ein Rate-Limit erreicht. Nur dieses Modell wird 15 Minuten pausiert.`;continue}
 if(r.status===503||/high demand|overloaded|temporar|unavailable/i.test(r.message)){wait.textContent=`${model} ist überlastet. Prüfe alternative Modelle …`;continue}
 wait.textContent=`Fehler bei ${model}: ${r.message}`;return
 }
 wait.textContent=`NIKAI konnte momentan keine Antwort erhalten. ${last}. Modellbezogene Sperren verhindern keine Nutzung anderer Modelle. Bitte später erneut versuchen.`;
}

$('#chatForm').onsubmit=e=>{e.preventDefault();const t=promptEl.value.trim();const f=attachment;if(t||f){promptEl.value='';clearAttachment();ask(t||(f.type.startsWith('image/')?'Beschreibe und analysiere dieses Bild.':'Fasse dieses Dokument zusammen und nenne die wichtigsten Punkte.'),f)}};
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{promptEl.value=b.dataset.prompt;promptEl.focus()});
$('#newChat').onclick=()=>{newChat();promptEl.focus()};
const settings=$('#settings');function openSettings(){$('#apiKey').value=localStorage.getItem('nikai_key')||'';$('#model').value=localStorage.getItem('nikai_model')||'gemini-3.8-flash';$('#voiceEnabled').checked=localStorage.getItem('nikai_voice_enabled')==='true';$('#locationEnabled').checked=localStorage.getItem('nikai_location_enabled')==='true';$('#weatherCity').value=localStorage.getItem('nikai_weather_city')||'';settings.showModal()};$('#settingsBtn').onclick=openSettings;$('#footerSettings').onclick=openSettings;$('#saveSettings').onclick=()=>{localStorage.setItem('nikai_key',$('#apiKey').value.trim());localStorage.setItem('nikai_model',$('#model').value.trim()||'gemini-3.8-flash');localStorage.setItem('nikai_voice_enabled',String($('#voiceEnabled').checked));localStorage.setItem('nikai_location_enabled',String($('#locationEnabled').checked));localStorage.setItem('nikai_weather_city',$('#weatherCity').value.trim());if(!$('#voiceEnabled').checked)stopSpeech()};
const templates={mail:'Formuliere eine professionelle E-Mail zu folgendem Thema: ',reminder:'Formuliere eine freundliche, aber verbindliche Erinnerung zu: ',complaint:'Formuliere eine sachliche und bestimmte Beschwerde zu: ',english:'Formuliere folgende Nachricht in natürlichem Business-Englisch: ',offer:'Analysiere dieses Angebot nach Preis, Leistungsumfang, Risiken und offenen Fragen: '};
$('#templatesBtn').onclick=()=>$('#templatesPanel').classList.add('open');$('#chatTab').onclick=()=>{$('#historyPanel').classList.add('open');renderHistory()};
document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>{promptEl.value=templates[b.dataset.template];closePanels();promptEl.focus()});
function closePanels(){document.querySelectorAll('.sidePanel').forEach(p=>p.classList.remove('open'))}document.querySelectorAll('.closePanel').forEach(b=>b.onclick=closePanels);
$('#memoryBtn').onclick=()=>{renderMemories();$('#memoryPanel').classList.add('open')};function renderMemories(){const l=$('#memoryList');l.innerHTML='';memories.forEach((m,i)=>{const d=document.createElement('div');d.className='memoryItem';d.innerHTML=`<span>${escapeHtml(m)}</span><button aria-label="Löschen">×</button>`;d.querySelector('button').onclick=()=>{memories.splice(i,1);save();renderMemories()};l.appendChild(d)})}
$('#addMemory').onclick=()=>{const v=$('#memoryInput').value.trim();if(v&&!memories.includes(v)){memories.push(v);$('#memoryInput').value='';save();renderMemories()}};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({version:V,chats,memories,mode},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NIKAI-Backup.json';a.click();URL.revokeObjectURL(a.href)};
const VoiceRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition=null,listening=false,voiceSession=false;
const voiceStatus=$('#voiceStatus');
function voiceMessage(message){voiceStatus.hidden=!message;voiceStatus.textContent=message}
function stopSpeech(){if('speechSynthesis'in window)window.speechSynthesis.cancel()}
function speakAnswer(text){if(localStorage.getItem('nikai_voice_enabled')!=='true'||!('speechSynthesis'in window))return;stopSpeech();const utterance=new SpeechSynthesisUtterance(text.replace(/[*#`]/g,''));utterance.lang='de-DE';utterance.rate=1;utterance.onstart=()=>voiceMessage('🔊 NIKAI spricht …');utterance.onend=()=>voiceMessage('');utterance.onerror=()=>voiceMessage('Sprachausgabe konnte nicht gestartet werden.');window.speechSynthesis.speak(utterance)}
function stopListening(){voiceSession=false;if(recognition&&listening){try{recognition.stop()}catch(e){}}listening=false;$('#mic').classList.remove('recording');voiceMessage('')}
if(VoiceRecognition){recognition=new VoiceRecognition();recognition.lang='de-DE';recognition.interimResults=false;recognition.continuous=false;
 recognition.onstart=()=>{listening=true;$('#mic').classList.add('recording');voiceMessage('🎤 Ich höre zu … Tippe erneut zum Stoppen.')};
 recognition.onresult=e=>{const text=e.results[0][0].transcript.trim();promptEl.value=text;voiceMessage('✅ Erkannt: '+text);if(voiceSession&&text){promptEl.value='';const f=attachment;clearAttachment();ask(text,f)}};
 recognition.onerror=e=>{voiceMessage('Mikrofonfehler: '+e.error);voiceSession=false};
 recognition.onend=()=>{listening=false;$('#mic').classList.remove('recording');voiceSession=false};
 $('#mic').onclick=()=>{if(listening){stopListening();return}stopSpeech();voiceSession=true;try{recognition.start()}catch(e){voiceMessage('Spracherkennung konnte nicht gestartet werden.')}};
}else{$('#mic').onclick=()=>voiceMessage('Spracherkennung wird von diesem Browser nicht unterstützt. Bitte Chrome auf Android verwenden.')}

if(!activeId||!current())newChat();else{renderChat();renderHistory()}if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
