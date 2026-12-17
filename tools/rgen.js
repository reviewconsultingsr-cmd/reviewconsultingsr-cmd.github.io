/* R script generator for meta-analysis with metafor - Review Consulting */
(function(){
var M={};
M.measures={bin:['OR','RR','RD'],cont:['SMD','MD','ROM'],prop:['PLO','PFT','PR'],gen:['GEN'],cor:['ZCOR']};
M.ratio=function(m){return m==='OR'||m==='RR'||m==='ROM'||m==='GEN_LOG';};
M.build=function(o,T){var L=[];var q=function(s){L.push(s);};
 q('# '+T.c.head);q('# '+T.c.made+' https://reviewconsulting.eu/tools/');q('# '+T.c.pkg);q('');
 q('# install.packages("metafor")   # '+T.c.once);q('library(metafor)');q('');
 q('# '+T.c.data);var cols={bin:'study, '+(o.sub?o.sub+', ':'')+'e1, n1, e2, n2',cont:'study, '+(o.sub?o.sub+', ':'')+'m1, sd1, n1, m2, sd2, n2',prop:'study, '+(o.sub?o.sub+', ':'')+'events, n',gen:'study, '+(o.sub?o.sub+', ':'')+'yi, sei',cor:'study, '+(o.sub?o.sub+', ':'')+'ri, ni'}[o.type];
 q('# '+T.c.cols+' '+cols);q('dat <- read.csv("my_data.csv")');q('');
 q('# '+T.c.es);
 if(o.type==='bin')q('dat <- escalc(measure = "'+o.m+'", ai = e1, n1i = n1, ci = e2, n2i = n2, data = dat, slab = study)');
 if(o.type==='cont')q('dat <- escalc(measure = "'+o.m+'", m1i = m1, sd1i = sd1, n1i = n1, m2i = m2, sd2i = sd2, n2i = n2, data = dat, slab = study)');
 if(o.type==='prop')q('dat <- escalc(measure = "'+o.m+'", xi = events, ni = n, data = dat, slab = study)');
 if(o.type==='cor')q('dat <- escalc(measure = "ZCOR", ri = ri, ni = ni, data = dat, slab = study)');
 if(o.type==='gen'){q('# '+T.c.gen);q('dat$yi <- dat$yi');q('dat$vi <- dat$sei^2');}
 q('');q('# '+(o.model==='EE'?T.c.fixed:T.c.random));
 var args='yi, vi, data = dat, method = "'+o.model+'"'+(o.model!=='EE'&&o.knha?', test = "knha"':'')+(o.type==='gen'?', slab = study':'');
 q('res <- rma('+args+')');q('summary(res)');
 var tf='';if(o.type==='bin'&&o.m!=='RD'||o.type==='cont'&&o.m==='ROM'||o.type==='gen'&&o.log)tf='exp';if(o.type==='prop'&&o.m==='PLO')tf='transf.ilogit';if(o.type==='prop'&&o.m==='PFT')tf='transf.ipft.hm';if(o.type==='cor')tf='transf.ztor';
 var tfa=tf?(tf==='transf.ipft.hm'?', transf = transf.ipft.hm, targs = list(ni = dat$n)':', transf = '+tf):'';
 q('predict(res'+tfa+')   # '+T.c.pred);q('');
 if(o.forest){q('# '+T.c.forest);var fa=tf==='exp'?', atransf = exp':(tf?(tf==='transf.ipft.hm'?', transf = transf.ipft.hm, targs = list(ni = dat$n)':', transf = '+tf):'');q('forest(res'+fa+', header = TRUE)');q('');}
 if(o.funnel){q('# '+T.c.funnel);q('funnel(res)');q('regtest(res)   # '+T.c.egger);q('');}
 if(o.loo){q('# '+T.c.loo);q('l1o <- leave1out(res'+(tf==='exp'?', transf = exp':'')+')');q('l1o');q('');q('# '+T.c.inf);q('inf <- influence(res)');q('plot(inf)');q('');}
 if(o.sub){q('# '+T.c.sub);q('res_sub <- rma(yi, vi, mods = ~ factor('+o.sub+'), data = dat, method = "'+o.model+'"'+(o.model!=='EE'&&o.knha?', test = "knha"':'')+')');q('res_sub   # '+T.c.qm);q('');}
 q('# '+T.c.save);q('# sink("results.txt"); print(res); sink()');
 return L.join('\n');};
window.RGEN=M;if(typeof module!=='undefined')module.exports=M;
})();
(function(){
var T=window.RG_T,root=document.getElementById('rgen'),M=window.RGEN;if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation';
var o={type:'bin',m:'OR',model:'REML',knha:true,forest:true,funnel:true,loo:true,sub:'',log:true};
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var box=el('div',{'class':'rc-box'});root.appendChild(box);
box.appendChild(el('span',{'class':'rc-q',text:T.q}));
var seg=el('div',{'class':'rc-seg',role:'radiogroup'});Object.keys(M.measures).forEach(function(k){var b=el('button',{type:'button',role:'radio','aria-checked':String(k===o.type)});b.innerHTML=T.types[k][0]+'<small>'+T.types[k][1]+'</small>';b.onclick=function(){o.type=k;o.m=M.measures[k][0];[].forEach.call(seg.children,function(c){c.setAttribute('aria-checked','false')});b.setAttribute('aria-checked','true');fillM();calc();};seg.appendChild(b);});box.appendChild(seg);
var g=el('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:14px'});box.appendChild(g);
function field(lbl,node){var w=el('div');w.appendChild(el('label',{text:lbl,style:'display:block;font-weight:600;color:#0E2038;margin-bottom:4px'}));w.appendChild(node);g.appendChild(w);return w;}
var ms=el('select');ms.onchange=function(){o.m=ms.value;calc();};var mw=field(T.measureL,ms);
var logc=el('select');[['1',T.logY],['0',T.logN]].forEach(function(x){logc.appendChild(el('option',{value:x[0],text:x[1]}));});logc.onchange=function(){o.log=logc.value==='1';calc();};var lw=field(T.logL,logc);
function fillM(){ms.innerHTML='';M.measures[o.type].forEach(function(m){ms.appendChild(el('option',{value:m,text:T.mnames[m]}));});mw.style.display=o.type==='gen'||o.type==='cor'?'none':'';lw.style.display=o.type==='gen'?'':'none';}
var mod=el('select');[['REML',T.models.REML],['DL',T.models.DL],['EE',T.models.EE]].forEach(function(x){mod.appendChild(el('option',{value:x[0],text:x[1]}));});mod.onchange=function(){o.model=mod.value;calc();};field(T.modelL,mod);
var sub=el('input',{type:'text',placeholder:T.subPh});sub.oninput=function(){o.sub=sub.value.trim().replace(/[^A-Za-z0-9_.]/g,'');calc();};field(T.subL,sub);
var cb=el('div',{style:'display:flex;flex-wrap:wrap;gap:18px;margin-top:14px'});box.appendChild(cb);
[['knha',T.opt.knha],['forest',T.opt.forest],['funnel',T.opt.funnel],['loo',T.opt.loo]].forEach(function(x){var l=el('label',{style:'display:inline-flex;gap:8px;align-items:center;color:#0E2038;white-space:nowrap;width:auto'});var c0=0;var c=el('input',{type:'checkbox',style:'width:auto;margin:0'});c.checked=o[x[0]];c.onchange=function(){o[x[0]]=c.checked;calc();};l.appendChild(c);l.appendChild(document.createTextNode(x[1]));cb.appendChild(l);});
var res=el('div',{'class':'rc-res',style:'margin-bottom:36px;text-align:start'});root.appendChild(res);
var pre=el('pre',{style:'background:#0B1A2E;color:#E6EDF5;padding:18px;border-radius:10px;overflow:auto;font:13.5px/1.55 ui-monospace,Menlo,Consolas,monospace;direction:ltr;text-align:left;white-space:pre'});
fillM();
function calc(){var code=M.build(o,T);res.innerHTML='';res.appendChild(el('p',{'class':'rc-lab',text:T.outT}));pre.textContent=code;res.appendChild(pre);
 var bar=el('div',{style:'display:flex;gap:10px;flex-wrap:wrap;justify-content:center'});
 var cp=el('button',{'class':'rc-copy',type:'button',text:T.copy});cp.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(code);cp.textContent=T.copied;};bar.appendChild(cp);
 var dl=el('button',{'class':'rc-copy',type:'button',text:T.dl});dl.onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='meta_analysis.R';a.click();};bar.appendChild(dl);
 var tpl=el('button',{'class':'rc-copy',type:'button',text:T.tpl});tpl.onclick=function(){var hdr={bin:'study,e1,n1,e2,n2',cont:'study,m1,sd1,n1,m2,sd2,n2',prop:'study,events,n',gen:'study,yi,sei',cor:'study,ri,ni'}[o.type];if(o.sub){var p=hdr.split(',');p.splice(1,0,o.sub);hdr=p.join(',');}var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([hdr+'\n'],{type:'text/csv'}));a.download='my_data.csv';a.click();};bar.appendChild(tpl);
 res.appendChild(bar);res.appendChild(el('p',{'class':'rc-help',text:T.warn}));
 res.appendChild(el('div',{style:'text-align:center'})).appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));}
calc();})();
