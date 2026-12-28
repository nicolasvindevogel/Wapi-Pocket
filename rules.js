// Fonctions pures reprises sans modification de WAPILOT Desktop V10.83.45.
function wiRuleNorm32(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function wiRuleMonth32(value){
 const iso=String(value||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return '';
 const date=new Date(iso+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==iso)return '';
 const m=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
 return m[date.getUTCMonth()]+' '+date.getUTCFullYear();
}
function wiRuleLabelValue32(rule,date){
 if(rule?.description_mode==='month')return wiRuleMonth32(date);
 if(rule?.description_mode==='fixed')return String(rule.description_text||'').trim().slice(0,180);
 return '';
}
function wiRuleChoose32(rules,d,copro,pid){
 const same=(rules||[]).filter(rule=>String(rule.copro_id)===String(copro)&&String(rule.property_id)===String(pid)&&String(rule.supplier_id)===String(d.supplier_id));
 const terms=[d.ocr_service_description,d.ocr_accounting_terms,d.ocr_suggested_description].map(wiRuleNorm32);
 const specific=same.filter(x=>x.keyword&&terms.some(t=>(' '+t+' ').includes(' '+wiRuleNorm32(x.keyword)+' ')));
 const eligible=specific.length?specific:same.filter(x=>!x.keyword);
 return eligible.length===1?eligible[0]:null;
}
function wiRuleLabelApply32(d,rule,force=false){
 const next=wiRuleLabelValue32(rule,d.invoice_date||d.document_date);
 if(!next||(!force&&d.description_manual_override))return false;
 const current=String(d.description||'').trim(),old=d.invoice_rule_description;
 const mayReplace=!current||current===String(d.ocr_suggested_description||'').trim()||current===String(d.ocr_service_description||'').trim()||(old&&current===old.value)||/^(?:(?:re|fwd|tr)\s*:\s*)?(?:facture|invoice|facturation|transmission de facture|envoi facture)(?:\s|$)/i.test(current);
 if(!force&&!mayReplace)return false;
 const marker={type:rule.ean?'engie_ean':'supplier',id:String(rule.ean||rule.id),mode:rule.description_mode,value:next};
 const changed=current!==next||JSON.stringify(old)!==JSON.stringify(marker);
 d.description=next;d.invoice_rule_description=marker;if(force)delete d.description_manual_override;
 return changed;
}
function wiRuleCanAllocate32(d,rule,force=false){
 if(d.private_expenses||Array.isArray(d.details)&&d.details.length)return false;
 if(force)return true;
 if(d.allocation_manual_override||d.distributionkey_manual_override)return false;
 if(d.allocation_source==='engie_ean')return false;
 if(d.allocation_source==='supplier_rule'){
  const prev=d.supplier_rule;
  return !!prev&&String(prev.id)===String(rule.id)&&String(d.account_id)===String(rule.account_id)&&String(d.distributionkey_id)===String(rule.distributionkey_id);
 }
 const suggested=['proposition_libelle','proposition_gemini','memoire'].includes(d.allocation_source);
 return (!d.account_id||String(d.account_id)===String(rule.account_id)||suggested)&&(!d.distributionkey_id||String(d.distributionkey_id)===String(rule.distributionkey_id)||suggested);
}
function wiRuleAllocate32(d,rule,force=false){
 if(!wiRuleCanAllocate32(d,rule,force))return false;
 d.account_id=String(rule.account_id);d.distributionkey_id=String(rule.distributionkey_id);
 d.allocation_source='supplier_rule';d.supplier_rule={id:String(rule.id),copro_id:String(rule.copro_id),property_id:String(rule.property_id),supplier_id:String(rule.supplier_id),account_id:String(rule.account_id),distributionkey_id:String(rule.distributionkey_id),updated_at:rule.updated_at};
 delete d.allocation_source_invoice;if(force){delete d.allocation_manual_override;delete d.distributionkey_manual_override;}
 wiRuleLabelApply32(d,rule,force);
 return true;
}
function wiPeriodIsClosed(p){
 // Une "closing_date" est une date administrative : pas nécessairement un indicateur de clôture.
 for(const key of ['accountingperiod_is_closed','accountingperiod_closed','is_closed']){
  if(Object.prototype.hasOwnProperty.call(p,key))return [true,1,'1','true','closed'].includes(p[key]);
 }
 return String(p.accountingperiod_status||'').toLowerCase()==='closed';
}
export {wiRuleChoose32,wiRuleCanAllocate32,wiRuleAllocate32,wiRuleLabelApply32,wiPeriodIsClosed};
const compact=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
const engie=(...values)=>values.some(v=>/^(?:engie(?:electrabel)?|electrabel)(?:sa|nv|sanv|nvsa|srl|bv)?$/.test(compact(v)));
const verifiedEan=value=>{if(typeof value!=='string'||!/^[\d\s-]+$/.test(value))return '';const d=value.replace(/\D/g,'');return /^\d{18}$/.test(d)&&[...d].reduce((s,n,i)=>s+Number(n)*(i%2===0?3:1),0)%10===0?d:''};
export function invoiceProposal(r,refs,rules,eanRules=[]){
 const d=structuredClone(r.data||{}),pid=String(refs?.pid||''),copro=String(r.copro_id||'');let explanation='';
 if(r.status!=='incomplete'||!copro||!pid||r.split_group_id||d.private_expenses||d.details?.length||refs.errors?.length)return {data:d,explanation};
 const date=String(d.entry_date||d.invoice_date||'');
 if(!d.accountingperiod_id&&!d.accountingperiod_manual&&/^\d{4}-\d{2}-\d{2}$/.test(date)){const p=(refs.accountingperiods||[]).filter(p=>String(p.accountingperiod_starting_date||'').slice(0,10)<=date&&String(p.accountingperiod_ending_date||'').slice(0,10)>=date&&!wiPeriodIsClosed(p));if(p.length===1){d.accountingperiod_id=String(p[0].accountingperiod_id);d.accountingperiod_auto_id=d.accountingperiod_id;}}
 const valid=rule=>String(rule.copro_id)===copro&&String(rule.property_id)===pid&&(refs.accounts||[]).some(a=>String(a.property_id)===pid&&String(a.account_id)===String(rule.account_id)&&/^6/.test(String(a.account_number)))&&(refs.distributionkeys||[]).some(k=>String(k.property_id)===pid&&String(k.distributionkey_id)===String(rule.distributionkey_id));
 const isEngie=engie(d.ocr_supplier_name,d.ocr_supplier_trade_name,d.supplier_confirmed_name,d.supplier_name);
 if(isEngie){
  const e=d.ocr_ean_codes?.length===1?verifiedEan(d.ocr_ean_codes[0]):'',rr=eanRules.filter(x=>String(x.ean)===e&&valid(x));
  if(!e||rr.length!==1||d.allocation_manual_override||d.distributionkey_manual_override)return {data:d,explanation};
  const rule=rr[0];
  if(['gaz','electricite'].includes(d.service_key)&&d.service_key!==rule.energy||d.account_id&&String(d.account_id)!==String(rule.account_id)&&!['proposition_libelle','proposition_gemini'].includes(d.allocation_source)||d.distributionkey_id&&String(d.distributionkey_id)!==String(rule.distributionkey_id))return {data:d,explanation};
  const suppliers=(refs.suppliers||[]).filter(x=>engie(x.supplier_name,x.supplier_auxiliary)),ids=[...new Set(suppliers.map(x=>String(x.supplier_id||'')).filter(Boolean))];
  if(!ids.length||d.supplier_id&&!ids.includes(String(d.supplier_id)))return {data:d,explanation};
  if(!d.supplier_id&&ids.length===1){const supplier=suppliers.find(s=>String(s.supplier_id)===ids[0]),aVat=String(supplier?.supplier_vat_number||'').replace(/\D/g,''),bVat=String(d.ocr_supplier_vat||'').replace(/\D/g,'');if(!aVat||!bVat||aVat===bVat)d.supplier_id=ids[0]}
  if(!d.supplier_id)return {data:d,explanation};
  Object.assign(d,{account_id:String(rule.account_id),distributionkey_id:String(rule.distributionkey_id),service_key:rule.energy,allocation_source:'engie_ean',engie_ean_status:'applied',engie_ean_rule:{ean:rule.ean,updated_at:rule.updated_at,account_id:String(rule.account_id),distributionkey_id:String(rule.distributionkey_id)}});
  wiRuleLabelApply32(d,rule);explanation='Règle ENGIE · EAN identifié et référentiels vérifiés.';
 }else if(d.supplier_id){
  const rule=wiRuleChoose32(rules,d,copro,pid),supplier=(refs.suppliers||[]).find(x=>String(x.supplier_id)===String(d.supplier_id));
  if(rule&&supplier&&!engie(supplier.supplier_name,supplier.supplier_auxiliary)&&valid(rule)&&wiRuleAllocate32(d,rule))explanation='Règle fournisseur existante · compte, clé et libellé proposés.';
 }
 return {data:d,explanation};
}
