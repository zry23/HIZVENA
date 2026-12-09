/* HIZVENA public catalogue — data driven; no customer records stored */
(()=>{'use strict';
const $=id=>document.getElementById(id),list=$('catalogCards'),search=$('catalogQuery'),category=$('catalogCategory'),count=$('catalogCount'),dialog=$('catalogDialog'),sort=$('catalogSort'),type=$('catalogType'),loadError=$('catalogLoadError');
if(!list||!dialog)return;
const categories={'akademik-ut':'Education & Academic — UT','akademik-umum':'Education & Academic — PTN/PTS',desain:'Creative & Design',karier:'Career & Professional',administrasi:'Business Administration',produktivitas:'Digital Productivity',paspor:'Passport Registration Assistance','publikasi-ilmiah':'Scientific Journal & SINTA'};
const groups={'akademik-ut':'akademik','akademik-umum':'akademik',desain:'desain',karier:'karier',administrasi:'administrasi',produktivitas:'produktivitas',paspor:'paspor','publikasi-ilmiah':'publikasi-ilmiah'};
const groupLabels={akademik:'Education & Academic',desain:'Creative & Design',karier:'Career & Professional',administrasi:'Business Administration',produktivitas:'Digital Productivity',paspor:'Passport Registration Assistance','publikasi-ilmiah':'Scientific Journal & SINTA'};
const wa=(title,ref='')=>'https://wa.me/6285169728694?text='+encodeURIComponent('Halo Kak Fazry, saya ingin konsultasi layanan HIZVENA.\n\nLayanan: '+title+(ref?'\nReferensi: '+ref:'')+'\n\nMohon informasi cakupan, estimasi waktu, ketentuan revisi, dan harga akhir.');
const norm=value=>String(value||'').toLocaleLowerCase('id-ID');
let services=[],activeGroup='semua';
function element(tag,className,text){const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=String(text);return e}
function render(){
const q=norm(search.value).trim(),c=category.value,t=type?.value||'semua';
let matching=services.filter(x=>(activeGroup==='semua'||(activeGroup!=='semua'&&groups[x.category]===activeGroup))&&(c==='semua'||groups[x.category]===c)&&(t==='semua'||x.id===t)&&(!q||norm(x.name+' '+x.description+' '+x.scope).includes(q)));
const firstPrice=x=>{const m=String(x.price||'').match(/Rp\s*([\d.]+)/i);return m?Number(m[1].replace(/\./g,'')):Number.POSITIVE_INFINITY};
if(sort?.value==='harga-asc')matching.sort((a,b)=>firstPrice(a)-firstPrice(b));
else if(sort?.value==='harga-desc')matching.sort((a,b)=>firstPrice(b)-firstPrice(a));
else if(sort?.value==='nama')matching.sort((a,b)=>a.name.localeCompare(b.name,'id'));
count.textContent=matching.length+' layanan ditemukan';list.replaceChildren();
if(!matching.length){list.append(element('p','catalog-empty','Tidak ada layanan yang cocok. Coba kata kunci lain.'));return}
for(const svc of matching){
 const article=element('article','card catalog-service');
 article.append(element('p','catalog-service-category',categories[svc.category]||'Layanan'),element('h3','',svc.name));
 article.append(element('p','ut-promo-label',svc.promoLabel||'PROMO HARGA HEMAT'));
 article.append(element('p','catalog-service-price',svc.price),element('p','catalog-service-description',svc.description),element('p','catalog-service-scope','Cakupan: '+svc.scope),element('p','catalog-service-duration','Estimasi: '+svc.duration));
 const actions=element('div','catalog-service-actions');
 const details=element('button','btn secondary','Lihat Detail');details.type='button';details.addEventListener('click',()=>openDetail(svc));
 const contact=element('button','btn','Pilih Layanan');contact.type='button';contact.addEventListener('click',()=>window.HizvenaJourney.select(svc));
 actions.append(details,contact);article.append(actions);list.append(article);
}
}
function openDetail(svc){
 $('catalogDialogCategory').textContent=categories[svc.category]||'Layanan';
 $('catalogDialogTitle').textContent=svc.name;
 $('catalogDialogPrice').textContent=svc.price;
 $('catalogDialogDescription').textContent=svc.description;
 $('catalogDialogScope').textContent=svc.scope;
 $('catalogDialogDuration').textContent=svc.duration;
 $('catalogDialogRevision').textContent=svc.revision;
 $('catalogDialogContact').onclick=()=>{if(dialog.open)dialog.close();window.HizvenaJourney.select(svc)};const ask=$('catalogDialogAsk');if(ask)ask.href=wa(svc.name,'Pertanyaan tentang layanan');
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}
$('catalogClose').addEventListener('click',()=>dialog.close?dialog.close():dialog.removeAttribute('open'));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close?dialog.close():dialog.removeAttribute('open')});
search.addEventListener('input',render);type?.addEventListener('change',render);sort?.addEventListener('change',render);category.addEventListener('change',()=>{activeGroup='semua';render()});
document.querySelectorAll('[data-catalog-filter]').forEach(el=>el.addEventListener('click',()=>{const target=el.dataset.catalogFilter;activeGroup=target;category.value='semua';if(type)type.value='semua';search.value='';render()}));
const generalForm=$('nonAcademicConsultForm'),generalType=$('nonAcademicService');
function submitGeneral(event){
 event.preventDefault();if(!generalForm.reportValidity())return;
 const data=new FormData(generalForm),name=String(data.get('customerName')||'').trim(),phone=String(data.get('customerWhatsApp')||'').replace(/[\s()-]/g,''),serviceId=String(data.get('nonAcademicService')||''),details=String(data.get('generalDetails')||'').trim();
 const phoneInput=generalForm.elements.customerWhatsApp;phoneInput.setCustomValidity('');
 if(!/^(?:\+?62|0)[0-9]{8,13}$/.test(phone)){phoneInput.setCustomValidity('Masukkan nomor WhatsApp Indonesia yang valid.');phoneInput.reportValidity();return}
 if(name.length<2||!details||!serviceId)return;
 const selected=services.find(x=>x.id===serviceId);
 window.HizvenaJourney.review({
  form:'general',category:selected?categories[selected.category]:'Layanan Non-Akademik',name,phone,
  serviceId:selected?.id||'',serviceName:selected?.name||serviceId,price:selected?.price||'Harga dikonfirmasi admin',
  organization:String(data.get('organization')||'').trim(),purpose:String(data.get('purpose')||'').trim(),
  output:String(data.get('output')||'').trim(),details
 });
}
generalForm.addEventListener('submit',submitGeneral);
generalForm.elements.customerWhatsApp.addEventListener('input',()=>generalForm.elements.customerWhatsApp.setCustomValidity(''));
fetch('./data/catalog-v11.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(data=>{
 if(!Array.isArray(data.services))throw Error('Invalid catalog format');
 services=data.services.filter(x=>x&&x.id&&x.name&&categories[x.category]&&x.price&&x.description&&x.scope&&x.duration&&x.revision);
 window.HizvenaJourney.setServices(services);
 if(!services.length)throw Error('Empty catalog');
 const academicType=document.getElementById('service');
 if(academicType){for(const svc of services.filter(x=>['akademik-ut','akademik-umum'].includes(x.category))){const o=document.createElement('option');o.value=svc.name;o.textContent=svc.name+' — '+svc.price;academicType.appendChild(o)}}
 if(category){const seen=new Set();for(const svc of services){const group=groups[svc.category];if(!seen.has(group)){seen.add(group);const option=document.createElement('option');option.value=group;option.textContent=groupLabels[group]||group;category.appendChild(option)}}}
 if(type){for(const svc of services){const option=document.createElement('option');option.value=svc.id;option.textContent=svc.name;type.appendChild(option)}}
 if(loadError)loadError.hidden=true;
 for(const svc of services.filter(x=>!['akademik-ut','akademik-umum'].includes(x.category))){const o=document.createElement('option');o.value=svc.id;o.textContent=svc.name+' — '+svc.price;generalType.appendChild(o)}
 render()
}).catch(()=>{if(loadError)loadError.hidden=false;count.textContent='Katalog belum dapat dimuat.';list.replaceChildren(element('p','catalog-empty','Silakan hubungi admin untuk informasi layanan dan harga.'));const link=element('a','btn','Hubungi WhatsApp');link.href=wa('Informasi katalog');list.appendChild(link)});
})();