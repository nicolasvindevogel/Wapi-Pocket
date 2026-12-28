import test from 'node:test';
import assert from 'node:assert/strict';
import {selectPortfolio,matchesCopro,canEdit,brusselsDate} from '../public/api.js';
import {jpegPDF} from '../public/scan.js';
test('portefeuille : mapping explicite, droits et isolation',()=>{
 const c=[{id:'p1',name:'A',code:'01'},{id:'p2',name:'B',code:'02'},{id:'p3',name:'C',active:false}];
 const p=selectPortfolio(c,[{name:'B',code:'legacy'}],[{copro_code:'legacy'}],{id:'u'},{role:'gestionnaire'},[{copro_id:'p1',legacy_web_code:'legacy'}]);
 assert.deepEqual(p.map(x=>x.id),['p1']);assert(matchesCopro({copro_code:'legacy'},p[0]));assert(!matchesCopro({copro_id:'p2',copro_code:'legacy'},p[0]));assert(!canEdit({role:'lecture'}));assert(!canEdit({active:false}));assert(canEdit({role:'gestionnaire'}));
});
test('date comptable et agenda : Bruxelles été / hiver',()=>{
 assert.equal(brusselsDate('2026-12-28','08:00').toISOString(),'2026-12-28T07:00:00.000Z');
 assert.equal(brusselsDate('2026-07-28','08:00').toISOString(),'2026-07-28T06:00:00.000Z');
});
test('scan PDF : structure et pointeur xref',async()=>{
 const b=Buffer.from(await jpegPDF(Uint8Array.from([255,216,255,217]),100,100).arrayBuffer());const t=b.toString('latin1');assert(t.startsWith('%PDF-1.4'));const i=Number(t.match(/startxref\n(\d+)/)[1]);assert.equal(t.slice(i,i+4),'xref');assert(t.includes('/DCTDecode'));
});
test('navigation et actions métier avec aperçu isolé',async()=>{
 const nodes=new Map();
 class Elem{constructor(id){this.id=id;this.html='';this.open=false;this.classList={toggle(){},add(){},remove(){},contains(){return false}}}set innerHTML(x){this.html=x;if(this.id==='#app'){for(const k of ['#main','#nav'])nodes.delete(k);if(x.includes('id="main"'))nodes.set('#main',new Elem('#main'));if(x.includes('id="nav"'))nodes.set('#nav',new Elem('#nav'))}}get innerHTML(){return this.html}replaceChildren(){this.innerHTML=''}addEventListener(){}showModal(){this.open=true}close(){this.open=false}querySelector(){return null}}
 for(const k of ['#app','#sheet','#toast'])nodes.set(k,new Elem(k));
 globalThis.document={querySelector:s=>nodes.get(s)||null,querySelectorAll:()=>[],body:new Elem('body'),addEventListener(){}};
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.window={addEventListener(){},scrollTo(){},matchMedia:()=>({matches:false})};
 globalThis.history={state:{},pushState(v){this.state=v},replaceState(v){this.state=v},back(){}};
 Object.defineProperty(globalThis,'navigator',{value:{},configurable:true});
 globalThis.location={protocol:'http:'};globalThis.confirm=()=>true;
 // Aucun appel réseau ne doit se produire dans cet aperçu.
 globalThis.fetch=()=>{throw Error('Réseau interdit dans les tests')};
 const {S,go,action,filterOptions}=await import('../public/app.js');
 await action('demo');
 assert.match(nodes.get('#main').innerHTML,/Bonjour Nicolas/);assert.match(nodes.get('#main').innerHTML,/managerScope/);assert.equal(filterOptions([{label:'61050 Nettoyage'},{label:'61200 Électricité'}],'61050 net').count,1);assert.equal(filterOptions([{label:'Électricité'}],'electricite').count,1);
 const cases=[['copros',{},'LES JARDINS'],['property',{cid:'p1'},'LES JARDINS'],['tasks',{},'Relancer le chauffagiste'],['task',{rid:1},'Relancer le chauffagiste'],['sinistres',{},'Infiltration en sous-sol'],['sinistre',{rid:11},'Infiltration en sous-sol'],['agenda',{},'Visite'],['invoices',{},'Entreprise Démo'],['invoice',{rid:21},'Facture entretien'],['mail',{},'Demande de rendez-vous'],['mailDetail',{rid:'m1'},'Demande de rendez-vous'],['gia',{},'Demande de rendez-vous'],['giaDetail',{rid:'gia1'},'Demande de rendez-vous'],['assistant',{},'Assistant'],['lifts',{},'Ascenseur principal'],['lift',{rid:'l1'},'Ascenseur principal'],['fires',{},'LES JARDINS'],['fire',{rid:'f1'},'Rapport incendie'],['docs',{cid:'p1'},'Acte de base'],['contacts',{cid:'p1'},'Entreprise Démo'],['works',{cid:'p1'},'Devis travaux'],['notary',{},'Mutations'],['journal',{cid:'p1'},'Journal'],['notifications',{},'Priorités'],['modules',{},'Agenda'],['settings',{},'Réglages']];
 for(const [view,opts,expected] of cases){go(view,opts);for(let n=0;S.loading&&n<100;n++)await new Promise(r=>setTimeout(r,1));assert(!S.loading,view);assert.deepEqual(S.errors,{},view);assert(nodes.get('#main').innerHTML.includes(expected),view+' : '+nodes.get('#main').innerHTML.slice(0,200));}
 go('property',{cid:'p1'});while(S.loading)await new Promise(r=>setTimeout(r,1));assert.match(nodes.get('#main').innerHTML,/Codes d’accès/);assert.match(nodes.get('#main').innerHTML,/EXEMPLE/);assert.match(nodes.get('#main').innerHTML,/IBAN fonds de réserve/);go('invoice',{rid:21});while(S.loading)await new Promise(r=>setTimeout(r,1));assert.match(nodes.get('#main').innerHTML,/picker-trigger/);assert.match(nodes.get('#main').innerHTML,/Entretien des parties communes/);await action('accountAI');assert.equal(S.accountAI.candidates[0].account_id,'a1');await action('applyLabel:ocr_suggested_description');assert.equal(S.invoiceDraft.description,'Entretien des parties communes');go('task',{rid:1});while(S.loading)await new Promise(r=>setTimeout(r,1));await action('taskStatus');assert.equal(S.data.record.status,'done');
 go('invoice',{rid:21});while(S.loading)await new Promise(r=>setTimeout(r,1));await action('invoicePrepare');assert.equal(S.data.record.status,'ready');await action('invoiceSend');assert.equal(S.data.record.status,'processed');
 go('mailDetail',{rid:'m1'});while(S.loading)await new Promise(r=>setTimeout(r,1));assert.match(nodes.get('#main').innerHTML,/Créer \/ lier une tâche/);await action('mailRead');assert.equal(S.data.record.isRead,true);
 const linked=await S.api.linkMail('task',S.api.t[0],S.data.record);assert(linked.history.some(h=>h.mailGraphId==='m1'));go('task',{rid:1});while(S.loading)await new Promise(r=>setTimeout(r,1));await action('recordTab:mails');assert.match(nodes.get('#main').innerHTML,/Demande de rendez-vous/);await action('recordTab:docs');assert.match(nodes.get('#main').innerHTML,/Ajouter un document/);await action('recordTab:follow');const cl=await S.api.changeCheck(S.data.record,'add',{label:'Sous-action test',due:''});assert.equal(cl[0].label,'Sous-action test');await S.api.changeCheck(S.data.record,'toggle',{id:cl[0].id,completed:true});assert.equal(cl[0].completed,true);go('sinistre',{rid:11});while(S.loading)await new Promise(r=>setTimeout(r,1));assert.match(nodes.get('#main').innerHTML,/Suivi technique & assurance/);await action('recordTab:info');assert.match(nodes.get('#main').innerHTML,/Compagnie/);go('agenda');while(S.loading)await new Promise(r=>setTimeout(r,1));await action('agendaMode:week');assert.match(nodes.get('#main').innerHTML,/Semaine/);assert.match(nodes.get('#main').innerHTML,/Calendriers/);clearTimeout(S.toastTimer);
});
