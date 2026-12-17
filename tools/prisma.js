/* PRISMA 2020 checklist filler - Review Consulting. Item descriptions are short paraphrases; see Page et al. (2021) for the official checklist. */
(function(){
var I=[['Title','1','Title','Say in the title that the report is a systematic review.'],
['Abstract','2','Abstract','Give a structured summary (see the PRISMA 2020 for Abstracts checklist).'],
['Introduction','3','Rationale','Explain why the review is needed, given what is already known.'],
['Introduction','4','Objectives','State the objectives or questions the review addresses.'],
['Methods','5','Eligibility criteria','Give inclusion and exclusion criteria and how studies were grouped.'],
['Methods','6','Information sources','List every database, register and other source, with the date last searched.'],
['Methods','7','Search strategy','Give the full search for every database, register and website, with filters.'],
['Methods','8','Selection process','Explain how studies were screened: how many reviewers, independently or not, tools used.'],
['Methods','9','Data collection process','Explain how data were extracted, by how many reviewers, and how confirmed.'],
['Methods','10a','Data items: outcomes','List and define the outcomes sought and which results were collected.'],
['Methods','10b','Data items: other variables','List the other variables collected (participants, interventions, funding) and assumptions.'],
['Methods','11','Study risk of bias assessment','Name the risk of bias tools and how they were applied.'],
['Methods','12','Effect measures','State the effect measure for each outcome (for example risk ratio, mean difference).'],
['Methods','13a','Synthesis methods: eligibility','Explain how studies were chosen for each synthesis.'],
['Methods','13b','Synthesis methods: data preparation','Describe conversions and handling of missing summary statistics.'],
['Methods','13c','Synthesis methods: tabulation and display','Describe how results were tabulated or shown in figures.'],
['Methods','13d','Synthesis methods: methods used','Describe the synthesis and its rationale, the model and heterogeneity measures, and software.'],
['Methods','13e','Synthesis methods: heterogeneity','Describe methods to explore heterogeneity (subgroups, meta-regression).'],
['Methods','13f','Synthesis methods: sensitivity analyses','Describe sensitivity analyses used to test robustness.'],
['Methods','14','Reporting bias assessment','Describe how bias from missing results was assessed.'],
['Methods','15','Certainty assessment','Describe how certainty in the evidence was assessed (for example GRADE).'],
['Results','16a','Study selection','Report the search and selection results, ideally with a flow diagram.'],
['Results','16b','Study selection: exclusions','Cite studies that seemed eligible but were excluded, with reasons.'],
['Results','17','Study characteristics','Cite each included study and present its characteristics.'],
['Results','18','Risk of bias in studies','Present the risk of bias assessment for each study.'],
['Results','19','Results of individual studies','For each outcome, give each study\'s summary statistics and effect estimate with precision.'],
['Results','20a','Results of syntheses: characteristics','Summarise the characteristics and risk of bias of contributing studies.'],
['Results','20b','Results of syntheses: statistics','Present each synthesis: estimate, precision and heterogeneity.'],
['Results','20c','Results of syntheses: heterogeneity','Present the results of investigations of heterogeneity.'],
['Results','20d','Results of syntheses: sensitivity','Present the results of sensitivity analyses.'],
['Results','21','Reporting biases','Present the assessment of bias from missing results.'],
['Results','22','Certainty of evidence','Present the certainty of evidence for each outcome.'],
['Discussion','23a','Discussion: interpretation','Interpret the results in the context of other evidence.'],
['Discussion','23b','Discussion: limitations of evidence','Discuss limitations of the included evidence.'],
['Discussion','23c','Discussion: limitations of review','Discuss limitations of the review processes.'],
['Discussion','23d','Discussion: implications','Discuss implications for practice, policy and research.'],
['Other information','24a','Registration','Give the registration name and number, or say it was not registered.'],
['Other information','24b','Protocol','Say where the protocol can be accessed, or that none was prepared.'],
['Other information','24c','Amendments','Describe and explain any changes to the registration or protocol.'],
['Other information','25','Support','Describe funding and the role of funders.'],
['Other information','26','Competing interests','Declare the authors\' competing interests.'],
['Other information','27','Availability of data, code and materials','Say what is publicly available and where (data, code, forms).']];
window.PRISMA_ITEMS=I;
var T=window.PR_T,root=document.getElementById('prisma');if(!T||!root)return;
var CAL='https://cal.com/reviewconsulting-jp5vvj/free-consultation',KEY='rc_prisma2020';
var st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){st={};}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k]);}if(h)e.innerHTML=h;return e;}
var box=el('div',{'class':'rc-box',style:'text-align:start'});root.appendChild(box);
box.appendChild(el('span',{'class':'rc-q',text:T.q}));box.appendChild(el('p',{'class':'rc-help',text:T.fmt}));
var bar=el('div',{style:'height:12px;background:#EEF2F6;border-radius:999px;overflow:hidden;margin:10px 0'});var fill=el('div',{style:'height:100%;width:0;background:#40C4B4;transition:width .3s'});bar.appendChild(fill);box.appendChild(bar);var pl=el('p',{'class':'rc-lab',style:'margin:0 0 10px'});box.appendChild(pl);
var wrap=el('div',{style:'overflow-x:auto'});var tb=el('table',{style:'width:100%;border-collapse:collapse;font-size:14px;color:#0E2038;direction:ltr'});wrap.appendChild(tb);box.appendChild(wrap);
var sec='';I.forEach(function(it){if(it[0]!==sec){sec=it[0];var tr=el('tr');tr.appendChild(el('th',{colspan:'4',text:sec,style:'text-align:left;padding:14px 6px 6px;border-bottom:2px solid #D6DDE6;font-size:15px'}));tb.appendChild(tr);}
 var tr=el('tr');var s=st[it[1]]||{};tr.appendChild(el('td',{text:it[1],style:'padding:8px 6px;border-bottom:1px solid #EEF2F6;font-weight:700;vertical-align:top;width:42px'}));
 var d=el('td',{style:'padding:8px 6px;border-bottom:1px solid #EEF2F6;vertical-align:top'});d.appendChild(el('strong',{text:it[2]}));d.appendChild(el('div',{text:it[3],style:'color:#4E5D71;font-size:13px'}));tr.appendChild(d);
 var c1=el('td',{style:'padding:8px 6px;border-bottom:1px solid #EEF2F6;vertical-align:top;min-width:150px'});var inp=el('input',{type:'text',placeholder:T.locPh,value:s.loc||'','aria-label':T.loc+' '+it[1],style:'width:100%'});inp.oninput=function(){st[it[1]]=st[it[1]]||{};st[it[1]].loc=inp.value;save();prog();};c1.appendChild(inp);tr.appendChild(c1);
 var c2=el('td',{style:'padding:8px 6px;border-bottom:1px solid #EEF2F6;vertical-align:top;min-width:130px'});var sel=el('select',{'aria-label':T.status+' '+it[1]});[['',T.s.todo],['yes',T.s.yes],['na',T.s.na]].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if((s.st||'')===o[0])op.selected=true;sel.appendChild(op);});sel.onchange=function(){st[it[1]]=st[it[1]]||{};st[it[1]].st=sel.value;save();prog();};c2.appendChild(sel);tr.appendChild(c2);tb.appendChild(tr);});
function done(){return I.filter(function(it){var s=st[it[1]]||{};return s.st==='yes'||s.st==='na';}).length;}
function prog(){var n=done();fill.style.width=(100*n/I.length)+'%';pl.textContent=T.prog.replace('{n}',n).replace('{t}',I.length);}
var res=el('div',{'class':'rc-res',style:'margin-bottom:36px'});root.appendChild(res);
var bb=el('div',{style:'display:flex;gap:10px;flex-wrap:wrap;justify-content:center'});res.appendChild(bb);
function rows(){return I.map(function(it){var s=st[it[1]]||{};return [it[0],it[1],it[2],s.st==='na'?T.s.na:(s.loc||'')];});}
var csv=el('button',{'class':'rc-copy',type:'button',text:T.csv});csv.onclick=function(){var r=[['Section','Item','Topic','Location reported']].concat(rows());var t=r.map(function(x){return x.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"';}).join(',');}).join('\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='PRISMA_2020_checklist.csv';a.click();};bb.appendChild(csv);
var cp=el('button',{'class':'rc-copy',type:'button',text:T.copyT});cp.onclick=function(){var t=[['Section','Item','Topic','Location reported']].concat(rows()).map(function(x){return x.join('\t');}).join('\n');navigator.clipboard&&navigator.clipboard.writeText(t);cp.textContent=T.copied;};bb.appendChild(cp);
var clr=el('button',{'class':'rc-copy',type:'button',text:T.clear,style:'background:#fff;color:#0E2038'});clr.onclick=function(){st={};save();location.reload();};bb.appendChild(clr);
res.appendChild(el('p',{'class':'rc-help',text:T.warn}));
res.appendChild(el('a',{href:CAL,target:'_blank',rel:'noopener',text:T.book,style:'display:inline-block;margin-top:14px;background:#FFC857;color:#0E2038;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none'}));
prog();})();
