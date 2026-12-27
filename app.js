'use strict';
const KEY='cockpit2027_v1',P=/test/i.test(location.pathname)?'test:':'',YR=2027;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const today=()=>ymd(new Date()),add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),num=v=>+v||0;
const eur=n=>(Math.round(n*100)/100).toLocaleString('fr-FR')+' €';
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],JOURS=['lun','mar','mer','jeu','ven','sam','dim'];
const fr=s=>{const d=pd(s);return d.getDate()+' '+MOIS[d.getMonth()].slice(0,4)+'.'};
const tm=h=>{const[a,b]=(h||'0:0').split(':').map(Number);return a*60+(b||0)},hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.round(m%60)).padStart(2,'0');
const CATS={Études:'var(--teal)',Stage:'var(--brick)',Sport:'#e08a2c',Perso:'#9b7fd1',RDV:'#c9a21a',Projet:'#3f9d7a'};
const PT=['Cours','Stage','Partiels','Vacances','Autre'];
/* ---------- données & persistance durable ---------- */
const DEF=()=>({v:1,name:'Naw',theme:'rose',set:{sleep:8,water:1.5,steps:8000},
 missions:[['Boire mon objectif d’eau',15],['Dormir au moins 7 h',30],['Bloc d’étude / révisions',30],['Sport ou marche',30],['Lire 1 article scientifique',20],['Skincare matin / soir',10],['Mettre à jour mon cockpit (5 min)',10]].map(([t,xp])=>({id:uid(),t,xp})),
 goals:[['Major de promo — valider mes semestres','Études',0,100,'%'],['Articles scientifiques lus','Science',0,52,'art.'],['Séances de sport','Corps',0,120,'séances'],['Épargne 2027 (à ajuster)','Budget',0,1000,'€']].map(([t,cat,cur,target,unit])=>({id:uid(),t,cat,cur,target,unit})),
 events:[],periods:[],dreams:[],notes:[],money:[],days:{}});
let D;try{D=JSON.parse(localStorage.getItem(P+KEY))||{}}catch(e){D={}}
if(!D.v)D=DEF();{const f=DEF();for(const k in f)if(D[k]==null)D[k]=f[k];D.set={...f.set,...D.set}}
function idbO(cb){try{const r=indexedDB.open('cockpit2027',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>cb(r.result);r.onerror=()=>cb(null)}catch(e){cb(null)}}
const idbSet=v=>idbO(db=>{if(db)try{db.transaction('s','readwrite').objectStore('s').put(v,P+'D')}catch(e){}});
const idbGet=cb=>idbO(db=>{if(!db)return cb();try{const g=db.transaction('s').objectStore('s').get(P+'D');g.onsuccess=()=>cb(g.result);g.onerror=()=>cb()}catch(e){cb()}});
function save(){D._saved=Date.now();const s=JSON.stringify(D);try{localStorage.setItem(P+KEY,s)}catch(e){toast('⚠️ Stockage plein : exporte tes données')}idbSet(s)}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
/* ---------- calculs ---------- */
const dg=d=>D.days[d]||{m:{}},dw=d=>D.days[d]||(D.days[d]={m:{}});
const xpDay=d=>Object.values(dg(d).m).reduce((a,b)=>a+b,0);
function stats(){let xp=0;for(const d in D.days)xp+=xpDay(d);let st=0,c=today();if(!Object.keys(dg(c).m).length)c=add(c,-1);while(Object.keys(dg(c).m).length){st++;c=add(c,-1)}return{xp,lvl:Math.floor(xp/200)+1,into:xp%200,streak:st}}
function health(d){const x=dg(d),s=D.set,p=[];if(x.sleep)p.push(Math.min(1,x.sleep/s.sleep));if(x.water)p.push(Math.min(1,x.water/s.water));if(x.steps)p.push(Math.min(1,x.steps/s.steps));if(x.sport)p.push(x.sport!=='Aucun'?1:0);return p.length?Math.round(p.reduce((a,b)=>a+b)/p.length*100):null}
function yearPct(){const n=new Date(),a=new Date(YR,0,1),b=new Date(YR+1,0,1);if(n<a)return{p:0,t:'J-'+Math.ceil((a-n)/864e5)+' avant '+YR};if(n>=b)return{p:100,t:YR+' terminée'};return{p:Math.round((n-a)/(b-a)*100),t:'Jour '+(Math.floor((n-a)/864e5)+1)+' / 365'}}
function ring(p,sz=64,txt){p=Math.max(0,Math.min(1,p));const r=sz/2-6,C=2*Math.PI*r;return`<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--paper-line)" stroke-width="6"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--teal)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 ${sz/2} ${sz/2})"/><text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" font-size="${sz/4.2}" font-weight="700" fill="currentColor">${txt??Math.round(p*100)+'%'}</text></svg>`}
function arch(p){const h=p==null?0:p;return`<svg class="arch" width="150" height="190" viewBox="0 0 150 190"><defs><clipPath id="ac"><path d="M15 185V70a60 60 0 0 1 120 0v115z"/></clipPath></defs><path d="M15 185V70a60 60 0 0 1 120 0v115z" fill="var(--bg)" stroke="var(--paper-line)" stroke-width="2"/><rect x="0" y="${185-h*1.7}" width="150" height="${h*1.7}" fill="var(--teal)" opacity=".35" clip-path="url(#ac)"/><text x="75" y="105" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="38" fill="var(--ink)">${p==null?'—':p+'%'}</text><text x="75" y="128" text-anchor="middle" font-size="11" fill="var(--ink-soft)">score santé</text></svg>`}
/* ---------- formulaire modal générique ---------- */
function form(title,fields,v,onOk,onDel){const o=document.createElement('div');o.className='ov';
 o.innerHTML=`<div class="md"><h3>${esc(title)}</h3>${fields.map(([k,l,t,opt])=>`<label>${l}</label>`+(t=='a'?`<textarea name="${k}">${esc(v[k])}</textarea>`:t=='s'?`<select name="${k}">${opt.map(x=>`<option${x==v[k]?' selected':''}>${esc(x)}</option>`).join('')}</select>`:`<input name="${k}" type="${t=='d'?'date':t=='n'?'number':t=='h'?'time':'text'}" step="any" value="${esc(v[k])}">`)).join('')}<div class="row"><button class="btn pri" data-ok>Enregistrer</button>${onDel?'<button class="btn ghost" data-del>Supprimer</button>':''}<span class="sp"></span><button class="btn ghost" data-no>Annuler</button></div></div>`;
 o.onclick=e=>{if(e.target===o||e.target.dataset.no!=null)o.remove();else if(e.target.dataset.ok!=null){const r={};fields.forEach(([k,,t])=>{const x=$(`[name=${k}]`,o).value;r[k]=t=='n'?(x===''?0:+x):x});onOk(r);o.remove();save();render()}else if(e.target.dataset.del!=null&&confirm('Supprimer ?')){onDel();o.remove();save();render()}};
 document.body.appendChild(o);const f=$('input,textarea',o);if(f&&!f.value)f.focus()}
const FS={
 goals:[['t','Objectif','t'],['cat','Catégorie','s',['Études','Science','Corps','Budget','Perso','Carrière']],['cur','Avancement actuel','n'],['target','Cible','n'],['unit','Unité','t']],
 events:[['t','Titre','t'],['d','Date','d'],['s','Début','h'],['e','Fin','h'],['cat','Catégorie','s',Object.keys(CATS)],['note','Note','a']],
 periods:[['t','Intitulé','t'],['type','Type','s',PT],['from','Du','d'],['to','Au','d']],
 dreams:[['t','Rêve / projet','t'],['cost','Budget (€)','n'],['st','Statut','s',['Rêve','En cours','Réalisé']],['why','Pourquoi c’est important','a']],
 notes:[['t','Titre','t'],['d','Date','d'],['x','Note','a']],
 money:[['d','Date','d'],['type','Type','s',['Revenu','Dépense','Épargne','Investissement']],['mt','Montant (€)','n'],['cat','Catégorie','t'],['t','Libellé','t']],
 missions:[['t','Mission quotidienne','t'],['xp','XP','n']]};
const NEW={goals:()=>({cat:'Études',cur:0,target:100,unit:''}),events:()=>({d:today(),s:'09:00',e:'10:00',cat:'Études'}),periods:()=>({type:'Cours',from:today(),to:today()}),dreams:()=>({st:'Rêve',cost:0}),notes:()=>({d:today()}),money:()=>({d:today(),type:'Dépense'}),missions:()=>({xp:10})};
function edit(k,id,pre){const L=D[k],it=id?L.find(x=>x.id==id):null,v=it||{...NEW[k](),...pre};
 form((it?'Modifier':'Ajouter')+' — '+({goals:'objectif',events:'événement',periods:'période',dreams:'rêve',notes:'note',money:'mouvement',missions:'mission'})[k],FS[k],v,r=>{if(it)Object.assign(it,r);else L.unshift({id:uid(),...v,...r})},it?()=>{D[k]=L.filter(x=>x.id!=id)}:null)}
/* ---------- état d'affichage ---------- */
const TABS=[['cockpit','Cockpit'],['objectifs','Objectifs'],['semaine','Semaine'],['annee','Année'],['corps','Corps'],['budget','Budget'],['reves','Rêves'],['notes','Notes'],['reglages','Réglages']];
let view=location.hash.slice(1)||'cockpit';if(!TABS.some(t=>t[0]==view))view='cockpit';
const mon=s=>{const d=pd(s);return add(s,-((d.getDay()+6)%7))};
let wk=mon(today()),bm=today().slice(0,7),cd=today(),q='';
/* ---------- vues ---------- */
function life(){try{const L=JSON.parse(localStorage.getItem(P+'majorpromo_v3')||'null');if(!L)return null;const f=L.finance||[],sm=t=>f.filter(x=>x.type==t).reduce((a,x)=>a+num(x.mt),0);return{solde:sm('Revenu')+sm('Épargne')+sm('Investissement')-sm('Dépense')-sm('Formation/compétences'),preuves:(L.passerelle||[]).length,stages:(L.stages||[]).length}}catch(e){return null}}
function vCockpit(){const st=stats(),y=yearPct(),t=today(),x=dg(t),done=D.missions.filter(m=>x.m[m.id]).length,h=health(t),lf=life();
 const old=!D._exp||Date.now()-D._exp>6048e5;
 const evs=D.events.filter(e=>e.d>=t).sort((a,b)=>(a.d+a.s).localeCompare(b.d+b.s)).slice(0,4);
 return`${old?'<div class="warn">⚠️ Pas de sauvegarde depuis plus de 7 jours. <button class="btn" data-a="export">📤 Exporter</button></div>':''}
 <div class="row" style="margin-bottom:10px"><div><div class="m">${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div><h1 class="serif" style="font-size:30px">Bonjour, ${esc(D.name)}</h1></div><span class="sp"></span>
 <div class="card" style="padding:8px 12px"><b>🔥 ${st.streak} j</b> <span class="m">· niv. ${st.lvl} · ${st.into}/200 XP</span><div class="bar"><b style="width:${st.into/2}%"></b></div></div></div>
 <div class="grid c3">
 <div class="card pk"><div class="row"><span class="m">Année ${YR}</span><span class="sp"></span><span class="m">${y.t}</span></div>${arch(h)}<div class="bar" style="margin-top:6px"><b style="width:${y.p}%"></b></div><div class="m" style="text-align:center">${y.p}% de l’année écoulée</div><div style="text-align:center;margin-top:8px"><a class="chip" data-a="tab" data-v="corps">Saisir mon corps</a></div></div>
 <div class="card"><div class="row"><h2>Missions du jour</h2><span class="sp"></span><span class="xp">${done}/${D.missions.length} · +${xpDay(t)} XP</span></div>
 ${D.missions.map(m=>`<div class="ms${x.m[m.id]?' ok':''}" data-a="miss" data-id="${m.id}"><i>${x.m[m.id]?'✓':''}</i><span class="sp">${esc(m.t)}</span><span class="xp">+${m.xp} XP</span></div>`).join('')||'<p class="m">Ajoute tes missions dans Réglages.</p>'}</div>
 <div class="grid"><div class="card yl"><div class="row"><h2>Objectifs ${YR}</h2><span class="sp"></span><a class="chip" data-a="tab" data-v="objectifs">Tout voir</a></div><div class="rings">${D.goals.slice(0,4).map(g=>`<div class="rg" data-a="edit" data-k="goals" data-id="${g.id}">${ring(num(g.cur)/(num(g.target)||1))}<div>${esc(g.t.slice(0,22))}</div></div>`).join('')||'<span class="m">Aucun objectif.</span>'}</div></div>
 <div class="card"><div class="row"><h2>Liste de rêves</h2><span class="sp"></span><a class="chip" data-a="tab" data-v="reves">Voir</a></div><div class="dr" style="grid-template-columns:repeat(3,1fr)">${D.dreams.slice(0,3).map(d=>`<div class="dream${d.st=='Réalisé'?' done':''}" data-a="edit" data-k="dreams" data-id="${d.id}"><div class="im" style="${d.img?`background-image:url(${d.img})`:''}">${d.img?'':'✨'}</div><div class="t">${esc(d.t)}</div></div>`).join('')||'<span class="m">Ajoute un premier rêve.</span>'}</div></div></div></div>
 <div class="grid c2" style="margin-top:12px"><div class="card dk"><h2>${MOIS[+bm.slice(5)-1]} · budget</h2>${budSum(bm,1)}</div>
 <div class="card"><h2>Prochains événements</h2>${evs.map(e=>`<div class="ms" data-a="edit" data-k="events" data-id="${e.id}"><span class="sp"><b>${esc(e.t)}</b><div class="m">${fr(e.d)} · ${e.s}–${e.e}</div></span><span class="xp" style="background:${CATS[e.cat]};color:#fff">${e.cat}</span></div>`).join('')||'<p class="m">Rien de prévu. <a class="chip" data-a="new" data-k="events">+ Événement</a></p>'}
 ${lf?`<div class="m" style="margin-top:8px">🎯 LIFE-PROJECT : capital ${eur(lf.solde)} · ${lf.preuves} preuve(s) passerelle · ${lf.stages} stage(s)</div>`:''}</div></div>`}
function vObjectifs(){return`<div class="row"><h2>Objectifs ${YR}</h2><span class="sp"></span><button class="btn pri" data-a="new" data-k="goals">+ Objectif</button></div><div class="grid c2" style="margin-top:10px">${D.goals.map(g=>{const p=num(g.cur)/(num(g.target)||1);return`<div class="card"><div class="row">${ring(p,70)}<div class="sp"><b>${esc(g.t)}</b><div class="m">${esc(g.cat)} · ${num(g.cur)} / ${num(g.target)} ${esc(g.unit)}</div></div></div><div class="row" style="margin-top:8px"><button class="chip" data-a="gp" data-id="${g.id}" data-n="-1">−1</button><button class="chip" data-a="gp" data-id="${g.id}" data-n="1">+1</button><button class="chip" data-a="gp" data-id="${g.id}" data-n="10">+10</button><span class="sp"></span><button class="chip" data-a="edit" data-k="goals" data-id="${g.id}">✎</button></div></div>`}).join('')||'<p class="m">Aucun objectif pour l’instant.</p>'}</div>`}
function vSemaine(){const days=[...Array(7)].map((_,i)=>add(wk,i));
 let h=`<div class="row" style="margin-bottom:8px"><button class="chip" data-a="wk" data-n="-7">‹</button><b class="serif">${fr(days[0])} – ${fr(days[6])}</b><button class="chip" data-a="wk" data-n="7">›</button><button class="chip" data-a="wk" data-n="0">Cette semaine</button><span class="sp"></span><button class="btn pri" data-a="new" data-k="events">+ Événement</button></div><div class="wk"><div><div class="dh"></div>${[...Array(16)].map((_,i)=>`<div style="height:36px;font-size:10px;color:var(--ink-soft);text-align:right;padding-right:4px">${7+i}h</div>`).join('')}</div>`;
 days.forEach((d,i)=>{const ev=D.events.filter(e=>e.d==d).sort((a,b)=>tm(a.s)-tm(b.s)),lanes=[];ev.forEach(e=>{let l=0;while(lanes[l]>tm(e.s))l++;lanes[l]=tm(e.e);e.l=l});const n=Math.max(1,lanes.length);
  const nw=new Date(),isT=d==today()&&nw.getHours()>=7&&nw.getHours()<23;
  h+=`<div><div class="dh${d==today()?' tod':''}">${JOURS[i]} ${pd(d).getDate()}</div><div class="dg" data-a="slot" data-d="${d}">${ev.map(e=>{const a=Math.max(0,tm(e.s)-420),b=Math.max(a+30,tm(e.e)-420);return`<div class="ev" data-a="edit" data-k="events" data-id="${e.id}" style="top:${a*.6}px;height:${(b-a)*.6}px;left:${e.l*100/n}%;width:calc(${100/n}% - 2px);background:${CATS[e.cat]||'var(--teal)'}">${esc(e.t)}<br><small>${e.s}</small></div>`}).join('')}${isT?`<div class="nowl" style="top:${(nw.getHours()*60+nw.getMinutes()-420)*.6}px"></div>`:''}</div></div>`});
 return h+`</div><p class="m">Touche une plage vide pour ajouter, un événement pour le modifier. ${Object.entries(CATS).map(([k,c])=>`<span style="color:${c}">● ${k}</span>`).join(' ')}</p>`}
function perOf(d){return D.periods.find(p=>p.from<=d&&d<=p.to)}
function vAnnee(){const ev=new Set(D.events.map(e=>e.d));let h=`<div class="row"><h2>Année ${YR}</h2><span class="sp"></span><button class="btn pri" data-a="new" data-k="periods">+ Période</button></div><p class="m">${PT.map(p=>`<span class="p-${p}" style="padding:1px 8px;border-radius:8px">${p}</span>`).join(' ')} — ajoute tes périodes (cours, stages, partiels…) pour voir l’année d’un coup d’œil.</p><div class="yr">`;
 for(let m=0;m<12;m++){const f=new Date(YR,m,1),off=(f.getDay()+6)%7,nd=new Date(YR,m+1,0).getDate();h+=`<div class="mo"><h3>${MOIS[m]}</h3><div class="cal">${JOURS.map(j=>`<b>${j[0]}</b>`).join('')}${'<span></span>'.repeat(off)}${[...Array(nd)].map((_,i)=>{const d=ymd(new Date(YR,m,i+1)),p=perOf(d);return`<button class="${p?'p-'+p.type:''}${ev.has(d)?' ev1':''}${d==today()?' tod':''}" data-a="new" data-k="events" data-d="${d}">${i+1}</button>`}).join('')}</div></div>`}
 return h+`</div><h3 style="margin-top:14px">Périodes</h3>`+(D.periods.slice().sort((a,b)=>a.from.localeCompare(b.from)).map(p=>`<div class="card ms" data-a="edit" data-k="periods" data-id="${p.id}"><span class="sp"><b>${esc(p.t)}</b><div class="m">${fr(p.from)} → ${fr(p.to)}</div></span><span class="p-${p.type}" style="padding:2px 9px;border-radius:9px">${p.type}</span></div>`).join('')||'<p class="m">Aucune période.</p>')}
function vCorps(){const x=dg(cd),s=D.set,h=health(cd);
 const bars=(k,t,lab)=>{const v=[...Array(14)].map((_,i)=>num(dg(add(cd,i-13))[k]));const mx=Math.max(t,...v,1);return`<div class="m">${lab} · 14 jours</div><svg viewBox="0 0 280 60" width="100%">${v.map((a,i)=>`<rect x="${i*20+2}" y="${58-a/mx*54}" width="16" height="${a/mx*54}" rx="3" fill="${a>=t?'var(--teal)':'var(--amber)'}"/>`).join('')}<line x1="0" x2="280" y1="${58-t/mx*54}" y2="${58-t/mx*54}" stroke="var(--ink-soft)" stroke-dasharray="3"/></svg>`};
 return`<div class="row"><button class="chip" data-a="cd" data-n="-1">‹</button><b class="serif">${cd==today()?'Aujourd’hui':fr(cd)}</b><button class="chip" data-a="cd" data-n="1">›</button><span class="sp"></span><a class="chip" data-a="cd" data-n="0">Aujourd’hui</a></div>
 <div class="grid c2" style="margin-top:10px"><div class="card pk">${arch(h)}<div class="row" style="justify-content:center;margin-top:8px"><span class="m">énergie</span>${[1,2,3,4,5].map(n=>`<button class="chip${x.energy==n?' on':''}" data-a="bf" data-k="energy" data-v="${n}">${n}</button>`).join('')}</div></div>
 <div class="card"><label>Sommeil (h) — objectif ${s.sleep} h</label><input type="number" step="0.25" data-f="sleep" value="${x.sleep??''}"><label>Eau (L) — objectif ${s.water} L</label><div class="row"><button class="chip" data-a="water" data-n="-0.25">−</button><b>${num(x.water)} L</b><button class="chip" data-a="water" data-n="0.25">+ 0,25</button><button class="chip" data-a="water" data-n="0.5">+ 0,5</button></div><label>Pas — objectif ${s.steps}</label><input type="number" data-f="steps" value="${x.steps??''}"><label>Sport</label><select data-f="sport"><option value=""></option>${['Aucun','Salle','Pilates','Boxe','Vélo','Course','Marche','Autre'].map(o=>`<option${x.sport==o?' selected':''}>${o}</option>`).join('')}</select><label>Note du jour</label><input data-f="note" value="${esc(x.note||'')}"></div></div>
 <div class="card" style="margin-top:12px">${bars('sleep',s.sleep,'Sommeil (h)')}${bars('water',s.water,'Eau (L)')}${bars('steps',s.steps,'Pas')}</div>`}
function budSum(m,mini){const L=D.money.filter(x=>x.d.startsWith(m)),sm=t=>L.filter(x=>x.type==t).reduce((a,x)=>a+num(x.mt),0),r=sm('Revenu'),d=sm('Dépense'),e=sm('Épargne')+sm('Investissement');
 return`<div class="big">${eur(r-d-e)}</div><div class="m">reste disponible ce mois (revenus − dépenses − épargne placée)</div><div class="row" style="margin-top:8px"><span>Revenus <b>${eur(r)}</b></span><span>Dépenses <b>${eur(d)}</b></span><span>Épargné <b>${eur(e)}</b></span></div>${mini?'':''}`}
function vBudget(){const L=D.money.filter(x=>x.d.startsWith(bm)).sort((a,b)=>b.d.localeCompare(a.d));const yr=[...Array(12)].map((_,i)=>{const m=YR+'-'+String(i+1).padStart(2,'0'),l=D.money.filter(x=>x.d.startsWith(m));return{e:l.filter(x=>x.type=='Épargne'||x.type=='Investissement').reduce((a,x)=>a+num(x.mt),0),d:l.filter(x=>x.type=='Dépense').reduce((a,x)=>a+num(x.mt),0)}}),mx=Math.max(1,...yr.map(a=>Math.max(a.e,a.d))),tot=yr.reduce((a,x)=>a+x.e,0),g=D.goals.find(g=>g.cat=='Budget');
 return`<div class="row"><button class="chip" data-a="bm" data-n="-1">‹</button><b class="serif">${MOIS[+bm.slice(5)-1]} ${bm.slice(0,4)}</b><button class="chip" data-a="bm" data-n="1">›</button><span class="sp"></span><button class="btn pri" data-a="new" data-k="money" data-d="${bm}-${today().slice(8)}">+ Mouvement</button></div>
 <div class="card dk" style="margin-top:10px">${budSum(bm)}</div>
 <div class="card" style="margin-top:12px"><h3>${YR} — épargné et dépensé par mois</h3><svg viewBox="0 0 300 90" width="100%">${yr.map((a,i)=>`<rect x="${i*25+2}" y="${80-a.d/mx*70}" width="9" height="${a.d/mx*70}" fill="var(--brick)" rx="2"/><rect x="${i*25+12}" y="${80-a.e/mx*70}" width="9" height="${a.e/mx*70}" fill="var(--teal)" rx="2"/><text x="${i*25+12}" y="89" font-size="7" text-anchor="middle" fill="var(--ink-soft)">${MOIS[i][0]}</text>`).join('')}</svg><div class="m"><span style="color:var(--teal)">■</span> épargné/investi · <span style="color:var(--brick)">■</span> dépenses — total épargné ${YR} : <b>${eur(tot)}</b>${g?` / objectif ${eur(num(g.target))}`:''}</div></div>
 <div class="card" style="margin-top:12px"><table class="tbl">${L.map(x=>`<tr data-a="edit" data-k="money" data-id="${x.id}" style="cursor:pointer"><td>${fr(x.d)}</td><td>${esc(x.t||x.cat||'')}</td><td>${x.type}</td><td style="text-align:right"><b>${x.type=='Dépense'?'−':'+'}${eur(num(x.mt))}</b></td></tr>`).join('')||'<tr><td class="m">Aucun mouvement ce mois-ci.</td></tr>'}</table></div>`}
function vReves(){const done=D.dreams.filter(d=>d.st=='Réalisé').length,tot=D.dreams.reduce((a,d)=>a+num(d.cost),0);
 return`<div class="row"><h2>Mood board ${YR}</h2><span class="sp"></span><span class="m">${done}/${D.dreams.length} réalisés · budget total ${eur(tot)}</span><button class="btn pri" data-a="new" data-k="dreams">+ Rêve</button></div><div class="dr" style="margin-top:10px">${D.dreams.map(d=>`<div class="dream${d.st=='Réalisé'?' done':''}" data-a="edit" data-k="dreams" data-id="${d.id}"><div class="im" style="${d.img?`background-image:url(${d.img})`:''}">${d.img?'':'✨'}</div><div class="t"><b>${esc(d.t)}</b><div class="m">${d.st}${num(d.cost)?' · '+eur(num(d.cost)):''}</div></div></div>`).join('')||'<p class="m">Ajoute tes rêves, puis une image depuis l’éditeur.</p>'}</div><p class="m" style="margin-top:10px">Pour ajouter une image : <label class="chip" style="display:inline-block;margin:0">📷 Choisir une image<input type="file" accept="image/*" data-img hidden></label> puis touche le rêve concerné.</p>`}
function vNotes(){const L=D.notes.filter(n=>(n.t+' '+n.x).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.d.localeCompare(a.d));
 return`<div class="row"><h2>Notes</h2><span class="sp"></span><button class="btn pri" data-a="new" data-k="notes">+ Note</button></div><input id="q" placeholder="🔎 Rechercher…" value="${esc(q)}" style="margin:10px 0"><div id="nl">${nl(L)}</div>`}
const nl=L=>L.map(n=>`<div class="card" data-a="edit" data-k="notes" data-id="${n.id}" style="margin-bottom:8px;cursor:pointer"><b>${esc(n.t)}</b> <span class="m">${fr(n.d)}</span><div class="m" style="white-space:pre-wrap">${esc((n.x||'').slice(0,220))}</div></div>`).join('')||'<p class="m">Rien ici.</p>';
let pendingImg=null;
function vReglages(){const E=eco();return`<div class="grid c2"><div class="card"><h2>Profil</h2><label>Prénom</label><input data-s="name" value="${esc(D.name)}"><label>Objectif sommeil (h)</label><input type="number" step="0.25" data-s="set.sleep" value="${D.set.sleep}"><label>Objectif eau (L)</label><input type="number" step="0.25" data-s="set.water" value="${D.set.water}"><label>Objectif pas</label><input type="number" data-s="set.steps" value="${D.set.steps}"></div>
 <div class="card"><h2>DA (thème)</h2><div class="themes">${THEMES.map(t=>`<div class="th${D.theme==t?' on':''}" data-a="theme" data-v="${t}" data-theme-p="${t}"><i><s style="background:var(--p1)"></s><s style="background:var(--p2)"></s><s style="background:var(--p3)"></s></i>${t}</div>`).join('')}</div></div>
 <div class="card"><div class="row"><h2>Missions quotidiennes</h2><span class="sp"></span><button class="chip" data-a="new" data-k="missions">+</button></div>${D.missions.map(m=>`<div class="ms" data-a="edit" data-k="missions" data-id="${m.id}"><span class="sp">${esc(m.t)}</span><span class="xp">+${m.xp}</span></div>`).join('')}</div>
 <div class="card"><h2>Données</h2><p class="m" id="pinfo"></p><div class="row"><button class="btn pri" data-a="export">📤 Exporter</button><label class="btn" style="margin:0">📥 Importer<input type="file" accept=".json" data-imp hidden></label><button class="btn ghost" data-a="reset">Tout effacer</button></div><p class="m">Les données restent sur cet appareil (copie de secours automatique dans le navigateur). Exporte chaque semaine : c’est ta vraie sauvegarde.</p></div></div>
 <div class="card" style="margin-top:12px"><h2>Écosystème</h2>${E}</div>`}
/* ---------- DA ---------- */
const THEMES=['rose','vinyle','nuit','mosaique','orchidee','bulles','chrome','bornwin','cherry','snoopy','kitty','dahlia','orbe','vitrail','craie','chatetoile','fleurpop','ascii','doree','fractale','minidisc','msn'];
function applyTheme(){document.documentElement.dataset.theme=D.theme}
/* ---------- écosystème (partage avec Routine / Multi-DA / LIFE-PROJECT) ---------- */
function eco(){const T=P?1:0,A=[['⏱️','Routine',T?'/TEST-ROUTINE-TEST/':'/Routine/','routine:v1'],['📚','Multi-DA',T?'/TEST-MULTI-DA-TEST/':'/Multi-DA/','courses'],['🎯','LIFE-PROJECT',T?'/TEST-LIFEPROJECT-TEST/':'/LIFE-PROJECT-LASR/','majorpromo_v3'],['🗓️','Cockpit 2027',location.pathname,KEY]];
 return A.map(a=>`<a class="eco" href="${a[0]=='🗓️'?'#':location.origin+a[2]}"><span>${a[0]}</span><b>${a[1]}</b><em>${a[0]=='🗓️'?'ici':localStorage.getItem(P+a[3])!==null?'connecté':'non détecté'}</em></a>`).join('')+'<p class="m">Les apps partagent les données du même navigateur (pas entre appareils). Le cockpit lit ton capital et tes preuves LIFE-PROJECT quand il est présent.</p>'}
/* ---------- rendu ---------- */
const V={cockpit:vCockpit,objectifs:vObjectifs,semaine:vSemaine,annee:vAnnee,corps:vCorps,budget:vBudget,reves:vReves,notes:vNotes,reglages:vReglages};
function render(){applyTheme();$('#nav').innerHTML=TABS.map(([k,l])=>`<button class="${k==view?'on':''}" data-a="tab" data-v="${k}">${l}</button>`).join('');const sc=$('#nav .on');
 $('#main').innerHTML=V[view]();if(view=='reglages')pinfo();
 $$('[data-theme-p]').forEach(e=>{const t=e.dataset.themeP,p=THEME_PREV[t];if(p)e.style.cssText+=`--p1:${p[0]};--p2:${p[1]};--p3:${p[2]}`});
 if(view=='semaine'){const w=$('.wk');if(w&&wk==mon(today()))w.scrollLeft=0}}
let THEME_PREV={};
(function(){const r=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch(e){return[]}});r.forEach(x=>{const m=/data-theme="?([a-z]+)"?/.exec(x.selectorText||'');if(m&&x.style)THEME_PREV[m[1]]=[x.style.getPropertyValue('--bg'),x.style.getPropertyValue('--teal'),x.style.getPropertyValue('--amber')]})})();
function pinfo(){const e=$('#pinfo');if(!e)return;(navigator.storage&&navigator.storage.persisted?navigator.storage.persisted():Promise.resolve(false)).then(v=>{e.innerHTML='Dernier enregistrement : '+(D._saved?new Date(D._saved).toLocaleString('fr-FR'):'—')+' · Stockage protégé : '+(v?'oui ✅':'non')+' · Dernier export : '+(D._exp?new Date(D._exp).toLocaleDateString('fr-FR'):'jamais')})}
function exportD(){D._exp=Date.now();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='cockpit-2027-'+today()+'.json';a.click();render()}
/* ---------- actions ---------- */
const A={
 tab:d=>{view=d.v;location.hash=view;render();scrollTo(0,0)},
 miss:d=>{const x=dw(today()),m=D.missions.find(m=>m.id==d.id);if(x.m[m.id])delete x.m[m.id];else x.m[m.id]=m.xp;save();render()},
 edit:d=>edit(d.k,d.id),
 new:d=>edit(d.k,null,d.d?(d.k=='events'?{d:d.d}:{d:d.d}):null),
 gp:d=>{const g=D.goals.find(g=>g.id==d.id);g.cur=Math.max(0,num(g.cur)+ +d.n);save();render()},
 wk:d=>{wk=+d.n?add(wk,+d.n):mon(today());render()},
 slot:(d,e)=>{const r=e.target.closest('.dg').getBoundingClientRect(),m=Math.round((420+(e.clientY-r.top)/.6)/30)*30;edit('events',null,{d:d.d,s:hm(m),e:hm(m+60)})},
 bm:d=>{const[y,m]=bm.split('-').map(Number),n=new Date(y,m-1+ +d.n,1);bm=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');render()},
 cd:d=>{cd=+d.n?add(cd,+d.n):today();render()},
 bf:d=>{const x=dw(cd);x[d.k]=x[d.k]==d.v?null:+d.v;save();render()},
 water:d=>{const x=dw(cd);x.water=Math.max(0,Math.round((num(x.water)+ +d.n)*100)/100);save();render()},
 theme:d=>{D.theme=d.v;save();render()},
 export:exportD,
 reset:()=>{if(confirm('Tout effacer ? (exporte d’abord)')&&confirm('Vraiment tout effacer ?')){D=DEF();save();render()}}};
document.addEventListener('click',e=>{if(e.target.closest('.ov'))return;const t=e.target.closest('[data-a]');if(t&&A[t.dataset.a])A[t.dataset.a](t.dataset,e)});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.f){const x=dw(cd);x[t.dataset.f]=t.type=='number'?(t.value===''?null:+t.value):t.value;save();render()}
 else if(t.dataset.s){const p=t.dataset.s.split('.');let o=D;while(p.length>1)o=o[p.shift()];o[p[0]]=t.type=='number'?+t.value:t.value;save();render()}
 else if(t.dataset.img!=null&&t.files[0])pickImg(t.files[0]);
 else if(t.dataset.imp!=null&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const p=JSON.parse(r.result);if(!p||!p.v||!Array.isArray(p.goals))throw 0;D=p;save();render();toast('Import réussi')}catch(x){alert('Fichier invalide : exporte-le depuis Cockpit 2027.')}};r.readAsText(t.files[0])}});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;$('#nl').innerHTML=nl(D.notes.filter(n=>(n.t+' '+n.x).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.d.localeCompare(a.d)))}});
function pickImg(f){const img=new Image,r=new FileReader;r.onload=()=>{img.onload=()=>{const k=Math.min(1,420/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);pendingImg=c.toDataURL('image/jpeg',.7);toast('Image prête : touche le rêve à illustrer');view='reves';render();$$('.dream').forEach(d=>d.addEventListener('click',function h(ev){if(!pendingImg)return;ev.stopPropagation();const it=D.dreams.find(x=>x.id==d.dataset.id);if(it){it.img=pendingImg;pendingImg=null;save();render()}},{capture:true,once:true}))};img.src=r.result};r.readAsDataURL(f)}
/* ---------- démarrage ---------- */
if(!localStorage.getItem(P+KEY))idbGet(v=>{if(v){try{const p=JSON.parse(v);if(p.v){D=p;render()}}catch(e){}}});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});
const eb=document.createElement('button');eb.id='ecoBtn';eb.textContent='🧭';const ep=document.createElement('div');ep.id='ecoP';eb.onclick=()=>{ep.innerHTML='<h3>Mon écosystème'+(P?' · TEST':'')+'</h3>'+eco();ep.classList.toggle('open')};document.body.append(ep,eb);
render();
