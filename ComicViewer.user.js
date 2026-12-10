// ==UserScript==
// @name         범용 웹툰 뷰어 V1
// @namespace    local.comicviewer
// @version      3.2.0
// @description  허용된 웹 콘텐츠 전용 목록 및 열람 도구
// @match        https://*/*
// @match        http://*/*
// @run-at       document-idle
// @noframes
// @grant        GM.getValue
// @grant        GM.setValue
// @inject-into  content
// @updateURL    https://raw.githubusercontent.com/kimgoon7/ComicViewer/main/ComicViewer.meta.js
// @downloadURL  https://raw.githubusercontent.com/kimgoon7/ComicViewer/main/ComicViewer.user.js
// ==/UserScript==

(async function(){
'use strict';
if(window.top!==window.self||!document.body||document.getElementById('cv2-host'))return;
const V='3.2.0',KEY='cv2-library',site=location.hostname,here=location.href;
const clean=v=>String(v??'').replace(/\s+/g,' ').trim().slice(0,240);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
const initial=s=>[...s].map(c=>{let n=c.charCodeAt(0)-44032;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)]:c}).join('');
const match=(s,q)=>{s=clean(s).toLowerCase();q=clean(q).toLowerCase();return s.includes(q)||initial(s).includes(q)};
const empty=()=>({sites:{},works:{},episodes:{},fav:{},history:{},hidden:{},prefs:{},queries:[],last:null,pending:null,migrated:false});
const normalize=x=>{let d=empty();if(!x||typeof x!=='object')return d;for(const k of ['sites','works','episodes','fav','history','hidden','prefs'])if(x[k]&&typeof x[k]==='object'&&!Array.isArray(x[k]))d[k]=x[k];d.queries=Array.isArray(x.queries)?x.queries.filter(v=>typeof v==='string').slice(0,20):[];d.last=typeof x.last==='string'?x.last:null;d.pending=x.pending&&typeof x.pending==='object'?x.pending:null;d.migrated=!!x.migrated;return d};
const url=(v,b=here)=>{try{if(!v)return '';let u=new URL(v,b);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
const domain=v=>{try{return new URL(v).hostname}catch{return ''}};
async function get(k,f){try{const v=await GM.getValue(k,null);return v==null?f:typeof v==='string'?JSON.parse(v):v}catch{return f}}
let db=normalize(await get(KEY,null)),qsave=Promise.resolve(),saveError=false;
function save(){const data=JSON.stringify(db);qsave=qsave.catch(()=>{}).then(async()=>{try{await GM.setValue(KEY,data);saveError=false;return true}catch{saveError=true;return false}});return qsave}
if(!db.migrated){const old=await get('cv1-library',null);if(old){for(const [k,v] of Object.entries(old.favorites||{})){const id=url(v?.url||k);if(!id)continue;db.works[id]={id,title:clean(v.title)||id,site:domain(id),updated:Number(v.at)||0};db.fav[id]={folder:'V1 가져오기'}}for(const [k,v] of Object.entries(old.recent||{})){const id=url(v?.url||k);if(!id)continue;db.works[id]??={id,title:clean(v.title)||id,site:domain(id),updated:Number(v.at)||0};db.episodes[id]={id,work:id,title:clean(v.title)||id};db.history[id]={ep:id,work:id,y:Math.max(0,Number(v.y)||0),ratio:clamp(v.ratio,0,1),index:Number.isInteger(v.index)?v.index:-1,offset:clamp(v.offset,0,1),at:Number(v.at)||0,read:clamp(v.ratio,0,1)>=.95}}db.last=Object.values(db.history).sort((a,b)=>b.at-a.at)[0]?.ep||null}db.migrated=true;await save()}
const defaults={enabled:false,home:'',theme:'dark',covers:false,sort:'recent',folder:'',unread:false,width:100,brightness:100,speed:45,tap:false,wake:false,profileName:'',searchMode:'internal',requestTimeout:15,readerLazy:true};
let cfg={...defaults,...db.sites[site]};if(!['recent','title','added','manual'].includes(cfg.sort))cfg.sort='recent';cfg.covers=false;
const el=(t,s,c)=>{const n=document.createElement(t);if(s!=null)n.textContent=s;if(c)n.className=c;return n};
function viewerTitle(){const t=el('b','웹툰 매니저');t.append(el('span','V'+V,'version-label'));return t}
const btn=(s,f,c='btn')=>{const n=el('button',s,c);n.type='button';n.onclick=f;return n};
const host=el('div');host.id='cv2-host';host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important';document.documentElement.append(host);
const sh=host.attachShadow({mode:'closed'}),style=el('style');style.textContent=
'*{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible,input:focus-visible{outline:2px solid #9487ff}[hidden]{display:none!important}.launch{pointer-events:auto;position:fixed;bottom:calc(12px + env(safe-area-inset-bottom));right:12px;background:#292840;color:white;border:1px solid #666;border-radius:24px;padding:12px;min-height:44px;font:600 14px -apple-system,sans-serif}.app{pointer-events:auto;position:fixed;inset:0;display:flex;flex-direction:column;overflow:hidden;background:var(--bg);color:var(--fg);font:15px -apple-system,BlinkMacSystemFont,sans-serif;color-scheme:dark;--bg:#111218;--fg:#f1f1f8;--panel:#1d1e28;--line:#363744;--muted:#a9aab7;--accent:#b0a6ff}.app.light{color-scheme:light;--bg:#fafafa;--fg:#171821;--panel:white;--line:#dddde4;--muted:#666775;--accent:#5748ce}.head,.row,.tools,.nav{display:flex;align-items:center;gap:8px;min-width:0}.head{padding:calc(10px + env(safe-area-inset-top)) 12px 10px;border-bottom:1px solid var(--line)}.head b{flex:1;font-size:19px;min-width:0;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.version-label{font-size:11px;font-weight:400;color:var(--muted,#b7b7c4);white-space:nowrap}.content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px}.nav{padding:8px 4px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}.nav button{flex:1;border:0;background:none;color:var(--muted);min-height:44px;padding:4px}.nav button.active{color:var(--accent);font-weight:bold}.btn,.icon{background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:9px;padding:9px 12px;min-height:44px}.icon{min-width:44px;padding:7px}.primary{background:#6256d9;color:white}.entry{flex:1;min-width:0;text-align:left;border:0;background:none;color:inherit;min-height:48px;padding:8px 0;overflow-wrap:anywhere}.entry strong{display:block}.muted{color:var(--muted);font-size:12px;line-height:1.55;overflow-wrap:anywhere}.item{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:5px 0;min-width:0}.cover{width:38px;height:52px;object-fit:cover;border-radius:5px}.tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tiles button{text-align:left;min-height:58px}.field{width:100%;min-height:44px;background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:9px;padding:9px;font-size:16px}.tools{flex-wrap:wrap;margin:8px 0}.tools>*{flex:1;min-width:88px}.box{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;margin:10px 0}h2{font-size:17px;margin:18px 0 8px}p{margin:8px 0}label{display:block;margin:10px 0 4px}.notice{pointer-events:auto;position:fixed;z-index:5;bottom:calc(65px + env(safe-area-inset-bottom));left:12px;right:12px;background:#303047;color:#fff;border-radius:12px;padding:12px;font:14px -apple-system,sans-serif}.reader{position:absolute;inset:0;background:#111;color:white;overflow:auto;overscroll-behavior:contain;touch-action:pan-y pinch-zoom}.reader img{display:block;margin:auto;height:auto;max-width:none}.end{padding:22px 12px 95px;text-align:center}.bar{position:absolute;left:0;right:0;z-index:2;display:flex;gap:5px;align-items:center;background:#181820ed;color:white;padding:8px;flex-wrap:wrap}.bar.top{top:0;padding-top:calc(8px + env(safe-area-inset-top))}.bar.bottom{bottom:0;padding-bottom:calc(8px + env(safe-area-inset-bottom))}.bar button{background:#292936;color:white;border:1px solid #555;border-radius:8px;min-height:42px;padding:8px}.bar .label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bar input{width:100%;accent-color:#a99fff}';
sh.append(style);
const app=el('section',null,'app'),head=el('header',null,'head'),main=el('main',null,'content'),nav=el('nav',null,'nav'),noticeBox=el('div',null,'notice');app.append(head,main,nav);app.hidden=true;noticeBox.hidden=true;const launch=btn('▤ 매니저 V3.2',()=>{if(!cfg.enabled&&!confirm('이용 권한이 있는 콘텐츠 제공처에서만 활성화하세요. 이 사이트를 등록할까요?'))return;cfg.enabled=true;setNativeMode('');store();open()},'launch');sh.append(launch,app,noticeBox);
let tab='home',category='all',query='',selected=null,limit=80,toastTimer,reader=null,reading=null,bars=[],restoreToken=0,scrollTimer,autoTimer,wake=null;
function notice(s){noticeBox.textContent=s;noticeBox.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>noticeBox.hidden=true,3500)}
function store(){db.sites[site]={...cfg};return save()}
function prefs(){db.prefs.query=query;db.prefs.category=category;return save()}
const entries=o=>Object.values(o).filter(v=>v&&typeof v==='object');
const episodes=w=>entries(db.episodes).filter(e=>e.work===w).sort((a,b)=>(a.number??0)-(b.number??0)||a.title.localeCompare(b.title,'ko',{numeric:true}));
const unread=w=>episodes(w).filter(e=>!db.history[e.id]?.read);
const latest=w=>episodes(w).at(-1);
const recent=w=>entries(db.history).filter(h=>h.work===w).sort((a,b)=>(b.at||0)-(a.at||0))[0];
const STATUS=[['','미지정'],['reading','읽는 중'],['finished','완독'],['later','나중에 보기'],['paused','중단']];
function groupedHistory(hist){const map=new Map();for(const h of hist){if(!h?.work||!h.ep||!(h.at>0))continue;if(!map.has(h.work)||(h.at||0)>(map.get(h.work).at||0))map.set(h.work,h)}return [...map.values()].sort((a,b)=>(b.at||0)-(a.at||0))}
function nextEpisode(work,ep){const es=episodes(work),i=es.findIndex(e=>e.id===ep);return i>=0?es[i+1]||null:null}
function favoriteFolders(){return [...new Set(['기본',...(Array.isArray(db.prefs.folders)?db.prefs.folders:[]),...entries(db.fav).map(f=>f.folder||'기본')])].filter(x=>typeof x==='string'&&x).sort((a,b)=>a.localeCompare(b,'ko'))}
function workStatus(w){return STATUS.find(x=>x[0]===(w.personalStatus||''))?.[1]||'미지정'}
function observedUpdate(w){const c=w?.episodeCheck;if(!c?.at)return '신규 회차 미확인';return c.added>0?'새로 확인한 회차 '+c.added+'개':'최근 확인 시 추가 없음'}
function compareWorks(a,b,mode){
 const fa=db.fav[a.id]||{},fb=db.fav[b.id]||{};
 const pin=Number(!!fb.pin)-Number(!!fa.pin);if(pin)return pin;
 if(mode==='title')return a.title.localeCompare(b.title,'ko',{numeric:true});
 if(mode==='added')return (fb.at||0)-(fa.at||0)||a.title.localeCompare(b.title,'ko');
 if(mode==='manual')return (fa.order??1e9)-(fb.order??1e9)||a.title.localeCompare(b.title,'ko');
 return (recent(b.id)?.at||0)-(recent(a.id)?.at||0)||(fb.at||0)-(fa.at||0)||a.title.localeCompare(b.title,'ko')
}
function managerWorks(onlyFav=false,term='',folder=''){return entries(db.works).filter(w=>url(w.id)&&(!db.hidden[w.id]||db.fav[w.id])&&(!onlyFav||db.fav[w.id])&&(!folder||(db.fav[w.id]?.folder||'기본')===folder)&&match(w.title,term)).sort((a,b)=>compareWorks(a,b,cfg.sort))}
function duplicateFavoriteIds(){const groups=new Map();for(const w of entries(db.works)){if(!db.fav[w.id])continue;const key=(w.site||'')+'\u0000'+clean(w.title).toLowerCase().replace(/\s+/g,'');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(w.id)}return new Set([...groups.values()].filter(g=>g.length>1).flat())}
function recordEpisodeCheck(wid,items){
 const w=db.works[wid];if(!w||!items?.length)return;
 const found=[...new Set(items.filter(e=>e.work===wid&&url(e.id)).map(e=>e.id))];if(!found.length)return;
 const old=w.episodeCheck,known=new Set(old?.ids||[]),added=old?found.filter(x=>!known.has(x)).length:0;
 if(old&&added===0&&Date.now()-old.at<60000)return;
 found.forEach(x=>known.add(x));w.episodeCheck={at:Date.now(),added,ids:[...known].slice(-5000)};
}
const AUTO_BACKUP='cv31-daily-backup';
async function dailyBackup(){
 try{const old=await get(AUTO_BACKUP,null),day=new Date().toISOString().slice(0,10);
 if(old?.day===day)return true;
 await GM.setValue(AUTO_BACKUP,JSON.stringify({day,at:Date.now(),data:db}));return true
 }catch{return false}
}


/* Recognize rendered lists and retain the site's original page reader. */
let sourceInfo=null,nativeReaderActive=false,nativeRestoreToken=0;
function scanSource(root=document,base=here){
 const same=v=>{const id=url(v,base);return id&&new URL(id).origin===new URL(base).origin?id:''};
 const out={works:[],episodes:[],work:null,reader:null,search:false,episodePages:[],listPages:[],prev:'',next:'',currentEpisode:null},seen=new Set();
 for(const a of root.querySelectorAll('.list-container .list-item .in-lable a[href]')){
  const id=same(a.getAttribute('href')),title=clean(a.querySelector('.title')?.textContent||a.textContent);
  if(!id||!title||seen.has(id))continue;seen.add(id);out.works.push({id,title});
 }
 out.search=!!root.querySelector('.list-container.theme-search-list');
 const serial=root.querySelector('.serial-list');
 if(serial){
  const id=same(root.querySelector('link[rel="canonical"]')?.getAttribute('href'))||same(base);
  const title=clean(root.querySelector('.view-title .view-img img[alt]')?.getAttribute('alt')||root.title?.split(' - ')[0]);
  if(id&&title)out.work={id,title};
  for(const a of serial.querySelectorAll('a.item-subject[href]')){
   const eid=same(a.getAttribute('href'));if(!eid||!out.work)continue;
   const title=clean([...a.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ')||a.textContent);
   const n=Number(a.closest('.list-item')?.querySelector('.wr-num')?.textContent);
   out.episodes.push({id:eid,work:id,title:title||eid,number:Number.isFinite(n)?n:0});
  }
  for(const a of root.querySelectorAll('nav.theme-episode-pager a[href]')){
   const id=same(a.getAttribute('href'));if(id)out.episodePages.push({id,title:clean(a.textContent)||clean(a.getAttribute('aria-label'))||'다른 페이지'});
  }
 }
 if(out.works.length||out.search){
  for(const a of root.querySelectorAll('nav.pg_wrap:not(.theme-episode-pager):not(.theme-comment-pager) a[href], .list-container .pagination a[href]')){
   const id=same(a.getAttribute('href'));if(id&&!out.listPages.some(x=>x.id===id))out.listPages.push({id,title:clean(a.textContent)||clean(a.getAttribute('aria-label'))||'다른 페이지'});
  }
 }
 const area=root.querySelector('[data-theme-viewer-images],.theme-viewer-images'),wrap=area?.closest('.theme-viewer-wrap');
 if(area&&wrap){
  const back=[...wrap.querySelectorAll('a[href]')].find(a=>/^(목록|회차 목록|episodes)$/i.test(clean(a.getAttribute('aria-label')||a.textContent)));
  const wid=same(back?.getAttribute('href')),eid=same(root.querySelector('link[rel="canonical"]')?.getAttribute('href'))||same(base);
  if(wid&&eid){
   const title=clean(wrap.querySelector('.theme-viewer-title')?.textContent||root.title);
   out.reader=area;out.work={id:wid,title:clean(title.replace(/\s+\d+(?:\.\d+)?\s*[-화].*$/,''))||title};
   out.currentEpisode={id:eid,work:wid,title};
   out.prev=same(wrap.querySelector('a.theme-viewer-prev[href],a[rel="prev"][href]')?.getAttribute('href'));
   out.next=same(wrap.querySelector('a.theme-viewer-next[href],a[rel="next"][href]')?.getAttribute('href'));
  }
 }
 return out;
}
function mergeSource(info=scanSource()){
 sourceInfo=info;let count=0;
 for(const w of sourceInfo.works){const old=db.works[w.id]||{};db.works[w.id]={...old,...w,site,updated:old.updated||Date.now()};count++}
 if(sourceInfo.work){const w=sourceInfo.work,old=db.works[w.id]||{};db.works[w.id]={...old,...w,title:sourceInfo.reader&&old.title?old.title:w.title,site,updated:old.updated||Date.now()}}
 for(const e of sourceInfo.episodes){db.episodes[e.id]={...db.episodes[e.id],...e};count++}
 if(sourceInfo.currentEpisode){const e=sourceInfo.currentEpisode;db.episodes[e.id]={...e,...db.episodes[e.id],work:e.work};count++}
 if(sourceInfo.work&&sourceInfo.episodes.length)recordEpisodeCheck(sourceInfo.work.id,sourceInfo.episodes);
 return count;
}
function sourceSearchForm(){
 const forms=[...document.querySelectorAll('form')].filter(f=>{const id=url(f.getAttribute('action')||here);return f.querySelector('input[name="stx"]:not([disabled])')&&id&&new URL(id).origin===location.origin});
 return forms.find(f=>f.closest('.list-tsearch'))||forms.find(f=>f.classList.contains('theme-mobile-search-form'))||null;
}
function sourcePagination(items,type,work){
 if(!items?.length)return;
 heading(type==='work'?'회차 페이지':'작품 페이지');const box=el('div',null,'tools');
 for(const p of items.slice(0,30))box.append(btn(p.title.replace(/페이지/g,'').trim()||'이동',()=>go(p.id,type,work)));
 main.append(box);
}

/* V3: use ordinary browser navigation and the original live document.
   No page content cloning, image extraction, simulated site interaction,
   hiding of publisher controls, or access-control changes. */
let nativeAutoButton=null,nativeRestoreCleanup=null;
function resetNativeReader(){
 nativeRestoreToken++;
 if(nativeRestoreCleanup){nativeRestoreCleanup();nativeRestoreCleanup=null}
 nativeReaderActive=false;stopAuto();nativeAutoButton=null;
 if(nativeBar){buildOriginalBar();nativeBar.style.left='auto';nativeBar.style.flexWrap='nowrap';nativeBar.style.bottom='calc(65px + env(safe-area-inset-bottom))'}
}
function nativeTarget(h,max){
 if(!h)return 0;
 return clamp(h.native&&Number.isFinite(h.y)?h.y:max*clamp(h.ratio,0,1),0,max)
}
function exitPageReader(work){
 if(quickPanel){quickPanel.remove();quickPanel=null}
 stopNativeTracking();resetNativeReader();setNativeMode('');
 nativeBar.hidden=true;launch.hidden=true;app.hidden=false;
 selected=db.works[work]?work:null;tab=selected?'detail':'home';render();
}
function startPageReader(work,previous=null){
 const ep=here;if(!url(work)||domain(work)!==site)work=ep;
 const old=previous||db.history[ep];
 cancelInternal();closeReader(false);stopNativeTracking();resetNativeReader();
 db.works[work]??={id:work,site,title:clean(document.title)||work,updated:Date.now()};
 db.episodes[ep]??={id:ep,work,title:clean(document.title)||ep,number:0};
 nativeReaderActive=true;app.hidden=true;launch.hidden=true;nativeBar.hidden=false;setNativeMode('safari-reader');
 nativeBar.style.left='12px';nativeBar.style.flexWrap='wrap';nativeBar.style.bottom='calc(10px + env(safe-area-inset-bottom))';
 const es=episodes(work),i=es.findIndex(e=>e.id===ep);
 const step=e=>e?openSafariEpisode(e.id,work):notice('등록된 회차가 없습니다. 원본 페이지에서 이동할 수 있습니다.');
 const menu=nativeButton('메뉴 접기',()=>{const hidden=controls.some(x=>!x.hidden);controls.forEach(x=>x.hidden=hidden);menu.textContent=hidden?'메뉴 펼치기':'메뉴 접기';nativeBar.style.left=hidden?'auto':'12px'});
 const auto=nativeButton('자동 스크롤',()=>{
  if(autoTimer){stopAuto();return}
  finishRestore();auto.textContent='정지';
  let idle=0;
  autoTimer=setInterval(()=>{
   if(!nativeReaderActive||document.hidden){stopAuto();return}
   const before=nativePosition();window.scrollBy(0,clamp(cfg.speed,5,180)/10);
   const after=nativePosition();
   if(after.y>before.y){idle=0;nativeScroll()}else if(++idle>=20)stopAuto();
  },100)
 });nativeAutoButton=auto;
 const controls=[nativeButton('← 목록',()=>exitPageReader(work)),nativeButton('이전 화',()=>step(i>0?es[i-1]:null)),nativeButton('다음 화',()=>step(i>=0?es[i+1]:null)),auto,nativeButton('작품 전환',()=>{finishRestore();saveNative();showQuickSwitch()}),nativeButton('다 읽음',()=>{finishRestore();const h=db.history[ep];db.history[ep]={...h,ep,work,read:true,at:Date.now()};saveNative();notice('읽음으로 표시했습니다.') }),nativeButton('속도',()=>{finishRestore();const n=prompt('자동 스크롤 속도 (5~180 px/s)',String(cfg.speed));if(n!==null&&clean(n)&&Number.isFinite(Number(n))){cfg.speed=clamp(n,5,180);store();notice('속도 '+cfg.speed+' px/s')}})];
 const ver=el('span','V'+V,'version-label');ver.style.color='#ddd';
 nativeBar.replaceChildren(menu,ver,...controls);
 const token=++nativeRestoreToken;
 let timer=null,finished=false,tries=0;
 const removeRestore=()=>{clearTimeout(timer);window.removeEventListener('touchstart',finishRestore);window.removeEventListener('wheel',finishRestore);window.removeEventListener('keydown',finishRestore)};
 function finishRestore(){
  if(finished)return;finished=true;removeRestore();nativeRestoreCleanup=null;
  if(token!==nativeRestoreToken||!nativeReaderActive)return;
  nativeState={work};window.removeEventListener('scroll',nativeScroll);window.addEventListener('scroll',nativeScroll,{passive:true});if(!old)saveNative();else{db.history[ep]={...old,work,ep,at:Date.now()};db.last=ep;save()}
 }
 nativeRestoreCleanup=()=>{finished=true;removeRestore()};
 if(old&&(Number.isFinite(old.y)||Number.isFinite(old.ratio))){
  const apply=()=>{if(finished||token!==nativeRestoreToken||!nativeReaderActive)return;const se=document.scrollingElement||document.documentElement,max=Math.max(0,se.scrollHeight-innerHeight);window.scrollTo(0,nativeTarget(old,max));if(++tries>=12)finishRestore();else timer=setTimeout(apply,300)};
  window.addEventListener('touchstart',finishRestore,{once:true,passive:true});window.addEventListener('wheel',finishRestore,{once:true,passive:true});window.addEventListener('keydown',finishRestore,{once:true});apply();
 }else finishRestore();
 return true;
}
async function openSafariEpisode(id,work){
 const target=url(id,internalPage);if(!target){notice('지원되지 않는 페이지 주소입니다.');return false}
 if(domain(target)!==site&&!db.sites[domain(target)]?.enabled){if(!confirm('등록되지 않은 사이트입니다. 원본 페이지를 열까요?'))return false;await saveNative();location.href=target;return true}
 if(target===here)return startPageReader(work);
 await saveReading();await saveNative();
 stopNativeTracking();resetNativeReader();closeReader(false);cancelInternal();
 const prev=db.pending;db.pending={url:target,type:'safari-reader',work:work||target,at:Date.now()};
 if(!await save()){db.pending=prev;notice('이동 정보 저장 실패');return false}
 setNativeMode('safari-reader');location.href=target;return true;
}
function buildOriginalBar(){
 nativeBar.replaceChildren(nativeButton('열람 도구',()=>startPageReader(db.episodes[here]?.work||here)),nativeButton('☆ 저장',bookmarkCurrent),nativeButton('작품 전환',showQuickSwitch));
}

/* In-viewer navigation for ordinary accessible same-origin HTML.
   No execution of remote scripts, no authentication or content-protection bypass. */
let internalPage=here,internalDoc=document,internalAbort=null,internalSeq=0,internalErrorTarget='';
function cancelInternal(){internalSeq++;if(internalAbort)internalAbort.abort();internalAbort=null;stopLiveReaderWatch()}
function sameOriginPage(id,base=here){
 const a=url(id,base);return a&&new URL(a).origin===location.origin?a:'';
}
function statusScreen(message){
 app.hidden=false;launch.hidden=true;nativeBar.hidden=true;
 head.replaceChildren(viewerTitle(),btn('취소',()=>{cancelInternal();render()},'icon'));
 main.replaceChildren(el('p',message,'muted'));main.setAttribute('aria-busy','true');
}
function internalFailure(message,id,retry=null,providerWork=null){
 app.hidden=false;main.removeAttribute('aria-busy');internalErrorTarget=id||'';
 render();const b=el('div',null,'box');b.append(el('strong','뷰어에서 불러오지 못했습니다.'),el('p',message,'muted'));
 if(retry)b.append(btn('다시 시도',retry,'btn primary'));if(providerWork&&id)b.append(btn('제공처 페이지 실행 후 열람',()=>openProviderLivePage(id,providerWork)));b.append(btn('저장된 작품에서 검색',()=>localSearch(query)));if(id)b.append(btn('원본 페이지 열기 (선택)',()=>{if(confirm('원본 페이지로 이동할까요?')){setNativeMode('original');location.href=id}}));
 main.prepend(b);notice(message);
}
async function loadPage(id){
 id=sameOriginPage(id,internalPage);if(!id)throw Error('같은 제공처의 허용된 주소만 열 수 있습니다.');
 const ctl=new AbortController();internalAbort=ctl;const timer=setTimeout(()=>ctl.abort(),Math.max(5,Math.min(60,Number(cfg.requestTimeout)||15))*1000);
 try{
  const r=await fetch(id,{credentials:'same-origin',redirect:'error',signal:ctl.signal,headers:{Accept:'text/html,application/xhtml+xml'}});
  if(!r.ok)throw Error('페이지 요청 실패 · HTTP '+r.status+(r.status===401||r.status===403?' · 접근 권한 확인':r.status===429?' · 요청 제한, 나중에 재시도':''));
  if(!sameOriginPage(r.url||id))throw Error('다른 사이트로 이동할 수 없습니다.');
  if(!/html/i.test(r.headers.get('content-type')||''))throw Error('지원하지 않는 페이지 형식입니다.');
  const text=await r.text();if(text.length>8000000)throw Error('페이지가 너무 큽니다.');
  // Inert document: never append remote HTML or execute page scripts.
  const doc=new DOMParser().parseFromString(text,'text/html');
  return {doc,id:r.url||id,info:scanSource(doc,r.url||id)};
 }finally{clearTimeout(timer);if(internalAbort===ctl)internalAbort=null}
}
function standardReader(root){return root.querySelector('[data-cv-reader]')}
function plainReaderImages(area,base,live=false){
 if(!area)return [];
 const images=area.matches('img')?[area]:[...area.querySelectorAll('img')];
 const out=[];
 for(const img of images.slice(0,600)){
  if(img.hidden||img.closest('[hidden],[aria-hidden="true"]'))continue;
  const declared=img.getAttribute('data-cv-src');
  const raw=declared||(live?(img.complete&&img.naturalWidth>0?(img.currentSrc||img.getAttribute('src')):''):img.getAttribute('src'));
  const src=url(raw,base);
  // Only provider-declared reader elements and explicit image URLs. No discovery of protected sources.
  if(!src||new URL(src).origin!==location.origin)continue;
  out.push({src,w:Number(img.naturalWidth)||Number(img.getAttribute('width'))||0,h:Number(img.naturalHeight)||Number(img.getAttribute('height'))||0});
 }
 return out;
}


/* Standard image gallery on pages whose publisher explicitly allows reuse.
   The opt-in is page-level, not an image-specific selector. */
function allowsGallery(root){
 return root.querySelector('meta[name="comicviewer-gallery"][content="allow"]')!==null;
}
function galleryImageUrl(raw,base,live){
 raw=String(raw||'').trim();
 if(!raw)return '';
 if(/^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=\s]+$/i.test(raw)&&raw.length<=8000000)return raw;
 if(live&&raw.startsWith('blob:')){try{return new URL(raw).origin===location.origin?raw:''}catch{return ''}}
 const id=url(raw,base);return id&&new URL(id).origin===location.origin?id:'';
}
function galleryScope(root){
 if(!allowsGallery(root))return null;
 return root.querySelector('main, [role="main"], article')||root.body||null;
}
function galleryImages(root,base,live=false){
 const area=galleryScope(root);if(!area)return [];
 const out=[];
 for(const node of area.querySelectorAll('img, [style]')){
  if(out.length>=600)break;
  if(node.hidden||node.closest('[hidden],[aria-hidden="true"],nav,header,footer,aside'))continue;
  if(live){const st=getComputedStyle(node);if(st.display==='none'||st.visibility==='hidden')continue}
  const isImg=node.tagName==='IMG';
  let raw='',w=0,h=0;
  if(isImg){
   if(live&&(!node.complete||!node.naturalWidth))continue;
   raw=live?(node.currentSrc||node.getAttribute('src')):node.getAttribute('src');
   w=Number(node.naturalWidth)||Number(node.getAttribute('width'))||0;
   h=Number(node.naturalHeight)||Number(node.getAttribute('height'))||0;
  }else{
   const css=live?getComputedStyle(node).backgroundImage:node.style.backgroundImage;
   const m=String(css||'').match(/^url\(["']?([^"')]+)["']?\)$/i);if(!m)continue;
   raw=m[1];w=Number(node.clientWidth)||parseFloat(node.style.width)||0;h=Number(node.clientHeight)||parseFloat(node.style.height)||0;
   if(w<160||h<160)continue;
  }
  if(w&&h&&(w<120||h<120))continue;
  const src=galleryImageUrl(raw,base,live);if(src)out.push({src,w,h});
 }
 return out;
}
function readerImages(root,base,live=false){
 const marked=plainReaderImages(standardReader(root),base,live);
 return marked.length?marked:galleryImages(root,base,live);
}
function hasReaderArea(root){return !!(standardReader(root)||galleryScope(root))}

/* Live dynamic reading for explicitly provider-declared reader markup.
   No remote script evaluation, hidden frames, synthetic scrolling or
   extraction of protected image sources. */
let liveReaderCleanup=null;
function stopLiveReaderWatch(){if(liveReaderCleanup){const fn=liveReaderCleanup;liveReaderCleanup=null;fn()}}
function reconcileLiveImages(existing,incoming){
 const out=[],counts=new Map();
 for(const old of existing)counts.set(old.src,(counts.get(old.src)||0)+1);
 for(const img of incoming){const n=counts.get(img.src)||0;if(n)counts.set(img.src,n-1);else out.push(img)}
 return out;
}
function openLiveReader(work,ep){
 if(!work||ep!==here||!hasReaderArea(document))return false;
 stopLiveReaderWatch();
 app.hidden=false;launch.hidden=true;nativeBar.hidden=true;
 let ready=false,active=true,shown=[],debounce=null,deadline=null,settle=null;
 const token=internalSeq;
 statusScreen('제공처의 이미지 로딩을 기다리는 중…');
 const disconnect=()=>{active=false;observer.disconnect();document.removeEventListener('load',changed,true);clearTimeout(debounce);clearTimeout(deadline);clearTimeout(settle)};
 const sync=()=>{
  if(!active||token!==internalSeq){stopLiveReaderWatch();return}
  const images=readerImages(document,here,true);
  if(!images.length)return;
  if(!ready){
   if(!startReader(work,ep,images)){stopLiveReaderWatch();internalFailure('열람 화면을 시작하지 못했습니다.',ep);return}
   ready=true;shown=images.slice();main.removeAttribute('aria-busy');clearTimeout(deadline);
   settle=setTimeout(()=>{if(active)stopLiveReaderWatch()},120000);
   return;
  }
  if(!reader||reading?.ep!==ep){stopLiveReaderWatch();return}
  const extra=reconcileLiveImages(shown,images);
  if(!extra.length)return;
  const end=reader.querySelector('.end');
  for(const image of extra.slice(0,Math.max(0,600-shown.length))){
   const i=el('img');i.loading=cfg.readerLazy?'lazy':'eager';i.decoding='async';i.style.width=cfg.width+'%';
   if(image.w>0&&image.h>0){i.width=image.w;i.height=image.h;i.style.aspectRatio=image.w+'/'+image.h}
   attachImage(i,image.src);reader.insertBefore(i,end);shown.push(image);
  }
 };
 function changed(){if(!active)return;clearTimeout(debounce);debounce=setTimeout(sync,120)}
 const observer=new MutationObserver(changed);
 observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset','data-cv-src','data-cv-reader','hidden','aria-hidden','style','class']});
 document.addEventListener('load',changed,true);
 liveReaderCleanup=disconnect;
 deadline=setTimeout(()=>{if(!ready&&active){stopLiveReaderWatch();selected=work;tab='detail';internalFailure('제공처가 지정한 열람 영역에 표시 가능한 이미지가 로딩되지 않았습니다.',ep,()=>internalGo(ep,'episode',work))}},Math.max(5,Math.min(60,Number(cfg.requestTimeout)||15))*1000);
 sync();return true;
}
async function openProviderLivePage(id,work){
 const target=sameOriginPage(id,here);
 if(!target||!work){notice('지원되는 제공처 주소가 아닙니다.');return}
 if(target===here){openLiveReader(work,target);return}
 if(!confirm('제공처의 페이지를 Safari에서 정상 실행한 후 뷰어로 돌아옵니다. 계속할까요?'))return;
 db.pending={url:target,type:'provider-live',work};
 if(!await save()){db.pending=null;notice('이동 정보 저장 실패');return}
 setNativeMode('');location.href=target;
}

function importMarked(root,base){
 let count=0;
 for(const a of root.querySelectorAll('a[data-cv-work][href]')){
  const id=sameOriginPage(a.getAttribute('href'),base);if(!id)continue;
  const old=db.works[id]||{};db.works[id]={...old,id,site,title:clean(a.dataset.title||a.textContent)||id,updated:old.updated||Date.now()};count++;
 }
 const marker=root.querySelector('[data-cv-current-work]'),work=sameOriginPage(marker?.dataset.cvCurrentWork,base);
 if(work){
  db.works[work]??={id:work,site,title:clean(marker.dataset.title||root.title)||work,updated:Date.now()};
  for(const a of root.querySelectorAll('a[data-cv-episode][href]')){
   const id=sameOriginPage(a.getAttribute('href'),base);if(!id)continue;
   db.episodes[id]={id,work,title:clean(a.dataset.title||a.textContent)||id,number:Number(a.dataset.number)||0};count++;
  }
 }
 return {count,work};
}
async function internalGo(id,type,work){
 id=sameOriginPage(id,internalPage);if(!id){notice('지원되지 않는 주소입니다.');return}
 if(type==='episode')return openSafariEpisode(id,work);
 await saveReading();await saveNative();closeReader(false);resetNativeReader();stopNativeTracking();cancelInternal();
 const token=internalSeq;statusScreen(type==='episode'?'회차를 불러오는 중…':type==='search'?'검색 중…':'목록을 불러오는 중…');
 try{
  const p=id===here?{doc:document,id:here,info:scanSource(document,here)}:await loadPage(id);
  if(token!==internalSeq)return;
  internalDoc=p.doc;internalPage=p.id;
  const n=mergeSource(p.info),marked=importMarked(p.doc,p.id);await save();
  if(token!==internalSeq)return;
  main.removeAttribute('aria-busy');internalErrorTarget='';
  if(type==='work'){
   selected=p.info.work?.id||marked.work||work||id;tab='detail';
   if(!db.works[selected]||!episodes(selected).length){internalFailure('회차 목록을 인식하지 못했습니다.',p.id,()=>internalGo(id,type,work));return}
  }else{
   tab=type==='home'?'home':'list';selected=null;if(type!=='search')query='';category='all';limit=80;
   if(type==='search'&&!p.info.works.length&&!marked.count&&!p.info.search){internalFailure('검색 결과 형식을 인식하지 못했습니다. 저장된 작품 검색을 사용할 수 있습니다.',p.id,()=>internalGo(id,type,work));return}
   if(type==='search'&&!p.info.works.length&&marked.count){sourceInfo={...p.info,search:true,works:[...p.doc.querySelectorAll('a[data-cv-work][href]')].map(a=>({id:sameOriginPage(a.getAttribute('href'),p.id)})).filter(w=>w.id)}}
  }
  render();
 }catch(e){if(token===internalSeq){const message=e.name==='AbortError'?'요청 시간이 초과되었습니다.':e instanceof TypeError?'네트워크 요청 실패 · 연결 상태, 리디렉션 또는 브라우저 요청 정책 확인':clean(e.message)||'페이지 요청 실패';internalFailure(message,id,()=>internalGo(id,type,work))}}
}
function buildSearchUrl(form,input,q,base){
 if(!form||!input||!clean(q)||String(form.getAttribute('method')||'get').toLowerCase()!=='get')return '';
 if(form.querySelector('input[type="password"],input[type="file"]'))return '';
 const id=sameOriginPage(form.getAttribute('action')||base,base);if(!id||!input.name)return '';
 const target=new URL(id),params=new URLSearchParams();
 for(const f of Array.from(form.elements||[])){
  if(!f.name||f.disabled||['submit','button','reset','image','file','password'].includes(f.type)||(['checkbox','radio'].includes(f.type)&&!f.checked))continue;
  params.append(f.name,f===input?clean(q):f.value);
 }
 if(!params.has(input.name))params.set(input.name,clean(q));
 target.search=params.toString();target.hash='';return target.href;
}
function localSearch(q){cancelInternal();catalogResult=null;sourceInfo=sourceInfo?{...sourceInfo,search:false}:null;query=clean(q);category='all';selected=null;tab='list';limit=80;prefs();render();}

function showBrowserSearch(){
 original();setNativeMode('browser-search');
 notice('원본 사이트에서 검색한 뒤 뷰어 버튼으로 돌아오세요.');
}
async function openBrowserSearchPage(id){
 const target=sameOriginPage(id,internalPage);if(!target){showBrowserSearch();return false}
 await saveReading();await saveNative();
 original();setNativeMode('browser-search');
 if(target!==here)location.href=target;else notice('원본 검색 결과를 확인하세요.');
 return true;
}
/* V3.2: ordinary same-origin catalog search for providers that publish
   a supported catalog interface. No protected endpoint discovery or
   site-specific scraping, and no automatic external navigation on failure. */
let catalogResult=null;
function catalogAllowed(root){
 return !!root?.querySelector('meta[name="comicviewer-catalog"][content="allow"], a[data-cv-work][href]');
}
function catalogForm(root,base,q){
 if(!catalogAllowed(root))return '';
 const forms=[...root.querySelectorAll('form')];
 const fields='input[type="search"]:not([disabled]),input[name="q"]:not([disabled]),input[name="query"]:not([disabled]),input[name="search"]:not([disabled]),input[name="keyword"]:not([disabled])';
 const pairs=forms.map(form=>({form,input:form.querySelector(fields)})).filter(x=>x.input&&x.input.name&&!x.input.readOnly);
 const ordered=pairs.sort((a,b)=>Number(b.form.getAttribute('role')==='search')-Number(a.form.getAttribute('role')==='search'));
 for(const p of ordered){const id=buildSearchUrl(p.form,p.input,q,base);if(id)return id}
 return '';
}
function parseCatalog(root,base){
 const marked=[...root.querySelectorAll('a[data-cv-work][href]')];
 const allowed=!!root.querySelector('meta[name="comicviewer-catalog"][content="allow"]');
 const structured=allowed?[...root.querySelectorAll('main [itemtype$="/Book"] a[itemprop="url"][href], main [itemtype$="/CreativeWork"] a[itemprop="url"][href]')]:[];
 const rows=[],seen=new Set();
 for(const a of [...marked,...structured].slice(0,1000)){
  const id=sameOriginPage(a.getAttribute('href'),base);
  const title=clean(a.getAttribute('data-title')||a.getAttribute('aria-label')||a.textContent);
  if(!id||!title||seen.has(id))continue;seen.add(id);rows.push({id,title,site:domain(id)});
 }
 const explicitEmpty=!!root.querySelector('[data-cv-search-empty]');
 const nav=allowed||marked.length?[...root.querySelectorAll('a[data-cv-search-page][href]')]:[];
 const pages=[],seenPages=new Set();
 for(const a of nav.slice(0,40)){const id=sameOriginPage(a.getAttribute('href'),base);if(!id||seenPages.has(id)||id===base)continue;seenPages.add(id);pages.push({id,title:clean(a.textContent)||'다른 결과 페이지'})}
 return {rows,pages,recognized:rows.length>0||explicitEmpty};
}
async function loadCatalog(id){
 const target=sameOriginPage(id,here);if(!target)throw Error('같은 사이트 검색만 지원합니다.');
 const ctl=new AbortController();internalAbort=ctl;
 const timer=setTimeout(()=>ctl.abort(),clamp(cfg.requestTimeout,5,60)*1000);
 try{
  const r=await fetch(target,{mode:'same-origin',credentials:'same-origin',redirect:'follow',signal:ctl.signal,headers:{Accept:'text/html,application/xhtml+xml'}});
  if(!r.ok)throw Error('검색 요청 실패 · HTTP '+r.status);
  const final=sameOriginPage(r.url||target,here);if(!final)throw Error('다른 사이트로 이동하는 검색은 지원하지 않습니다.');
  if(!/html/i.test(r.headers.get('content-type')||''))throw Error('지원하지 않는 검색 응답 형식입니다.');
  const body=await r.text();if(body.length>8000000)throw Error('검색 결과가 너무 큽니다.');
  return parseCatalog(new DOMParser().parseFromString(body,'text/html'),final)
 }finally{clearTimeout(timer);if(internalAbort===ctl)internalAbort=null}
}
async function runCatalog(q,id){
 cancelInternal();const token=internalSeq;query=clean(q);tab='list';selected=null;limit=80;
 catalogResult={q:query,id,rows:[],pages:[],state:'loading',message:''};render();
 try{
  const out=await loadCatalog(id);if(token!==internalSeq)return;
  if(!out.recognized)throw Error('지원하는 작품 목록 또는 명시적인 검색 결과 없음 표시를 찾지 못했습니다.');
  catalogResult={q:query,id,rows:out.rows,pages:out.pages,state:'ready',message:''};
  render();
 }catch(e){
  if(token!==internalSeq)return;
  catalogResult={q:query,id,rows:[],pages:[],state:'error',message:e.name==='AbortError'?'검색 시간이 초과되었습니다.':e instanceof TypeError?'브라우저가 검색 요청을 완료하지 못했습니다.':clean(e.message)||'검색 실패'};
  render();
 }
}
function searchInside(q){
 if(cfg.searchMode==='local'){localSearch(q);return}
 if(!clean(q)){notice('검색어를 입력하세요.');return}
 query=clean(q);db.queries=[query,...db.queries.filter(v=>v!==query)].slice(0,20);prefs();
 const root=internalDoc||document,base=internalPage||here;
 const id=catalogForm(root,base,query)||catalogForm(document,here,query);
 if(!id){cancelInternal();tab='list';selected=null;limit=80;catalogResult={q:query,id:'',rows:[],pages:[],state:'unsupported',message:'이 제공처는 지원되는 작품 목록 및 일반 GET 검색 인터페이스가 확인되지 않았습니다.'};render();return}
 return runCatalog(query,id)
}
async function rememberCatalogWork(w){
 if(!w?.id||!url(w.id))return false;
 const old=db.works[w.id]||{};db.works[w.id]={...old,id:w.id,title:old.title||w.title,site:w.site,updated:old.updated||Date.now()};return save();
}
async function catalogFavorite(w){
 const exists=!!db.fav[w.id];if(exists)return fav(w.id);
 if(!await rememberCatalogWork(w)){notice('작품 저장 실패');return}
 return fav(w.id)
}
async function catalogOpen(w,detailOnly=false){
 if(detailOnly){if(!await rememberCatalogWork(w)){notice('작품 저장 실패');return}openWork(db.works[w.id]);return}
 await saveNative();location.href=w.id
}
function catalogResults(parent){
 const state=catalogResult;if(!state)return;
 parent.append(el('p','사이트 검색 · '+state.q,'muted'));
 if(state.state==='loading'){parent.append(el('p','검색 중…','muted'),btn('취소',()=>{cancelInternal();catalogResult=null;render()}));return}
 if(state.state!=='ready'){
  parent.append(el('p',state.message,'muted'));
  if(state.id)parent.append(btn('다시 시도',()=>runCatalog(state.q,state.id)),btn('Safari에서 검색',()=>openBrowserSearchPage(state.id)));
  else parent.append(btn('Safari에서 직접 검색',showBrowserSearch));
  parent.append(btn('저장된 작품 검색',()=>localSearch(state.q)));return
 }
 parent.append(el('p',state.rows.length+'개 작품 · 현재 결과 페이지','muted'));
 if(!state.rows.length)parent.append(el('p','검색 결과가 없습니다.','muted'));
 for(const w of state.rows.slice(0,limit)){
  const r=el('div',null,'item'),b=btn('',()=>catalogOpen(w,true),'entry');
  b.append(el('strong',w.title),el('span',w.site,'muted'));
  r.append(b,btn(db.fav[w.id]?'★':'☆',()=>catalogFavorite(w),'icon'),btn('열람',()=>catalogOpen(w),'icon'));parent.append(r)
 }
 if(state.rows.length>limit)parent.append(btn('더 보기',()=>{limit+=80;results()}));
 if(state.pages.length){const t=el('div',null,'tools');for(const p of state.pages)t.append(btn(p.title,()=>runCatalog(state.q,p.id)));parent.append(t)}
 parent.append(btn('저장된 작품 검색',()=>localSearch(state.q)));
}
function ingest(){let count=mergeSource();for(const a of document.querySelectorAll('a[data-cv-work][href]')){let id=url(a.href);if(!id||domain(id)!==site)continue;const old=db.works[id]||{};db.works[id]={...old,id,site,title:clean(a.dataset.title||a.textContent||a.title)||id,cover:url(a.dataset.cover||a.querySelector('img')?.src),genre:clean(a.dataset.genre),day:clean(a.dataset.day),status:clean(a.dataset.status),popular:Number(a.dataset.popular)||0,updated:Date.parse(a.dataset.updated)||old.updated||Date.now(),created:Date.parse(a.dataset.created)||0};count++}
const marker=document.querySelector('[data-cv-current-work]');const work=url(marker?.dataset.cvCurrentWork||'');
if(work&&domain(work)===site){db.works[work]??={id:work,site,title:clean(marker.dataset.title||document.title),updated:Date.now()};for(const a of document.querySelectorAll('a[data-cv-episode][href]')){const id=url(a.href);if(!id||domain(id)!==site)continue;const number=Number(a.dataset.number);db.episodes[id]={id,work,title:clean(a.dataset.title||a.textContent)||id,number:Number.isFinite(number)?number:0};count++}}
if(count)save();return count}
function open(){if(quickPanel){quickPanel.remove();quickPanel=null}catalogResult=null;cancelInternal();internalPage=here;internalDoc=document;stopNativeTracking();resetNativeReader();nativeBar.hidden=true;setNativeMode('');app.hidden=false;launch.hidden=true;ingest();let p=db.pending;
 if(p?.url===here){db.pending=null;save();if(['episode','provider-live','safari-reader','native'].includes(p.type)){startPageReader(p.work);return}if(p.work){selected=sourceInfo?.work?.id||p.work;tab='detail'}else if(p.type==='list'){tab='list';query='';category='all'}}
 else if(sourceInfo?.reader){db.pending=null;save();selected=sourceInfo.work.id;tab='detail'}
 else if(db.episodes[here]){selected=db.episodes[here].work;tab='detail'}
 if(sourceInfo?.work&&!sourceInfo.reader&&(!p||p.type==='work')){selected=sourceInfo.work.id;tab='detail'}
 else if(sourceInfo?.search){tab='list';category='all';query=''}
 render()}
async function go(id,type,work){if(type==='episode')return openSafariEpisode(id,work);if(domain(url(id))!==site){const target=url(id);if(!target)return;await saveNative();location.href=target;return}return internalGo(id,type,work)}
function original(){if(quickPanel){quickPanel.remove();quickPanel=null}cancelInternal();stopNativeTracking();resetNativeReader();closeReader(false);app.hidden=true;launch.hidden=false;setNativeMode('original');nativeBar.hidden=!cfg.enabled;}
function setTab(t){cancelInternal();catalogResult=null;if(reader)closeReader(false);tab=t;selected=null;limit=80;query='';category='all';bulkMode=false;bulkSelected.clear();duplicatesOnly=false;if(t==='fav'){cfg.folder='';cfg.unread=false;store();}render()}
let favoriteBusy=false;
async function fav(id,folder='기본',ensure=false){
 if(favoriteBusy||!db.works[id])return false;
 favoriteBusy=true;const old=db.fav[id],hidden=db.hidden[id];
 const add=ensure||!old;
 if(add){db.fav[id]=old||{folder,at:Date.now(),order:Date.now()};delete db.hidden[id]}else delete db.fav[id];
 try{
  const ok=await save();
  if(!ok)throw Error('저장 실패');
  const stored=await GM.getValue(KEY,null),check=typeof stored==='string'?JSON.parse(stored):stored;
  if(!!check?.fav?.[id]!==add)throw Error('저장 확인 실패');
  notice(add?'즐겨찾기에 저장했습니다.':'즐겨찾기를 해제했습니다.');return true;
 }catch(e){
  if(old)db.fav[id]=old;else delete db.fav[id];if(hidden)db.hidden[id]=hidden;else delete db.hidden[id];
  await save();notice('즐겨찾기 저장 실패 · Userscripts 저장 권한을 확인하세요.');return false;
 }finally{favoriteBusy=false;render()}
}
const heading=s=>main.append(el('h2',s));const msg=s=>main.append(el('p',s,'muted'));
function select(options,value,fn,label){const n=el('select',null,'field');n.setAttribute('aria-label',label);for(const [v,t] of options){let o=el('option',t);o.value=v;n.append(o)}n.value=value;n.onchange=()=>fn(n.value);return n}

function search(){const i=el('input',null,'field');i.type='search';i.placeholder='저장된 작품 제목 또는 초성 검색';i.value=query;i.oninput=()=>{if(catalogResult){cancelInternal();catalogResult=null}query=i.value;limit=80;if(tab==='home'||tab==='history'){tab='list';render(true)}else results()};i.addEventListener('keydown',e=>{if(e.key==='Enter'&&tab!=='fav'&&clean(i.value)){e.preventDefault();nativeSearch(i.value)}});main.append(i);return i}
let resultBox=null,bulkMode=false,bulkSelected=new Set(),quickPanel=null,duplicatesOnly=false;
function openWork(w){selected=w.id;tab='detail';render()}
function resume(h){if(h)openSafariEpisode(h.ep,h.work)}
function resumeOrNext(h){const next=h?.read?nextEpisode(h.work,h.ep):null;return next?openSafariEpisode(next.id,h.work):resume(h)}
function historyLabel(h){return [db.episodes[h.ep]?.title||'저장된 회차',h.read?'읽음':Math.round(clamp(h.ratio,0,1)*100)+'% · 페이지 위치',h.at>0?new Date(h.at).toLocaleDateString('ko-KR'):''].filter(Boolean).join(' · ')}
function historyRow(h,parent=main){const w=db.works[h.work],r=el('div',null,'item'),b=btn('',()=>resumeOrNext(h),'entry');b.append(el('strong',w?.title||h.work),el('span',historyLabel(h)+(h.read&&nextEpisode(h.work,h.ep)?' · 다음 회차 이동':''),'muted'));r.append(b,btn('상세',()=>w&&openWork(w),'icon'));parent.append(r)}
function item(w,parent=main){
 const r=el('div',null,'item'),h=recent(w.id),f=db.fav[w.id];
 if(tab==='fav'&&bulkMode){const c=el('input');c.type='checkbox';c.checked=bulkSelected.has(w.id);c.setAttribute('aria-label',w.title+' 선택');c.onchange=()=>{if(c.checked)bulkSelected.add(w.id);else bulkSelected.delete(w.id)};r.append(c)}
 const b=btn('',()=>openWork(w),'entry');
 b.append(el('strong',(f?.pin?'📌 ':'')+w.title),el('span',[w.site,h?historyLabel(h):'열람 기록 없음',w.personalStatus?workStatus(w):'',f?observedUpdate(w):''].filter(Boolean).join(' · '),'muted'));
 r.append(b);if(h)r.append(btn(h.read&&nextEpisode(w.id,h.ep)?'다음':'이어보기',()=>resumeOrNext(h),'icon'));r.append(btn(f?'★':'☆',()=>fav(w.id),'icon'));parent.append(r)
}
function bulkApply(action){
 const ids=[...bulkSelected].filter(id=>db.fav[id]);if(!ids.length){notice('작품을 선택하세요.');return}
 if(action==='delete'){if(!confirm(ids.length+'개 즐겨찾기를 해제할까요?'))return;ids.forEach(id=>delete db.fav[id])}
 else{const folder=clean(prompt('이동할 폴더 이름','기본'));if(!folder)return;ids.forEach(id=>db.fav[id].folder=folder)}
 bulkSelected.clear();bulkMode=false;save();render();
}
function results(){
 if(!resultBox)return;resultBox.replaceChildren();if(tab==='list'&&catalogResult){catalogResults(resultBox);return}let ws=managerWorks(tab==='fav',query,tab==='fav'?cfg.folder:'');if(tab==='fav'&&duplicatesOnly){const ids=duplicateFavoriteIds();ws=ws.filter(w=>ids.has(w.id))}
 resultBox.append(el('p',ws.length+'개 작품 · 저장된 목록','muted'));
 if(!ws.length)resultBox.append(el('p','저장된 작품이 없습니다. 사이트 검색 또는 현재 페이지 탐색을 이용하세요.','muted'),btn('사이트 검색',()=>nativeSearch(query)));
 ws.slice(0,limit).forEach(w=>item(w,resultBox));if(ws.length>limit)resultBox.append(btn('더 보기',()=>{limit+=80;results()}))
}
function showQuickSwitch(){
 if(quickPanel){quickPanel.remove();quickPanel=null;return}
 stopAuto();const panel=el('div');quickPanel=panel;panel.style.cssText='pointer-events:auto;position:fixed;left:10px;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));max-height:75vh;overflow:auto;background:#20212b;color:white;border:1px solid #555;border-radius:14px;padding:12px;font:14px -apple-system,sans-serif;z-index:6';
 const close=()=>{panel.remove();if(quickPanel===panel)quickPanel=null};
 let mode='recent';const q=el('input');q.type='search';q.placeholder='작품 검색';q.style.cssText='width:100%;font:16px -apple-system;padding:10px;margin:8px 0';
 const body=el('div');const draw=()=>{body.replaceChildren();const term=q.value||'';const ws=mode==='recent'?groupedHistory(entries(db.history)).map(h=>db.works[h.work]).filter(Boolean).filter(w=>match(w.title,term)):managerWorks(true,term);for(const w of ws.slice(0,80)){const h=recent(w.id),b=nativeButton(w.title+(h?' · '+(db.episodes[h.ep]?.title||'이어서 보기'):''),()=>{close();if(h)resumeOrNext(h);else{if(domain(w.id)===site){exitPageReader(w.id)}else{saveNative().then(()=>{location.href=w.id})}}});b.style.cssText+=';display:block;width:100%;text-align:left;margin:4px 0;overflow-wrap:anywhere';body.append(b)}if(!ws.length)body.append(el('p','저장된 작품이 없습니다.'))};
 panel.append(nativeButton('닫기',close),nativeButton('이어보기',()=>{mode='recent';draw()}),nativeButton('즐겨찾기',()=>{mode='fav';draw()}),q,body);q.oninput=draw;sh.append(panel);draw()
}
function render(focus=false){
 if(reader||app.hidden)return;main.removeAttribute('aria-busy');app.classList.toggle('light',cfg.theme==='light');
 head.replaceChildren(viewerTitle(),btn('닫기',original,'icon'),btn('설정',()=>setTab('settings'),'icon'));
 nav.replaceChildren();for(const [t,n] of [['home','홈'],['fav','즐겨찾기'],['history','이어보기'],['list','검색']])nav.append(btn(n,()=>setTab(t),t===tab?'active':''));
 main.replaceChildren();resultBox=null;if(saveError)msg('저장 실패: 설정에서 백업하세요.');
 if(tab==='settings'){settings();return}if(tab==='detail'){detail();return}if(tab==='browse'){renderBrowse();return}
 if(tab==='home'){
  search();const tools=el('div',null,'tools');tools.append(btn('사이트 검색',()=>nativeSearch(query),'btn primary'),btn('현재 페이지 저장',bookmarkCurrent));main.append(tools);
  heading('이어보기');const hs=groupedHistory(entries(db.history));hs.slice(0,5).forEach(h=>historyRow(h));if(!hs.length)msg('아직 열람 기록이 없습니다.');if(hs.length>5)main.append(btn('전체 이어보기',()=>setTab('history')));
  heading('내 즐겨찾기');const ws=managerWorks(true);ws.slice(0,5).forEach(w=>item(w));if(!ws.length)msg('즐겨찾기한 작품이 없습니다.');main.append(btn('전체 즐겨찾기 ('+ws.length+')',()=>setTab('fav')));
  const folders=el('div',null,'tools');for(const folder of favoriteFolders().slice(0,12))folders.append(btn(folder,()=>{setTab('fav');cfg.folder=folder;store();render()}));main.append(folders);return
 }
 if(tab==='history'){
  heading('작품별 이어보기');const hs=groupedHistory(entries(db.history));hs.slice(0,limit).forEach(h=>historyRow(h));if(!hs.length)msg('열람 기록이 없습니다.');if(hs.length>limit)main.append(btn('더 보기',()=>{limit+=80;render()}));return
 }
 const i=search();if(focus){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch{}}
 const tools=el('div',null,'tools');tools.append(select([['recent','최근 열람순'],['title','제목순'],['added','등록순'],['manual','사용자 지정순']],cfg.sort,v=>{cfg.sort=v;store();results()},'정렬'));main.append(tools);
 if(tab==='fav'){
  heading('즐겨찾기 · '+Object.keys(db.fav).length+'개');
  main.append(select([['','모든 폴더'],...favoriteFolders().map(x=>[x,x])],cfg.folder,v=>{cfg.folder=v;store();results()},'폴더'));
  const t=el('div',null,'tools');t.append(btn('폴더 추가',()=>{const f=clean(prompt('새 폴더 이름',''));if(!f)return;db.prefs.folders=[...new Set([...favoriteFolders(),f])];save();render()}),btn(bulkMode?'선택 취소':'일괄 편집',()=>{bulkMode=!bulkMode;bulkSelected.clear();render()}));if(bulkMode)t.append(btn('폴더 이동',()=>bulkApply('move')),btn('즐겨찾기 해제',()=>bulkApply('delete')));t.append(btn(duplicatesOnly?'전체 보기':'중복 후보 ('+duplicateFavoriteIds().size+')',()=>{duplicatesOnly=!duplicatesOnly;render()}));main.append(t);if(duplicatesOnly)msg('같은 사이트·제목의 중복 후보입니다. 실제 다른 작품일 수 있어 자동 병합하지 않습니다.');
 }else{main.append(btn('사이트 검색',()=>nativeSearch(query),'btn primary'),btn('현재 페이지 탐색',()=>setTab('browse')))}
 resultBox=el('div');main.append(resultBox);results()
}
function detail(){
 const w=db.works[selected];if(!w){setTab('list');return}
 heading(w.title);msg(w.site+' · '+workStatus(w));const f=db.fav[w.id],r=el('div',null,'tools');
 r.append(btn(f?'★ 해제':'☆ 즐겨찾기',()=>fav(w.id)),btn('원래 작품 페이지',async()=>{await saveNative();location.href=w.id}),btn('회차 확인',()=>go(w.id,'work',w.id)));main.append(r);
 if(f){
  const t=el('div',null,'tools');t.append(btn(f.pin?'고정 해제':'상단 고정',()=>{f.pin=!f.pin;save();render()}),btn('폴더: '+(f.folder||'기본'),()=>{const v=clean(prompt('폴더 이름',f.folder||'기본'));if(v){f.folder=v;save();render()}}),btn('정렬 순번',()=>{const v=prompt('작을수록 위에 표시됩니다. (사용자 지정순)',String(f.order??100));if(v!==null&&clean(v)&&Number.isFinite(Number(v))){f.order=clamp(v,0,1e12);cfg.sort='manual';store();render()}}));main.append(t);
 }
 main.append(select(STATUS,w.personalStatus||'',v=>{w.personalStatus=v;save();render()},'개인 열람 상태'));
 const note=el('textarea',null,'field');note.placeholder='작품 메모';note.value=w.note||'';note.rows=3;note.onchange=()=>{w.note=String(note.value).slice(0,2000);save()};main.append(note);
 msg(observedUpdate(w)+(w.episodeCheck?.at?' · '+new Date(w.episodeCheck.at).toLocaleDateString('ko-KR')+' · 확인된 목록 기준':''));
 const h=recent(w.id);if(h)main.append(btn(h.read&&nextEpisode(w.id,h.ep)?'다음 회차 바로가기':'이어서 보기 · '+Math.round(clamp(h.ratio,0,1)*100)+'%',()=>resumeOrNext(h),'btn primary'));
 heading('회차 목록');main.append(btn(cfg.unread?'모든 회차':'안 읽은 회차만',()=>{cfg.unread=!cfg.unread;store();render()}));let es=cfg.unread?unread(w.id):episodes(w.id);
 if(!es.length)msg('저장된 회차 정보가 없습니다. 작품 페이지에서 확인하세요.');
 for(const e of es.slice(0,limit)){const h=db.history[e.id],r=el('div',null,'item');r.append(btn(e.title+(h?.read?' · 읽음':h?' · '+Math.round(clamp(h.ratio,0,1)*100)+'%':''),()=>openSafariEpisode(e.id,w.id),'entry'),btn(h?.read?'✓':'○',()=>{db.history[e.id]={...h,ep:e.id,work:w.id,ratio:h?.ratio||0,at:h?.at||0,read:!h?.read};save();render()},'icon'));main.append(r)}
 if(es.length>limit)main.append(btn('더 보기',()=>{limit+=80;render()}));if(sourceInfo?.work?.id===w.id)sourcePagination(sourceInfo.episodePages,'work',w.id)
}

function snapshot(){if(!reader||!reading)return null;let y=reader.scrollTop,max=Math.max(0,reader.scrollHeight-reader.clientHeight),index=-1,offset=0;const imgs=[...reader.querySelectorAll('img')],top=reader.getBoundingClientRect().top;for(let j=0;j<imgs.length;j++){let r=imgs[j].getBoundingClientRect();if(r.top<=top+2&&r.bottom>top+2&&r.height){index=j;offset=clamp((top-r.top)/r.height,0,1);break}}const ratio=max?clamp(y/max,0,1):0;return {ep:reading.ep,work:reading.work,y,ratio,index,offset,at:Date.now(),read:!!db.history[reading.ep]?.read||(reading.moved&&imgs.length>0&&imgs.every(i=>i.complete&&i.naturalWidth>0)&&ratio>=.95)}}
function saveReading(){if(!reading?.moved)return Promise.resolve(true);let h=snapshot();if(!h)return Promise.resolve(true);if(reading.local)return saveLocalPosition(reading.ep,h);if(!reader.querySelector('img[data-cv-loaded="yes"]'))return Promise.resolve(false);db.history[h.ep]=h;db.last=h.ep;if(bars[2])bars[2].textContent=Math.round(h.ratio*100)+'%';return save()}
function stopAuto(){clearInterval(autoTimer);autoTimer=null;if(bars[3])bars[3].textContent='자동 스크롤';if(nativeAutoButton)nativeAutoButton.textContent='자동 스크롤'}
async function lock(){if(!cfg.wake||!reader||document.hidden)return;try{if(!wake||wake.released)wake=await navigator.wakeLock.request('screen')}catch{notice('화면 꺼짐 방지는 이 환경에서 지원되지 않습니다.')}}
function closeReader(detail=true){stopLiveReaderWatch();if(!reader)return;saveReading();stopAuto();restoreToken++;clearTimeout(scrollTimer);if(wake){wake.release().catch(()=>{});wake=null}reader.remove();bars.slice(0,2).forEach(n=>n.remove());bars=[];const work=reading.work,wasLocal=!!reading.local;reading=null;reader=null;releaseLocalUrls();if(detail){selected=wasLocal?null:work;tab=wasLocal?'home':'detail';render()}}
function restore(h){if(!h)return;const token=++restoreToken;let tries=0;function apply(){if(!reader||token!==restoreToken||reading.moved)return;let imgs=reader.querySelectorAll('img'),y=h.y||0;if(h.index>=0&&imgs[h.index])y=imgs[h.index].offsetTop+imgs[h.index].offsetHeight*clamp(h.offset,0,1);else if(!y&&h.ratio)y=(reader.scrollHeight-reader.clientHeight)*h.ratio;reader.scrollTop=clamp(y,0,Math.max(0,reader.scrollHeight-reader.clientHeight));if(++tries<15)setTimeout(apply,400)}apply()}
function startReader(work,ep,images=null){if(!work)return false;const srcs=images||readerImages(document,here);if(!srcs.length)return false;db.works[work]??={id:work,title:clean(document.title),site,updated:Date.now()};db.episodes[ep]??={id:ep,work,title:clean(document.title),number:0};let h=db.history[ep];reading={work,ep,moved:false};reader=el('div',null,'reader');reader.style.filter='brightness('+cfg.brightness+'%)';for(let j=0;j<srcs.length;j++){const s=srcs[j],i=el('img');i.alt='';i.loading=j<3||!cfg.readerLazy?'eager':'lazy';i.style.width=cfg.width+'%';const w=s.w,hh=s.h;if(w>0&&hh>0){i.width=w;i.height=hh;i.style.aspectRatio=w+'/'+hh}attachImage(i,s.src);reader.append(i)}const es=episodes(work),n=es.findIndex(e=>e.id===ep),prev=es[n-1],next=es[n+1];const move=e=>e?go(e.id,'episode',work):notice('등록된 회차가 없습니다.');const end=el('div',null,'end');end.append(btn('다음 화',()=>move(next),'btn primary'),btn('회차 목록',()=>closeReader()));reader.append(end);const top=el('div',null,'bar top'),bottom=el('div',null,'bar bottom');top.append(btn('← 목록',()=>closeReader()),el('span',db.works[work].title+' · '+db.episodes[ep].title,'label'),el('span','V'+V,'version-label'),btn('원본',original));const percent=el('span',Math.round((h?.ratio||0)*100)+'%');const auto=btn('자동 스크롤',()=>{if(autoTimer){stopAuto();return}mark();auto.textContent='정지';autoTimer=setInterval(()=>{if(!reader||reader.scrollTop>=reader.scrollHeight-reader.clientHeight-2){stopAuto();return}reader.scrollTop+=cfg.speed/10},100)});const range=el('input');range.type='range';range.min=0;range.max=100;range.value=Math.round((h?.ratio||0)*100);range.oninput=()=>{mark();reader.scrollTop=(reader.scrollHeight-reader.clientHeight)*Number(range.value)/100};bottom.append(btn('이전 화',()=>move(prev)),percent,btn('다음 화',()=>move(next)),auto,range);app.append(reader,top,bottom);bars=[top,bottom,percent,auto];function mark(){if(reading){reading.moved=true;restoreToken++}}reader.addEventListener('touchmove',mark,{passive:true});reader.addEventListener('wheel',mark,{passive:true});reader.addEventListener('scroll',()=>{range.value=Math.round((snapshot()?.ratio||0)*100);clearTimeout(scrollTimer);scrollTimer=setTimeout(saveReading,220)},{passive:true});reader.onclick=e=>{if(e.target.closest('button'))return;let y=e.clientY/innerHeight;if(cfg.tap&&(y<.25||y>.75)){mark();reader.scrollBy(0,(y>.75?1:-1)*reader.clientHeight*.8);return}top.hidden=!top.hidden;bottom.hidden=top.hidden};restore(h);lock();return true}

/* Personal file reader: files are chosen by the user, never downloaded from a site. */
let localUrls=[];
function releaseLocalUrls(){for(const u of localUrls)URL.revokeObjectURL(u);localUrls=[]}
function supportedImageFile(f){
 return !!f&&f.size>0&&f.size<=30*1024*1024&&(/^(image\/(png|jpeg|webp|gif|avif|bmp|heic|heif))$/i.test(f.type||'')||(!f.type&&/\.(png|jpe?g|webp|gif|avif|bmp|heic|heif)$/i.test(f.name||'')));
}
function orderedLocalFiles(files){
 return Array.from(files||[]).filter(supportedImageFile).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'})).slice(0,300);
}
function localFileKey(files){
 let h=2166136261;
 const value=files.map(f=>[f.name,f.size,f.lastModified].join(':')).join('\n');
 for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619)}
 return 'local-'+files.length+'-'+(h>>>0).toString(16);
}
function saveLocalPosition(key,h){
 if(!reader?.querySelector('img[data-cv-loaded="yes"]'))return Promise.resolve(false);
 const positions=db.prefs.localPositions&&typeof db.prefs.localPositions==='object'?db.prefs.localPositions:{};
 positions[key]={y:h.y,index:h.index,offset:h.offset,ratio:h.ratio,at:Date.now()};
 db.prefs.localPositions=Object.fromEntries(Object.entries(positions).sort((a,b)=>(b[1]?.at||0)-(a[1]?.at||0)).slice(0,30));
 if(bars[2])bars[2].textContent=Math.round(h.ratio*100)+'%';
 return save();
}
function attachImage(i,src){
 i.dataset.cvLoaded='no';
 i.alt='';
 i.onload=()=>{i.dataset.cvLoaded='yes';i.alt='';i.style.minHeight='';i.onclick=null};
 i.onerror=()=>{i.dataset.cvLoaded='no';i.alt='이미지를 열지 못했습니다 · 눌러 재시도';i.style.minHeight='90px';i.onclick=e=>{e.stopPropagation();i.removeAttribute('src');i.src=src}};
 i.src=src;
}
function localPicker(){
 const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif';input.multiple=true;input.hidden=true;
 input.onchange=()=>{const list=orderedLocalFiles(input.files);input.remove();if(!list.length){notice('열 수 있는 이미지 파일이 없습니다.');return}startLocalReader(list)};
 input.addEventListener('cancel',()=>input.remove(),{once:true});
 main.append(input);input.click();
}
function startLocalReader(files){
 cancelInternal();closeReader(false);releaseLocalUrls();resetNativeReader();stopNativeTracking();app.hidden=false;launch.hidden=true;nativeBar.hidden=true;
 const key=localFileKey(files),h=db.prefs.localPositions?.[key];reading={work:'local',ep:key,local:true,moved:false};
 reader=el('div',null,'reader');reader.setAttribute('aria-label','내 이미지 열람');reader.style.filter='brightness('+cfg.brightness+'%)';
 for(let j=0;j<files.length;j++){
  const src=URL.createObjectURL(files[j]);localUrls.push(src);
  const i=el('img');i.style.width=cfg.width+'%';i.loading=j<3||!cfg.readerLazy?'eager':'lazy';i.decoding='async';attachImage(i,src);reader.append(i);
 }
 const end=el('div',null,'end');end.append(btn('홈으로',()=>closeReader()),btn('다른 이미지 선택',()=>{closeReader();localPicker()}));reader.append(end);
 const top=el('div',null,'bar top'),bottom=el('div',null,'bar bottom'),percent=el('span',Math.round((h?.ratio||0)*100)+'%');
 top.append(btn('← 홈',()=>closeReader()),el('span','내 이미지 · '+files.length+'장','label'),el('span','V'+V,'version-label'));
 const mark=()=>{if(reading){reading.moved=true;restoreToken++}};
 const auto=btn('자동 스크롤',()=>{if(autoTimer){stopAuto();return}mark();auto.textContent='정지';autoTimer=setInterval(()=>{if(!reader||reader.scrollTop>=reader.scrollHeight-reader.clientHeight-2){stopAuto();return}reader.scrollTop+=cfg.speed/10},100)});
 const range=el('input');range.type='range';range.min=0;range.max=100;range.value=Math.round((h?.ratio||0)*100);
 range.oninput=()=>{mark();reader.scrollTop=Math.max(0,reader.scrollHeight-reader.clientHeight)*Number(range.value)/100};
 const step=dir=>{mark();const imgs=[...reader.querySelectorAll('img')],y=reader.scrollTop;const positions=imgs.map(x=>x.offsetTop);const p=dir>0?positions.find(v=>v>y+5):positions.filter(v=>v<y-5).at(-1);if(p!=null)reader.scrollTop=p};
 bottom.append(btn('이전 이미지',()=>step(-1)),percent,btn('다음 이미지',()=>step(1)),auto,range);
 app.append(reader,top,bottom);bars=[top,bottom,percent,auto];
 reader.addEventListener('touchmove',mark,{passive:true});reader.addEventListener('wheel',mark,{passive:true});reader.addEventListener('scroll',()=>{range.value=Math.round((snapshot()?.ratio||0)*100);clearTimeout(scrollTimer);scrollTimer=setTimeout(saveReading,220)},{passive:true});
 reader.onclick=e=>{if(e.target.closest('button'))return;let y=e.clientY/innerHeight;if(cfg.tap&&(y<.25||y>.75)){mark();reader.scrollBy(0,(y>.75?1:-1)*reader.clientHeight*.8);return}top.hidden=!top.hidden;bottom.hidden=top.hidden};
 restore(h);lock();
}
function siteProfiles(){
 heading('사이트별 프로필');
 const input=el('input',null,'field');input.placeholder='현재 사이트 이름';input.value=cfg.profileName||site;
 input.onchange=async()=>{cfg.profileName=clean(input.value)||site;notice(await store()?'프로필 저장 완료':'프로필 저장 실패')};main.append(input);
 main.append(select([['internal','매니저 내부 사이트 검색 (지원 제공처)'],['local','저장된 작품만 검색']],cfg.searchMode,v=>{cfg.searchMode=v;store()},'검색 방식'));
 number('요청 제한 시간 (초)','requestTimeout',5,60);
 checkbox('이미지 지연 로딩 (지원되는 콘텐츠)','readerLazy');
 const sites=Object.entries(db.sites);
 msg('등록된 사이트 '+sites.length+'개 · 각 사이트의 설정은 독립적으로 저장됩니다.');
 for(const [host,p] of sites){const line=el('div',null,'item');line.append(el('span',(p.profileName||host)+' · '+host),el('span',p.enabled?'사용 중':'중지','muted'));main.append(line)}
 msg('회차 열람은 Safari 원본 페이지를 그대로 표시합니다. 이미지 추출을 하지 않으며 사이트 메뉴와 자체 접근 제한도 그대로 유지합니다. 자동 스크롤/이어보기는 문서 스크롤 기준입니다. 별도 이미지 갤러리는 제공처가 허용한 페이지에 한정합니다.');
}

function backup(){const b=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(b);a.download='ComicViewer-backup.json';sh.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function number(label,k,min,max){let l=el('label',label),i=el('input',null,'field');i.type='number';i.min=min;i.max=max;i.value=cfg[k];i.onchange=()=>{cfg[k]=clamp(i.value,min,max);store()};l.append(i);main.append(l)}
function checkbox(label,k){let l=el('label',label+' '),i=el('input');i.type='checkbox';i.checked=cfg[k];i.onchange=()=>{cfg[k]=i.checked;store()};l.append(i);main.append(l)}
function settings(){heading('제공처 · '+site);msg('현재 페이지에서 확인된 작품 '+(sourceInfo?.works.length||0)+'개 · 회차 '+(sourceInfo?.episodes.length||0)+'개. 허용된 페이지에서만 사용하세요.');main.append(btn('현재 페이지 탐색',()=>setTab('browse')),btn('사이트 검색',()=>nativeSearch('')));main.append(btn('현재 주소를 시작 주소로 저장',()=>{cfg.home=internalPage||here;store();notice('저장 완료')}));msg(cfg.home||'시작 주소 미등록');main.append(btn('현재 페이지 데이터 갱신',()=>notice(ingest()+'개 항목 확인')),btn('이 사이트 자동 실행 끄기',()=>{cfg.enabled=false;store();original()}));
siteProfiles();heading('열람 화면');msg('회차와 페이지 스크롤 위치는 자동 저장됩니다.');main.append(btn('현재 페이지 Safari 열람 도구',()=>startPageReader(db.episodes[here]?.work||here)),btn('내 이미지 파일 열기',localPicker));main.append(btn('현재 페이지 이미지 갤러리',()=>{if(!hasReaderArea(document)){notice('제공처가 갤러리 열람을 지원하지 않습니다.');return}cancelInternal();closeReader(false);const id=here;db.works[id]??={id,site,title:clean(document.title)||id,updated:Date.now()};openLiveReader(id,id)}));main.append(btn(cfg.theme==='dark'?'라이트 모드':'다크 모드',()=>{cfg.theme=cfg.theme==='dark'?'light':'dark';store();render()}));number('밝기 (%)','brightness',30,150);number('이미지 너비 (%)','width',50,160);number('자동 스크롤 속도 (px/s)','speed',5,180);checkbox('상하단 터치 스크롤','tap');checkbox('화면 꺼짐 방지 (지원 시)','wake');
heading('데이터');msg('하루 1회 기기 내부 자동 백업 · iCloud 동기화 아님');main.append(btn('백업 내보내기',backup),btn('자동 백업 복원',async()=>{const b=await get(AUTO_BACKUP,null);if(!b?.data){notice('자동 백업이 없습니다.');return}if(!confirm(b.day+' 백업으로 복원할까요? 현재 데이터를 교체합니다.'))return;await GM.setValue('cv2-pre-restore',JSON.stringify(db));db=normalize(b.data);db.pending=null;cfg={...defaults,...db.sites[site]};await save();render();notice('복원 완료')}));const file=el('input',null,'field');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{try{let f=file.files[0];if(!f||f.size>10000000)throw Error('파일 크기 또는 형식 확인');const d=JSON.parse(await f.text());if(!d.works||!d.history||!d.sites)throw Error('지원하지 않는 백업 파일');if(!confirm('기존 데이터가 교체됩니다. 복원할까요?'))return;await GM.setValue('cv2-pre-restore',JSON.stringify(db));db=normalize(d);db.migrated=true;db.pending=null;cfg={...defaults,...db.sites[site]};await save();render();notice('복원 완료')}catch(e){notice(e.message)}};main.append(el('label','백업 가져오기'),file,btn('숨긴 작품 복원',()=>{db.hidden={};save();render()}),btn('전체 열람 기록 삭제',()=>{if(confirm('전체 열람 기록을 삭제할까요?')){db.history={};db.last=null;save();render()}}));heading('업데이트');renderUpdatePanel();}


/* V2.1.1: check version inside viewer; installation stays in Userscripts. */
const UPDATE_META='https://raw.githubusercontent.com/kimgoon7/ComicViewer/main/ComicViewer.meta.js';
const UPDATE_SCRIPT='https://raw.githubusercontent.com/kimgoon7/ComicViewer/main/ComicViewer.user.js';
function parseUpdateVersion(source){
 const found=String(source).match(/^\s*\/\/\s*@version\s+(\d{1,8}\.\d{1,8}\.\d{1,8})\s*$/m);
 if(!found||!String(source).includes('==UserScript==')||!String(source).includes('==/UserScript=='))throw Error('버전 정보 형식 오류');
 return found[1];
}
function compareUpdateVersions(a,b){
 const valid=/^\d{1,8}\.\d{1,8}\.\d{1,8}$/;
 if(!valid.test(a)||!valid.test(b))throw Error('버전 형식 오류');
 const x=a.split('.').map(Number),y=b.split('.').map(Number);
 for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;
 return 0;
}
async function fetchUpdateVersion(){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
 try{
  const response=await fetch(UPDATE_META+'?check='+Date.now(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  const source=await response.text();
  if(source.length>20000)throw Error('버전 정보 크기 오류');
  return parseUpdateVersion(source);
 }finally{clearTimeout(timer)}
}
function renderUpdatePanel(){
 const panel=el('div',null,'box');
 panel.append(el('strong','설치 버전 V'+V));
 const status=el('p','최신 버전을 확인해 주세요. 설치는 Userscripts에서 승인합니다.','muted');
 const check=btn('최신 버전 확인',async()=>{
  check.disabled=true;status.textContent='버전 확인 중 · GitHub 연결';
  try{
   const remote=await fetchUpdateVersion(),cmp=compareUpdateVersions(remote,V);
   status.textContent=cmp>0?'새 버전 V'+remote+' 사용 가능 · 아래 업데이트 적용을 누르세요.':cmp===0?'V'+V+' 최신 버전입니다.':'현재 설치 버전이 서버 버전보다 높습니다.';
   apply.textContent=cmp>0?'V'+remote+' 설치 승인하기':'최신 설치 파일 열기';
  }catch(e){status.textContent='버전 확인 실패 · 네트워크 또는 브라우저 제한. 설치 파일은 아래 버튼으로 직접 열 수 있습니다.'}
  finally{check.disabled=false}
 },'btn primary');
 const apply=btn('Userscripts 설치 파일 열기',()=>{
  window.open(UPDATE_SCRIPT,'_blank','noopener,noreferrer');
  status.textContent='설치 파일을 연 후 Safari의 Userscripts 메뉴에서 설치 또는 업데이트를 승인하고 원래 페이지를 새로고침하세요.';
 });
 const actions=el('div',null,'tools');actions.append(check,apply);
 panel.append(status,actions,el('p','프로그램 본체는 Userscripts의 설치 승인이 필요합니다. 최신 버전 확인만 뷰어 안에서 수행됩니다.','muted'));
 panel.append(btn('업데이트 후 새로고침',()=>location.reload()),btn('업데이트 내역 / 이전 버전',()=>window.open('https://github.com/kimgoon7/ComicViewer','_blank','noopener,noreferrer')));
 main.append(panel);
}

/* V2.1: generic browser navigation, native search, and original-page bookmarks.
   Does not fetch external pages, extract restricted content, or replace native forms. */
const MODE_KEY='cv21-mode';
function setNativeMode(mode){try{if(mode)sessionStorage.setItem(MODE_KEY,JSON.stringify({mode,at:Date.now()}));else sessionStorage.removeItem(MODE_KEY)}catch{}}
function getNativeMode(){try{const x=JSON.parse(sessionStorage.getItem(MODE_KEY)||'null');return x&&Date.now()-x.at<86400000?x.mode:''}catch{return ''}}
function visible(n){try{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return r.width>0&&r.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&!n.closest('[hidden],[aria-hidden="true"]')}catch{return false}}
function findSearch(root=document){
  const items=[...root.querySelectorAll('input')].filter(n=>!n.disabled&&!n.readOnly&&visible(n)&&['text','search'].includes((n.type||'text').toLowerCase()));
  const candidates=items.map(n=>{
    const form=n.form,meta=[n.name,n.id,n.placeholder,n.getAttribute('aria-label'),form?.getAttribute('role')].filter(Boolean).join(' ');
    const named=/search|keyword|query|검색|검색어|作品検索/i.test(meta)||/^(q|s|kw|stx)$/i.test(n.name||'');
    let score=(n.type==='search'?5:0)+(named?4:0)+(form?.getAttribute('role')==='search'?5:0);
    if(!score)return null;
    if(form&&domain(url(form.getAttribute('action')||here))!==site)return null;
    return {input:n,form,score};
  }).filter(Boolean).sort((a,b)=>b.score-a.score);
  return candidates[0]||null;
}
function nativeSearch(q){return searchInside(q)}
function pageLinks(root=document){
  const seen=new Set(),out=[];
  for(const a of root.querySelectorAll('a[href]')){
    if(!visible(a))continue;
    const id=url(a.getAttribute('href'));
    if(!id||domain(id)!==site||id===here||a.hasAttribute('download')||seen.has(id))continue;
    let raw=a.getAttribute('href')||'';
    if(raw.startsWith('#'))continue;
    const title=clean(a.innerText||a.textContent||a.getAttribute('aria-label')||a.title||a.querySelector('img')?.alt);
    if(!title)continue;
    seen.add(id);out.push({id,title});
    if(out.length>=1500)break;
  }
  return out;
}
async function bookmarkCurrent(){const id=nativeState?.work||sourceInfo?.work?.id||db.episodes[here]?.work||internalPage||here;if(!url(id))return false;db.works[id]??={id,site,title:clean(document.title)||id,updated:Date.now()};return fav(id,'페이지 북마크',true)}
async function bookmarkLink(v){db.works[v.id]??={id:v.id,site,title:v.title,updated:Date.now()};return fav(v.id,'페이지 북마크',true)}
function nativeGo(id){id=url(id);if(!id||domain(id)!==site)return;setNativeMode('original');if(id===here){original();return}saveNative().then(()=>{location.href=id})}
function renderBrowse(){
  heading('현재 페이지 탐색');
  msg('현재 페이지에 실제 표시된 링크입니다. 전체 사이트의 작품 목록이나 회차 정보가 아닙니다.');
  const i=el('input',null,'field');i.type='search';i.placeholder='현재 페이지 링크 검색';i.value='';const r=el('div',null,'tools');
  r.append(btn('사이트 검색',()=>nativeSearch(i.value),'btn primary'),btn('원본 페이지',original),btn('페이지 저장',bookmarkCurrent));main.append(i,r);
  let box=el('div'),cap=80;main.append(box);
  function draw(){box.replaceChildren();const rows=pageLinks().filter(v=>match(v.title,i.value));box.append(el('p',rows.length+'개 링크 · 현재 페이지','muted'));if(!rows.length){box.append(el('p','표시 가능한 링크가 없습니다. 원본 페이지에서 검색하거나 이동하세요.','muted'),btn('원본 열기',original));return}
    for(const v of rows.slice(0,cap)){const row=el('div',null,'item');row.append(btn(v.title,()=>go(v.id,'work',v.id),'entry'),btn(db.fav[v.id]?'★':'☆',async()=>{if(db.fav[v.id])await fav(v.id);else await bookmarkLink(v);draw()},'icon'));box.append(row)}
    if(rows.length>cap)box.append(btn('더 보기',()=>{cap+=80;draw()}))
  }
  i.oninput=()=>{cap=80;draw()};draw();
}
let nativeState=null,nativeTimer=null;
function nativePosition(){const se=document.scrollingElement||document.documentElement;const y=Math.max(0,window.scrollY||se.scrollTop||0),max=Math.max(0,se.scrollHeight-innerHeight);return {y,ratio:max?clamp(y/max,0,1):0}}
function saveNative(){if(!nativeState)return Promise.resolve(true);const pos=nativePosition(),old=db.history[here];const h={...pos,ep:here,work:nativeState.work,native:true,index:-1,offset:0,at:Date.now(),read:!!old?.read};db.history[here]=h;db.last=here;return save()}
function stopNativeTracking(){if(nativeState)saveNative();nativeState=null;clearTimeout(nativeTimer);window.removeEventListener('scroll',nativeScroll);}
function nativeScroll(){if(!nativeState)return;clearTimeout(nativeTimer);nativeTimer=setTimeout(saveNative,250)}
function beginNativeTracking(work=here){if(!url(work))work=here;db.works[work]??={id:work,site,title:clean(document.title)||work,updated:Date.now()};db.episodes[here]??={id:here,work,title:clean(document.title)||here,number:0};nativeState={work};window.removeEventListener('scroll',nativeScroll);window.addEventListener('scroll',nativeScroll,{passive:true});saveNative();notice('현재 페이지의 스크롤 위치 저장 중');}
function restoreNative(h){original();let moved=false,count=0;const cancel=()=>{moved=true};window.addEventListener('touchstart',cancel,{once:true,passive:true});window.addEventListener('wheel',cancel,{once:true,passive:true});function attempt(){if(moved||!app.hidden)return;const se=document.scrollingElement||document.documentElement,max=Math.max(0,se.scrollHeight-innerHeight);window.scrollTo(0,clamp(h.y||max*h.ratio,0,max));if(++count<10)setTimeout(attempt,350);else beginNativeTracking(h.work)}attempt();setTimeout(()=>{if(moved)beginNativeTracking(h.work);window.removeEventListener('touchstart',cancel);window.removeEventListener('wheel',cancel)},3800)}
async function resumeNative(h){if(h.ep===here){restoreNative(h);return}db.pending={url:h.ep,type:'native',work:h.work};if(await save()){setNativeMode('original');location.href=h.ep}else notice('기록 저장 실패')}
const nativeBar=el('div');nativeBar.style.cssText='pointer-events:auto;position:fixed;right:12px;bottom:calc(65px + env(safe-area-inset-bottom));display:flex;gap:5px;background:#242438;color:white;padding:5px;border-radius:12px;font:14px -apple-system,sans-serif;z-index:3';
const nativeButton=(t,fn)=>{const b=btn(t,fn);b.style.cssText='background:#333346;color:white;border:1px solid #666;border-radius:8px;padding:8px;min-height:38px';return b};
buildOriginalBar();nativeBar.hidden=true;sh.append(nativeBar);
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveReading();saveNative();stopAuto()}else lock()});window.addEventListener('pagehide',()=>{saveReading();saveNative();stopAuto();stopLiveReaderWatch()});
window.addEventListener('pageshow',e=>{if(e.persisted&&nativeReaderActive){stopAuto();nativeBar.hidden=false}});
if(cfg.enabled){
  dailyBackup();
  const p=db.pending,mode=getNativeMode();
  if(p?.url===here&&['native','safari-reader','episode','provider-live'].includes(p.type)){db.pending=null;save();startPageReader(p.work);}
  else if(mode==='safari-reader'&&p?.type==='safari-reader'){db.pending=null;save();original();notice('페이지 주소가 변경되었습니다. 원본 페이지에서 계속 열람하세요.')}
  else if(mode==='browser-search'){ingest();const known=db.episodes[here]||sourceInfo?.currentEpisode;if(known?.work)startPageReader(known.work);else{original();setNativeMode('browser-search')}}
  else if(mode==='search'){setNativeMode('');tab='list';query='';category='all';open()}
  else if((mode==='original'||mode==='safari-reader')&&!p){ingest();const known=db.episodes[here]||sourceInfo?.currentEpisode;if(known&&known.work){startPageReader(known.work)}else original()}
  else {ingest();const known=db.episodes[here]||sourceInfo?.currentEpisode;if(known?.work)startPageReader(known.work);else open()}
}

})();
