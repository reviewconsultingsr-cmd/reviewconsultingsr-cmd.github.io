/* Overlap of primary studies across reviews: corrected covered area (Pieper et al., 2014) - Review Consulting */
(function(){
var C={};
C.norm=function(s){return s.toLowerCase().replace(/\s+/g,' ').replace(/[.,;:]+$/,'').trim();};
C.parse=function(txt){var revs=[];txt.split(/\n/).forEach(function(line){line=line.trim();if(!line)return;var i=line.indexOf(':');if(i<1)return;var name=line.slice(0,i).trim();var studies=line.slice(i+1).split(/[;|]/).map(function(s){return s.trim();}).filter(Boolean);var seen={},list=[];studies.forEach(function(s){var k=C.norm(s);if(k&&!seen[k]){seen[k]=1;list.push(k);}});revs.push({name:name,studies:list});});return revs;};
C.cca=function(revs){var c=revs.length,N=0,u={};revs.forEach(function(r){N+=r.studies.length;r.studies.forEach(function(s){u[s]=(u[s]||0)+1;});});var r=Object.keys(u).length;var v=(r*c-r)?(N-r)/(r*c-r):NaN;return {N:N,r:r,c:c,cca:v,counts:u};};
C.band=function(x){x=x*100;return x<=5?0:x<=10?1:x<=15?2:3;};
window.CCAC=C;if(typeof module!=='undefined')module.exports=C;
})();
(function(){
var T=window.CCA_T,root=document.getElementById('cca'),C=window.CCAC;if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation';
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var box=el('div',{'class':'rc-box'});root.appendChild(box);
box.appendChild(el('label',{'for':'cca-in','class':'rc-q',text:T.q,style:'display:block'}));
box.appendChild(el('p',{'class':'rc-help',text:T.fmt}));
var ta=el('textarea',{id:'cca-in',rows:'8',style:'width:100%;font:15px/1.5 ui-monospace,monospace;padding:12px;border:1px solid #D6DDE6;border-radius:8px;direction:ltr'});ta.value=T.example;box.appendChild(ta);
var err=el('p',{'class':'rc-err',role:'alert'});err.hidden=true;box.appendChild(err);
var res=el('div',{'class':'rc-res','aria-live':'polite',style:'margin-bottom:36px'});root.appendChild(res);
ta.oninput=calc;
function pct(x){return T.num(x*100,1)+'%';}
function calc(){err.hidden=true;res.style.opacity='1';var revs=C.parse(ta.value).filter(function(r){return r.studies.length;});
 if(revs.length<2){err.hidden=false;err.textContent=T.e.two;res.style.opacity='.35';return;}
 var o=C.cca(revs);res.innerHTML='';
 var g=el('div',{style:'display:flex;justify-content:center;gap:36px;flex-wrap:wrap'});
 [[T.out.cca,pct(o.cca)],[T.out.band,T.bands[C.band(o.cca)]],[T.out.N,String(o.N)],[T.out.r,String(o.r)],[T.out.c,String(o.c)]].forEach(function(p,i){var c=el('div');c.appendChild(el('p',{'class':'rc-lab',text:p[0]}));c.appendChild(el('p',{'class':'rc-big',text:p[1],style:i>1?'font-size:30px':(i===1?'font-size:30px':'')}));g.appendChild(c);});res.appendChild(g);
 // pairwise
 res.appendChild(el('p',{'class':'rc-lab',text:T.pairT,style:'margin-top:18px'}));
 var tb=el('table',{style:'margin:8px auto;border-collapse:collapse;background:#fff;color:#0E2038;font-size:14px;direction:ltr'});var hr=el('tr');hr.appendChild(el('th',{text:''}));revs.forEach(function(r){hr.appendChild(el('th',{text:r.name,style:'padding:6px 8px;border:1px solid #D6DDE6'}));});tb.appendChild(hr);
 revs.forEach(function(a,i){var tr=el('tr');tr.appendChild(el('th',{text:a.name,style:'padding:6px 8px;border:1px solid #D6DDE6;text-align:left'}));revs.forEach(function(b,j){var td=el('td',{style:'padding:6px 8px;border:1px solid #D6DDE6;text-align:center'});if(i===j){td.textContent='–';}else{var x=C.cca([a,b]).cca;td.textContent=pct(x);var band=C.band(x);td.style.background=['#E8F6F4','#FFF4D6','#FFE0B2','#FFCDC7'][band];}tr.appendChild(td);});tb.appendChild(tr);});
 var wrap=el('div',{style:'overflow-x:auto'});wrap.appendChild(tb);res.appendChild(wrap);
 var multi=Object.keys(o.counts).filter(function(k){return o.counts[k]>1;}).sort(function(x,y){return o.counts[y]-o.counts[x];});
 if(multi.length){res.appendChild(el('p',{'class':'rc-lab',text:T.dupT.replace('{n}',multi.length),style:'margin-top:14px'}));res.appendChild(el('p',{'class':'rc-help',text:multi.slice(0,15).map(function(k){return k+' ('+o.counts[k]+')';}).join(', ')+(multi.length>15?' …':''),style:'direction:ltr'}));}
 var s=T.sent.split('{c}').join(o.c).split('{r}').join(o.r).split('{N}').join(o.N).split('{v}').join(pct(o.cca)).split('{b}').join(T.bands[C.band(o.cca)].toLowerCase());
 res.appendChild(el('p',{'class':'rc-lab',text:T.sentT,style:'margin-top:14px'}));res.appendChild(el('p',{'class':'rc-quote',text:s,style:'color:#0E2038;text-align:start'}));
 var cp=el('button',{'class':'rc-copy',type:'button',text:T.copy});cp.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(s);cp.textContent=T.copied;};res.appendChild(cp);
 res.appendChild(el('p',{'class':'rc-help',text:T.warn}));
 res.appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));}
calc();})();
