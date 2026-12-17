/* Retraction checker via the Crossref REST API - Review Consulting. Runs in the browser. */
(function(){
var R={};
R.extract=function(txt){var m=txt.match(/10\.\d{4,9}\/[^\s"<>,;]+/g)||[];var seen={},out=[];m.forEach(function(d){d=d.replace(/[.)\]]+$/,'');var k=d.toLowerCase();if(!seen[k]){seen[k]=1;out.push(d);}});return out;};
R.kind=function(t){t=(t||'').toLowerCase().replace(/[_-]/g,' ');if(/retract/.test(t))return 'retraction';if(/withdraw|removal/.test(t))return 'withdrawal';if(/concern/.test(t))return 'eoc';if(/correct|errat|corrig/.test(t))return 'correction';return 'other';};
R.classify=function(work,notices,doi){var f=[];var k=doi.toLowerCase();(work&&work['updated-by']||[]).forEach(function(u){f.push({kind:R.kind(u.type),doi:u.DOI||'',src:u.source||'crossref'});});
 (notices||[]).forEach(function(it){(it['update-to']||[]).forEach(function(u){if((u.DOI||'').toLowerCase()===k)f.push({kind:R.kind(u.type),doi:it.DOI||'',src:'crossref'});});});
 var seen={},out=[];f.forEach(function(x){var key=x.kind+'|'+x.doi.toLowerCase();if(!seen[key]){seen[key]=1;out.push(x);}});
 var order=['retraction','withdrawal','eoc','correction','other'];out.sort(function(a,b){return order.indexOf(a.kind)-order.indexOf(b.kind);});return out;};
window.RTCC=R;if(typeof module!=='undefined')module.exports=R;
})();
(function(){
var T=window.RT_T,root=document.getElementById('rtc'),R=window.RTCC;if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation',API='https://api.crossref.org/',MAIL='mailto=info@reviewconsulting.eu';
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var box=el('div',{'class':'rc-box'});root.appendChild(box);
box.appendChild(el('label',{'for':'rtc-in','class':'rc-q',text:T.q,style:'display:block'}));box.appendChild(el('p',{'class':'rc-help',text:T.fmt}));
var ta=el('textarea',{id:'rtc-in',rows:'7',style:'width:100%;font:15px/1.5 ui-monospace,monospace;padding:12px;border:1px solid #D6DDE6;border-radius:8px;direction:ltr',placeholder:'10.1016/S0140-6736(97)11096-0'});box.appendChild(ta);
var go=el('button',{type:'button','class':'rc-copy',text:T.run,style:'margin-top:12px;font-size:16px;padding:10px 20px'});box.appendChild(go);
var err=el('p',{'class':'rc-err',role:'alert'});err.hidden=true;box.appendChild(err);
var res=el('div',{'class':'rc-res','aria-live':'polite',style:'margin-bottom:36px'});res.hidden=true;root.appendChild(res);
function j1(u){return fetch(u).then(function(r){if(r.status===404)return null;if(!r.ok)throw new Error(r.status);return r.json();});}
async function j(u){for(var t=0;t<3;t++){try{return await j1(u);}catch(e){if(t===2)throw e;await sleep(800*(t+1));}}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
go.onclick=async function(){var dois=R.extract(ta.value);err.hidden=true;if(!dois.length){err.hidden=false;err.textContent=T.e.none;return;}if(dois.length>100){dois=dois.slice(0,100);}
 go.disabled=true;res.hidden=false;res.innerHTML='';var prog=el('p',{'class':'rc-lab'});res.appendChild(prog);
 var tb=el('table',{style:'width:100%;border-collapse:collapse;background:#fff;color:#0E2038;font-size:14px;text-align:start'});var h=el('tr');[T.col.doi,T.col.title,T.col.status].forEach(function(x){h.appendChild(el('th',{text:x,style:'padding:8px;border-bottom:2px solid #D6DDE6;text-align:start'}));});tb.appendChild(h);var wrap=el('div',{style:'overflow-x:auto'});wrap.appendChild(tb);res.appendChild(wrap);
 var n={retraction:0,flag:0,ok:0,nf:0,er:0},rows=[];
 for(var i=0;i<dois.length;i++){var d=dois[i];prog.textContent=T.checking.replace('{i}',i+1).replace('{n}',dois.length);var title='',st,flags=[];
  try{var w=await j(API+'works/'+encodeURIComponent(d)+'?'+MAIL);var nt=null;try{nt=await j(API+'works?filter=updates:'+d+'&rows=20&'+MAIL);}catch(e2){nt=null;}
   if(!w&&!(nt&&nt.message.items.length)){st='nf';}else{title=w&&w.message.title&&w.message.title[0]||'';flags=R.classify(w&&w.message,nt&&nt.message.items,d);st=flags.length?(flags[0].kind==='retraction'||flags[0].kind==='withdrawal'?'retraction':'flag'):'ok';}}
  catch(e){st='er';}
  n[st]++;var tr=el('tr');tr.appendChild(el('td',{style:'padding:8px;border-bottom:1px solid #EEF2F6;direction:ltr;word-break:break-all'},'<a href="https://doi.org/'+encodeURI(d)+'" target="_blank" rel="noopener">'+d.replace(/</g,'&lt;')+'</a>'));tr.appendChild(el('td',{text:title,style:'padding:8px;border-bottom:1px solid #EEF2F6'}));
  var td=el('td',{style:'padding:8px;border-bottom:1px solid #EEF2F6;font-weight:600'});
  if(st==='ok'){td.textContent=T.st.ok;td.style.color='#1C7A70';}else if(st==='nf'){td.textContent=T.st.nf;td.style.color='#4E5D71';}else if(st==='er'){td.textContent=T.st.er;td.style.color='#4E5D71';}
  else{td.innerHTML=flags.map(function(f){return '<span style="display:inline-block;margin:2px 0;padding:2px 8px;border-radius:999px;background:'+(f.kind==='retraction'||f.kind==='withdrawal'?'#FFCDC7':'#FFF4D6')+'">'+T.kind[f.kind]+'</span>'+(f.doi?' <a href="https://doi.org/'+encodeURI(f.doi)+'" target="_blank" rel="noopener" style="font-weight:400">'+T.notice+'</a>':'');}).join('<br>');}
  tr.appendChild(td);tb.appendChild(tr);await sleep(150);}
 prog.textContent=T.summary.replace('{n}',dois.length).replace('{r}',n.retraction).replace('{f}',n.flag).replace('{nf}',n.nf+n.er);
 res.appendChild(el('p',{'class':'rc-help',text:T.warn}));
 res.appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));
 go.disabled=false;};
})();
