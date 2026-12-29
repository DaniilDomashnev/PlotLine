/* оформление: тема, фон и параметры стекла (настраиваются на каждом устройстве отдельно) */
const THEMES={light:['Светлая','#f1f1f3','#0b0b0c'],dark:['Тёмная','#141417','#f4f4f5'],red:['Красное стекло','#4a0f18','#ff3b4e'],ocean:['Синее стекло','#0d2547','#4da3ff'],forest:['Изумруд','#0c3328','#35d39a'],violet:['Аметист','#2a1650','#a97bff'],paper:['Бумага','#efe6d3','#7a4a24']};
const WALLS={glow:'Свечение',rocks:'Камни',plain:'Гладкий',photo:'Своё фото'};
const SLIDERS={t:['Прозрачность',0,100,55],blur:['Размытие',0,60,28],shine:['Блики на гранях',0,100,55],dim:['Затемнить фон',0,80,15]};
let glass={};try{glass=JSON.parse(store.get('plotline-glass'))||{}}catch{}
let photo='';
const val=k=>glass[k]??SLIDERS[k][3];
function applyLook(){const d=document.documentElement,s=d.style;
 s.setProperty('--t',val('t'));s.setProperty('--blur',val('blur')+'px');s.setProperty('--shine',val('shine')/100);s.setProperty('--dim',val('dim')/100);
 let w=glass.wall||'glow';if(w==='photo'&&!photo)w='glow';d.dataset.wall=w;
 if(w==='rocks')s.setProperty('--wall',`url("${ROCK}")`);else if(w==='photo')s.setProperty('--wall',`url("${photo}")`);else s.removeProperty('--wall')}
const saveLook=()=>store.set('plotline-glass',JSON.stringify(glass));
const themeList=()=>`<div class="themes">${Object.entries(THEMES).map(([k,[n,a,b]])=>btn('theme',`<i style="background:linear-gradient(135deg,${a} 55%,${b} 56%)"></i>${n}`,k,document.documentElement.dataset.theme===k?'on':'')).join('')}</div>`;
const lookPanel=()=>`<label>Тема</label>${themeList()}<label>Фон под стеклом</label><div class="row walls">${Object.entries(WALLS).map(([k,n])=>btn('wall',n,k,(glass.wall||'glow')===k?'on':'')).join('')}</div>
${Object.entries(SLIDERS).map(([k,[n,min,max]])=>`<label>${n}</label><input type="range" data-g="${k}" min="${min}" max="${max}" value="${val(k)}" style="--p:${(val(k)-min)/(max-min)*100}%" aria-label="${n}">`).join('')}
<p class="row">${btn('glass-reset','Как было')}</p><input type="file" id="photo" accept="image/*" hidden>`;
function setTheme(t){if(!THEMES[t])t='dark';document.documentElement.dataset.theme=t;store.set('plotline-theme',t);$('meta[name=theme-color]').content=THEMES[t][1]}
function paintLook(){const m=$('dialog');if(m.open&&m.classList.contains('look'))openLook();else render()}
function openLook(){const m=$('dialog'),y=m.scrollTop;m.className='look';m.innerHTML=`<div class="row"><h2 style="margin:0">Оформление</h2><span class="sp"></span>${btn('close','Готово','','pri')}</div>${lookPanel()}`;if(!m.open)m.showModal();m.scrollTop=y}
/* фото уменьшается и хранится только на этом устройстве */
async function setPhoto(file){try{const img=await createImageBitmap(file),k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.82);
  if(idb)idb.transaction('kv','readwrite').objectStore('kv').put(photo,'wall');
  glass.wall='photo';saveLook();applyLook();paintLook()}catch{toast('Не получилось открыть это фото')}}
addEventListener('input',e=>{const t=e.target,k=t.dataset.g;if(!k)return;glass[k]=+t.value;t.style.setProperty('--p',(t.value-t.min)/(t.max-t.min)*100+'%');saveLook();applyLook()});
addEventListener('change',e=>{if(e.target.id==='photo'&&e.target.files[0])setPhoto(e.target.files[0])});
