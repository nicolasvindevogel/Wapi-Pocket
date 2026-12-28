// Reprise des catégories et seuils du module fournisseur WAPILOT Desktop V10.83.45.
const WI_SERVICE_LABELS={electricite:'Électricité',gaz:'Gaz',eau:'Eau',nettoyage:'Nettoyage',ascenseur:'Ascenseurs',assurance:'Assurance',chauffage:'Chauffage',plomberie:'Plomberie',travaux:'Travaux',entretien:'Entretien',telecom:'Télécommunications',securite:'Sécurité et contrôle d’accès',incendie:'Prévention incendie',jardinage:'Espaces verts',porte_garage:'Portes de garage',dechets:'Déchets et collecte',autre:'Autre prestation'};
const WI_SERVICE_PATTERNS={
 electricite:/electricit|energie electriq|fourniture electriq|consommation kwh|courant electriq/,
 gaz:/\bgaz\b|gaz naturel|distribution de gaz/,
 eau:/\beau\b|consommation d eau|distribution d eau|distribution eau/,
 nettoyage:/nettoyag|entretien des communs|entretien des parties communes|propret/,
 ascenseur:/ascenseur|elevateur|lift|monte.personne/,
 assurance:/assuranc|police d assurance|prime annuelle/,
 chauffage:/chauffag|chaudiere|chauffagiste|calorifer/,
 plomberie:/plomber|sanitaire|evacuation d eau|robinetterie/,
 telecom:/telecom|internet|fibre optique|abonnement telephone|proximus/,
 travaux:/\btravaux\b|renovation|peinture|refection|maçonnerie|maconnerie/,
 entretien:/maintenance|contrat d entretien|visite d entretien/,
 securite:/controle d acces|videophonie|video surveillance|interphonie|parlophon|camera de surveillance|badge d acces/,
 incendie:/extincteur|desenfumage|detecteur incendie|prevention incendie|securite incendie|alarme incendie/,
 jardinage:/entretien des espaces verts|tonte|elagage|jardinage|taille des haies/,
 porte_garage:/porte de garage|portail motorise|motorisation portail|barriere automatique/,
 dechets:/\bdechet\w*\b|\bordure\w*\b|\bimmondice\w*\b|\bpoubelle\w*\b|\bdechetterie\w*\b|collecte des dechets|evacuation (?:de |des )?dechets|enlevement des encombrants|conteneurs dechets/
};
function wiServiceAscii(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function wiServiceKey(raw){
 const s=wiServiceAscii(raw);
 if(!s)return '';
 for(const [key,label] of Object.entries(WI_SERVICE_LABELS))if(s===key||s===wiServiceAscii(label))return key;
 const found=Object.keys(WI_SERVICE_PATTERNS).filter(k=>WI_SERVICE_PATTERNS[k].test(s));
 return found.length===1?found[0]:'';
}
function wiOcrService(values,pdfText=''){
 const obj=values?.service_category;
 const conf=Number(obj?.confidence);
 let key=wiServiceKey(obj?.value);
 if(key&&key!=='autre'&&(obj.confidence==null||Number.isFinite(conf)&&conf>=.72))return {key,source:'Gemini',label:String(values?.service_description?.value||'').slice(0,160)};
 const direct=wiServiceKey(values?.service_description?.value);
 if(direct&&direct!=='autre')return {key:direct,source:'Libellé reconnu',label:String(values.service_description.value).slice(0,160)};
 const terms=wiServiceKey(values?.accounting_search_terms?.value);
 if(terms&&terms!=='autre')return {key:terms,source:'Prestation identifiée',label:String(values?.service_description?.value||'').slice(0,160)};
 // Secours couche texte : ne jamais classer une facture à partir du nom du fournisseur seul.
 const text=wiServiceAscii(String(pdfText||'').slice(0,1700));
 const matches=Object.keys(WI_SERVICE_PATTERNS).filter(k=>WI_SERVICE_PATTERNS[k].test(text));
 return matches.length===1?{key:matches[0],source:'Libellé du PDF',label:''}:{key:'',source:'',label:''};
}
function wiGenericInvoiceDescription(value){
 const t=wiServiceAscii(value);
 return !t||/^votre (nouvelle )?facture( |$)/.test(t)||/^facture (disponible|ci jointe|en piece jointe)/.test(t)||/^facture (?:n ?|numero ?)?[0-9][0-9 -]*$/.test(t)||/^invoice(?: |$)/.test(t)||/^your invoice( |$)/.test(t);
}


export function ocrMetadata(data,fields={}){
 const d={...data},sv=wiOcrService(fields),v=(k,threshold,max)=>{const x=fields[k];return x?.value!=null&&Number(x.confidence??1)>=threshold?String(x.value).replace(/[\r\n]+/g,' ').trim().slice(0,max):''};
 if(sv.key&&sv.key!=='autre'){d.service_key=sv.key;d.service_source=sv.source}
 const service=sv.label||v('service_description',.7,160);if(service)d.ocr_service_description=service;
 const terms=v('accounting_search_terms',.65,180);if(terms)d.ocr_accounting_terms=terms;
 const desc=v('suggested_description',.75,180)||v('service_description',.85,180);
 if(desc){d.ocr_suggested_description=desc;if(!d.description_manual_override&&!d.invoice_rule_description&&wiGenericInvoiceDescription(d.description))d.description=desc}
 return d;
}
export function accountCatalog(refs){const p=String(refs?.pid||'');return (refs?.accounts||[]).filter(a=>/^6/.test(String(a.account_number||'').trim())&&a.account_id&&String(a.account_name||a.account_designation||a.account_label||'').trim()&&(!a.property_id||!p||String(a.property_id)===p))}
export function accountRequest(d,refs){
 const accounts=accountCatalog(refs),description=String(d.ocr_service_description||d.ocr_suggested_description||d.description||'').trim();
 if(!accounts.length||!description||wiGenericInvoiceDescription(description))return null;
 if(accounts.length>300)throw Error('Plan comptable trop volumineux pour Gemini. Utilisez la recherche manuelle.');
 return {service_key:wiServiceKey(d.service_key)||wiServiceKey(description)||wiServiceKey(d.ocr_accounting_terms),service_description:description.slice(0,190),accounting_search_terms:String(d.ocr_accounting_terms||'').slice(0,190),accounts:accounts.map(a=>({account_id:String(a.account_id),account_number:String(a.account_number),account_name:String(a.account_name||a.account_designation||a.account_label).slice(0,120)}))};
}
export function validAccountCandidates(response,catalog){
 const byId=new Map(catalog.map(a=>[String(a.account_id),a])),seen=new Set(),out=[];
 for(const x of Array.isArray(response?.candidates)?response.candidates:[]){const id=String(x.account_id||''),confidence=Number(x.confidence);if(!byId.has(id)||seen.has(id)||!Number.isFinite(confidence)||confidence<.35)continue;seen.add(id);out.push({account_id:id,confidence:Math.min(1,confidence),reason:String(x.reason||'Classement Gemini').slice(0,150)})}
 return out.slice(0,3);
}
