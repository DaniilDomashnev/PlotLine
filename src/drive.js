/* Google Диск: один файл plotline.json. Доступ drive.file — приложение видит только свои файлы. */
let token='',tokenEnd=0,driveT=0,syncing=false,again=false,driveState='';
const clientId=()=>store.get('plotline-client')||'';
function loadGIS(){return new Promise((ok,no)=>{if(window.google?.accounts)return ok();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>{s.remove();no(Error('нет связи с Google'))};document.head.append(s)})}
async function connectDrive(){
 if(!clientId())return toast('Сначала вставь Client ID в настройках');
 try{await loadGIS()}catch(e){return toast('Google Диск: '+e.message)}
 google.accounts.oauth2.initTokenClient({client_id:clientId(),scope:'https://www.googleapis.com/auth/drive.file',
  callback:r=>{if(!r.access_token)return toast('Вход не выполнен');token=r.access_token;tokenEnd=Date.now()+(r.expires_in-60)*1000;sync()},
  error_callback:()=>toast('Окно входа закрыто или заблокировано. Нажми ещё раз.')}).requestAccessToken();
}
async function api(url,opt={}){const r=await fetch('https://www.googleapis.com/'+url,{...opt,headers:{Authorization:'Bearer '+token,...opt.headers}});
 if(r.status===401){token='';throw Error('вход истёк, подключись снова')}if(!r.ok)throw Error('ошибка '+r.status);return r}
async function sync(){
 if(!token||Date.now()>tokenEnd){driveState='';paintDrive();return}
 if(syncing){again=true;return}syncing=true;driveState='Синхронизация…';paintDrive();
 try{
  const found=(await(await api("drive/v3/files?q="+encodeURIComponent("name='plotline.json' and trashed=false")+"&fields=files(id)&orderBy=createdTime")).json()).files;
  let changed=0;
  for(const f of found)changed+=merge((await(await api(`drive/v3/files/${f.id}?alt=media`)).json()).rec);
  const body=JSON.stringify({app:'plotline',rec:R});
  if(found[0])await api(`upload/drive/v3/files/${found[0].id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});
  else{const b='pl'+uid();await api('upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},
   body:`--${b}\r\nContent-Type: application/json\r\n\r\n{"name":"plotline.json"}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`})}
  if(changed){flush();refresh()}
  driveState='Диск: '+new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
 }catch(e){driveState='Диск: '+e.message}
 syncing=false;paintDrive();if(again){again=false;sync()}
}
function driveLater(){if(!token)return;clearTimeout(driveT);driveT=setTimeout(sync,4000)}
function paintDrive(){$$('.drv').forEach(e=>e.textContent=token?driveState:clientId()?'Подключить Диск':'Google Диск')}
/* после прихода данных перерисовать экран, не сбивая курсор */
function refresh(){const a=document.activeElement,m=$('dialog');
 const k=a?.matches('input,textarea,select')&&['i','f','n','c','to'].find(k=>a.dataset[k]!==undefined),q=k?`[data-${k}="${CSS.escape(a.dataset[k])}"]`:a?.id?'#'+a.id:'',pos=a?.selectionStart;
 render();if(m.open&&editing){const r=get(editing);r?sheet(r):m.close()}
 const t=q&&$(q);if(t){t.focus();try{t.setSelectionRange(pos,pos)}catch{}}}
