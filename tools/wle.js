/* Review Workload Estimator - Review Consulting - runs in the browser, nothing is sent anywhere */
(function(){
  var T = window.WLE_T, root = document.getElementById('wle');
  if (!T || !root) return;
  var CAL = 'https://cal.com/reviewconsulting-jp5vvj/free-consultation';
  var st = {type:'ma', N:2000, rev:'two', hpw:8, ft:5, inc:25, ta:36, ftm:4, dx:30, rob:20};
  var FIX = {protocol:16, search:16, analysis:{sr:12, ma:24, sc:12}, writing:40};
  function el(t,a,h){var e=document.createElement(t); if(a) for(var k in a){ if(k==='text') e.textContent=a[k]; else e.setAttribute(k,a[k]); } if(h) e.innerHTML=h; return e;}
  function num(x,d){ return T.num(x,d); }
  function seg(key, opts){
    var w=el('div',{'class':'rc-seg',role:'radiogroup'});
    opts.forEach(function(o){
      var b=el('button',{type:'button',role:'radio','aria-checked':String(st[key]===o[0])});
      b.innerHTML=o[1]+(o[2]?'<small>'+o[2]+'</small>':'');
      b.addEventListener('click',function(){ st[key]=o[0]; [].forEach.call(w.children,function(c){c.setAttribute('aria-checked','false')}); b.setAttribute('aria-checked','true'); calc(); });
      w.appendChild(b);
    });
    return w;
  }
  function field(key, label, help, min, max, step, suffix){
    var wrap=el('div'); var id='wle-'+key;
    var l=el('label',{'for':id,'class':'rc-q'}); l.textContent=label; wrap.appendChild(l);
    if(help){ wrap.appendChild(el('p',{'class':'rc-help',text:help})); }
    var s=el('div',{'class':'rc-suffix'});
    var i=el('input',{id:id,type:'number',inputmode:'decimal',min:min,max:max,step:step,value:st[key]});
    i.addEventListener('input',function(){ st[key]=parseFloat(i.value); calc(); });
    s.appendChild(i); if(suffix) s.appendChild(el('span',{text:suffix})); wrap.appendChild(s);
    return wrap;
  }
  var box=el('div',{'class':'rc-box'});
  box.appendChild(el('span',{'class':'rc-q',text:T.typeQ}));
  box.appendChild(seg('type',[['sr',T.types.sr[0],T.types.sr[1]],['ma',T.types.ma[0],T.types.ma[1]],['sc',T.types.sc[0],T.types.sc[1]]]));
  box.appendChild(field('N',T.nQ,T.nH,1,200000,1,''));
  box.appendChild(el('span',{'class':'rc-q',text:T.revQ}));
  box.appendChild(seg('rev',[['two',T.revs.two[0],T.revs.two[1]],['three',T.revs.three[0],T.revs.three[1]]]));
  box.appendChild(field('hpw',T.hQ,T.hH,1,60,1,T.hU));
  var adv=el('details',{'class':'rc-adv'}); adv.appendChild(el('summary',{text:T.adv}));
  adv.appendChild(el('p',{'class':'rc-help',text:T.advH}));
  [['ft',T.a.ft,0.1,100,0.5,'%'],['inc',T.a.inc,1,100,1,'%'],['ta',T.a.ta,5,300,1,T.sec],['ftm',T.a.ftm,0.5,60,0.5,T.min],['dx',T.a.dx,5,300,5,T.min],['rob',T.a.rob,0,120,5,T.min]].forEach(function(f){
    var w=el('div'); var id='wle-'+f[0];
    w.appendChild(el('label',{'for':id,text:f[1]}));
    var s=el('div',{'class':'rc-suffix'}); var i=el('input',{id:id,type:'number',min:f[2],max:f[3],step:f[4],value:st[f[0]]});
    i.addEventListener('input',function(){ st[f[0]]=parseFloat(i.value); calc(); });
    s.appendChild(i); s.appendChild(el('span',{text:f[5]})); w.appendChild(s); adv.appendChild(w);
  });
  box.appendChild(adv);
  var err=el('p',{'class':'rc-err',role:'alert'}); err.hidden=true; box.appendChild(err);
  root.appendChild(box);
  var res=el('div',{'class':'rc-res','aria-live':'polite'}); root.appendChild(res);
  var tbl=el('div',{style:'margin-top:22px'}); root.appendChild(tbl);

  function ok(v,a,b){ return typeof v==='number' && isFinite(v) && v>=a && v<=b; }
  function calc(){
    var bad = !ok(st.N,1,200000)?T.e.N : !ok(st.hpw,1,60)?T.e.h : (!ok(st.ft,0.1,100)||!ok(st.inc,1,100)||!ok(st.ta,5,300)||!ok(st.ftm,0.5,60)||!ok(st.dx,5,300)||!ok(st.rob,0,120))?T.e.adv : '';
    err.hidden=!bad; err.textContent=bad;
    if(bad){ res.style.opacity='.35'; return; } res.style.opacity='1';
    var N=Math.round(st.N), nft=Math.max(1,Math.round(N*st.ft/100)), ninc=Math.max(1,Math.round(nft*st.inc/100));
    var two = true, three = st.rev==='three';
    var ph=[
      ['protocol', FIX.protocol],
      ['search', FIX.search],
      ['ta', N*st.ta/3600],
      ['ftx', nft*st.ftm/60],
      ['dx', ninc*st.dx/60*(two?1.25:1)],
      ['rob', st.type==='sc'?0:ninc*st.rob/60],
      ['analysis', FIX.analysis[st.type]],
      ['writing', FIX.writing]
    ];
    var total=ph.reduce(function(s,p){return s+p[1]},0);
    var weeks=total/st.hpw, months=weeks/4.345;
    var teamExtra = two ? (N*st.ta/3600 + nft*st.ftm/60) : 0;
    res.innerHTML='';
    res.appendChild(el('p',{'class':'rc-lab',text:T.youNeed}));
    var big=el('p',{'class':'rc-big'}); big.innerHTML=num(Math.round(total))+' <span>'+T.hours+'</span>'; res.appendChild(big);
    res.appendChild(el('p',{'class':'rc-sub',text:T.pace.replace('{h}',num(st.hpw)).replace('{w}',num(Math.ceil(weeks))).replace('{m}',num(months,1))}));
    res.appendChild(el('p',{'class':'rc-help',text:T.flow.replace('{N}',num(N)).replace('{ft}',num(nft)).replace('{inc}',num(ninc))}));
    res.appendChild(el('p',{'class':'rc-inv',text:(three?T.second3:T.second).replace('{x}',num(Math.round(teamExtra)))}));
    var cta=el('div',{'class':'cta',style:'justify-content:center;margin-top:16px'});
    cta.appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));
    res.appendChild(cta);
    res.appendChild(el('p',{'class':'rc-help',text:T.bookH}));
    tbl.innerHTML='';
    tbl.appendChild(el('h3',{text:T.brkT}));
    var max=Math.max.apply(null,ph.map(function(p){return p[1]}));
    var t=el('table',{'class':'rc-t'}); var tb=el('tbody');
    ph.forEach(function(p){
      if(p[1]<=0) return;
      var tr=el('tr'); tr.appendChild(el('td',{text:T.ph[p[0]]}));
      var td=el('td',{style:'width:45%'}); td.appendChild(el('div',{style:'height:12px;border-radius:6px;background:#40C4B4;width:'+Math.max(3,Math.round(p[1]/max*100))+'%','aria-hidden':'true'}));
      tr.appendChild(td);
      tr.appendChild(el('td',{style:'text-align:end;white-space:nowrap',text:num(Math.round(p[1]))+' '+T.h}));
      tb.appendChild(tr);
    });
    t.appendChild(tb); tbl.appendChild(t);
    tbl.appendChild(el('p',{'class':'rc-help',text:T.note}));
  }
  calc();
})();
