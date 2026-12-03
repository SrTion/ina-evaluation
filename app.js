const DEFAULT_NAMES={P1:"Identify main ideas",P2:"Guess the meaning of new basic vocabulary in context",P3:"Understand basic vocabulary about people's belongings",P4:"Understand basic descriptions using to be and simple present",P5:"Follow the teacher's instructions",P6:"Respect classmates' need to work in silence",K1:"Use the possessive case of nouns",K2:"Use the simple present tense",K3:"Identify vocabulary related to ownership"};
let names={...DEFAULT_NAMES}, questions=[], observation={P5:"ME",P6:"ME"}, extracted={results:"",distribution:"",resultsFile:null,distributionFile:null}, evaluationLoaded=false;
const $=id=>document.getElementById(id); const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(k){if(k==="P5"||k==="P6")return observation[k];const vals=questions.filter(q=>q.indicators.includes(k)).map(q=>q.answer);if(!vals.length||vals.includes("unknown"))return"pending";const n=vals.filter(v=>v==="correct").length;return n===vals.length?"ME":n===0?"FME":"P"}
function statuses(){return Object.fromEntries(Object.keys(names).map(k=>[k,status(k)]))}
function outcome(){const a=["P1","P2","P3"].map(status);if(a.includes("pending"))return"PENDING — review P1, P2 and P3";const me=a.filter(x=>x==="ME").length,fme=a.filter(x=>x==="FME").length;if(fme>=2||(me===0&&fme>=1))return"NON-SATISFACTORY";return"SATISFACTORY"}
function renderQuestions(){ if(!evaluationLoaded){$('questions').innerHTML='';return;} $('questions').innerHTML=questions.map((q,i)=>`<div class="q"><label>Question ${i+1}<input data-text="${i}" value="${esc(q.text)}" placeholder="Question text"></label><label>Indicators (select all that apply)<select multiple size="4" data-map="${i}">${Object.keys(names).map(k=>`<option value="${k}" ${q.indicators.includes(k)?"selected":""}>${k} — ${esc(names[k])}</option>`).join("")}</select></label><strong>Answer status</strong><div class="choices">${[["correct","Correct",""],["incorrect","Incorrect","wrong"],["unknown","Not reviewed","unknown"]].map(([v,t,c])=>`<button type="button" class="${c} ${q.answer===v?"selected":""}" data-q="${i}" data-v="${v}">${t}</button>`).join("")}<button type="button" class="secondary" data-remove="${i}">Remove</button></div></div>`).join("");document.querySelectorAll('[data-text]').forEach(e=>e.onchange=()=>questions[+e.dataset.text].text=e.value);document.querySelectorAll('[data-map]').forEach(e=>e.onchange=()=>{questions[+e.dataset.map].indicators=[...e.selectedOptions].map(o=>o.value);renderIndicators()});document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{questions[+b.dataset.q].answer=b.dataset.v;renderQuestions();renderIndicators()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{questions.splice(+b.dataset.remove,1);renderQuestions();renderIndicators()})}
function renderNames(){$('indicatorNames').innerHTML=Object.entries(names).map(([k,v])=>`<label>${k}<input data-name="${k}" value="${esc(v)}"></label>`).join("");document.querySelectorAll('[data-name]').forEach(e=>e.onchange=()=>{names[e.dataset.name]=e.value;renderQuestions();renderIndicators()})}
function renderIndicators(){if(!evaluationLoaded){$('indicators').innerHTML='';$('outcome').textContent='Load and read the evaluation documents first.';$('outcome').className='outcome';return;}const s=statuses();$('indicators').innerHTML=Object.entries(names).map(([k,n])=>`<div class="indicator"><span><b>${k}</b> · ${esc(n)}${['P5','P6'].includes(k)?'<small class="hint">Manual observation · default ME</small>':''}</span><span class="indicator-right">${['P5','P6'].includes(k)?`<select data-observation="${k}">${['ME','P','FME'].map(v=>`<option ${s[k]===v?'selected':''}>${v}</option>`).join('')}</select>`:`<span class="pill ${s[k]}">${s[k]}</span>`}</span></div>`).join('');document.querySelectorAll('[data-observation]').forEach(e=>e.onchange=()=>{observation[e.dataset.observation]=e.value;renderIndicators()});const o=outcome();$('outcome').textContent=o;$('outcome').className='outcome '+(o==='SATISFACTORY'?'good':o==='NON-SATISFACTORY'?'bad':'')}
function simpleJoin(a){return a.length<2?(a[0]||''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1)}
function feedbackOptions(){
 const s=statuses(),good=[],partial=[],weak=[];
 const short={P1:'main ideas',P2:'new words',P3:'words about belongings',P4:'simple descriptions',P5:'following instructions',P6:'working quietly',K1:'possessive words',K2:'the simple present',K3:'words about ownership'};
 Object.keys(names).forEach(k=>{if(s[k]==='ME')good.push(short[k]||k);else if(s[k]==='P')partial.push(short[k]||k);else if(s[k]==='FME')weak.push(short[k]||k)});
 const third=$('mode').value==='Third-party evaluation',sub=third?$('pronoun').value:'I';
 const strengths=good.length?simpleJoin(good.slice(0,2)):'';
 const practice=simpleJoin([...partial,...weak].slice(0,2));
 const praiseTemplates=third?[
  x=>`${sub} did well in ${x}.`,x=>`${sub} did a good job with ${x}.`,x=>`${sub} understood some ${x}.`,x=>`${sub} was good at ${x}.`,x=>`${sub} showed good work in ${x}.`,
  x=>`${sub} did well with ${x}.`,x=>`${sub} understood ${x} well.`,x=>`${sub} had good results in ${x}.`,x=>`${sub} showed good understanding of ${x}.`,x=>`${sub} was successful with ${x}.`
 ]:[
  x=>`I did well in ${x}.`,x=>`I did a good job with ${x}.`,x=>`I understood some ${x}.`,x=>`I was good at ${x}.`,x=>`I showed good work in ${x}.`,
  x=>`I did well with ${x}.`,x=>`I understood ${x} well.`,x=>`I had good results in ${x}.`,x=>`I showed good understanding of ${x}.`,x=>`I was successful with ${x}.`
 ];
 const practiceTemplates=third?[
  x=>`${sub} needs to practice ${x}.`,x=>`${sub} can practice ${x} more.`,x=>`${sub} needs more practice with ${x}.`,x=>`${sub} should study ${x} again.`,
  x=>`${sub} can improve in ${x}.`,x=>`${sub} needs to work on ${x}.`,x=>`${sub} should practice ${x} at home.`,x=>`${sub} is still learning ${x}.`,
  x=>`${sub} needs help with ${x}.`,x=>`${sub} can do better with more practice.`,x=>`${sub} should review ${x}.`,x=>`${sub} needs to practice these topics: ${x}.`
 ]:[
  x=>`I need to practice ${x}.`,x=>`I can practice ${x} more.`,x=>`I need more practice with ${x}.`,x=>`I should study ${x} again.`,
  x=>`I can improve in ${x}.`,x=>`I need to work on ${x}.`,x=>`I should practice ${x} at home.`,x=>`I am still learning ${x}.`,
  x=>`I need help with ${x}.`,x=>`I can do better with more practice.`,x=>`I should review ${x}.`,x=>`I need to practice these topics: ${x}.`
 ];
 let candidates=[];
 if(strengths&&practice){praiseTemplates.forEach((a,i)=>practiceTemplates.forEach((b,j)=>candidates.push({id:`${third?'T':'I'}-${i}-${j}`,text:`${a(strengths)} ${b(practice)}`})))}
 else if(strengths){praiseTemplates.forEach((a,i)=>candidates.push({id:`${third?'T':'I'}-S-${i}`,text:a(strengths)}))}
 else if(practice){practiceTemplates.forEach((b,i)=>candidates.push({id:`${third?'T':'I'}-P-${i}`,text:b(practice)}))}
 else candidates=[{id:'neutral-1',text:third?`${sub} is making progress in English.`:'I am making progress in English.'},{id:'neutral-2',text:third?`${sub} can keep practicing English.`:'I can keep practicing English.'}];
 // Avoid repeating the most recent feedback combinations on this device.
 let recent=[];try{recent=JSON.parse(localStorage.getItem('inaRecentFeedback')||'[]')}catch{}
 const available=candidates.filter(x=>!recent.includes(x.id));if(available.length>=2)candidates=available;
 for(let i=candidates.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
 const chosen=candidates.slice(0,Math.min(2,candidates.length));
 localStorage.setItem('inaRecentFeedback',JSON.stringify([...chosen.map(x=>x.id),...recent].slice(0,40)));
 $('feedback').innerHTML=chosen.map((x,i)=>`<div class="feedback-option"><label><input type="radio" name="feedbackChoice" value="${i}" ${i===0?'checked':''}> Feedback option ${i+1}</label><textarea id="feedbackText${i}" rows="2">${esc(x.text)}</textarea></div>`).join('');
}
function selectedFeedback(){const selected=document.querySelector('input[name="feedbackChoice"]:checked');return selected?$('feedbackText'+selected.value)?.value:'';}

async function loadPdf(file){if(!file)throw Error('Select a PDF file.');if(!window.pdfjsLib)throw Error('PDF reader did not load. Connect to the internet and reload the app.');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const data=new Uint8Array(await file.arrayBuffer());return await pdfjsLib.getDocument({data}).promise}
async function pdfText(file){const pdf=await loadPdf(file);let text='';for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),content=await page.getTextContent();text+=`\n--- PAGE ${p} ---\n`+content.items.map(x=>x.str).join(' ')}return text}
async function parseDistribution(file){
 const pdf=await loadPdf(file),page=await pdf.getPage(1),tc=await page.getTextContent();
 const items=tc.items.filter(x=>x.str&&x.str.trim()).map(x=>({text:x.str.trim(),x:x.transform[4],y:page.view[3]-x.transform[5]}));
 const rowItems=items.filter(x=>/^\d+\s*[).]/.test(x.text));
 if(!rowItems.length)throw Error('No numbered questions were found on page 1 of the distribution PDF.');
 const centers=[242,299,355,416,474,538,607,671,735],keys=['P1','P2','P3','P4','P5','P6','K1','K2','K3'];
 const parsed=[];
 for(const row of rowItems){
  const n=Number((row.text.match(/^\d+/)||[])[0]);
  const same=items.filter(x=>Math.abs(x.y-row.y)<3);
  const questionText=[row.text.replace(/^\d+\s*[).]\s*/,''),...same.filter(x=>x!==row&&x.x<210).sort((a,b)=>a.x-b.x).map(x=>x.text)].join(' ').trim();
  const marks=same.filter(x=>/✔|✓|☑|✓|\u2713/.test(x.text));
  const mapped=[];
  for(const mark of marks){const col=centers.reduce((best,c,i)=>Math.abs(c-mark.x)<Math.abs(centers[best]-mark.x)?i:best,0);if(Math.abs(centers[col]-mark.x)<18&&!mapped.includes(keys[col]))mapped.push(keys[col]);}
  if(n>0&&questionText)parsed.push({number:n,text:questionText,indicators:mapped.sort((a,b)=>keys.indexOf(a)-keys.indexOf(b)),answer:'unknown'});
 }
 parsed.sort((a,b)=>a.number-b.number);
 if(!parsed.length)throw Error('Questions were found, but their text could not be extracted. Check that the PDF is not scanned.');
 if(parsed.some(q=>!q.indicators.length))throw Error('Some questions have no readable indicator marks. The distribution could not be mapped safely. Please use a text-based PDF with the indicator checkmarks.');
 return parsed;
}
function normId(s){return String(s||'').replace(/\D/g,'')}
async function findStudentById(file,id){
 const target=normId(id);if(!evaluationLoaded)throw Error('Read the evaluation documents first.');if(!target)throw Error('Enter the student ID first.');const pdf=await loadPdf(file);
 for(let pageNo=1;pageNo<=pdf.numPages;pageNo++){
  const page=await pdf.getPage(pageNo),tc=await page.getTextContent(),items=tc.items.filter(x=>x.str&&x.str.trim());
  const idItem=items.find(x=>normId(x.str)===target);if(!idItem)continue;
  const y=idItem.transform[5],sameLine=items.filter(x=>Math.abs(x.transform[5]-y)<2.8);
  const headers=items.filter(x=>/^\s*\d+\s*[).]/.test(x.str)).sort((a,b)=>a.transform[4]-b.transform[4]);
  if(headers.length<questions.length)throw Error('The student was found, but question columns could not be identified automatically. Please review the PDF format.');
  const viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:ctx,viewport}).promise;
  const found=[];
  for(let q=0;q<Math.min(questions.length,headers.length);q++){
   const left=headers[q].transform[4],right=q+1<headers.length?headers[q+1].transform[4]:page.view[2]-20;
   const cellItems=sameLine.filter(x=>x.transform[4]>=left-1&&x.transform[4]<right-1).sort((a,b)=>a.transform[4]-b.transform[4]);
   const answer=cellItems.map(x=>x.str).join(' ').trim();
   const px=Math.max(0,Math.min(canvas.width-1,Math.round((left+2)*1.5))),py=Math.max(0,Math.min(canvas.height-1,Math.round((viewport.height-y*1.5)-5)));
   const rgba=ctx.getImageData(px,py,1,1).data;let result='unknown';
   if(rgba[1]>rgba[0]+12&&rgba[1]>rgba[2]-8)result='correct';
   else if(rgba[0]>rgba[1]+12&&rgba[0]>rgba[2]+8)result='incorrect';
   found.push({question:q+1,answer,status:result,color:[rgba[0],rgba[1],rgba[2]]});
  }
  return {id:target,found,page:pageNo};
 }
 throw Error('Student ID not found in the results PDF. Check the ID and make sure the correct PDF is loaded.');
}

$('readFiles').onclick=async()=>{const r=$('resultsFile').files[0],d=$('distributionFile').files[0],w=$('wordFile').files[0];if(!r||!d){$('fileStatus').textContent='Please select both PDF files. Word is optional.';return}try{$('fileStatus').textContent='Reading PDFs and mapping indicators…';evaluationLoaded=false;document.querySelectorAll('[data-requires-docs]').forEach(el=>el.hidden=true);questions=[];renderQuestions();renderIndicators();extracted.resultsFile=r;extracted.distributionFile=d;extracted.results=await pdfText(r);extracted.distribution=await pdfText(d);const parsed=await parseDistribution(d);questions=parsed.map(q=>({text:q.text,indicators:q.indicators,answer:'unknown'}));names={...DEFAULT_NAMES};observation={P5:'ME',P6:'ME'};evaluationLoaded=true;document.querySelectorAll('[data-requires-docs]').forEach(el=>el.hidden=false);renderNames();renderQuestions();renderIndicators();const summary=`<div class="review"><h3>Extracted text — Results PDF</h3><textarea id="resultsText" rows="6">${esc(extracted.results)}</textarea><h3>Extracted text — Indicator distribution</h3><textarea id="distributionText" rows="6">${esc(extracted.distribution)}</textarea><p class="muted">The questions and indicator relationships below were read from the distribution PDF. Please verify the extracted mapping. PDF text extraction does not reliably identify green/red answer colors or scanned pages; review answers manually. The Word file is accepted as a reference only; automatic Word filling is not included yet.</p></div>`;$('documentReview').innerHTML=summary;$('fileStatus').textContent=`Read complete: ${questions.length} questions mapped from ${d.name}. ${r.name}${w?' · '+w.name:''}`;}catch(e){evaluationLoaded=false;questions=[];renderQuestions();renderIndicators();$('documentReview').innerHTML='';$('fileStatus').textContent='Could not read or map the distribution: '+e.message;}};
$('findStudent').onclick=async()=>{try{const file=$('resultsFile').files[0]||extracted.resultsFile;if(!file)throw Error('Load the results PDF in section 1 first.');$('studentStatus').textContent='Searching student…';const result=await findStudentById(file,$('code').value);let html=`<div class="review"><h3>Student found · ID ${esc(result.id)}</h3><p class="muted">Check the extracted answers and color detection before accepting them.</p><div class="indicator"><b>Question</b><b>Answer / detected result</b></div>`;result.found.forEach((a,i)=>{html+=`<div class="indicator"><span>Q${a.question}: ${esc(a.answer||'(no answer text)')}<small class="hint">RGB ${a.color.join(', ')}</small></span><select data-found="${i}"><option value="correct" ${a.status==='correct'?'selected':''}>Correct (green)</option><option value="incorrect" ${a.status==='incorrect'?'selected':''}>Incorrect (red)</option><option value="unknown" ${a.status==='unknown'?'selected':''}>Review manually</option></select></div>`});html+=`<div class="actions"><button type="button" id="acceptStudent">Use these results</button></div></div>`;$('studentReview').innerHTML=html;$('studentStatus').textContent=`ID found on page ${result.page}.`;document.querySelectorAll('[data-found]').forEach(e=>e.onchange=()=>result.found[+e.dataset.found].status=e.value);$('acceptStudent').onclick=()=>{result.found.forEach(a=>{if(questions[a.question-1])questions[a.question-1].answer=a.status});renderQuestions();renderIndicators();$('studentStatus').textContent='Student answers applied. Please verify the results.';};}catch(e){$('studentStatus').textContent=e.message;$('studentReview').innerHTML='';}};
$('code').addEventListener('change',()=>{if($('resultsFile').files[0]||extracted.resultsFile)$('findStudent').click()});
$('addQuestion').onclick=()=>{if(!evaluationLoaded)return;questions.push({text:'New question',indicators:[],answer:'unknown'});renderQuestions();renderIndicators()};$('resetMap').onclick=async()=>{const d=$('distributionFile').files[0]||extracted.distributionFile;if(!d){$('fileStatus').textContent='Select the distribution PDF first.';return}try{const parsed=await parseDistribution(d);questions=parsed.map(q=>({text:q.text,indicators:q.indicators,answer:'unknown'}));renderQuestions();renderIndicators();$('fileStatus').textContent='Question and indicator mapping restored from the uploaded PDF.'}catch(e){$('fileStatus').textContent=e.message}};
$('mode').onchange=()=>{$('pronounWrap').style.display=$('mode').value==='Third-party evaluation'?'block':'none';if(evaluationLoaded)feedbackOptions()};$('generate').onclick=()=>{if(evaluationLoaded)feedbackOptions()};$('copy').onclick=async()=>{const t=selectedFeedback();if(t)try{await navigator.clipboard.writeText(t);alert('Feedback copied.')}catch{alert('Select and copy the feedback manually.')}};
function history(){try{return JSON.parse(localStorage.getItem('inaHistory')||'[]')}catch{return[]}}function renderHistory(){$('history').innerHTML=history().slice(0,20).map(x=>`<div class="indicator"><span>${esc(new Date(x.date).toLocaleString())} · ${esc(x.student||'Unnamed')}<small class="hint">${esc(x.mode||'')}</small></span><b>${esc(x.outcome||'')}</b></div>`).join('')||'<p class="muted">No saved evaluations.</p>'}
$('save').onclick=()=>{if(!evaluationLoaded){alert('Read the evaluation documents first.');return}const fb=selectedFeedback()||'';const h=history();h.unshift({date:new Date().toISOString(),mode:$('mode').value,pronoun:$('pronoun').value,student:$('student').value,code:$('code').value,activity:$('activity').value,questions,statuses:statuses(),observations:{...observation},outcome:outcome(),feedback:fb,indicatorNames:{...names}});localStorage.setItem('inaHistory',JSON.stringify(h));renderHistory();alert('Evaluation saved on this device.')};$('export').onclick=()=>{const blob=new Blob([JSON.stringify({app:'INA Evaluation Assistant',version:'1.7',evaluations:history()},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ina-evaluations-backup.json';a.click();URL.revokeObjectURL(a.href)};$('import').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.evaluations))throw Error();localStorage.setItem('inaHistory',JSON.stringify([...d.evaluations,...history()]));renderHistory();alert('Backup imported.')}catch{alert('Invalid backup file.')}e.target.value=''};$('clear').onclick=()=>{if(confirm('Delete all local history?')){localStorage.removeItem('inaHistory');renderHistory()}};
renderNames();renderQuestions();renderIndicators();renderHistory();$('pronounWrap').style.display='none';document.querySelectorAll('[data-requires-docs]').forEach(el=>el.hidden=true);if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
