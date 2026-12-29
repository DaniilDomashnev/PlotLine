/* ветвящиеся диалоги */
T.dialogs=()=>{const ds=all('dlg',{p:S.pid});if(!get(S.did)||get(S.did).p!==S.pid)S.did=ds[0]?.id||'';
 const d=get(S.did);const tabs=`<div class="seg">${ds.map(x=>btn('dlg',esc(x.name),x.id,x.id===S.did?'on':'')).join('')}${btn('new-dlg',ic('add')+'Диалог')}</div>`;
 if(!d)return tabs+empty('Диалог — это схема реплик с выборами игрока. Нажми «Диалог» с плюсом.');
 const n=d.nodes.find(x=>x.id===S.nid)||d.nodes[0];S.nid=n.id;
 const reach=new Set();(function walk(id){const x=d.nodes.find(q=>q.id===id);if(!x||reach.has(id))return;reach.add(id);x.choices.forEach(c=>walk(c.to))})(d.start);
 const lost=d.nodes.length-reach.size,ends=d.nodes.filter(x=>!x.choices.some(c=>d.nodes.some(q=>q.id===c.to))).length;
 const targets=Object.fromEntries([['','— конец —'],...d.nodes.map((x,i)=>[x.id,`${i+1}. ${x.who||'?'}: ${x.text.slice(0,30)}`])]);
 return tabs+`<div class="row" style="margin-bottom:12px">${btn('play',ic('play')+'Проиграть',d.id,'pri')}${btn('new-node',ic('add')+'Реплика')}${btn('json',ic('json')+'JSON для игры')}<span class="mut">${d.nodes.length} ${plural(d.nodes.length,'реплика','реплики','реплик')} · концовок: ${ends}${lost?` · недостижимых: ${lost}`:''}</span></div>
 <div class="graph"><div class="canvas"><div class="world" style="width:${Math.max(...d.nodes.map(x=>x.x))+500}px;height:${Math.max(...d.nodes.map(x=>x.y))+400}px"><svg width="100%" height="100%"></svg>${d.nodes.map((x,i)=>`<div class="node ${x.id===n.id?'on':''}" data-a="node" data-id="${esc(x.id)}" style="left:${+x.x}px;top:${+x.y}px"><div class="nh">${x.id===d.start?ic('star')+' ':''}${i+1}. ${esc(x.who||'Кто говорит?')}</div><p>${esc(x.text||'…')}</p>${x.choices.map(c=>`<div class="ch">↳ ${esc(c.x||'дальше')}</div>`).join('')}</div>`).join('')}</div></div>
 <div class="card"><label>Название диалога</label>${inp(d.id,'name')}
 <label>Кто говорит</label><input data-n="who" value="${esc(n.who)}" list="who"><datalist id="who">${all('char',{p:S.pid}).map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist>
 <label>Реплика</label><textarea rows="4" data-n="text">${esc(n.text)}</textarea>
 <label>Выборы игрока</label>${n.choices.map((c,i)=>`<div style="margin-bottom:10px"><div class="row" style="flex-wrap:nowrap"><input data-c="${i}" value="${esc(c.x)}" placeholder="Текст выбора">${btn('del-choice',ic('close'),i,'ib')}</div><select data-to="${i}" style="margin-top:5px">${opt(targets,c.to)}</select></div>`).join('')}
 <div class="row">${btn('new-choice',ic('add')+'Выбор')}${btn('branch',ic('dlg')+'Выбор с новой репликой')}</div>
 <p class="row">${n.id===d.start?`<span class="tag">${ic('star')} начало</span>`:btn('start','Сделать началом')}${d.nodes.length>1?btn('del-node','Удалить реплику'):''}${btn('del-dlg','Удалить диалог',d.id)}</p></div></div>`};
function drawLinks(){const d=get(S.did),svg=$('.world>svg');if(!d||!svg)return;
 const el=id=>$$('.node').find(e=>e.dataset.id===id);
 svg.innerHTML='<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>'+d.nodes.flatMap(n=>n.choices.map((c,i)=>{const a=el(n.id),b=c.to&&el(c.to);if(!a||!b)return'';
  const x1=a.offsetLeft+a.offsetWidth,y1=a.offsetTop+a.offsetHeight-(n.choices.length-i)*27+13,x2=b.offsetLeft,y2=b.offsetTop+18,k=Math.max(60,Math.abs(x2-x1)/2);
  return `<path d="M${x1} ${y1}C${x1+k} ${y1},${x2-k} ${y2},${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#ar)"/>`})).join('');}
const newNode=(x,y,who='')=>({id:uid(),x,y,who,text:'',choices:[]});
function play(d,id){const n=d.nodes.find(x=>x.id===id),m=$('dialog');
 m.className='';const next=n?.choices.length?n.choices:[];
 m.innerHTML=n?`<span class="tag">${esc(n.who||'…')}</span><p style="font-size:19px;white-space:pre-wrap">${esc(n.text)}</p>${next.map(c=>`<p><button data-a="step" data-id="${esc(c.to)}" style="width:100%">${esc(c.x||'Дальше')}</button></p>`).join('')}<p class="row">${next.length?'':'<span class="mut">Конец ветки</span>'}<span class="sp"></span>${btn('play','Сначала',d.id)}${btn('close','Закрыть')}</p>`:`<p>Конец диалога.</p><p class="row">${btn('play','Сначала',d.id)}${btn('close','Закрыть')}</p>`;
 if(!m.open)m.showModal();}
