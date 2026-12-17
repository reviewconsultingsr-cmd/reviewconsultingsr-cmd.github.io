/* Mean & SD Converter - Review Consulting - all maths runs in the browser */
(function(){
var MS={};
// inverse standard normal (Acklam)
MS.qnorm=function(p){var a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416],pl=0.02425,q,r;
if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);};
function lgam(x){var g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5],y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);var s=1.000000000190015;for(var j=0;j<6;j++)s+=g[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
function betacf(a,b,x){var qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;var h=d;for(var m=1;m<=200;m++){var m2=2*m,aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;var del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break;}return h;}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;var bt=Math.exp(lgam(a+b)-lgam(a)-lgam(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b;}
MS.pt=function(t,df){var x=df/(df+t*t),p=0.5*ibeta(x,df/2,0.5);return t>0?1-p:p;};
MS.qt=function(p,df){var lo=0,hi=1000;for(var i=0;i<200;i++){var mid=(lo+hi)/2;if(MS.pt(mid,df)<p)lo=mid;else hi=mid;}return (lo+hi)/2;};
// Wan et al. 2014 + Luo et al. 2018
MS.fromIQR=function(q1,m,q3,n){var mean=(0.7+0.39/n)*(q1+q3)/2+(0.3-0.39/n)*m;var sd=(q3-q1)/(2*MS.qnorm((0.75*n-0.125)/(n+0.25)));return {mean:mean,sd:sd};};
MS.fromRange=function(a,m,b,n){var w=4/(4+Math.pow(n,0.75));var mean=w*(a+b)/2+(1-w)*m;var sd=(b-a)/(2*MS.qnorm((n-0.375)/(n+0.25)));return {mean:mean,sd:sd};};
MS.fromAll=function(a,q1,m,q3,b,n){var w1=2.2/(2.2+Math.pow(n,0.75)),w2=0.7-0.72/Math.pow(n,0.55);var mean=w1*(a+b)/2+w2*(q1+q3)/2+(1-w1-w2)*m;var sd=(b-a)/(4*MS.qnorm((n-0.375)/(n+0.25)))+(q3-q1)/(4*MS.qnorm((0.75*n-0.125)/(n+0.25)));return {mean:mean,sd:sd};};
MS.fromSE=function(se,n){return se*Math.sqrt(n);};
MS.fromCI=function(lo,hi,n){var t=n<60?MS.qt(0.975,n-1):1.959964;return Math.sqrt(n)*(hi-lo)/(2*t);};
MS.combine=function(n1,m1,s1,n2,m2,s2){var n=n1+n2,m=(n1*m1+n2*m2)/n;var sd=Math.sqrt(((n1-1)*s1*s1+(n2-1)*s2*s2+n1*n2/n*(m1*m1+m2*m2-2*m1*m2))/(n-1));return {n:n,mean:m,sd:sd};};
window.MSC=MS;
if(typeof module!=='undefined')module.exports=MS;
})();
(function(){
var T=window.MSC_T,root=document.getElementById('msc'),M=window.MSC;if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation';
var mode='iqr';
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var F={iqr:['n','q1','med','q3'],range:['n','min','med','max'],all:['n','min','q1','med','q3','max'],se:['n','mean','se'],ci:['n','mean','lo','hi'],comb:['n1','m1','s1','n2','m2','s2']};
var vals={n:50,q1:10,med:15,q3:22,min:2,max:40,mean:12,se:1.2,lo:10,hi:14,n1:20,m1:10,s1:2,n2:30,m2:12,s2:3};
var box=el('div',{'class':'rc-box'});box.appendChild(el('span',{'class':'rc-q',text:T.q}));
var seg=el('div',{'class':'rc-seg',role:'radiogroup'});
Object.keys(F).forEach(function(k){var b=el('button',{type:'button',role:'radio','aria-checked':String(k===mode)});b.innerHTML=T.modes[k][0]+'<small>'+T.modes[k][1]+'</small>';b.onclick=function(){mode=k;[].forEach.call(seg.children,function(c){c.setAttribute('aria-checked','false')});b.setAttribute('aria-checked','true');draw();};seg.appendChild(b);});
box.appendChild(seg);var form=el('div',{'class':'rc-grid',style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:16px'});box.appendChild(form);
var err=el('p',{'class':'rc-err',role:'alert'});err.hidden=true;box.appendChild(err);root.appendChild(box);
var res=el('div',{'class':'rc-res','aria-live':'polite',style:'margin-bottom:36px'});root.appendChild(res);
function fmt(x){return T.num(x);}
function draw(){form.innerHTML='';F[mode].forEach(function(k){var w=el('div');var id='msc-'+k;w.appendChild(el('label',{'for':id,text:T.f[k],style:'display:block;font-weight:600;color:#0E2038;margin-bottom:4px'}));var i=el('input',{id:id,type:'number',step:'any',value:vals[k]});i.oninput=function(){vals[k]=parseFloat(i.value);calc();};w.appendChild(i);form.appendChild(w);});calc();}
function bad(msg){err.hidden=false;err.textContent=msg;res.style.opacity='.35';}
function calc(){err.hidden=true;res.style.opacity='1';var v=vals,r,sd,ref,sent;
 for(var i=0;i<F[mode].length;i++){var x=v[F[mode][i]];if(typeof x!=='number'||!isFinite(x))return bad(T.e.empty);}
 var nn=mode==='comb'?[v.n1,v.n2]:[v.n];if(nn.some(function(n){return n<2||Math.round(n)!==n;}))return bad(T.e.n);
 if(mode==='iqr'){if(!(v.q1<=v.med&&v.med<=v.q3)||v.q1===v.q3)return bad(T.e.order);r=M.fromIQR(v.q1,v.med,v.q3,v.n);ref='Luo et al., 2018; Wan et al., 2014';}
 if(mode==='range'){if(!(v.min<=v.med&&v.med<=v.max)||v.min===v.max)return bad(T.e.order);r=M.fromRange(v.min,v.med,v.max,v.n);ref='Luo et al., 2018; Wan et al., 2014';}
 if(mode==='all'){if(!(v.min<=v.q1&&v.q1<=v.med&&v.med<=v.q3&&v.q3<=v.max)||v.min===v.max)return bad(T.e.order);r=M.fromAll(v.min,v.q1,v.med,v.q3,v.max,v.n);ref='Luo et al., 2018; Wan et al., 2014';}
 if(mode==='se'){if(v.se<=0)return bad(T.e.pos);r={mean:v.mean,sd:M.fromSE(v.se,v.n)};ref='Higgins et al., 2023';}
 if(mode==='ci'){if(v.hi<=v.lo)return bad(T.e.ci);r={mean:v.mean,sd:M.fromCI(v.lo,v.hi,v.n)};ref='Higgins et al., 2023';}
 if(mode==='comb'){if(v.s1<0||v.s2<0)return bad(T.e.pos);r=M.combine(v.n1,v.m1,v.s1,v.n2,v.m2,v.s2);ref='Higgins et al., 2023';}
 res.innerHTML='';var g=el('div',{style:'display:flex;justify-content:center;gap:40px;flex-wrap:wrap'});
 [['mean',r.mean],['sd',r.sd]].concat(mode==='comb'?[['n',r.n]]:[]).forEach(function(p){var c=el('div');c.appendChild(el('p',{'class':'rc-lab',text:T.out[p[0]]}));c.appendChild(el('p',{'class':'rc-big',text:p[0]==='n'?String(p[1]):fmt(p[1])}));g.appendChild(c);});
 res.appendChild(g);
 var s=T.sent[mode].replace('{ref}',ref);res.appendChild(el('p',{'class':'rc-lab',text:T.sentT,style:'margin-top:14px'}));var q=el('p',{'class':'rc-quote',text:s,style:'color:#0E2038;text-align:start'});res.appendChild(q);
 var cp=el('button',{'class':'rc-copy',type:'button',text:T.copy});cp.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(s);cp.textContent=T.copied;};res.appendChild(cp);
 if(mode==='iqr'||mode==='range'||mode==='all')res.appendChild(el('p',{'class':'rc-help',text:T.skew}));
 var a=el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'});res.appendChild(a);
}
draw();})();
