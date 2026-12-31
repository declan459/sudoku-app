'use strict';
const $ = id => document.getElementById(id);
const main = $('content');
const official = 'Sudoku Repository';
const builtins = [
 {id:'sudoku.notes',name:'Sudoku Notes',version:'1.0.0',description:'An offline notepad that saves automatically.',icon:'✎',type:'utility',utility:'notes',source:official},
 {id:'sudoku.counter',name:'Counter',version:'1.0.0',description:'A persistent offline tally counter.',icon:'#',type:'utility',utility:'counter',source:official},
 {id:'sudoku.device',name:'Device Information',version:'1.0.0',description:'Browser, display and connection information.',icon:'i',type:'utility',utility:'device',source:official}
];
function read(key,fallback){try{const value=JSON.parse(localStorage.getItem('sudoku.'+key));return value===null?fallback:value}catch(e){return fallback}}
function write(key,value){try{localStorage.setItem('sudoku.'+key,JSON.stringify(value));return true}catch(e){return false}}
let sources=read('sources',[]), remote=read('packages',[]), installed=read('installed',[]);
if(!Array.isArray(sources))sources=[];if(!Array.isArray(remote))remote=[];if(!Array.isArray(installed))installed=[];
let current='Sudoku', offlineSeen=false, lastOnline=navigator.onLine, busy=false, dialogKind='';
function save(){const ok=[write('sources',sources),write('packages',remote),write('installed',installed)].every(Boolean);if(!ok)dialog('Storage unavailable','Changes may not survive a restart.');return ok}
const all=()=>builtins.concat(remote);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function section(text){main.append(el('div','section',text))}
function empty(text){main.append(el('div','empty',text))}
function detail(text){main.append(el('div','detail',text))}
function action(label,fn,danger=false){const b=el('button','action'+(danger?' danger':''),label);b.onclick=fn;main.append(b)}
function row(name,sub,icon,fn){
 const r=el(fn?'button':'div','row');
 if(fn){r.type='button';r.onclick=fn}
 if(icon)r.append(el('span','icon',icon));
 const t=el('span','rowtext');t.append(el('span','name',name));if(sub)t.append(el('span','sub',sub));r.append(t);
 if(fn)r.append(el('span','chevron','›'));main.append(r)
}
function page(title,left='',back=null,right='',next=null){
 main.replaceChildren();window.scrollTo(0,0);
 $('title').textContent=title;$('left').textContent=left;$('left').onclick=back;$('left').disabled=!back;
 $('right').textContent=right;$('right').onclick=next;$('right').disabled=!next;
}
const glyphs={
 Sudoku:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16M15 4v16M4 15h16"/>',
 Sources:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 Changes:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 Installed:'<path d="M3 9l9-5 9 5v11H3zM3 9l9 5 9-5M12 14v6"/><path d="m9 8 3 2 3-2"/>',
 Search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>'
};
function tabs(){
 $('tabs').replaceChildren();
 Object.keys(glyphs).forEach(name=>{
  const b=el('button','tab'+(name===current?' active':''));
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
  b.append(el('span','',name));if(name===current)b.setAttribute('aria-current','page');
  b.onclick=()=>show(name);$('tabs').append(b)
 });
}
function show(tab){current=tab;tabs();
 if(tab==='Sudoku')home();
 if(tab==='Sources')sourcePage();
 if(tab==='Changes')changes();
 if(tab==='Installed')installedPage();
 if(tab==='Search')searchPage();
}
function home(){
 page('Sudoku','','', 'About',()=>dialog('Sudoku v0.2','A browser-based package library for iOS. It does not jailbreak or modify iOS.'));
 const hero=el('div','hero'),img=el('img');img.src='./icon.png';img.alt='Sudoku';hero.append(img,el('h2','','Sudoku'),el('p','','Package library for iOS'));main.append(hero);
 section('Explore');
 row('Featured Packages','Utilities for your device','★',()=>repoPage(official,()=>home()));
 row('Manage Sources','Browse and add repositories','▤',()=>show('Sources'));
 row('Installed Packages',installed.length+' saved package(s)','✓',()=>show('Installed'));
 section('Information');
 row('Connection',navigator.onLine?'Online':'Offline','↔',()=>dialog('Connection',navigator.onLine?'Network connection reported by browser.':'Sudoku Has No Wifi!\nGo on Soldier'));
 row('Add to Home Screen','Install Sudoku from Safari','+',()=>dialog('Add to Home Screen','In Safari, tap Share, then Add to Home Screen. Open Sudoku online once to prepare offline access.'));
 main.append(el('div','status','Sudoku 0.2 • No jailbreak required'));
}
function pkgRow(p,back){row(p.name,p.description||'Version '+p.version,p.icon||'□',()=>packagePage(p,back))}
function sourcePage(){
 page('Sources','Refresh',refresh,'Add',addSource);
 row('All Sources','Browse all packages','▤',()=>repoPage(null,sourcePage));
 section('Repositories');
 row(official,'Built-in offline utilities','S',()=>repoPage(official,sourcePage));
 sources.forEach(s=>row(s.name,s.url,'▤',()=>repoPage(s.url,sourcePage)));
 action('Add Repository',addSource);
 if(sources.length)action('Manage Sources',manageSources);
}
function manageSources(){
 page('Manage Sources','Back',sourcePage,'Add',addSource);
 sources.forEach(s=>row(s.name,s.url,'−',()=>dialog('Remove Source',s.name+'\nInstalled records will be kept.',[['Cancel',closeDialog],['Remove',()=>{closeDialog();sources=sources.filter(x=>x.url!==s.url);remote=remote.filter(p=>p.source!==s.url);save();manageSources()}]])));
 if(!sources.length)empty('No custom sources.');
}
function repoPage(source,back){
 const name=sources.find(s=>s.url===source)?.name||source||'All Sources';
 page(name,'Back',back);section('Packages');
 const packages=all().filter(p=>!source||p.source===source);
 packages.forEach(p=>pkgRow(p,()=>repoPage(source,back)));if(!packages.length)empty('No packages available.');
}
function changes(){
 page('Changes','Refresh',refresh);section('Available packages');
 const list=all().slice().sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')));
 list.forEach(p=>pkgRow(p,changes));
}
function installedPage(){
 page('Installed');section('Saved packages');
 installed.forEach(p=>pkgRow(p,installedPage));
 if(!installed.length)empty('No packages installed. Browse Sources to get started.');
}
function searchPage(query=''){
 page('Search');const box=el('div','search'),input=el('input');input.type='search';input.placeholder='Search packages';input.value=query;input.setAttribute('aria-label','Search packages');box.append(input);main.append(box);
 const update=()=>{while(main.children.length>1)main.lastChild.remove();const q=input.value.toLowerCase().trim();if(!q){empty('Enter a package name or description.');return}
 const list=all().filter(p=>(p.name+' '+p.description+' '+p.id).toLowerCase().includes(q));list.forEach(p=>pkgRow(p,()=>searchPage(input.value)));if(!list.length)empty('No matching packages.');};
 input.addEventListener('input',update);update();
}
function packagePage(p,back){
 const saved=installed.find(x=>x.id===p.id);
 page('Package Details','Back',back,saved?'Manage':'Install',()=>saved?manage(saved,back):install(p,back));
 row(p.name,'Version '+p.version,p.icon||'□');
 section('Description');detail(p.description||'No description available.');
 section('Information');row('Identifier',p.id);row('Version',p.version);row('Source',sources.find(s=>s.url===p.source)?.name||p.source);
 row('Type',p.type==='utility'?'Offline Sudoku utility':p.type==='profile'?'iOS configuration profile':'External web link');
 if(saved){action(saved.type==='profile'?'Open Profile Link':'Launch Package',()=>launch(saved,()=>packagePage(p,back)));action(saved.type==='utility'?'Remove Package':'Remove Saved Record',()=>remove(saved,back),true)}
 else action(p.type==='utility'?'Install Package':'Open Package Link',()=>install(p,back));
 if(p.type!=='utility')detail('External items are handled by iOS or Safari. Sudoku cannot verify their system installation.');
}
function manage(p,back){dialog('Manage Package',p.name,[['Launch',()=>{closeDialog();launch(p,()=>packagePage(p,back))}],['Remove',()=>{closeDialog();remove(p,back)}],['Cancel',closeDialog]])}
function remove(p,back){dialog('Remove Package',p.type==='utility'?'Remove this utility from Installed?':'Remove this saved record? This does not uninstall anything from iOS.',[['Cancel',closeDialog],['Remove',()=>{closeDialog();installed=installed.filter(x=>x.id!==p.id);save();back()}]])}
function install(p,back){
 if(p.type==='utility'){record(p);return}
 if(!navigator.onLine){networkRequired();return}
 dialog('External Package','Only open packages from repositories you trust. iOS handles any installation and requires your approval where applicable.',[
 ['Cancel',closeDialog],['Open Link',()=>{closeDialog();openExternal(p.url)}],['Save to Installed',()=>{closeDialog();record(p)}]]);
}
function record(p){
 const exists=installed.some(x=>x.id===p.id);if(!exists)installed.push({...p});
 const ok=save();
 page('Package Manager','Back',()=>show('Installed'));
 const lines=['Reading package information…','Package: '+p.id,p.type==='utility'?'Registering bundled utility…':'Saving external package record…',ok?'Complete.':'Stored for this session only.'];
 main.append(el('pre','console',lines.join('\n')));action('Return to Installed',()=>show('Installed'));
}
function openExternal(url){try{const u=new URL(url);if(u.protocol!=='https:')throw Error('HTTPS is required.');window.open(u.href,'_blank','noopener,noreferrer')}catch(e){dialog('Package Error',e.message)}}
function launch(p,back){
 if(p.type!=='utility'){if(!navigator.onLine){networkRequired();return}openExternal(p.url);return}
 page(p.name,'Back',back);const area=el('div','utility');main.append(area);
 if(p.utility==='notes'){const t=el('textarea');t.placeholder='Write something…';t.value=read('notes','');t.setAttribute('aria-label','Notes');t.oninput=()=>{if(!write('notes',t.value))status.textContent='Unable to save';else status.textContent='Saved on this device'};const status=el('div','status','Saved on this device');area.append(t,status)}
 else if(p.utility==='counter'){let count=Number(read('counter',0))||0;const display=el('div','count',count);area.append(display);const update=n=>{count=n;display.textContent=n;if(!write('counter',n))dialog('Storage unavailable','Counter cannot be saved.')};action('Increase',()=>update(count+1));action('Decrease',()=>update(count-1));action('Reset',()=>update(0))}
 else if(p.utility==='device'){[['Platform',navigator.platform],['Browser',navigator.userAgent],['Display',screen.width+' × '+screen.height],['Pixel ratio',window.devicePixelRatio],['Network',navigator.onLine?'Online':'Offline'],['Standalone',navigator.standalone||matchMedia('(display-mode: standalone)').matches?'Yes':'No'],['Language',navigator.language]].forEach(([k,v])=>row(k,String(v)))}
 else empty('This utility is unavailable.');
}
function dialog(title,message,buttons=[['OK',closeDialog]],input=false,kind='normal'){
 dialogKind=kind;$('alert-title').textContent=title;$('alert-message').textContent=message;$('alert-input').hidden=!input;$('alert-input').value='';$('alert-input').placeholder='https://github.com/user/repo';
 $('alert-buttons').replaceChildren();buttons.forEach(([label,fn])=>{const b=el('button','',label);b.onclick=fn;$('alert-buttons').append(b)});$('modal').hidden=false;
}
function closeDialog(){$('modal').hidden=true;dialogKind='';if(!navigator.onLine&&!offlineSeen)offlineAlert()}
function offlineAlert(){if(offlineSeen||!$('modal').hidden)return;offlineSeen=true;dialog('Sudoku Has No Wifi!','Go on Soldier',[['Dismiss',closeDialog]],false,'offline')}
function networkRequired(){dialog('Connection Required','This package needs an internet connection. Installed offline utilities are still available.')}
function connectionChanged(){
 const online=navigator.onLine;
 if(online!==lastOnline){lastOnline=online;offlineSeen=false;
 if(online&&dialogKind==='offline')closeDialog();
 if(!online)offlineAlert()}
}
window.addEventListener('online',connectionChanged);window.addEventListener('offline',connectionChanged);
function secureURL(value,base){const u=new URL(value,base);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use a valid HTTPS URL.');return u.href}
// Sources may be public GitHub/GitLab projects or direct HTTPS manifests.
function normalizeSource(value){
 let input=value.trim();
 if(/^(github\.com|gitlab\.com)\//i.test(input))input='https://'+input;
 const u=new URL(secureURL(input));u.hash='';
 const parts=u.pathname.split('/').filter(Boolean);
 if(u.hostname==='github.com'){
  if(parts.length===2){
   parts[1]=parts[1].replace(/\.git$/i,'');
   u.pathname='/'+parts.join('/');u.search='';
  }else if(parts.length>=5&&['blob','raw'].includes(parts[2])){
   return 'https://raw.githubusercontent.com/'+[...parts.slice(0,2),...parts.slice(3)].join('/');
  }else throw Error('Use a GitHub project URL or a link to its JSON file.');
 }else if(u.hostname==='gitlab.com'&&!u.pathname.startsWith('/api/')){
  const marker=parts.indexOf('-');
  if(marker===-1&&parts.length>=2){
   parts[parts.length-1]=parts[parts.length-1].replace(/\.git$/i,'');
   u.pathname='/'+parts.join('/');u.search='';
  }else if(marker>=2&&['blob','raw'].includes(parts[marker+1])&&parts.length>marker+3){
   parts[marker+1]='raw';u.pathname='/'+parts.join('/');u.search='';
  }else throw Error('Use a GitLab project URL or a link to its JSON file.');
 }
 return u.href;
}
async function requestJSON(url){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok){const error=Error('Repository returned HTTP '+response.status);error.status=response.status;throw error}
  try{return {data:await response.json(),url:response.url||url}}
  catch(e){throw Error('Repository did not return valid JSON.')}
 }finally{clearTimeout(timeout)}
}
async function resolveManifest(source){
 const u=new URL(source),parts=u.pathname.split('/').filter(Boolean);
 if(u.hostname==='github.com'&&parts.length===2){
  const api='https://api.github.com/repos/'+parts.join('/')+'/contents/repo.json';
  const {data}=await requestJSON(api);
  if(data?.type!=='file'||!data.download_url)throw Error('No repo.json file in the default branch.');
  const raw=new URL(secureURL(data.download_url));
  if(raw.hostname!=='raw.githubusercontent.com')throw Error('Unexpected GitHub download URL.');
  const result=await requestJSON(raw.href);return {data:result.data,base:result.url};
 }
 if(u.hostname==='gitlab.com'&&!u.pathname.startsWith('/api/')){
  const marker=parts.indexOf('-'),projectParts=marker===-1?parts:parts.slice(0,marker);
  const project=projectParts.map(decodeURIComponent).join('/');
  const api='https://gitlab.com/api/v4/projects/'+encodeURIComponent(project);
  const rawBase='https://gitlab.com/'+projectParts.join('/')+'/-/raw/';
  const getFile=async(ref,fileParts)=>{
   const filePath=fileParts.map(decodeURIComponent).join('/');
   const url=api+'/repository/files/'+encodeURIComponent(filePath)+'/raw?ref='+encodeURIComponent(ref);
   const result=await requestJSON(url);
   return {data:result.data,base:rawBase+encodeURIComponent(ref)+'/'+fileParts.join('/')};
  };
  if(marker===-1){
   const {data}=await requestJSON(api);
   if(typeof data?.default_branch!=='string'||!data.default_branch)throw Error('GitLab project has no default branch.');
   return getFile(data.default_branch,['repo.json']);
  }
  // Try the normal branch/file split first, then longer slash-containing refs.
  const tail=parts.slice(marker+2);
  for(let i=1;i<tail.length;i++){
   try{return await getFile(tail.slice(0,i).map(decodeURIComponent).join('/'),tail.slice(i))}
   catch(e){if(e.status!==404||i===tail.length-1)throw e}
  }
  throw Error('GitLab file link is incomplete.');
 }
 const result=await requestJSON(source);return {data:result.data,base:result.url};
}
async function fetchRepo(url){
 const {data,base}=await resolveManifest(normalizeSource(url));
 if(!data||typeof data.name!=='string'||!Array.isArray(data.packages))throw Error('Invalid repository format. Expected a name and packages array.');
 const seen=new Set(),packages=[];
 for(const p of data.packages){
  if(!p||typeof p.id!=='string'||typeof p.name!=='string'||typeof p.url!=='string'||seen.has(p.id))continue;
  let link;try{link=secureURL(p.url,base)}catch(e){continue}
  seen.add(p.id);packages.push({id:url+'::'+p.id,name:p.name,description:String(p.description||''),version:String(p.version||'1.0'),updated:String(p.updated||''),icon:p.type==='profile'?'⚙':'↗',source:url,type:p.type==='profile'?'profile':'external',url:link});
 }
 return {name:data.name,packages};
}
function addSource(){if(busy)return;if(!navigator.onLine){networkRequired();return}
 dialog('Add Repository','Paste a public GitHub or GitLab project link, or a direct HTTPS repo.json URL.',[['Cancel',closeDialog],['Add Source',async()=>{
  const raw=$('alert-input').value.trim();closeDialog();
  if(busy)return;busy=true;
  try{const url=normalizeSource(raw);if(sources.some(s=>{try{return normalizeSource(s.url)===url}catch(e){return s.url===url}}))throw Error('Source already exists.');const repo=await fetchRepo(url);sources.push({name:repo.name,url});remote.push(...repo.packages);save();show('Sources')}
  catch(e){dialog('Source Error',e.message+'\nMake sure the repository is public and contains repo.json, or paste its direct HTTPS URL.')}finally{busy=false}
 }]],true)
}
async function refresh(){
 if(busy)return;if(!navigator.onLine){networkRequired();return}
 busy=true;let failures=0;const tab=current;
 const button=$('left');button.textContent='Loading…';button.disabled=true;
 try{for(const s of sources.slice()){try{const repo=await fetchRepo(s.url);if(!sources.some(x=>x.url===s.url))continue;s.name=repo.name;remote=remote.filter(p=>p.source!==s.url).concat(repo.packages)}catch(e){failures++}}
 save();if(current===tab)show(tab);dialog('Refresh Complete',failures?failures+' source(s) could not be refreshed. Cached data was kept.':'All sources refreshed.')}
 finally{busy=false}
}
show('Sudoku');if(!navigator.onLine)offlineAlert();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline cache unavailable:',e));
