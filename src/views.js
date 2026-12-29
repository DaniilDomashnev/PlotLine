const KINDS={series:'Сериал',film:'Фильм',game:'Игра',other:'Проект'};
const BL={action:'Действие',char:'Персонаж',paren:'Ремарка',line:'Реплика',trans:'Переход'};
const COLS={idea:'Идеи',work:'В работе',done:'Готово'};
const PRI=['Обычный','Важный','Срочный'];
const S={view:'home',pid:'',tab:'plot',sid:'',did:'',nid:'',plot:'board',tasks:'list',q:''};
const P=()=>get(S.pid);
const eps=()=>all('ep',{p:S.pid});
const scenes=(ep)=>all('scene',{p:S.pid,ep});
const ordered=()=>eps().flatMap(e=>scenes(e.id));
const epName=()=>P().kind==='series'?'Серия':P().kind==='game'?'Глава':'Акт';
const slug=s=>`${s.place} ${s.loc||'ЛОКАЦИЯ'} — ${s.time}`.toUpperCase();
const words=s=>s.blocks.reduce((n,b)=>n+(b.x.match(/[\p{L}\p{N}-]+/gu)?.length||0),0);
/* примерный хронометраж: 55 строк формата ≈ 1 страница ≈ 1 минута */
const mins=list=>list.reduce((n,s)=>n+2+s.blocks.reduce((m,b)=>m+(b.x?Math.ceil(b.x.length/(b.k==='line'?35:60)):0)+(b.k==='char'||b.k==='action'?1:0),0),0)/55;
const fmtMin=m=>m<1?'<1 мин':Math.round(m)+' мин';
const opt=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${esc(k)}"${k===String(v)?' selected':''}>${esc(n)}</option>`).join('');
const sel=(id,f,o)=>`<select data-f="${esc(id)}|${f}">${opt(o,get(id)[f])}</select>`;
const inp=(id,f,ph='',type='text')=>`<input type="${type}" data-f="${esc(id)}|${f}" value="${esc(get(id)[f])}" placeholder="${esc(ph)}">`;
const area=(id,f,ph='',rows=3)=>`<textarea rows="${rows}" data-f="${esc(id)}|${f}" placeholder="${esc(ph)}">${esc(get(id)[f])}</textarea>`;
const btn=(a,label,id='',cls='')=>`<button data-a="${a}" data-id="${esc(id)}" class="${cls}">${label}</button>`;
const seg=(a,o,cur)=>`<div class="seg">${Object.entries(o).map(([k,n])=>btn(a,n,k,k===cur?'on':'')).join('')}</div>`;
const head=(title,sub,extra='')=>`<div class="head">${S.view==='project'?btn('go',ic('back'),'home','ib'):''}<div><h1>${esc(title)}</h1>${sub?`<div class="mut">${esc(sub)}</div>`:''}</div>${extra}</div>`;
const empty=t=>`<div class="card mut">${t}</div>`;

const V={};
V.home=()=>{const ps=all('project'),q=S.q.trim().toLowerCase();
 const open=all('task').filter(t=>t.col!=='done'&&(!t.p||get(t.p)));
 let found='';
 if(q){const hit=Object.values(R).filter(r=>!r.del&&['scene','char','note','place'].includes(r.t)&&get(r.p||r.id)&&[r.name,r.title,r.text,r.desc,r.loc,r.summary,...(r.blocks||[]).map(b=>b.x)].join(' ').toLowerCase().includes(q)).slice(0,40);
  const label={scene:'Сцена',char:'Персонаж',note:'Заметка',place:'Локация'};
  found=`<h2>Найдено: ${hit.length}</h2>`+hit.map(r=>`<div class="item"><div data-a="open" data-id="${esc(r.id)}"><b>${esc(r.t==='scene'?slug(r):r.name||r.title||'Без названия')}</b><span class="mut">${label[r.t]} · ${esc(get(r.p)?.name||'личное')}</span></div></div>`).join('')}
 return head('Plotline','Студия сценариев',btn('themes',ic('theme'),'','ib'))+
 `<div class="hero"><div class="mut">Твоя студия</div><h1>Истории в работе</h1><div class="stats"><div><b>${ps.length}</b><span class="mut">${plural(ps.length,'проект','проекта','проектов')}</span></div><div><b>${all('scene').filter(s=>get(s.p)).length}</b><span class="mut">${plural(all('scene').filter(s=>get(s.p)).length,'сцена','сцены','сцен')}</span></div><div><b>${open.length}</b><span class="mut">${plural(open.length,'открытая задача','открытые задачи','открытых задач')}</span></div></div><div class="row">${btn('new-project',ic('add')+'Новый проект','','pri')}<button data-a="drive">${ic('drive')}<span class="drv"></span></button></div></div>
 <input id="q" type="search" placeholder="Поиск по сценам, персонажам, заметкам" value="${esc(S.q)}">${found}
 <h2>Проекты</h2><div class="grid">${ps.map(p=>{const sc=all('scene',{p:p.id}),done=sc.filter(s=>s.status==='done').length;
  return `<div class="card proj" data-a="project" data-id="${esc(p.id)}"><span class="tag">${ic(KI[p.kind]||'folder')} ${KINDS[p.kind]||'Проект'}</span><h3>${esc(p.name)}</h3><div class="mut sp">${esc(p.logline)}</div><div class="mut">${done} из ${sc.length} сцен готово · ${fmtMin(mins(sc))}</div><div class="bar"><i style="width:${sc.length?done/sc.length*100:0}%"></i></div></div>`}).join('')||empty('Пока пусто. Создай первый проект: фильм, сериал или игру.')}</div>
 ${open.length?`<h2>Ближайшие задачи</h2>`+open.sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,5).map(taskRow).join(''):''}`};

V.project=()=>{const p=P();const tabs={plot:ic('plot')+'Сюжет',script:ic('script')+'Сценарий',dialogs:ic('dlg')+'Диалоги',cast:ic('cast')+'Персонажи и мир',notes:ic('note')+'Заметки',tasks:ic('task')+'Задачи',about:ic('info')+'Проект'};
 return head(p.name,`${KINDS[p.kind]} · ${ordered().length} ${plural(ordered().length,'сцена','сцены','сцен')} · ≈ ${fmtMin(mins(ordered()))}`,btn('themes',ic('theme'),'','ib'))+seg('tab',tabs,S.tab)+T[S.tab]()};

const T={};
T.plot=()=>{const sw=seg('plotmode',{board:'Доска',time:'Таймлайн'},S.plot);
 if(S.plot==='time')return sw+eps().map(e=>`<h2>${esc(e.title)} · ≈ ${fmtMin(mins(scenes(e.id)))}</h2><div class="tl">${scenes(e.id).map((s,i)=>`<button data-a="scene" data-id="${esc(s.id)}" class="${s.status==='done'?'on':''}" style="width:${Math.max(90,mins([s])*130)}px"><b>${i+1}</b><small>${esc(s.loc||'Без локации')}</small><small>${fmtMin(mins([s]))}</small></button>`).join('')||'<span class="mut">Нет сцен</span>'}</div>`).join('');
 return sw+`<div class="cols">${eps().map(e=>`<div class="col" data-drop="ep:${esc(e.id)}"><div class="row">${inp(e.id,'title')}${btn('del-ep',ic('close'),e.id,'ib')}</div>${scenes(e.id).map((s,i)=>`<div class="sc ${s.status==='done'?'ready':''}" draggable="true" data-drag="${esc(s.id)}" data-a="scene" data-id="${esc(s.id)}"><div class="mut">${i+1} · ${esc(slug(s))}</div><div>${esc(s.summary||s.blocks.find(b=>b.x)?.x.slice(0,90)||'Что происходит в сцене?')}</div><div class="row" style="margin-top:8px"><span class="tag">${{idea:'Идея',work:'Черновик',done:'Готова'}[s.status]}</span><span class="sp"></span>${btn('up',ic('up'),s.id,'ib')}${btn('down',ic('down'),s.id,'ib')}</div></div>`).join('')}${btn('new-scene',ic('add')+'Сцена',e.id)}</div>`).join('')}<div class="col">${btn('new-ep',ic('add')+epName())}</div></div>`};

T.script=()=>{const list=ordered();if(!get(S.sid)||get(S.sid).p!==S.pid)S.sid=list[0]?.id||'';
 const s=get(S.sid);if(!s)return empty('Сцен пока нет. '+btn('new-scene',ic('add')+'Сцена',eps()[0]?.id,'pri'));
 const fmt=P().format;
 return `<div class="editor"><div class="list">${eps().map(e=>`<span class="mut">${esc(e.title)}</span>`+scenes(e.id).map((x,i)=>btn('scene',`${i+1}. ${esc(x.loc||'Без локации')}`,x.id,x.id===s.id?'on':'')).join('')).join('')}${btn('new-scene',ic('add')+'Сцена',s.ep)}</div>
 <div><div class="seg tools">${Object.entries(BL).map(([k,n])=>btn('kind',n,k)).join('')}${btn('del-block',ic('bksp'),'')}</div>
 <div class="paper"><div class="slug">${sel(s.id,'place',{'ИНТ.':'ИНТ.','НАТ.':'НАТ.','ИНТ./НАТ.':'ИНТ./НАТ.'})}${inp(s.id,'loc','Локация')}${sel(s.id,'time',{'ДЕНЬ':'ДЕНЬ','НОЧЬ':'НОЧЬ','УТРО':'УТРО','ВЕЧЕР':'ВЕЧЕР'})}</div>
 <div class="sheet ${fmt==='ru'?'ru':''}">${s.blocks.map((b,i)=>`<textarea rows="1" class="b-${b.k}" data-i="${i}" placeholder="${BL[b.k]}">${esc(b.x)}</textarea>`).join('')}</div></div></div>
 <div class="side card"><label>Оформление</label>${seg('format',{hw:'Голливуд',ru:'Русское'},fmt)}
 <label>О чём сцена</label>${area(s.id,'summary','Цель, конфликт, поворот')}<label>Статус</label>${sel(s.id,'status',{idea:'Идея',work:'Черновик',done:'Готова'})}
 <label>Это</label><div id="stat">${words(s)} слов · ≈ ${fmtMin(mins([s]))}</div>
 <label>Прошлые версии</label><select id="hist"><option value="">${(H[s.id]||[]).length?'Выбери, чтобы вернуть':'Пока нет'}</option>${(H[s.id]||[]).map((h,i)=>`<option value="${i}">${new Date(h.at).toLocaleString('ru')}</option>`).join('')}</select>
 <label>Экспорт всего сценария</label><div class="row">${btn('pdf',ic('pdf')+'PDF / печать','','pri')}${btn('fountain',ic('file')+'Fountain')}</div>
 <p class="mut">Enter — следующий блок, Shift+Enter — новая строка, Tab — сменить тип.</p>${btn('del-scene',ic('trash')+'Удалить сцену',s.id)}</div></div>`};

T.cast=()=>{const cs=all('char',{p:S.pid}),ls=all('place',{p:S.pid});
 const pos=cs.map((c,i)=>{const a=i/cs.length*2*Math.PI-Math.PI/2;return{c,x:280+180*Math.cos(a),y:190+140*Math.sin(a)}});
 const links=pos.flatMap(a=>(a.c.rel||[]).map(r=>{const b=pos.find(q=>q.c.id===r.to);return b?`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="currentColor" opacity=".3"/><text x="${a.x*.55+b.x*.45}" y="${a.y*.55+b.y*.45}" text-anchor="middle" opacity=".7">${esc(r.label)}</text>`:''})).join('');
 return `<h2>Персонажи</h2><div class="grid">${cs.map(c=>`<div class="card" data-a="char" data-id="${esc(c.id)}"><h3>${esc(c.name||'Без имени')}</h3><span class="tag">${esc(c.role||'роль не указана')}</span><p class="mut">${esc(c.desc)}</p></div>`).join('')}${btn('new-char',ic('add')+'Персонаж')}</div>
 ${links?`<h2>Связи</h2><div class="card"><svg class="map" viewBox="0 0 560 380">${links}${pos.map(a=>`<circle cx="${a.x}" cy="${a.y}" r="24" fill="var(--ink)"/><text x="${a.x}" y="${a.y+5}" text-anchor="middle" style="fill:var(--paper)">${esc(a.c.name.slice(0,2))}</text><text x="${a.x}" y="${a.y+40}" text-anchor="middle">${esc(a.c.name)}</text>`).join('')}</svg></div>`:''}
 <h2>Локации и мир</h2><div class="grid">${ls.map(l=>`<div class="card" data-a="place" data-id="${esc(l.id)}"><h3>${esc(l.name||'Без названия')}</h3><p class="mut">${esc(l.desc)}</p></div>`).join('')}${btn('new-place',ic('add')+'Локация или часть мира')}</div>`};

const noteCards=list=>`<div class="grid">${list.map(n=>`<div class="card" data-a="note" data-id="${esc(n.id)}"><h3>${esc(n.title||'Без названия')}</h3><p class="mut" style="white-space:pre-wrap">${esc(n.text.slice(0,220))}</p>${n.p&&S.view!=='project'?`<span class="tag">${esc(get(n.p).name)}</span>`:''}</div>`).join('')}${btn('new-note',ic('add')+'Заметка')}</div>`;
T.notes=()=>noteCards(all('note',{p:S.pid}));
V.notes=()=>head('Заметки','Личные и из всех проектов')+noteCards(all('note').filter(n=>!n.p||get(n.p)).sort((a,b)=>b.u-a.u));

function taskRow(t){const late=t.due&&t.col!=='done'&&t.due<new Date().toLocaleDateString('sv');
 return `<div class="item ${t.col==='done'?'done':''}"><input type="checkbox" data-check="${esc(t.id)}" ${t.col==='done'?'checked':''}><div data-a="task" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><span class="mut">${[t.pri>0?PRI[t.pri]:'',t.due?(late?'просрочено: ':'до ')+t.due.split('-').reverse().join('.'):'',get(t.p)?.name,get(t.scene)?slug(get(t.scene)):''].filter(Boolean).map(esc).join(' · ')}</span></div></div>`}
function taskView(list){list=[...list].sort((a,b)=>(b.pri||0)-(a.pri||0)||(a.due||'9').localeCompare(b.due||'9'));
 const top=seg('taskmode',{list:'Список',board:'Доска'},S.tasks)+`<form id="quick" class="row" style="flex-wrap:nowrap;margin-bottom:14px"><input name="title" placeholder="Новая задача" autocomplete="off"><button class="pri ib" aria-label="Добавить">${ic('add')}</button></form>`;
 if(S.tasks==='board')return top+`<div class="cols">${Object.entries(COLS).map(([k,n])=>`<div class="col" data-drop="col:${k}"><h3>${n}</h3>${list.filter(t=>t.col===k).map(t=>`<div class="sc" draggable="true" data-drag="${esc(t.id)}" data-a="task" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><div class="mut">${esc([t.pri>0?PRI[t.pri]:'',get(t.p)?.name].filter(Boolean).join(' · '))}</div><div class="row">${k!=='idea'?btn('left',ic('left'),t.id,'ib'):''}<span class="sp"></span>${k!=='done'?btn('right',ic('right'),t.id,'ib'):''}</div></div>`).join('')}</div>`).join('')}</div>`;
 return top+(list.filter(t=>t.col!=='done').map(taskRow).join('')||empty('Открытых задач нет.'))+(list.some(t=>t.col==='done')?'<h2>Готово</h2>'+list.filter(t=>t.col==='done').map(taskRow).join(''):'')}
T.tasks=()=>taskView(all('task',{p:S.pid}));
V.tasks=()=>head('Задачи','Личные и из всех проектов')+taskView(all('task').filter(t=>!t.p||get(t.p)));

T.about=()=>{const id=S.pid;return `<div class="card" style="max-width:640px"><label>Название</label>${inp(id,'name')}<label>Тип</label>${sel(id,'kind',KINDS)}<label>Логлайн</label>${area(id,'logline','История в одном-двух предложениях')}<label>Синопсис</label>${area(id,'synopsis','',8)}<label>Автор</label>${inp(id,'author')}<p>${btn('del-project',ic('trash')+'Удалить проект',id)}</p></div>`};

V.settings=()=>head('Настройки','Диск, копии, тема')+`<div class="grid"><div class="card"><h3>Google Диск</h3><p class="mut">Один и тот же Client ID на ПК и телефоне — и проекты общие.</p><label>OAuth Client ID</label><input id="cid" value="${esc(clientId())}" placeholder="….apps.googleusercontent.com"><p class="row"><button data-a="drive" class="pri">${ic('drive')}<span class="drv"></span></button>${token?btn('sync',ic('refresh')+'Синхронизировать'):''}</p></div>
<div class="card"><h3>Копия на компьютере</h3><p class="mut">Всё в одном файле. Загрузка копии не стирает то, что новее.</p><p class="row">${btn('backup',ic('save')+'Скачать копию','','pri')}<label class="btn" style="margin:0">${ic('load')}Загрузить<input type="file" id="restore" accept=".json" hidden></label></p></div>
<div class="card"><h3>Оформление</h3>${lookPanel()}</div></div>`;

const NAV=[['home','home','Главная'],['notes','note','Заметки'],['tasks','task','Задачи'],['settings','set','Настройки']];
const KI={series:'tv',film:'film',game:'game',other:'folder'};
/* панель не пересоздаётся, чтобы подсветка плавно переезжала */
function paintNav(){const n=$('nav.mob');if(!n.firstChild)n.innerHTML='<i></i>'+NAV.map(([k,i,t])=>btn('go',ic(i)+`<span>${t}</span>`,k)).join('');
 const cur=S.view==='project'?'home':S.view;n.style.setProperty('--i',Math.max(0,NAV.findIndex(x=>x[0]===cur)));
 n.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.id===cur);b.toggleAttribute('aria-current',b.dataset.id===cur)})}
function render(){
 if(S.view==='project'&&!P())S.view='home';
 const y=scrollY,keep=$$('.cols,.list,.canvas,.seg').map(e=>[e.scrollLeft,e.scrollTop]);
 $('aside').innerHTML=`<div class="logo">[ Plotline ]</div>`+NAV.map(([k,i,n])=>btn('go',ic(i)+n,k,S.view===k?'on':'')).join('')+`<div class="lbl">Проекты</div>`+all('project').map(p=>btn('project',ic(KI[p.kind]||'folder')+`<span>${esc(p.name)}</span>`,p.id,S.view==='project'&&S.pid===p.id?'on':'')).join('')+btn('new-project',ic('add')+'Новый проект')+`<span class="sp"></span><button data-a="drive">${ic('drive')}<span class="drv"></span></button>`;
 paintNav();
 $('main').innerHTML=V[S.view]();
 $$('.cols,.list,.canvas,.seg').forEach((e,i)=>{if(keep[i])[e.scrollLeft,e.scrollTop]=keep[i]});
 $$('.sheet textarea').forEach(grow);paintDrive();scrollTo(0,y);
}
function grow(t){t.style.height='0';t.style.height=t.scrollHeight+'px'}
