// Run: node tests/lead-check.cjs. Uses synthetic data and minimal DOM scaffolding.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const elements=new Map();
function element(id='',markup=''){const value=markup.match(/\bvalue="([^"]*)"/)?.[1]||'';return {id,value,hidden:/\bhidden\b/.test(markup),dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(name,fn){(this.listeners??={})[name]=fn},replaceChildren(){},append(){},focus(){},scrollIntoView(){},click(){this.onclick?.()},checked:false,innerHTML:'',textContent:''}}
for(const tag of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)){assert(!elements.has(tag[1]),'Duplicate ID: '+tag[1]);elements.set(tag[1],element(tag[1],tag[0]))}
const stockRows=[],leadRows=[];
const document={getElementById:id=>elements.get(id)||null,documentElement:element(),addEventListener(){},createElement:()=>element(),querySelectorAll:sel=>sel==='[data-lead-row]'?leadRows:sel==='[data-stock-row]'?stockRows:[]};
const storage=new Map();
const context=vm.createContext({document,window:{scrollTo(){},addEventListener(){},print(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},MutationObserver:class{observe(){}},TextEncoder,TextDecoder,Blob,URL,AbortController,console,confirm:()=>true,setTimeout,clearTimeout,setInterval,clearInterval});
const run=s=>vm.runInContext(s,context);
for(const src of html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g))vm.runInContext(fs.readFileSync(path.join(root,src[1]),'utf8'),context,{filename:src[1]});
const get=id=>elements.get(id);
function check(sku,qty,expected){get('leadSku').value=sku;get('leadQty').value=String(qty);run('refreshLeadCalculator()');assert.equal(get('leadEstimate').textContent,expected)}
check('TEST-A',10,'Stock verification required');
run(`for(const [code,category] of [['TEST-A','A'],['TEST-B','B'],['TEST-C','C'],['TEST-D','C'],['TEST-E','A'],['TEST-F','C'],['TEST-G','']]){const x={code,name:code,category,detail:'Synthetic'};byCode.set(code,x);DATA.push(x)}
const sample={name:'Synthetic',rows:[['Article NO','READY STOCK','UPCOMING FEB'],['TEST-A','12','0'],['TEST-B','0','0'],['TEST-C','1','0'],['TEST-D','2','5'],['TEST-E','0','0'],['TEST-F','8','0'],['TEST-F','9','0'],['TEST-G','0','0']]};
stockBook=[sample];$('stockSheet').value='0';$('stockHeader').value='1';stockColumns();`);
assert.equal(get('stockUpcoming').value,'2');
run("applyStockRows(parseStockRows(sample,1,'0','1','2'),'Synthetic','file')");
assert.match(get('stockStatus').textContent,/6 SKUs/);
check('TEST-A',10,'READY STOCK');assert.equal(get('leadNow').textContent,'10');
check('TEST-C',2,'1 READY / 1 — 3–4 weeks (est.)');
check('TEST-B',2,'10–12 weeks (Sea, est.)');
check('TEST-E',2,'TBC');check('TEST-G',2,'TBC');
check('TEST-F',2,'Stock verification required');check('UNKNOWN',2,'Stock verification required');
check('TEST-D',9,'2 READY / 5 UPCOMING · FEB (TBC) / 2 — 3–4 weeks (est.)');
assert.equal(get('leadBalance').textContent,'7');assert.equal(get('leadNow').textContent,'2');
get('leadEta').value='March';get('leadRuleC').value='5–6 weeks (est.)';
check('TEST-D',9,'2 READY / 5 UPCOMING · March (TBC) / 2 — 5–6 weeks (est.)');
check('TEST-C',1,'READY STOCK');get('leadAdd').click();assert.equal(get('studio').hidden,false);
assert.equal(get('leadView').hidden,true);assert.equal(run('doc.rows[0].qty'),'1');
run("doc.rows[0].qty='2';doc.rows.push(makeRow('TEST-C','','1'))");
for(const id of run('doc.rows.map(r=>r.id)')){let e=element();e.dataset.leadRow=id;leadRows.push(e)}
run('refreshLeadRows()');
for(const row of leadRows)assert.match(row.textContent,/1 READY \/ 2 — 5–6 weeks \(est.\) \(combined 3 across 2 lines\)/);
run("stockOrigin='google';syncStale=true;stockRefresh()");check('TEST-C',1,'Stock verification required');assert.match(leadRows[0].textContent,/Stock verification required/);
run('clearStockSnapshot()');assert.equal(get('leadStock').textContent,'—');
get('tabLead').click();assert.equal(get('leadView').hidden,false);get('tabCat').click();assert.equal(get('leadView').hidden,true);assert.equal(get('catalogueView').hidden,false);
assert.equal(run("calculateLead({sku:'TEST-A',qty:NaN,stock:10}).text"),'Qty TBC');
assert.equal(run("parseStockRows(sample,1,'0','1').upcoming.size"),0);
const theme=get('themeSelect');theme.value='knight';theme.listeners.change();assert.equal(document.documentElement.dataset.theme,'knight');assert.equal(storage.get('finderWorkspaceTheme'),'knight');
run(fs.readFileSync(path.join(root,'js/theme.js'),'utf8'));assert.equal(document.documentElement.dataset.theme,'knight');assert.equal(theme.value,'knight');
for(const value of ['modern','classic']){theme.value=value;theme.listeners.change();assert.equal(document.documentElement.dataset.theme,value);assert.equal(storage.get('finderWorkspaceTheme'),value)}
console.log('PASS: actual scripts initialized; stock mapping, missing and duplicate SKU, all category rules, upcoming ETA, editable settings, RFQ transfer/combined demand, stale sync, clear stock, and navigation.');
