import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {selectPortfolio,scopedCopros,LiveAPI} from '../public/api.js';
import {ocrMetadata,accountRequest,validAccountCandidates} from '../public/invoice-ai.js';
test('Filtre par portefeuille : mine, autre gestionnaire, tous, sans gestionnaire ; pas de nouveaux droits',()=>{
 const rows=[{id:'p1',name:'A',manager_user_id:'u1'},{id:'p2',name:'B',manager_user_id:'u2'},{id:'p3',name:'C'},{id:'p4',name:'D',archived_at:'2026-01-01'}],user={id:'u1'};
 const permitted=selectPortfolio(rows,[],[],user,{role:'gestionnaire',can_view_all_copros:true});
 const ids=s=>scopedCopros(permitted,s,user.id).map(x=>x.id);
 assert.deepEqual(ids('mine'),['p1']);assert.deepEqual(ids('u2'),['p2']);assert.deepEqual(ids('all'),['p1','p2','p3']);assert.deepEqual(ids('unassigned'),['p3']);
 assert.deepEqual(scopedCopros(selectPortfolio(rows,[],[],user,{role:'gestionnaire'}),'all',user.id).map(x=>x.id),['p1']);
});
test('Gemini : libellé fiable, respect du manuel et règles ; comptes seulement dans plan réel',async()=>{
 const fields={service_category:{value:'nettoyage',confidence:.98},service_description:{value:'Nettoyage des communs',confidence:.98},suggested_description:{value:'Nettoyage décembre',confidence:.95},accounting_search_terms:{value:'entretien nettoyage',confidence:.8}};
 const d=ocrMetadata({description:'Facture 123'},fields);
 assert.equal(d.ocr_suggested_description,'Nettoyage décembre');assert.equal(d.description,'Nettoyage décembre');assert.equal(d.service_key,'nettoyage');
 assert.equal(ocrMetadata({description:'Libellé manuel',description_manual_override:true},fields).description,'Libellé manuel');
 assert.equal(ocrMetadata({description:'Décembre 2026',invoice_rule_description:{value:'Décembre 2026'}},fields).description,'Décembre 2026');
 const refs={pid:'p',accounts:[{account_id:'a',account_number:'61050',account_name:'Nettoyage',property_id:'p'},{account_id:'b',account_number:'44000',account_name:'Fournisseur',property_id:'p'},{account_id:'c',account_number:'61050',account_name:'Nettoyage',property_id:'other'}]};
 const req=accountRequest(d,refs);assert.deepEqual(req.accounts.map(x=>x.account_id),['a']);
 const response={candidates:[{account_id:'c',confidence:1},{account_id:'a',confidence:.99,reason:'Nettoyage'},{account_id:'a',confidence:.9},{account_id:'b',confidence:.99}]};
 assert.deepEqual(validAccountCandidates(response,req.accounts).map(x=>x.account_id),['a']);
 const api=new LiveAPI();api.user={id:'u1'};api.profile={role:'gestionnaire',active:true};const r={id:'i',status:'incomplete',copro_id:'p',data:d};
 api.invoice=async()=>r;let calls=0;api.invoke=async(fn,body)=>{calls++;assert.equal(fn,'wapilot-invoice-gemini');assert.equal(body.mode,'account_match');assert.equal(body.invoice_id,'i');assert.deepEqual(body.accounts.map(x=>x.account_id),['a']);return response};
 assert.deepEqual((await api.accountSuggestions(r,d,refs)).map(x=>x.account_id),['a']);await api.accountSuggestions(r,d,refs);assert.equal(calls,1);
});
test('Logo intégré identique et toutes les ressources de navigation fournies',async()=>{
 const app=await readFile(new URL('../public/app.js',import.meta.url),'utf8'),logo=await readFile(new URL('../public/assets/logo.webp',import.meta.url)),html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
 const encoded=app.match(/const LOGO="data:image\/webp;base64,([^"]+)"/)[1];assert.deepEqual(Buffer.from(encoded,'base64'),logo);assert(html.includes(encoded));assert(!app.includes('<use href="./assets/icons.svg'));
 const icons=JSON.parse(app.match(/const embeddedIcons=(\{[^\n]+\});/)[1]);for(const n of ['dashboard','building','list','calendar','checklist','file','users','elevator','flame'])assert(icons[n].includes('<'),n);
});
