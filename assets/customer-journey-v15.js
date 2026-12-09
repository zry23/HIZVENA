/* HIZVENA V16 — distinct academic and non-academic consultation flows; no personal data persisted */
(()=>{'use strict';
const $=id=>document.getElementById(id),dialog=$('orderReviewDialog'),list=$('orderReviewData');
if(!dialog||!list)return;
let services=[],selected=null,draft=null,returnFocus=null;
const trim=s=>String(s??'').trim().slice(0,2000),safeValue=s=>trim(s)||'—';
const academicCategories=['akademik-ut','akademik-umum'];
const labels={name:'Nama customer',phone:'Nomor WhatsApp',category:'Kategori layanan',serviceName:'Nama layanan',price:'Harga katalog',mode:'Kategori kampus',campus:'Perguruan tinggi',program:'Program studi',pathway:'Jalur perkuliahan',semester:'Semester',courseCode:'Kode mata kuliah',course:'Mata kuliah / topik',organization:'Nama usaha/instansi',purpose:'Bentuk kebutuhan',output:'Hasil yang diharapkan',details:'Rincian kebutuhan'};
function lookup(name,type){
 const match=services.find(x=>x.name===name&&(type==='academic'?academicCategories.includes(x.category):!academicCategories.includes(x.category)));
 if(match)return match;
 const legacy={'Diskusi Tuton UT':'ut-diskusi','Bank Soal Latihan UAS HOTS (50 soal)':'ut-bank','Bank Soal Latihan UAS HOTS (50 Soal)':'ut-bank'};
 if(type==='academic'&&legacy[name])return services.find(x=>x.id===legacy[name])||null;
 return selected?.name===name?selected:null;
}
function review(order){
 draft={...order};returnFocus=document.activeElement;list.replaceChildren();
 const keys=['name','phone','category','serviceName','price',...(order.form==='academic'?['mode','campus','program','pathway','semester','courseCode','course']:['organization','purpose','output']),'details'];
 for(const key of keys){if(!order[key]&&['course','courseCode','organization','purpose','output','details'].includes(key))continue;
  const row=document.createElement('div'),label=document.createElement('dt'),value=document.createElement('dd');
  label.textContent=labels[key];value.textContent=safeValue(order[key]);row.append(label,value);list.append(row);
 }
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 $('orderReviewEdit').focus();
}
function close(){if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');if(returnFocus?.focus)returnFocus.focus()}
function setServices(items){services=Array.isArray(items)?items:[]}
function select(item){
 if(!item?.id)return;selected=item;
 const academic=academicCategories.includes(item.category);
 if(academic){
  const nextMode=item.category==='akademik-ut'?'UT':'SEMUA',tab=document.querySelector('[role="tab"][data-mode="'+nextMode+'"]');tab?.click();
  queueMicrotask(()=>{const input=$('service');if(![...input.options].some(o=>o.value===item.name))input.add(new Option(item.name,item.name));input.value=item.name;input.dispatchEvent(new Event('change',{bubbles:true}))});
 }else{
  const input=$('nonAcademicService');if(![...input.options].some(o=>o.value===item.id))input.add(new Option(item.name+' — '+item.price,item.id));input.value=item.id;
 }
 queueMicrotask(()=>window.HizvenaWizard?.openDetails(academic?'academic':'general'));
 const target=$(academic?'consultForm':'nonAcademicConsultForm');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
}
$('orderReviewClose').addEventListener('click',close);$('orderReviewEdit').addEventListener('click',close);
$('orderReviewContinue').addEventListener('click',()=>{
 if(!draft)return;
 const fields=draft.form==='academic'?['name','phone','category','serviceName','price','mode','campus','program','pathway','semester','courseCode','course','details']:['name','phone','category','serviceName','price','organization','purpose','output','details'];
 const lines=['Halo Kak Fazry, saya ingin konsultasi layanan HIZVENA.',''];
 for(const key of fields)if(draft[key])lines.push(labels[key]+': '+trim(draft[key]));
 lines.push('','Mohon konfirmasi cakupan layanan, harga akhir, estimasi pengerjaan, dan ketentuan pemesanan.');
 const url='https://wa.me/6285169728694?text='+encodeURIComponent(lines.join('\n'));
 window.location.href=url;
});
dialog.addEventListener('click',event=>{if(event.target===dialog)close()});
window.HizvenaJourney={setServices,select,lookup,review};
})();
