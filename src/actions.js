/* окна редактирования записей */
let editing='';
function sheet(r){editing=r.id;const m=$('dialog');m.className='';let h='';
 if(r.t==='char'){const others=Object.fromEntries(all('char',{p:r.p}).filter(c=>c.id!==r.id).map(c=>[c.id,c.name||'Без имени']));
  h=`<label>Имя</label>${inp(r.id,'name')}<label>Роль</label>${inp(r.id,'role','Герой, антагонист…')}<label>Внешность и характер</label>${area(r.id,'desc')}<label>Чего хочет</label>${area(r.id,'goal','',2)}<label>Тайна или слабость</label>${area(r.id,'secret','',2)}<label>Связи</label>${(r.rel||[]).map((x,i)=>`<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><span class="sp">${esc(others[x.to]||'удалён')}: ${esc(x.label)}</span>${btn('del-rel',ic('close'),i,'ib')}</div>`).join('')}${Object.keys(others).length?`<div class="row" style="flex-wrap:nowrap"><select id="relto">${opt(others,'')}</select><input id="rellabel" placeholder="друг, брат…">${btn('add-rel',ic('add'),'','ib')}</div>`:'<span class="mut">Добавь второго персонажа.</span>'}`}
 if(r.t==='place')h=`<label>Название</label>${inp(r.id,'name')}<label>Описание, правила мира</label>${area(r.id,'desc','',8)}`;
 if(r.t==='note')h=`<label>Заголовок</label>${inp(r.id,'title')}<label>Текст</label>${area(r.id,'text','',12)}`;
 if(r.t==='task')h=`<label>Задача</label>${inp(r.id,'title')}<label>Подробности</label>${area(r.id,'text')}<label>Колонка</label>${sel(r.id,'col',COLS)}<label>Приоритет</label>${sel(r.id,'pri',PRI)}<label>Срок</label>${inp(r.id,'due','','date')}${r.p?`<label>Сцена</label>${sel(r.id,'scene',Object.fromEntries([['','—'],...all('scene',{p:r.p}).map(s=>[s.id,slug(s)])]))}`:''}`;
 m.innerHTML=h+`<p class="row">${btn('del-rec','Удалить',r.id)}<span class="sp"></span>${btn('close','Готово','','pri')}</p>`;if(!m.open)m.showModal();}
const blankScene=(p,ep)=>add('scene',{p,ep,order:all('scene',{p,ep}).length,place:'ИНТ.',loc:'',time:'ДЕНЬ',summary:'',status:'idea',blocks:[{k:'action',x:''}]});
function newProject(){const m=$('dialog');m.className='';m.innerHTML=`<h2 style="margin-top:0">Новый проект</h2><form id="np"><label>Название</label><input name="name" required autofocus><label>Тип</label><select name="kind">${opt(KINDS,'series')}</select><p class="row"><span class="sp"></span><button type="button" data-a="close">Отмена</button><button class="pri">Создать</button></p></form>`;m.showModal()}
function openScene(id){const s=get(id);if(!s)return;S.view='project';S.pid=s.p;S.tab='script';S.sid=id;snapshot(s);render();scrollTo(0,0)}
function reorder(id,d){const s=get(id),l=all('scene',{p:s.p,ep:s.ep}),i=l.findIndex(x=>x.id===id),j=i+d;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];l.forEach((x,k)=>upd(x,{order:k}))}
function printScript(){const p=P(),el=$('#print');el.className=p.format==='ru'?'ru':'';
 let n=0;el.innerHTML=`<div class="title"><h2>${esc(p.name).toUpperCase()}</h2><p>${KINDS[p.kind]}</p><p>${esc(p.author)}</p></div>`+eps().filter(e=>scenes(e.id).length).map(e=>`<div class="ep">${eps().length>1?`<h4>${esc(e.title)}</h4>`:''}${scenes(e.id).map(s=>{
  let out='',grp=false;for(const b of s.blocks){if(!b.x.trim())continue;const inG=b.k==='paren'||b.k==='line';
   if(grp&&!inG){out+='</div>';grp=false}if(b.k==='char'){out+='<div class="grp">';grp=true}
   out+=`<p class="b-${b.k}">${esc(b.k==='paren'&&!b.x.startsWith('(')?`(${b.x})`:b.x)}</p>`}
  return `<h4>${++n}. ${esc(slug(s))}</h4>${out}${grp?'</div>':''}`}).join('')}</div>`).join('');
 window.print()}
function fountain(){const p=P();let out=`Title: ${p.name}\nAuthor: ${p.author||''}\n\n`;
 for(const e of eps()){out+=`# ${e.title}\n\n`;for(const s of scenes(e.id)){out+=`.${slug(s)}\n\n`;let prev='';
  for(const b of s.blocks){const x=b.x.trim();if(!x)continue;const talk=(b.k==='paren'||b.k==='line')&&['char','paren','line'].includes(prev);
   if(prev&&!talk)out+='\n';out+=(b.k==='char'?'@'+x.toUpperCase():b.k==='paren'?(x.startsWith('(')?x:`(${x})`):b.k==='trans'?'> '+x.toUpperCase():b.k==='action'?'!'+x:x)+'\n';prev=b.k}
  out+='\n'}}
 download(safeName(p.name)+'.fountain',out)}
let cur=0;
function focusBlock(i){const t=$(`.sheet textarea[data-i="${i}"]`);if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}
function setBlocks(blocks,i){const s=get(S.sid);upd(s,{blocks});render();cur=i;focusBlock(i)}
function setKind(k){const s=get(S.sid),b=[...s.blocks];if(!b[cur])cur=b.length-1;b[cur]={...b[cur],k};setBlocks(b,cur)}
function chips(t){$('.chips')?.remove();const s=get(S.sid);if(s.blocks[t.dataset.i].k!=='char')return;
 const q=t.value.toUpperCase(),names=all('char',{p:S.pid}).map(c=>c.name).filter(n=>n&&n.toUpperCase().startsWith(q)&&n.toUpperCase()!==q).slice(0,6);
 if(names.length)t.insertAdjacentHTML('afterend',`<div class="chips">${names.map(n=>btn('name',esc(n),n)).join('')}</div>`)}
const node=()=>get(S.did).nodes.find(x=>x.id===S.nid);
function editDlg(fn){const d=get(S.did);fn(d,node());upd(d,{});render()}

const A={
 go:id=>{S.view=id;render();scrollTo(0,0)},
 project:id=>{S.view='project';S.pid=id;S.tab='plot';render();scrollTo(0,0)},
 tab:id=>{S.tab=id;if(id==='script'&&get(S.sid))snapshot(get(S.sid));render()},
 theme:id=>{setTheme(id);$$('.themes button').forEach(b=>b.classList.toggle('on',b.dataset.id===id))},
 themes:openLook,
 wall:id=>{if(id==='photo'&&(!photo||(glass.wall==='photo')))return $('#photo').click();glass.wall=id;saveLook();applyLook();paintLook()},
 'glass-reset':()=>{glass={};saveLook();applyLook();paintLook()},
 'new-project':newProject,
 'del-project':id=>{if(confirm('Удалить проект со всем содержимым?')){Object.values(R).filter(r=>r.p===id&&!r.del).forEach(kill);kill(get(id));S.view='home';render()}},
 plotmode:id=>{S.plot=id;render()},taskmode:id=>{S.tasks=id;render()},
 format:id=>{upd(P(),{format:id});render()},
 'new-ep':()=>{add('ep',{p:S.pid,title:`${epName()} ${eps().length+1}`,order:eps().length});render()},
 'del-ep':id=>{if(eps().length<2)return toast('Нужна хотя бы одна часть');if(confirm('Удалить вместе со сценами?')){scenes(id).forEach(kill);kill(get(id));render()}},
 'new-scene':ep=>openScene(blankScene(S.pid,ep).id),
 scene:openScene,
 'del-scene':id=>{if(confirm('Удалить сцену?')){kill(get(id));S.sid='';render()}},
 up:id=>{reorder(id,-1);render()},down:id=>{reorder(id,1);render()},
 kind:setKind,
 'del-block':()=>{const b=[...get(S.sid).blocks];if(b.length<2)return;if(!b[cur])cur=b.length-1;if(b[cur].x&&!confirm('Удалить этот блок с текстом?'))return;b.splice(cur,1);setBlocks(b,Math.max(0,cur-1))},
 name:n=>{const b=[...get(S.sid).blocks];b[cur]={...b[cur],x:n};b.splice(cur+1,0,{k:'line',x:''});setBlocks(b,cur+1)},
 pdf:printScript,fountain,
 char:id=>sheet(get(id)),place:id=>sheet(get(id)),note:id=>sheet(get(id)),task:id=>sheet(get(id)),
 'new-char':()=>sheet(add('char',{p:S.pid,name:'',role:'',desc:'',goal:'',secret:'',rel:[]})),
 'new-place':()=>sheet(add('place',{p:S.pid,name:'',desc:''})),
 'new-note':()=>sheet(add('note',{p:S.view==='project'?S.pid:'',title:'',text:''})),
 'add-rel':()=>{const r=get(editing);upd(r,{rel:[...(r.rel||[]),{to:$('#relto').value,label:$('#rellabel').value.trim()}]});sheet(r)},
 'del-rel':i=>{const r=get(editing);upd(r,{rel:r.rel.filter((_,k)=>k!==+i)});sheet(r)},
 'del-rec':id=>{if(confirm('Удалить?')){kill(get(id));$('dialog').close()}},
 close:()=>$('dialog').close(),
 left:id=>{const t=get(id);upd(t,{col:t.col==='done'?'work':'idea'});render()},
 right:id=>{const t=get(id);upd(t,{col:t.col==='idea'?'work':'done'});render()},
 open:id=>{const r=get(id);if(r.t==='scene')return openScene(id);sheet(r)},
 dlg:id=>{S.did=id;S.nid='';render()},
 'new-dlg':()=>{const n=newNode(40,40);const d=add('dlg',{p:S.pid,name:'Диалог '+(all('dlg',{p:S.pid}).length+1),start:n.id,nodes:[n]});S.did=d.id;S.nid=n.id;render()},
 'del-dlg':id=>{if(confirm('Удалить диалог?')){kill(get(id));S.did='';render()}},
 node:id=>{if(S.nid!==id){S.nid=id;render()}},
 'new-node':()=>editDlg(d=>{const c=$('.canvas'),n=newNode(c.scrollLeft+60,c.scrollTop+60);d.nodes.push(n);S.nid=n.id}),
 'new-choice':()=>editDlg((d,n)=>n.choices.push({x:'',to:''})),
 branch:()=>editDlg((d,n)=>{const m=newNode(n.x+290,n.y+n.choices.length*150,'');n.choices.push({x:'',to:m.id});d.nodes.push(m)}),
 'del-choice':i=>editDlg((d,n)=>n.choices.splice(+i,1)),
 start:()=>editDlg((d,n)=>d.start=n.id),
 'del-node':()=>{if(confirm('Удалить реплику?'))editDlg((d,n)=>{d.nodes=d.nodes.filter(x=>x!==n);d.nodes.forEach(x=>x.choices.forEach(c=>{if(c.to===n.id)c.to=''}));if(d.start===n.id)d.start=d.nodes[0].id;S.nid=''})},
 play:id=>play(get(id),get(id).start),step:id=>play(get(S.did),id),
 json:()=>{const d=get(S.did);download(safeName(d.name)+'.json',JSON.stringify({name:d.name,start:d.start,nodes:d.nodes.map(({id,who,text,choices})=>({id,who,text,choices:choices.map(c=>({text:c.x,next:c.to||null}))}))},null,2),'application/json')},
 drive:()=>{if(!clientId()){S.view='settings';render();return toast('Вставь Client ID — инструкция в README')}token&&Date.now()<tokenEnd?sync():connectDrive()},
 sync,
 backup:()=>download(`plotline ${new Date().toLocaleDateString('sv')}.json`,JSON.stringify({app:'plotline',rec:R}),'application/json')
};

addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||e.target.matches('input,select,textarea'))return;e.preventDefault();A[t.dataset.a](t.dataset.id)});
/* кнопки панели не должны забирать фокус у текста */
addEventListener('pointerdown',e=>{if(e.target.closest('.tools,.chips'))e.preventDefault()});
addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='q'){S.q=t.value;const p=t.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(p,p)}
 else if(t.id==='cid')store.set('plotline-client',t.value.trim()||null);
 else if(d.f){const [id,f]=d.f.split('|'),r=get(id);if(r)upd(r,{[f]:f==='pri'?+t.value:t.value})}
 else if(d.i!==undefined){const s=get(S.sid);s.blocks[d.i].x=t.value;upd(s,{status:s.status==='idea'?'work':s.status});grow(t);chips(t);$('#stat').textContent=`${words(s)} слов · ≈ ${fmtMin(mins([s]))}`}
 else if(d.n||d.c!==undefined){const g=get(S.did),n=node();if(d.n)n[d.n]=t.value;else n.choices[d.c].x=t.value;upd(g,{});
  const card=$('.node.on');if(d.n==='text')card.querySelector('p').textContent=t.value||'…';if(d.c!==undefined)card.querySelectorAll('.ch')[d.c].textContent='↳ '+(t.value||'дальше')}});
addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.check){upd(get(d.check),{col:t.checked?'done':'work'});render()}
 else if(d.to!==undefined)editDlg((g,n)=>n.choices[d.to].to=t.value);
 else if(d.n==='who'||(d.f&&/\|(title|name|kind|status|place|time|col)$/.test(d.f)&&!$('dialog').open))setTimeout(()=>{if(!document.activeElement?.matches('input,textarea'))render()},0);
 else if(t.id==='hist'&&t.value!==''){const s=get(S.sid),b=H[s.id][t.value].b;snapshot(s);setBlocks(JSON.parse(b),0);toast('Версия возвращена')}
 else if(t.id==='restore'&&t.files[0])t.files[0].text().then(x=>{const j=JSON.parse(x);if(j.app!=='plotline')throw 0;const n=merge(j.rec);save();render();toast('Загружено записей: '+n)}).catch(()=>toast('Это не копия Plotline'))});
addEventListener('focusin',e=>{const t=e.target;if(t.matches('.sheet textarea')){cur=+t.dataset.i;const k=get(S.sid).blocks[cur].k;$$('.tools button').forEach(b=>b.classList.toggle('on',b.dataset.id===k));chips(t)}});
addEventListener('keydown',e=>{const t=e.target;if(!t.matches('.sheet textarea')||e.isComposing)return;
 const i=+t.dataset.i,b=[...get(S.sid).blocks],k=b[i].k;cur=i;
 if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();b.splice(i+1,0,{k:{action:'action',char:'line',paren:'line',line:'char',trans:'action'}[k],x:''});setBlocks(b,i+1)}
 else if(e.key==='Tab'){e.preventDefault();const ks=Object.keys(BL);setKind(ks[(ks.indexOf(k)+(e.shiftKey?ks.length-1:1))%ks.length])}
 else if(e.key==='Backspace'&&!t.value&&b.length>1){e.preventDefault();b.splice(i,1);setBlocks(b,Math.max(0,i-1))}
 else if((e.key==='ArrowUp'&&!t.selectionStart)||(e.key==='ArrowDown'&&t.selectionStart===t.value.length)){const n=i+(e.key==='ArrowUp'?-1:1);if(b[n]){e.preventDefault();focusBlock(n)}}});
addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
 if(f.id==='np'){if(!v.name.trim())return;const p=add('project',{name:v.name.trim(),kind:v.kind,logline:'',synopsis:'',author:'',format:'hw'});S.pid=p.id;const ep=add('ep',{p:p.id,title:`${epName()} 1`,order:0});blankScene(p.id,ep.id);$('dialog').close();A.project(p.id)}
 if(f.id==='quick'&&v.title.trim()){add('task',{p:S.view==='project'?S.pid:'',title:v.title.trim(),text:'',col:'idea',pri:0,due:'',scene:''});render();$('#quick input').focus()}});
addEventListener('dragstart',e=>{const t=e.target.closest?.('[data-drag]');if(t)e.dataTransfer.setData('text/plain',t.dataset.drag)});
addEventListener('dragover',e=>{if(e.target.closest?.('[data-drop]'))e.preventDefault()});
addEventListener('drop',e=>{const z=e.target.closest?.('[data-drop]');if(!z)return;e.preventDefault();
 const r=get(e.dataTransfer.getData('text/plain')),[type,val]=z.dataset.drop.split(':');if(!r)return;
 if(type==='col'&&r.t==='task')upd(r,{col:val});
 if(type==='ep'&&r.t==='scene'){const before=e.target.closest('[data-drag]')?.dataset.drag;if(before===r.id)return;
  const l=all('scene',{p:r.p,ep:val}).filter(x=>x.id!==r.id),i=l.findIndex(x=>x.id===before);l.splice(i<0?l.length:i,0,r);upd(r,{ep:val});l.forEach((x,k)=>upd(x,{order:k}))}
 render()});
/* перетаскивание реплик мышью и пальцем */
addEventListener('pointerdown',e=>{const h=e.target.closest('.nh');if(!h)return;const el=h.parentElement,d=get(S.did),n=d.nodes.find(x=>x.id===el.dataset.id);
 const ox=e.clientX-n.x,oy=e.clientY-n.y;let moved=false;
 const move=m=>{n.x=Math.max(0,m.clientX-ox);n.y=Math.max(0,m.clientY-oy);moved=true;el.style.left=n.x+'px';el.style.top=n.y+'px';drawLinks()};
 const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(moved){upd(d,{});S.nid=n.id;render()}};
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
$('dialog').addEventListener('close',()=>{if($('dialog').open)return;editing='';$('dialog').className='';render()});
new MutationObserver(()=>{if($('.world'))drawLinks()}).observe($('main'),{childList:true});
addEventListener('pagehide',()=>{if(saveT)flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(saveT)flush()}else if(token)sync()});
setTheme(store.get('plotline-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
load().then(async()=>{photo=await idbGet('wall')||'';applyLook();render();if(clientId())loadGIS().catch(()=>{});if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})});
