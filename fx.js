// Quizzy – animácie (konfety, +€, nové otázky)
// jednorazové vynulovanie tabuliek hráčov (24.12.2026)
try{if(!localStorage.getItem('quizzyTabReset1')){localStorage.removeItem('trivio1tab');localStorage.removeItem('kvizzoOnTab');localStorage.setItem('quizzyTabReset1','1')}}catch(e){}
// Šampión: víťaz dostane korunku a sériu výhier (podľa mena, na tomto zariadení)
window.QChamp={
 nm:n=>String(n||'').trim().toLowerCase(),
 get(){try{return JSON.parse(localStorage.getItem('quizzyChamp'))}catch(e){return null}},
 is(n){const c=this.get();return !!(c&&this.nm(c.n)===this.nm(n))},
 crown(n){const c=this.get();return c&&this.nm(c.n)===this.nm(n)?` <span class="crown" title="šampión">👑${c.k>1?'×'+c.k:''}</span>`:''},
 update(rank){ // rank: [{n,s}] zoradené od víťaza
  if(!rank.length)return null;const c=this.get(),top=rank.filter(p=>p.s===rank[0].s);
  if(top.length>1){return null} // remíza: šampión sa nemení
  const w=rank[0].n;let r;
  if(c&&this.nm(c.n)===this.nm(w))r={t:'def',n:w,k:c.k+1};
  else if(c&&rank.some(p=>this.nm(p.n)===this.nm(c.n)))r={t:'dt',n:w,k:1,old:c.n};
  else r={t:'new',n:w,k:1};
  try{localStorage.setItem('quizzyChamp',JSON.stringify({n:w,k:r.k}))}catch(e){}return r},
 msg(r,li){if(!r)return'';const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const n='<b>'+e(r.n)+'</b>',o='<b>'+e(r.old||'')+'</b>';
  const T=[{def:`👑 ${n} obhájil titul šampióna, ${r.k}. výhra za sebou!`,dt:`👑 ${n} zosadil šampióna ${o} a je nový šampión!`,new:`👑 ${n} je nový šampión!`},
   {def:`👑 ${n} obhájil titul šampiona, ${r.k}. výhra v řadě!`,dt:`👑 ${n} sesadil šampiona ${o} a je nový šampion!`,new:`👑 ${n} je nový šampion!`},
   {def:`👑 ${n} defended the champion title, ${r.k} wins in a row!`,dt:`👑 ${n} dethroned champion ${o} and is the new champion!`,new:`👑 ${n} is the new champion!`}];
  return `<p class="champ">${(T[li]||T[0])[r.t]}</p>`}
};
(()=>{
 const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let q='',o='',seen=new Set();
 const txt=e=>(e&&e.textContent||'').trim();
 function burst(t,neg){
  if(red)return;const p=document.createElement('div');p.className='fxp'+(neg?' neg':'');p.textContent=t;document.body.appendChild(p);setTimeout(()=>p.remove(),1300);
  if(neg)return;const C=['#a9d4f5','#cfe7fb','#f2f7fc','#6ee08f','#6aa6dc','#e8566a'];
  for(let i=0;i<40;i++){const c=document.createElement('i');c.className='fxc';const a=Math.random()*6.283,d=90+Math.random()*220;c.style.cssText=`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-60}px;--r:${Math.random()*900}deg;background:${C[i%C.length]}`;document.body.appendChild(c);setTimeout(()=>c.remove(),1200)}
 }
 function scan(root){
  if(!root.querySelectorAll)return;
  const all=(sel)=>[...(root.matches&&root.matches(sel)?[root]:[]),...root.querySelectorAll(sel)];
  all('.qtext').forEach(e=>{const k=txt(e);if(k&&k!==q){q=k;o='';seen=new Set();e.classList.add('fxa')}});
  all('.opts').forEach(e=>{const k=q+'|'+[...e.querySelectorAll('.op')].map(txt).join('|');if(k!==o){o=k;e.querySelectorAll('.op').forEach(b=>b.classList.add('fxa'))}});
  all('.op.g,.op.r').forEach(e=>{const k=(e.classList.contains('g')?'g':'r')+txt(e);if(!seen.has(k)){seen.add(k);e.classList.remove('fxa');e.classList.add('fxn')}});
  all('.fb').forEach(e=>{const k='f'+txt(e);if(seen.has(k))return;seen.add(k);e.classList.add('fxn');
   const m=txt(e).match(/([+−-])\s?(\d+)\s?(€|b\.|pts|bod\w*)?/);if(!m)return;
   const g=e.classList.contains('g');if(g&&m[1]==='+')burst('+'+m[2]+' '+(m[3]||'€'));else if(!g&&m[1]!=='+')burst('−'+m[2]+' '+(m[3]||'€'),true)});
 }
 new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>n.nodeType===1&&scan(n))}).observe(document.documentElement,{childList:true,subtree:true});
})();
/* SPOLOČNÁ TABUĽKA – Firebase Realtime Database (REST), všetky hry odkiaľkoľvek */
/* PRIHLÁSENIE CEZ GOOGLE (Firebase Auth) – načíta sa iba pri prihlásenom hráčovi; token chráni tabuľky partií */
window.QAuth={root:'https://quizzy-6222c-default-rtdb.europe-west1.firebasedatabase.app',
 cfg:{apiKey:'AIzaSyCCKv1DHAEWlyO0Avgr7hlji7-7byCAxhQ',authDomain:'quizzy-6222c.firebaseapp.com',databaseURL:'https://quizzy-6222c-default-rtdb.europe-west1.firebasedatabase.app',projectId:'quizzy-6222c',appId:'1:242739949729:web:9e5e894161a5782b4a00e0'},
 js:src=>new Promise((r,j)=>{const x=document.createElement('script');x.src=src;x.onload=r;x.onerror=j;document.head.append(x)}),
 on(){try{return!!localStorage.getItem('quizzyG')}catch(e){return false}},
 user(){if(this._u)return this._u;this._u=(async()=>{if(!this.on())return null;try{if(!(window.firebase&&firebase.auth)){await this.js('lib/fb-app.js');await this.js('lib/fb-auth.js')}if(!firebase.apps.length)firebase.initializeApp(this.cfg);
  const u=await new Promise(r=>{const t=setTimeout(()=>r(null),10000);const off=firebase.auth().onAuthStateChanged(x=>{clearTimeout(t);off();r(x)})});if(u)try{localStorage.setItem('quizzyUid',u.uid)}catch(e){}return u}catch(e){return null}})();return this._u},
 async tok(){const u=await this.user();return u?u.getIdToken():null}};
/* PARTIE: prihlásený hráč má pod svojím účtom viac partií, každá s vlastnou tabuľkou (/ptab/{uid}/{partia}) */
window.QParty={
 cur(){try{const u=localStorage.getItem('quizzyUid'),id=localStorage.getItem('quizzyParty');return QAuth.on()&&u&&id?{u,id,n:localStorage.getItem('quizzyPartyN')||''}:null}catch(e){return null}},
 set(id,n){try{if(id){localStorage.setItem('quizzyParty',id);localStorage.setItem('quizzyPartyN',n||'')}else{localStorage.removeItem('quizzyParty');localStorage.removeItem('quizzyPartyN')}}catch(e){}},
 async req(path,m,body){const u=await QAuth.user(),k=u&&await u.getIdToken();if(!k)throw Error('auth');const r=await fetch(QAuth.root+'/ptab/'+u.uid+path+'.json?auth='+encodeURIComponent(k),m?{method:m,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)}:{cache:'no-store'});if(!r.ok)throw Error(r.status);return r.json()},
 async list(){const d=await this.req('')||{};return Object.entries(d).map(([id,x])=>({id,n:String(x&&x.n||id),c:+(x&&x.c)||0})).sort((a,b)=>a.c-b.c)},
 async create(n,rows){n=String(n||'').trim().slice(0,30);if(!n)return null;const id=Math.random().toString(36).slice(2,10);await this.req('/'+id,'PUT',{n,c:Date.now(),r:rows||null});this.set(id,n);return id},
 /* jednorazovo: doterajšia verejná tabuľka sa presunie do partie (verejná potom začne odznova) */
 async moved(){const r=await fetch(QTab.db+'/_moved.json',{cache:'no-store'});return r.ok&&!!(await r.json())},
 async importMain(n,drop){const r=await fetch(QTab.db+'.json',{cache:'no-store'});if(!r.ok)throw Error(r.status);const d=await r.json()||{},rows={};
  Object.entries(d).forEach(([k,x])=>{if(!/^[pv_]/.test(k)&&x&&x.n&&!(drop||[]).includes(String(x.n).trim().toLowerCase()))rows[k]=x});const id=await this.create(n,rows);
  await fetch(QTab.db+'/_moved.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:'true'});return id},
 T(l){return l&&l.tName==='Player'?{p:'Party',none:'Public table',nw:'+ New party',ask:'Name of the new party (e.g. Friends):',imp:'Move the current table into my party',impN:'Our party',del:'🗑️ Delete this party',del2:'Really delete the party and its table? Tap again.',err:'It did not work. Check your connection and try again.',info:'Results of games you create go into the selected party. Each party has its own table and only you can see your parties.'}:{p:'Partia',none:'Verejná tabuľka',nw:'+ Nová partia',ask:'Názov novej partie (napr. Kamaráti):',imp:'Preniesť doterajšiu tabuľku do mojej partie',impN:'Naša partia',del:'🗑️ Vymazať túto partiu',del2:'Naozaj vymazať partiu aj s tabuľkou? Ťukni znova.',err:'Nepodarilo sa. Skontroluj internet a skús znova.',info:'Výsledky hier, ktoré vytvoríš, idú do vybranej partie. Každá partia má vlastnú tabuľku a tvoje partie vidíš iba ty.'}},
 /* výber partie do prvku el (online hra, keď je hráč prihlásený) */
 async box(el,l,done){if(!el||!QAuth.on())return;const T=this.T(l),c=this.cur();if(!el.innerHTML)el.innerHTML=`<div class="qp"><div class="qpH">👥 ${T.p}</div><p class="qpI">…</p></div>`;
  try{const ps=await this.list();const sel=c&&ps.some(p=>p.id===c.id)?c.id:'';if(c&&!sel)this.set('');
   const o=x=>String(x).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
   const chip=(id,n,ic)=>`<button type="button" class="qpC${id===sel?' on':''}" data-p="${o(id)}">${ic?ic+' ':''}${o(n)}${id===sel?' <span class="qpK">✓</span>':''}</button>`;
   const lg=sel?'':QTab.grp();el.innerHTML=`<div class="qp"><div class="qpH">👥 ${T.p}</div><div class="qpL">${lg?chip('',T.none,'🌍').replace(' on"','"').replace(' <span class="qpK">✓</span>','').replace('data-p=""','data-p="_pub"')+`<button type="button" class="qpC on" data-p="_lnk">${o(QTab.capT())} <span class="qpK">✓</span></button>`:chip('',T.none,'🌍')}${ps.map(p=>chip(p.id,p.n,'🏆')).join('')}<button type="button" class="qpC qpN" data-p="+">${T.nw}</button></div>`+(sel?`<button type="button" class="qpD" id="qpDel">${T.del}</button>`:'')+`<p class="qpI">${T.info}</p></div>`;
   el.querySelectorAll('.qpC').forEach(bt=>bt.onclick=async()=>{const v=bt.dataset.p;if(v==='_lnk')return;if(v==='_pub'){location.href=location.pathname;return}if(v==='+'){const n=prompt(T.ask);if(n&&n.trim()){try{await this.create(n)}catch(e){alert(T.err)}}}else{const p=ps.find(x=>x.id===v);this.set(p?p.id:'',p?p.n:'')}this.box(el,l,done);done&&done()});
   const dl=el.querySelector('#qpDel');if(dl)dl.onclick=async()=>{if(!dl.dataset.ok){dl.dataset.ok=1;dl.textContent=T.del2;dl.classList.add('sure');return}dl.disabled=true;try{await this.req('/'+sel,'DELETE');this.set('')}catch(e){alert(T.err)}this.box(el,l,done);done&&done()};
  }catch(e){el.innerHTML=`<div class="qp"><p class="qpI">${T.err}</p></div>`}}
};
/* JEDNORAZOVÝ PRESUN doterajšej verejnej tabuľky na tajný odkaz (?presun) */
window.QMove={
 async run(drop){const r=await fetch(QTab.db+'.json',{cache:'no-store'});if(!r.ok)throw Error(r.status);const d=await r.json()||{},rows={};
  Object.entries(d).forEach(([k,x])=>{if(!/^[pv_]/.test(k)&&x&&x.n&&!(drop||[]).includes(String(x.n).trim().toLowerCase()))rows[k]=x});
  const a=new Uint8Array(8);crypto.getRandomValues(a);const code='nasa-'+[...a].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
  const w=await fetch(QAuth.root+'/ltab/'+code+'.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});if(!w.ok)throw Error(w.status);
  const c=await fetch(QAuth.root+'/ltab/'+code+'.json',{cache:'no-store'});if(!c.ok||Object.keys(await c.json()||{}).length!==Object.keys(rows).length)throw Error('verify');
  await fetch(QTab.db+'/_moved.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:'true'});
  try{sessionStorage.setItem('quizzyGrp',code)}catch(e){}QParty.set('');return code},
 ui(){if(!new URLSearchParams(location.search).has('presun'))return;const box=document.createElement('div');box.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99;background:#14202e;color:#fff;border:2px solid #f5c542;border-radius:14px;padding:16px;max-width:92vw;width:420px;text-align:center;font:15px system-ui;box-shadow:0 10px 40px #0008';
  box.innerHTML='<b>Presun vašej tabuľky na tajný odkaz</b><p style="margin:8px 0;opacity:.85">Doterajšie výsledky (okrem Rudyho) sa presunú do tabuľky, ktorú uvidí iba ten, kto má tajný odkaz.</p><button id="qmGo" style="padding:10px 16px;border-radius:10px;border:0;background:#f5c542;font-weight:700">Presunúť</button>';document.body.append(box);
  QParty.moved().then(m=>{if(!m)return;let g=QTab.grp();try{g=g||localStorage.getItem('quizzyGrp')||''}catch(e){}box.innerHTML='<b>Tabuľka už bola presunutá ✓</b><p style="margin:8px 0">Váš tajný odkaz platí stále rovnaký. '+(g?'Tento prehliadač ho má uložený:</p><input readonly value="'+location.origin+location.pathname+'?tabulka='+g+'" style="width:100%;padding:8px;border-radius:8px;border:0;font-size:14px" onclick="this.select()">':'Nájdeš ho v správe, ktorú si si uložil.</p>')}).catch(()=>{});
  box.querySelector('#qmGo').onclick=async e=>{e.target.disabled=true;try{const c=await this.run(['rudy']),u=location.origin+location.pathname+'?tabulka='+c;
   box.innerHTML=`<b>Hotovo ✓</b><p style="margin:8px 0">Toto je váš tajný odkaz. Pošli ho Ike a Mautinkovi a ulož si ho:</p><input id="qmU" readonly value="${u}" style="width:100%;padding:8px;border-radius:8px;border:0;font-size:14px"><p style="margin:10px 0 0"><button id="qmC" style="padding:10px 16px;border-radius:10px;border:0;background:#f5c542;font-weight:700">Kopírovať</button> <a href="${u}" style="color:#9cf;margin-left:10px">Otvoriť hru</a></p>`;
   box.querySelector('#qmC').onclick=()=>{const i=box.querySelector('#qmU');i.select();try{navigator.clipboard.writeText(i.value)}catch(x){document.execCommand('copy')}}}catch(x){box.innerHTML='<b>Nepodarilo sa.</b><p>Skontroluj, či si prepísal pravidlá vo Firebase, a skús znova.</p>'}}}
};
/* NOVÁ TAJNÁ TABUĽKA (?nova): vytvorí tajný kód, skopíruje vybraných hráčov z verejnej tabuľky a zamkne ju na nich */
window.QNew={ui(){if(!new URLSearchParams(location.search).has('nova'))return;const box=document.createElement('div');box.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99;background:#14202e;color:#fff;border:2px solid #f5c542;border-radius:14px;padding:16px;max-width:92vw;width:420px;text-align:center;font:15px system-ui;box-shadow:0 10px 40px #0008';
  box.innerHTML='<b>Nová tajná tabuľka</b><p style="margin:8px 0;opacity:.85">Hráči (oddeľ čiarkou). Ich doterajšie výsledky sa skopírujú z verejnej tabuľky a nikto iný sa do tabuľky nezapíše.</p><input id="qnN" value="Mautinko, Ika, Bratranec" style="width:100%;padding:8px;border-radius:8px;border:0;font-size:15px"><p style="margin:10px 0 0"><button id="qnGo" style="padding:10px 16px;border-radius:10px;border:0;background:#f5c542;font-weight:700">Vytvoriť tajný odkaz</button></p>';document.body.append(box);
  box.querySelector('#qnGo').onclick=async e=>{const names=box.querySelector('#qnN').value.split(',').map(s=>s.trim()).filter(Boolean);if(!names.length)return;e.target.disabled=true;
   try{const a=new Uint8Array(8);crypto.getRandomValues(a);const c='nasa-'+[...a].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');
    history.replaceState(null,'','?tabulka='+c);QTab.grp();const{rows}=await QTab.pubRows(),have=new Set(rows.map(([k,x])=>String(x.n).trim().toLowerCase()));
    await QTab.importPub(names);await QTab.setLock(true);const miss=names.filter(n=>!have.has(n.toLowerCase())),u=location.origin+location.pathname+'?tabulka='+c;
    box.innerHTML=`<b>Hotovo ✓</b><p style="margin:8px 0">Toto je váš nový tajný odkaz. Ulož si ho a pošli ho iba vašej partii:</p><input id="qnU" readonly value="${u}" style="width:100%;padding:8px;border-radius:8px;border:0;font-size:14px">`+(miss.length?`<p style="margin:8px 0;color:#ffb4b4">Vo verejnej tabuľke sa nenašli: ${miss.map(n=>n.replace(/[&<>"]/g,'')).join(', ')}. Tabuľka je zamknutá, takže sa nezapíšu. Zámok sa dá zrušiť v Tabuľke hráčov.</p>`:'')+`<p style="margin:10px 0 0"><button id="qnC" style="padding:10px 16px;border-radius:10px;border:0;background:#f5c542;font-weight:700">Kopírovať</button> <a href="${u}" style="color:#9cf;margin-left:10px">Otvoriť hru</a></p>`;
    box.querySelector('#qnC').onclick=()=>{const i=box.querySelector('#qnU');i.select();try{navigator.clipboard.writeText(i.value)}catch(x){document.execCommand('copy')}}}catch(x){box.innerHTML='<b>Nepodarilo sa.</b><p>Skontroluj internet a skús znova.</p>'}}}};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',()=>{QMove.ui();QNew.ui()}):setTimeout(()=>{QMove.ui();QNew.ui()},0);
window.QTab={
 db:'https://quizzy-6222c-default-rtdb.europe-west1.firebasedatabase.app/tab',
 key:n=>String(n||'').trim().toLowerCase().replace(/[.#$\[\]\/\x00-\x1f\x7f]/g,'_').slice(0,40)||'_',
 Q:'quizzyTabQ',
 /* vlastná tabuľka partie: odkaz ?tabulka=nazov (platí v tejto karte; prehliadač si ho pamätá len pre pozvánky ?k=; bežný odkaz = verejná tabuľka), ?tabulka= vráti hlavnú tabuľku */
 grp(){try{const u=new URLSearchParams(location.search),ss=sessionStorage,ls=localStorage;if(u.has('tabulka')){const g=this.key(u.get('tabulka')).replace(/~/g,'_');if(g&&g!=='_'&&g!=='hlavna'){ss.setItem('quizzyGrp',g);ls.setItem('quizzyGrp',g)}else{ss.removeItem('quizzyGrp');ls.removeItem('quizzyGrp')}}else if(u.has('k')&&ls.getItem('quizzyGrp'))ss.setItem('quizzyGrp',ls.getItem('quizzyGrp'));else ss.removeItem('quizzyGrp');return ss.getItem('quizzyGrp')||''}catch(e){return''}},
 pre(g){return g?'p~'+g+'~':''},
 /* kam idú výsledky: partia prihláseného hráča (chránená), partia z odkazu, alebo verejná tabuľka */
 tgt(){const p=QParty.cur();if(p)return{u:p.u,p:p.id};const g=this.grp();return g?{g}:{}},
 async url(t){if(t.u){const k=await QAuth.tok();if(!k)throw Error('auth');return{b:QAuth.root+'/ptab/'+t.u+'/'+t.p+'/r',a:'?auth='+encodeURIComponent(k)}}return t.g?{b:QAuth.root+'/ltab/'+t.g,a:''}:{b:this.db,a:''}},
 async get(){const t=this.tgt(),U=await this.url(t);const r=await fetch(U.b+'.json'+U.a,{cache:'no-store'});if(!r.ok)throw Error(r.status);const d=await r.json()||{};const pf=t.u||t.g?'':d._moved?'v~':'';
  const ent=Object.entries(d).filter(([k])=>t.u||t.g?1:pf?k.startsWith(pf):!/^[pv]~/.test(k)).map(e=>e[1]).filter(x=>x&&x.n&&+x.games>0);this._lock=d._lock===true;this._hid=[...new Set(ent.filter(x=>x.x).map(x=>String(x.n).trim().toLowerCase()))];
  return ent.filter(x=>!x.x).map(x=>({n:String(x.n),best:+x.best||0,wins:+x.wins||0,total:+x.total||0,games:+x.games||0})).reduce((m,r)=>{const k=r.n.trim().toLowerCase(),o=m.find(x=>x.n.trim().toLowerCase()===k);if(o){o.best=Math.max(o.best,r.best);o.wins+=r.wins;o.total+=r.total;o.games+=r.games}else m.push(r);return m},[]).sort((a,b)=>b.wins-a.wins||b.total-a.total||b.best-a.best)},
 async send(g){const t=g.t||(g.g?{g:g.g}:{}),U=await this.url(t);const r0=await fetch(U.b+'.json'+U.a,{cache:'no-store'});if(!r0.ok)throw Error(r0.status);const cur=await r0.json()||{};
  const inc=v=>({'.sv':{increment:v}}),u={};
  const pf=t.u||t.g?'':cur._moved?'v~':'';const hid=new Set(Object.values(cur).filter(x=>x&&x.x&&x.n).map(x=>String(x.n).trim().toLowerCase()));const lock=(t.u||t.g)&&cur._lock===true,mem=new Set(Object.values(cur).filter(x=>x&&x.n&&!x.x).map(x=>String(x.n).trim().toLowerCase()));g.pl.forEach(p=>{const pn=String(p.n).trim().toLowerCase();if((t.u||t.g)&&hid.has(pn))return;if(lock&&!mem.has(pn))return;const k=pf+(p.k?this.key(p.k):this.key(p.n)),c=cur[k];u[k+'/n']=String(p.n).trim().slice(0,30);u[k+'/games']=inc(1);u[k+'/total']=inc(p.s|0);if(p.w)u[k+'/wins']=inc(1);
   if(!c||c.best==null||(p.s|0)>c.best)u[k+'/best']=p.s|0});
  if(!Object.keys(u).length)return;const r=await fetch(U.b+'.json'+U.a,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)});if(!r.ok)throw Error(r.status)},
 /* skrytie hráča v tabuľke partie: riadky ostávajú v databáze s x:true, ďalšie výsledky s týmto menom sa nezapisujú */
 async hide(n,on){const t=this.tgt();if(!t.u&&!t.g)return;const U=await this.url(t);const r0=await fetch(U.b+'.json'+U.a,{cache:'no-store'});if(!r0.ok)throw Error(r0.status);const cur=await r0.json()||{},nm=String(n).trim().toLowerCase(),u={};
  Object.entries(cur).forEach(([k,x])=>{if(x&&x.n&&String(x.n).trim().toLowerCase()===nm)u[k+'/x']=on?true:null});if(!Object.keys(u).length)return;const r=await fetch(U.b+'.json'+U.a,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)});if(!r.ok)throw Error(r.status)},
 async setLock(on){const t=this.tgt();if(!t.u&&!t.g)return;const U=await this.url(t);const r=await fetch(U.b+'.json'+U.a,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({_lock:on?true:null})});if(!r.ok)throw Error(r.status)},
 async pubRows(){const r=await fetch(this.db+'.json',{cache:'no-store'});if(!r.ok)throw Error(r.status);const d=await r.json()||{},pf=d._moved?'v~':'';return{pf,rows:Object.entries(d).filter(([k,x])=>x&&x.n&&+x.games>0&&(pf?k.startsWith(pf):!/^[pv]~/.test(k)))}},
 /* skopíruje vybraných hráčov (podľa mena) z verejnej tabuľky do tabuľky partie; verejná ostáva bez zmeny, kľúče riadkov ostávajú rovnaké */
 async importPub(names){const t=this.tgt();if(!t.u&&!t.g)return;const set=new Set(names.map(n=>String(n).trim().toLowerCase())),{pf,rows}=await this.pubRows(),U=await this.url(t);
  const r0=await fetch(U.b+'.json'+U.a,{cache:'no-store'});if(!r0.ok)throw Error(r0.status);const cur=await r0.json()||{},u={};
  rows.forEach(([k,x])=>{const nk=k.slice(pf.length);if(!set.has(String(x.n).trim().toLowerCase())||cur[nk])return;u[nk]={n:String(x.n).slice(0,30),games:+x.games||0,total:+x.total||0,wins:+x.wins||0,best:+x.best||0}});
  if(!Object.keys(u).length)return;const r=await fetch(U.b+'.json'+U.a,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)});if(!r.ok)throw Error(r.status)},
 impBtn(el,l,again){const t=this.tgt();if(!el||(!t.u&&!t.g))return;const en=l.tName==='Player';const b=document.createElement('button');b.type='button';b.className='qpD';b.style.cssText='display:block;margin:10px auto 4px;font-size:13px';b.textContent=en?'📥 Add players from the public table':'📥 Pridať hráčov z verejnej tabuľky';
  b.onclick=async()=>{b.disabled=true;try{const{rows}=await this.pubRows();const nm=[...new Map(rows.map(([k,x])=>[String(x.n).trim().toLowerCase(),String(x.n).trim()])).values()].sort((a,c)=>a.localeCompare(c));
   const box=document.createElement('div');box.style.cssText='margin:8px 0;padding:10px;border:1px solid var(--line,#345);border-radius:12px;text-align:left';const e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
   box.innerHTML=`<p class="small" style="margin:0 0 8px">${en?'Pick players. Their results will be copied here:':'Vyber hráčov. Ich výsledky sa sem skopírujú:'}</p>`+nm.map(n=>`<label style="display:inline-flex;align-items:center;gap:6px;margin:4px 10px 4px 0;font-weight:700"><input type="checkbox" value="${e(n)}"> ${e(n)}</label>`).join('')+`<button type="button" class="btn" style="margin-top:10px;width:100%">${en?'Copy selected':'Skopírovať vybraných'}</button>`;
   b.replaceWith(box);box.querySelector('button').onclick=async ev=>{const sel=[...box.querySelectorAll('input:checked')].map(x=>x.value);if(!sel.length)return;ev.target.disabled=true;try{await this.importPub(sel);again&&again()}catch(er){ev.target.textContent=l.tErr||'Error'}}}catch(er){b.textContent=l.tErr||'Error'}};el.appendChild(b)},
 hideBtns(el,l,again){const t=this.tgt();if(el){const vv=document.createElement('div');vv.style.cssText='text-align:center;font-size:10px;opacity:.45;margin:4px 0';vv.textContent='verzia 113 · '+(t.u?'partia (účet)':t.g?'partia (odkaz)':'verejná tabuľka');el.appendChild(vv)}if(!el||(!t.u&&!t.g))return;const tb=el.querySelector('table.tab');if(tb){tb.querySelectorAll('tbody tr').forEach(tr=>{const nm=tr.querySelector('.nm'),name=nm.textContent;const b=document.createElement('button');b.type='button';b.className='qpX';b.textContent='✕';b.title=l.tHide||'Skryť hráča';b.style.cssText='background:rgba(255,255,255,.12);border:0;border-radius:8px;color:inherit;opacity:.8;font-size:13px;padding:3px 7px;margin-right:8px;cursor:pointer;vertical-align:middle';
   b.onclick=async()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent=l.tHide2||'Skryť?';b.style.opacity=1;b.style.color='#ff8a8a';return}b.disabled=true;try{await this.hide(name,true);again&&again()}catch(e){b.textContent='!'}};nm.prepend(b)})}
  if(tb){const lk=document.createElement('button');lk.type='button';lk.className='qpD';lk.style.cssText='display:block;margin:10px auto 4px;font-size:13px';lk.textContent=this._lock?(l.tLockOn||'🔒 Zapisujú sa iba hráči z tabuľky (zrušiť)'):(l.tLock||'🔒 Zapisovať iba hráčov z tabuľky');lk.onclick=async()=>{lk.disabled=true;try{await this.setLock(!this._lock);again&&again()}catch(e){lk.textContent=l.tErr||'Error'}};el.appendChild(lk)}
  this.impBtn(el,l,again);
  const hid=this._hid||[];if(hid.length){const b=document.createElement('button');b.type='button';b.className='qpD';b.style.cssText='display:block;margin:6px auto 4px;font-size:13px;opacity:.8';b.textContent=(l.tShow||'Obnoviť skrytých hráčov')+' ('+hid.length+')';b.onclick=async()=>{b.disabled=true;try{for(const n of hid)await this.hide(n,false);again&&again()}catch(e){b.textContent=l.tErr||'Error'}};el.appendChild(b)}},
 /* vymazanie skóre: iba v tabuľke partie (nie vo verejnej) */
 async clear(){const t=this.tgt();if(!t.u&&!t.g)return;const U=await this.url(t);const r=await fetch(U.b+'.json'+U.a,{method:'DELETE'});if(!r.ok)throw Error(r.status)},
 clrBtn(el,l,again){const t=this.tgt();if(!el||(!t.u&&!t.g)||(t.g&&t.g.startsWith('nasa-')))return;const b=document.createElement('button');b.type='button';b.className='qpD';b.style.display='block';b.style.margin='4px auto 12px';b.textContent='🗑️ '+(l.tClr||'Vymazať tabuľku');
  b.onclick=async()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent=l.tClr2||'Naozaj vymazať? Ťukni znova';b.classList.add('sure');return}b.disabled=true;try{await this.clear();again&&again()}catch(e){b.textContent=l.tErr||'Error'}};el.after(b)},
 qGet(){try{return JSON.parse(localStorage.getItem(this.Q))||[]}catch(e){return[]}},
 qSet(a){try{a.length?localStorage.setItem(this.Q,JSON.stringify(a.slice(-30))):localStorage.removeItem(this.Q)}catch(e){}},
 /* pl:[{n,s}], party = hra aspoň 2 hráčov; výhra = najvyššie skóre */
 add(pl,party,id){if(!pl||!pl.length)return;const top=Math.max(...pl.map(p=>p.s|0));
  let sent=[];try{sent=JSON.parse(localStorage.getItem('quizzyTabSent'))||[]}catch(e){}const q=this.qGet();if(id&&(q.some(x=>x.id===id)||sent.includes(id)))return;if(id)try{localStorage.setItem('quizzyTabSent',JSON.stringify(sent.concat(id).slice(-50)))}catch(e){}q.push({id:id||Date.now(),t:this.tgt(),pl:pl.map(p=>({n:p.n,k:p.k||'',s:p.s|0,w:party&&(p.s|0)===top}))});this.qSet(q);return this.flush()},
 async flush(){if(this._f)return this._f;this._f=(async()=>{let q=this.qGet();while(q.length){try{await this.send(q[0])}catch(e){break}q=this.qGet().filter(x=>x.id!==q[0].id);this.qSet(q)}})();try{await this._f}finally{this._f=null}},
 infoT(l){const t=this.tgt();if(!t.u&&!t.g)return l.tInfo;return l.tName==='Player'?'Your party table. Games created by someone from the party are recorded here.':l.tName==='Hráč'&&l.tTotal==='Celkem'?'Tabulka vaší party. Zapisují se sem hry, které vytvoří někdo z party.':'Tabuľka vašej partie. Zapisujú sa sem hry, ktoré vytvorí niekto z partie.'},
 capT(){const p=QParty.cur(),t=this.tgt();if(p)return'🏆 '+p.n;if(!t.g)return'';const m=t.g.match(/^(.+)-[a-z0-9]{8}$/),n=m?m[1]:t.g;return'🏆 '+(n==='nasa'?'Naša partia':n.charAt(0).toUpperCase()+n.slice(1).replace(/[-_]/g,' '))},
 html(rows,l,cols,capO){const c=cols||['best','wins','total','games'];const th={best:l.tBest,wins:l.tWins,total:l.tTotal,games:l.tGames};const e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const td=(r,k)=>k==='wins'?`<td><b>${r.wins}</b></td>`:k==='total'?`<td class="${r.total<0?'neg':''}">${r.total} €</td>`:k==='best'?`<td>${r.best} €</td>`:`<td>${r.games}</td>`;
  const ct=capO!=null?capO:this.capT(),cap=ct?`<div class="tabg">${e(ct)}</div>`:'';
  return cap+`<div class="tabw"><table class="tab"><thead><tr><th>#</th><th>${l.tName}</th>${c.map(k=>`<th>${th[k]}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,100).map((r,i)=>`<tr${i===0?' class="top"':''}><td>${i===0?'👑':i+1}</td><td class="nm">${e(r.n)}</td>${c.map(k=>td(r,k)).join('')}</tr>`).join('')}</tbody></table></div>`}
};
try{localStorage.removeItem('kvizzoOnTab');localStorage.removeItem('trivio1tab')}catch(e){}
QTab.grp();if(QAuth.on())QAuth.user();setTimeout(()=>QTab.flush(),1500);
/* PAMÄŤ ODOHRANÝCH OTÁZOK A TÉM NA SERVERI (Firebase /seen/{hráč}) – rovnaká v každom prehliadači pri prihlásení cez Google */
window.QSeen={db:'https://quizzy-6222c-default-rtdb.europe-west1.firebasedatabase.app/seen',K:['trivio1seen','kvizzoOnSeen'],srv:null,
 id(){let i=localStorage.getItem('kvizzoOid');if(!i){i=Math.random().toString(36).slice(2,10);try{localStorage.setItem('kvizzoOid',i)}catch(e){}}return i},
 loc(){const o={q:[],c:[]};this.K.forEach(k=>{try{const x=JSON.parse(localStorage.getItem(k));if(x){o.q.push(...(x.q||[]));o.c.push(...(x.c||[]))}}catch(e){}});return o},
 mg(a,b){const s=new Set(b),r=a.filter(x=>!s.has(x));return r.concat(b)}, /* starší zo servera + novší lokálne, bez duplicít */
 async pull(){try{const r=await fetch(this.db+'/'+QTab.key(this.id())+'.json',{cache:'no-store'});if(!r.ok)return;const d=await r.json()||{};this.srv={q:Array.isArray(d.q)?d.q.map(String):[],c:Array.isArray(d.c)?d.c.map(String):[]};
  const l=this.loc(),o={q:this.mg(this.srv.q,l.q).slice(-5000),c:this.mg(this.srv.c,l.c).slice(-60)},j=JSON.stringify(o);this.K.forEach(k=>{try{localStorage.setItem(k,j)}catch(e){}})}catch(e){}},
 push(j){clearTimeout(this._t);this._t=setTimeout(async()=>{try{await this.ready;const o=JSON.parse(j);const q=this.mg(this.srv?this.srv.q:[],o.q||[]).slice(-5000),c=this.mg(this.srv?this.srv.c:[],o.c||[]).slice(-60);
  const r=await fetch(this.db+'/'+QTab.key(this.id())+'.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,c,t:Date.now()})});if(r.ok)this.srv={q,c}}catch(e){}},400)}
};
QSeen.ready=QSeen.pull();
