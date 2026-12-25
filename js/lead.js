// Ra’s al Excel: internal stock and lead estimates. Data stays in this browser session.
const LEAD_DEFAULTS={A:'TBC',B:'10–12 weeks (Sea, est.)',C:'3–4 weeks (est.)'};
const leadNumber=n=>Number(Number(n).toFixed(6));
const leadText=n=>n===undefined?'—':String(leadNumber(n));
function leadCategoryFor(sku){let category=String(byCode.get(sku)?.category??'').trim().toUpperCase();return category.match(/^(?:CATEGORY\s*)?([ABC])(?:\b|$)/)?.[1]||''}
function leadRules(){return Object.fromEntries(Object.keys(LEAD_DEFAULTS).map(k=>[k,$('leadRule'+k).value.trim()||'TBC']))}
function leadETA(){let entered=$('leadEta').value.trim();let label=entered||stockUpcomingHeader.match(/\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i)?.[0]||'';return label?label.replace(/\s*\(TBC\)$/i,'')+' (TBC)':'ETA TBC'}
// Pure calculation: never count upcoming stock as available. Treat missing and stale snapshots as unknown.
function calculateLead({sku,qty,stock,upcoming,category='',stale=false,rules=LEAD_DEFAULTS,eta='ETA TBC'}){
 let result={category:category||'—',stock:undefined,upcoming:undefined,now:undefined,balance:undefined,status:'unknown',text:'',note:''};
 if(!sku){result.text='Enter a valid article number';return result}
 if(!Number.isFinite(qty)||qty<=0){result.text='Qty TBC';return result}
 if(stale||stock===undefined||!Number.isFinite(stock)||stock<0){result.text='Stock verification required';result.note=stale?'Google Sheet snapshot is stale. Refresh or import a verified stock file.':'No unambiguous stock quantity for this article. Missing stock is not zero.';return result}
 result.stock=stock;result.upcoming=Number.isFinite(upcoming)&&upcoming>=0?upcoming:undefined;
 result.now=leadNumber(Math.min(qty,stock));result.balance=leadNumber(Math.max(0,qty-stock));
 if(result.balance===0){result.status='ready';result.text='READY STOCK';result.note='Available in the loaded snapshot; not reserved.';return result}
 result.status=result.now>0?'partial':'short';
 const rule=rules[category]||'TBC';
 const incoming=leadNumber(Math.min(result.balance,result.upcoming||0));
 const residual=leadNumber(Math.max(0,result.balance-incoming));
 let parts=[];if(result.now>0)parts.push(leadText(result.now)+' READY');
 if(incoming>0)parts.push(leadText(incoming)+' UPCOMING · '+eta);
 if(residual>0)parts.push((parts.length?leadText(residual)+' — ':'')+rule);
 result.text=parts.join(' / ');
 result.note=incoming>0?'Upcoming stock is tentative, not a confirmed delivery. '+(residual>0?'Remaining shortage follows the category estimate.':'Verify the incoming shipment before quoting.'):'Shortage estimate only; verify delivery before quoting.';
 if(!category)result.note+=' Category unavailable: map Category in the product master.';
 return result;
}
function leadForSku(sku,qty){return calculateLead({sku,qty,stock:stockQtyFor(sku),upcoming:stockUpcomingFor(sku),category:leadCategoryFor(sku),stale:syncStale&&stockOrigin==='google',rules:leadRules(),eta:leadETA()})}
function refreshLeadCalculator(){
 let sku=safeSKU($('leadSku').value),qty=validNum($('leadQty').value,0.000001,999999)?Number($('leadQty').value):NaN;
 let product=byCode.get(sku),r=leadForSku(sku,qty);
 $('leadProduct').textContent=sku?(product?.name||'Article not found in product index. Import the product master for description and category.'):'Enter an article number from your mapped product or stock master.';
 $('leadSource').textContent='Stock source: '+(stockOrigin==='none'?'not loaded':stockSource+(stockOrigin==='google'?(syncStale?' · STALE':syncLast?' · Synced '+syncLast.toLocaleString():''):' · Local snapshot'));
 for(let [id,value] of [['leadCategory',r.category],['leadStock',leadText(r.stock)],['leadIncoming',leadText(r.upcoming)],['leadNow',leadText(r.now)],['leadBalance',leadText(r.balance)],['leadEstimate',r.text]])$(id).textContent=value;
 let group=doc.rows.filter(row=>safeSKU(row.sku)===sku&&sku);
 $('leadNote').textContent=r.note+(group.length?' Article already appears in RFQ Studio; combined demand is checked there.':'');
 $('leadResult').dataset.state=r.status;
 $('leadAdd').disabled=!sku||!Number.isFinite(qty);
}
function leadDemand(rows){
 const groups=new Map();
 for(const row of rows){const sku=safeSKU(row.sku);if(!sku)continue;let g=groups.get(sku)||{quantity:0,count:0,invalid:false};g.count++;if(validNum(row.qty,0.000001,999999))g.quantity+=Number(row.qty);else g.invalid=true;groups.set(sku,g)}
 return groups;
}
function refreshLeadRows(){
 const groups=leadDemand(doc.rows),byId=new Map(doc.rows.map(row=>[row.id,row]));
 for(const el of document.querySelectorAll('[data-lead-row]')){
  const row=byId.get(el.dataset.leadRow);if(!row)continue;
  const sku=safeSKU(row.sku),g=groups.get(sku),r=leadForSku(sku,g&&!g.invalid?g.quantity:NaN);
  el.textContent=r.text+(g?.count>1?' (combined '+leadText(g.quantity)+' across '+g.count+' lines)':'');
  el.dataset.state=r.status;el.title=r.note+' Internal estimate; verify before quoting.';
 }
}
function showLead(){
 for(const id of ['workspaceView','catalogueView','studio'])$(id).hidden=true;
 $('leadView').hidden=false;
 for(const id of ['tabWorkspace','tabCat','tabStudio'])$(id).classList.remove('active');
 $('tabLead').classList.add('active');
 const list=$('leadSkuOptions');list.replaceChildren();
 // Cap browser suggestions; exact manual lookup still works for the full index.
 for(const p of DATA.slice(0,2000)){const opt=document.createElement('option');opt.value=p.code;opt.label=p.name;list.append(opt)}
 refreshLeadCalculator();window.scrollTo(0,0);$('leadSku').focus();
}
$('tabLead').onclick=showLead;$('leadImports').onclick=showWorkspace;
for(const id of ['leadSku','leadQty','leadRuleA','leadRuleB','leadRuleC','leadEta'])$(id).addEventListener('input',()=>{refreshLeadCalculator();refreshLeadRows()});
$('leadReset').onclick=()=>{$('leadSku').value='';$('leadQty').value='1';refreshLeadCalculator();$('leadSku').focus()};
$('leadAdd').onclick=()=>{const sku=safeSKU($('leadSku').value),qty=$('leadQty').value;if(!sku||!validNum(qty,0.000001,999999))return;addStudio(sku,'',qty);tabStudio(true)};
refreshLeadCalculator();refreshLeadRows();
