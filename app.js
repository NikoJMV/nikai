const $=s=>document.querySelector(s),chat=$('#chat'),promptEl=$('#prompt');
// NIKAI V3: migrate the obsolete V2 model automatically.
if(!localStorage.getItem('nikai_model') || localStorage.getItem('nikai_model')==='gemini-2.5-flash'){localStorage.setItem('nikai_model','gemini-3.8-flash');}

let mode=localStorage.getItem('nikai_mode')||'Beruf';
document.querySelectorAll('.modes button').forEach(b=>{if(b.dataset.mode===mode)b.classList.add('active');else b.classList.remove('active');b.onclick=()=>{document.querySelectorAll('.modes button').forEach(x=>x.classList.remove('active'));b.classList.add('active');mode=b.dataset.mode;localStorage.setItem('nikai_mode',mode)}});
function addMessage(text,kind){const d=document.createElement('div');d.className='message '+kind;d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;return d}
function systemPrompt(){return `Du bist NIKAI, der persönliche deutschsprachige Assistent von Nikolaus. Aktueller Bereich: ${mode}. Antworte professionell, freundlich, direkt und strukturiert. Bei Schreiben liefere sofort kopierfähige Entwürfe. Erfinde keine Fakten. Bei rechtlichen, medizinischen oder finanziellen Themen kennzeichne Grenzen und empfehle Prüfung.`}
async function ask(text){
  addMessage(text,'user');
  const wait=addMessage('NIKAI denkt …','ai');
  const key=(localStorage.getItem('nikai_key')||'').trim();
  const model=(localStorage.getItem('nikai_model')||'gemini-3.8-flash').trim();
  if(!key){wait.textContent='Demo-Modus: Hinterlege unter Einstellungen deinen Gemini API-Key, damit NIKAI echte Antworten generieren kann.';return}
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const delays=[0,2000,5000,10000];
  let lastError='Unbekannter API-Fehler';
  for(let attempt=0;attempt<delays.length;attempt++){
    if(delays[attempt]){
      wait.textContent=`NIKAI ist gerade stark ausgelastet. Neuer Versuch ${attempt} von 3 …`;
      await new Promise(r=>setTimeout(r,delays[attempt]));
    }
    try{
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({system_instruction:{parts:[{text:systemPrompt()}]},contents:[{role:'user',parts:[{text}]}],generationConfig:{temperature:.4,maxOutputTokens:1200}})});
      const data=await r.json().catch(()=>({}));
      if(r.ok){
        wait.textContent=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'Keine Antwort erhalten.';
        return;
      }
      lastError=data?.error?.message||`HTTP ${r.status}`;
      const retryable=r.status===429||r.status===503||/high demand|overloaded|temporar|unavailable|resource exhausted/i.test(lastError);
      if(!retryable) break;
    }catch(e){
      lastError=e.message||String(e);
      if(attempt===delays.length-1) break;
    }
  }
  if(/high demand|overloaded|temporar|unavailable|resource exhausted/i.test(lastError)){
    wait.textContent='NIKAI ist momentan bei Google stark ausgelastet. Ich habe es automatisch dreimal erneut versucht. Bitte probiere es in ein paar Minuten noch einmal.';
  }else if(/API key not valid|API_KEY_INVALID/i.test(lastError)){
    wait.textContent='Der gespeicherte Gemini API-Key wurde von Google abgelehnt. Bitte prüfe den Schlüssel unter NK → Einstellungen.';
  }else if(/no longer available|not found/i.test(lastError)){
    wait.textContent=`Das gewählte KI-Modell (${model}) ist nicht verfügbar. Öffne NK → Einstellungen und wähle ein aktuelles Gemini-Modell.`;
  }else{
    wait.textContent='NIKAI konnte die Anfrage nicht abschließen: '+lastError;
  }
}
$('#chatForm').onsubmit=e=>{e.preventDefault();const t=promptEl.value.trim();if(t){promptEl.value='';ask(t)}};
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{promptEl.value=b.dataset.prompt;promptEl.focus()});
$('#newChat').onclick=()=>{chat.innerHTML='';addMessage('Neuer Chat gestartet. Wobei kann ich dich unterstützen?','ai');promptEl.focus()};
const settings=$('#settings');function openSettings(){ $('#apiKey').value=localStorage.getItem('nikai_key')||'';$('#model').value=localStorage.getItem('nikai_model')||'gemini-3.8-flash';settings.showModal() };
$('#settingsBtn').onclick=openSettings;$('#footerSettings').onclick=openSettings;$('#saveSettings').onclick=()=>{localStorage.setItem('nikai_key',$('#apiKey').value.trim());localStorage.setItem('nikai_model',$('#model').value.trim()||'gemini-3.8-flash')};
$('#templatesBtn').onclick=()=>{promptEl.value='Erstelle mir eine professionelle Vorlage für: ';promptEl.focus()};$('#chatTab').onclick=()=>promptEl.focus();
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(SpeechRecognition){const rec=new SpeechRecognition();rec.lang='de-DE';rec.onresult=e=>{promptEl.value=e.results[0][0].transcript;promptEl.focus()};$('#mic').onclick=()=>rec.start()}else $('#mic').onclick=()=>alert('Spracheingabe wird von diesem Browser nicht unterstützt.');
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
