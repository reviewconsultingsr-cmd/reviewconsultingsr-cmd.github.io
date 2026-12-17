/* Hazard ratio from published summary data (Tierney et al., 2007) - Review Consulting */
(function(){
var H={};
H.qnorm=function(p){var a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416],pl=0.02425,q,r;if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);};
H.fromCI=function(hr,lo,hi,lvl){var z=H.qnorm(1-(1-lvl)/2);var se=(Math.log(hi)-Math.log(lo))/(2*z);return {ln:Math.log(hr),se:se};};
H.fromP=function(p,V,favoursExp){var z=H.qnorm(1-p/2);var oe=Math.sqrt(V)*z*(favoursExp?-1:1);return {ln:oe/V,se:1/Math.sqrt(V)};};
H.Vtotal=function(O,ratio){return O*ratio/Math.pow(1+ratio,2);};
H.Varms=function(o1,o2){return o1*o2/(o1+o2);};
H.out=function(r){return {hr:Math.exp(r.ln),lo:Math.exp(r.ln-1.959964*r.se),hi:Math.exp(r.ln+1.959964*r.se),ln:r.ln,se:r.se};};
window.HRC=H; if(typeof module!=='undefined')module.exports=H;
})();
(function(){
var T=window.HR_T,root=document.getElementById('hrc'),H=window.HRC;if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation',mode='ci';
var F={ci:['hr','lo','hi','lvl'],pt:['p','O','ratio','dir'],pa:['p','o1','o2','dir']};
var v={hr:0.75,lo:0.6,hi:0.94,lvl:95,p:0.01,O:200,ratio:1,dir:'exp',o1:90,o2:110};
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var box=el('div',{'class':'rc-box'});box.appendChild(el('span',{'class':'rc-q',text:T.q}));
var seg=el('div',{'class':'rc-seg',role:'radiogroup'});
Object.keys(F).forEach(function(k){var b=el('button',{type:'button',role:'radio','aria-checked':String(k===mode)});b.innerHTML=T.modes[k][0]+'<small>'+T.modes[k][1]+'</small>';b.onclick=function(){mode=k;[].forEach.call(seg.children,function(c){c.setAttribute('aria-checked','false')});b.setAttribute('aria-checked','true');draw();};seg.appendChild(b);});
box.appendChild(seg);var form=el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-top:16px'});box.appendChild(form);
var err=el('p',{'class':'rc-err',role:'alert'});err.hidden=true;box.appendChild(err);root.appendChild(box);
var res=el('div',{'class':'rc-res','aria-live':'polite',style:'margin-bottom:36px'});root.appendChild(res);
function draw(){form.innerHTML='';F[mode].forEach(function(k){var w=el('div');var id='hrc-'+k;w.appendChild(el('label',{'for':id,text:T.f[k],style:'display:block;font-weight:600;color:#0E2038;margin-bottom:4px'}));var i;
 if(k==='dir'){i=el('select',{id:id});[['exp',T.dirExp],['ctl',T.dirCtl]].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if(v.dir===o[0])op.selected=true;i.appendChild(op);});i.onchange=function(){v.dir=i.value;calc();};}
 else{i=el('input',{id:id,type:'number',step:'any',value:v[k]});i.oninput=function(){v[k]=parseFloat(i.value);calc();};}
 w.appendChild(i);form.appendChild(w);});calc();}
function bad(m){err.hidden=false;err.textContent=m;res.style.opacity='.35';}
function f(x,d){return T.num(x,d===undefined?2:d);}
function calc(){err.hidden=true;res.style.opacity='1';var r,s,ref='Tierney et al., 2007';
 for(var i=0;i<F[mode].length;i++){var k=F[mode][i];if(k!=='dir'&&!(typeof v[k]==='number'&&isFinite(v[k])))return bad(T.e.empty);}
 if(mode==='ci'){if(!(v.lo>0&&v.hr>0&&v.hi>0&&v.lo<v.hr&&v.hr<v.hi))return bad(T.e.ci);if(!(v.lvl>50&&v.lvl<100))return bad(T.e.lvl);r=H.fromCI(v.hr,v.lo,v.hi,v.lvl/100);}
 else{if(!(v.p>0&&v.p<1))return bad(T.e.p);var V;if(mode==='pt'){if(!(v.O>0&&v.ratio>0))return bad(T.e.pos);V=H.Vtotal(v.O,v.ratio);}else{if(!(v.o1>0&&v.o2>0))return bad(T.e.pos);V=H.Varms(v.o1,v.o2);}r=H.fromP(v.p,V,v.dir==='exp');}
 var o=H.out(r);res.innerHTML='';var g=el('div',{style:'display:flex;justify-content:center;gap:36px;flex-wrap:wrap'});
 [[T.out.hr,f(o.hr)],[T.out.ci,f(o.lo)+' '+T.to+' '+f(o.hi)],[T.out.ln,f(o.ln,4)],[T.out.se,f(o.se,4)]].forEach(function(p,ix){var c=el('div');c.appendChild(el('p',{'class':'rc-lab',text:p[0]}));c.appendChild(el('p',{'class':ix<2?'rc-big':'rc-big',text:p[1],style:ix<2?'':'font-size:30px'}));g.appendChild(c);});
 res.appendChild(g);
 s=T.sent[mode];res.appendChild(el('p',{'class':'rc-lab',text:T.sentT,style:'margin-top:14px'}));res.appendChild(el('p',{'class':'rc-quote',text:s,style:'color:#0E2038;text-align:start'}));
 var cp=el('button',{'class':'rc-copy',type:'button',text:T.copy});cp.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(s);cp.textContent=T.copied;};res.appendChild(cp);
 if(mode!=='ci')res.appendChild(el('p',{'class':'rc-help',text:T.warn}));
 res.appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));}
draw();})();
