
const CFG={strict:50e6,limit:100e6,assets:250e6,vat:100e6,bands:[[8e5,0],[2.2e6,.15],[9e6,.18],[13e6,.21],[25e6,.23],[Infinity,.25]]};
const N=v=>"₦"+Math.round(v).toLocaleString("en-US");
function num(value){
 const raw=String(value).trim().replace(/^₦\s*/,"");
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw))return NaN;
 const n=Number(raw.replaceAll(",",""));
 return Number.isFinite(n)&&n<=Number.MAX_SAFE_INTEGER?n:NaN;
}
const $=id=>document.getElementById(id);
const relief=r=>Math.min(Math.max(0,r||0)*.2,5e5);
const taxable=(p,r)=>Math.max(0,p-relief(r));
function pit(p){let l=Math.max(0,p),t=0;for(const[w,r]of CFG.bands){const x=Math.min(l,w);if(x<=0)break;t+=x*r;l-=x}return Math.round(t)}
const pres=t=>t<=12e6?0:Math.round(t*.01);
function vatNote(i){
 if(i.prof)return "Professional services do not qualify for small-business VAT relief. Confirm VAT registration and filing with NRS. Standard-rated supplies attract 7.5%.";
 if(i.turnover>CFG.vat||i.assets>CFG.assets)return "Outside the ordinary small-business limits. Check VAT registration, monthly filing and whether your supplies are standard-rated, zero-rated or exempt.";
 if(i.assets===CFG.assets)return "At exactly ₦250 million in assets, consult NRS before claiming VAT relief. The published versions differ at this boundary.";
 if(!Number.isFinite(i.assets))return "If fixed assets are below ₦250 million you may qualify for small-business VAT relief. Confirm your asset value and eligibility first.";
 return "Likely eligible for small-business VAT relief unless you opted out or special rules apply. Verify before changing how you invoice."
}
function assess(i){
if(i.type==="company"){let cls,why;
// Company income tax and the VAT relief test use different definitions.
if(i.assets>CFG.assets){cls="notsmall";why="Fixed assets exceed ₦250 million under both published definitions."}
else if(i.turnover>CFG.limit){cls="notsmall";why="Annual turnover exceeds both published limits."}
else if(i.prof||i.turnover>CFG.strict){
 cls="uncertain";
 why="The LIRS-hosted Nigeria Tax Act uses a ₦50 million limit and excludes professional services. The National Assembly copy uses ₦100 million without that exclusion in its small-company definition. Your answers lead to different results under those texts.";
}else{cls="small";why="Your figures meet both published size tests. Confirm eligibility with NRS before filing."}
return {cls,why,cit:cls==="small"?0:isNaN(i.profit)?null:Math.round(i.profit*.3)}}
const rl=relief(i.rent),tb=taxable(i.profit,i.rent);return{cls:"pit",tax:pit(tb),pres:pres(i.turnover),relief:rl,taxable:tb}}
function bandRows(p){let l=Math.max(0,p),lo=0,h="";for(const[w,r]of CFG.bands){const x=Math.min(l,w),hi=w===Infinity?"and above":N(lo+w);
if(x>0)h+=`<tr><td>${N(lo)} to ${hi}</td><td class="n">${N(x)}</td><td class="n">${r*100}%</td><td class="n">${N(x*r)}</td></tr>`;l-=x;lo+=w;if(l<=0)break}
return`<div class="scroll"><table><thead><tr><th>Band</th><th class="n">Your profit in band</th><th class="n">Rate</th><th class="n">Tax</th></tr></thead><tbody>${h}</tbody></table></div>`}
function datesFor(i){return i.type==="company"?[["Company income tax return","Within 6 months after your year end","e.g. 30 June 2027 for a 31 December year end"]]:[["Personal annual return","31 March 2027","Filed with your State Internal Revenue Service"]]}
function sheet(i,r){const rows=i.type==="company"?[["Total turnover",N(i.turnover)],["Total fixed assets",N(i.assets)],["Profit for the year",isNaN(i.profit)?"Not entered":N(i.profit)],["Company income tax",r.cls==="small"?"₦0":r.cls==="uncertain"?"₦0 or "+(r.cit===null?"30% of taxable profit":N(r.cit)):(r.cit===null?"30% of taxable profit":N(r.cit))]]:[["Total turnover (sales)",N(i.turnover)],["Profit for the year",N(i.profit)],["Rent relief",N(r.relief)],["Taxable income",N(r.taxable)],["Estimated income tax",N(r.tax)]];
return`<h3>Estimated figures</h3><p class="note">Planning figures only. Verify actual taxable profit, other income, deductions and credits before filing.</p><dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><div class="row"><button class="btn ghost" type="button" id="cp" data-t="${rows.map(([a,b])=>a+": "+b).join("\n")}">Copy these figures</button></div>`}
function render(i,r){let tag,st="",head,body="",steps;
if(i.type==="company"){
if(r.cls==="small"){tag="Small company";head="0% company income tax"}
else if(r.cls==="uncertain"){
 tag="Confirm with NRS";st="warn";head="Two possible company tax estimates";
 body=(r.cit===null?"<p>Possible rates are 0% or 30% of taxable profit.</p>":
 `<dl><dt>National Assembly copy</dt><dd>₦0</dd><dt>LIRS-hosted copy</dt><dd>${N(r.cit)}</dd></dl>`)+
 "<p>These are alternative illustrations. Ask NRS which rule applies before filing. VAT is assessed separately.</p>"
}
else{tag="Not a small company";st="bad";head="30% company income tax";if(r.cit!==null)body=`<dl><dt>Illustration if your profit is fully taxable</dt><dd>${N(r.cit)}</dd></dl>`}
steps=["Get a Tax ID if you do not have one: <a class=\"go\" href=\"#taxid\">how to get it</a>.","Keep proper accounts for the year.","File within 6 months after year end. For the first return, use the earlier of that date and 18 months after incorporation.","If you employ staff, file the employer’s annual return by 31 January 2027.","Other levies, such as a development levy for companies that are not small, may also apply."]}
else{tag="Personal income tax";const t=r.tax;head=t===0?"Estimated personal tax of ₦0":N(t)+" a year";
body=`<p>A business name is taxed as the owner’s personal income. That is about ${N(t/12)} a month to set aside.</p>${r.relief>0?`<p>Rent relief of <b>${N(r.relief)}</b> was deducted from your profit, so tax is worked out on <b>${N(r.taxable)}</b>.</p>`:""}${bandRows(r.taxable)}
<dl><dt>Flat method (1% of turnover)</dt><dd>${r.pres===0?"Exempt: turnover is ₦12 million or less":N(r.pres)+" a year"}</dd></dl>
<p><b>Which applies?</b> Traders who can show reliable records are assessed on their actual profit above. If income cannot be reliably determined, the 1% illustration only applies where eligible under the presumptive regulations, subject to exclusions. Keeping records in My records puts you on the stronger footing.</p>`;
steps=["Get a Tax ID if you do not have one: <a class=\"go\" href=\"#taxid\">how to get it</a>.","Record every sale and cost in My records so you can prove your profit.","File your personal return by 31 March 2027 with your State Internal Revenue Service.","Pay any tax due through official channels."]}
$("out").hidden=false;
$("out").innerHTML=`<div class="slip ${st}"><span class="tag ${st}">${tag}</span><div class="big">${head}</div>${r.why?`<p>${r.why}</p>`:""}${body}
${sheet(i,r)}<dl><dt>VAT</dt><dd>${vatNote(i)}</dd></dl><h3>Your to-do list</h3><ul>${steps.map(s=>`<li>${s}</li>`).join("")}</ul>
<div class="row"><a class="btn alt" href="#guide">See my deadlines</a><a class="btn ghost" href="#records">Open my records</a></div>
<p class="note">A guide, not tax advice. Confirm the applicable rules and taxable amounts before filing.</p></div>`;
if(i.type==="company"){
 const refs=$("out").querySelector(".note");
 refs.append(document.createElement("br"));
 addRefs(refs,i.assets===CFG.assets?"ALBN":"AL");
}
$("out").scrollIntoView({behavior:"smooth",block:"start"})}
document.addEventListener("click",e=>{const b=e.target.closest("#cp");if(!b)return;const t=b.dataset.t;try{navigator.clipboard.writeText(t).then(()=>b.textContent="Copied",()=>b.textContent="Copy not allowed, select the figures above")}catch(x){b.textContent="Copy not allowed, select the figures above"}});
const f=$("f"),rad=n=>(f.querySelector(`input[name=${n}]:checked`)||{}).value;
function sync(){const t=rad("type");$("assetsBox").hidden=t!=="company";$("profitBox").hidden=!t;$("rentBox").hidden=t!=="sole";$("opt").textContent=t==="company"?"(optional)":""}
f.addEventListener("change",sync);
f.addEventListener("input",()=>{$("out").hidden=true});
for(const id of ["cturn","cprofit","crent"])$(id).oninput=()=>{$("cout").hidden=true};
f.addEventListener("submit",e=>{e.preventDefault();
const i={type:rad("type"),prof:rad("prof")==="yes",turnover:num($("turnover").value),assets:rad("type")==="company"?num($("assets").value):NaN,profit:num($("profit").value),rent:$("rent").value.trim()===""?0:num($("rent").value)};
const er={type:i.type?"":"Choose one option.",prof:rad("prof")?"":"Choose one option.",turnover:isNaN(i.turnover)?"Enter your yearly turnover as a number.":"",assets:i.type==="company"&&isNaN(i.assets)?"Enter fixed assets as a number. Use 0 if none.":"",profit:i.type==="sole"&&isNaN(i.profit)?"Enter your yearly profit as a number. Use 0 if none.":"",rent:i.type==="sole"&&isNaN(i.rent)?"Enter rent as a number, or leave it empty.":""};
for(const k in er)$("e-"+k).textContent=er[k];if(Object.values(er).some(Boolean))return;render(i,assess(i))});
$("reset").addEventListener("click",()=>{$("out").hidden=true;setTimeout(sync,0);document.querySelectorAll(".err").forEach(e=>e.textContent="")});

$("cgo").addEventListener("click",()=>{const p=num($("cprofit").value),t=num($("cturn").value),rr=$("crent").value.trim()===""?0:num($("crent").value);
if(isNaN(p)||isNaN(rr)||($("cturn").value.trim()&&isNaN(t))){$("e-calc").textContent="Enter valid numbers for profit and any turnover or rent provided.";return}$("e-calc").textContent="";const tb=taxable(p,rr),tax=pit(tb);
$("cout").hidden=false;$("cout").innerHTML=`<h3>Your personal income tax</h3><div class="kpi"><div>Tax a year<b>${N(tax)}</b></div><div>Tax a month<b>${N(tax/12)}</b></div><div>Share of profit<b>${p?(tax/p*100).toFixed(1):0}%</b></div><div>Left after tax<b>${N(p-tax)}</b></div></div>${relief(rr)>0?`<p>Rent relief of <b>${N(relief(rr))}</b> is deducted first, so tax is worked out on <b>${N(tb)}</b>.</p>`:""}${bandRows(tb)}${isNaN(t)?"":`<p>If eligible under the presumptive rules, the flat 1% illustration on turnover of ${N(t)} would be <b>${t<=12e6?"₦0 (exempt)":N(pres(t))}</b>.</p>`}`});

const DL=[["Employers’ annual return","31 January 2027",new Date(2027,0,31)],["Personal annual return (individuals and business names)","31 March 2027",new Date(2027,2,31)],["Company income tax return (31 December year end)","30 June 2027",new Date(2027,5,30)]];
$("cds").innerHTML=DL.map(([n,s,d])=>{const k=Math.ceil((d-new Date())/864e5);return`<div class="cd"><span>${n}<br><span class="note">${s}</span></span><b>${k>=0?k+" days left":"Date passed"}</b></div>`}).join("");
$("mo").innerHTML=Array.from({length:13},(_,m)=>`<option value="${m}">${m===0?"Not late":m+" month"+(m>1?"s":"")}</option>`).join("");
$("mo").addEventListener("change",e=>{const m=+e.target.value;$("pen").textContent=N(m===0?0:100000+50000*(m-1))});

const CK=["Get my Tax ID","Gather my sales and cost records","Work out my tax","Verify taxable amounts before completing my return","Pay any tax due and keep the receipt","File my return before the deadline"];let CS=[];try{CS=JSON.parse(localStorage.getItem("tb_chk")||"[]")}catch(e){}
function drawC(){$("chk").innerHTML=CK.map((t,n)=>`<label class="chk"><input type="checkbox" data-c="${n}"${CS.includes(n)?" checked":""}> ${t}</label>`).join("")}
$("chk").addEventListener("change",e=>{const n=+e.target.dataset.c;CS=CS.filter(x=>x!==n);if(e.target.checked)CS.push(n);try{localStorage.setItem("tb_chk",JSON.stringify(CS))}catch(x){}});drawC();
let L=[];try{L=JSON.parse(localStorage.getItem("tb_ledger")||"[]")}catch(e){}
const cash=n=>"₦"+n.toLocaleString("en-NG",{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
function tot(){
 const sum=k=>L.reduce((n,x)=>n+(x.k===k?Math.round(x.a*100):0),0);
 const income=sum("in");return [income/100,(income-sum("out"))/100]
}
function drawL(){
 const [i,p]=tot();
 $("tin").textContent=cash(i);$("tout").textContent=cash(Math.round((i-p)*100)/100);$("tprof").textContent=cash(p);
 $("empty").hidden=L.length>0;$("rows").replaceChildren();
 L.forEach((x,n)=>{
  const tr=$("rows").insertRow();
  [x.l,x.k==="in"?"Money in":"Money out",cash(x.price??x.a),x.qty??1,cash(x.a)].forEach((v,i)=>{
   const td=tr.insertCell();td.textContent=v;if(i>1)td.className="n"
  });
  tr.insertCell().innerHTML='<button class="x" data-n="'+n+'">Remove</button>'
 })
}
function commit(next){
 try{localStorage.setItem("tb_ledger",JSON.stringify(next))}
 catch{$("e-rec").textContent="Could not save. Check browser storage before trying again.";return false}
 L=next;drawL();$("e-rec").textContent="";return true
}
function newItem(){
 $("items").append($("item").content.cloneNode(true));preview()
}
function readLine(row){
 const get=c=>row.querySelector("."+c).value.trim();
 const price=/^₦?\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(get("price"))?num(get("price")):NaN;
 const qty=/^\d+(?:\.\d{1,3})?$/.test(get("qty"))?num(get("qty")):NaN;
 const product=Math.round(price*100)*Math.round(qty*1000);
 const a=Number.isSafeInteger(product)&&product>0?Math.round(product/1000)/100:NaN;
 return {l:get("desc"),price,qty,a}
}
function preview(){
 let sum=0;
 for(const r of $("items").children){
  const {a}=readLine(r);r.querySelector("output").textContent=a?cash(a):"—";sum+=a||0;
  r.querySelector("button").hidden=$("items").childElementCount===1
 }
 $("grand").textContent=cash(sum)
}
$("items").oninput=preview;
$("items").onclick=e=>{if(e.target.matches("button")){e.target.closest(".line").remove();preview()}};
$("more").onclick=()=>{newItem();$("items").lastElementChild.querySelector("input").focus()};
function addL(k){
 const lines=Array.from($("items").children,readLine);
 if(lines.some(x=>!x.l||!x.a)){$("e-rec").textContent="Enter an item, a positive unit price and a positive quantity on every line. Use up to two decimal places for prices and three for quantities.";return}
 if(commit(L.concat(lines.map(x=>({...x,k}))))){$("items").replaceChildren();newItem()}
}
newItem();
$("addin").addEventListener("click",()=>addL("in"));$("addout").addEventListener("click",()=>addL("out"));
$("rows").onclick=e=>{if(e.target.dataset.n!==undefined)commit(L.filter((_,i)=>i!==+e.target.dataset.n))};
$("usecalc").addEventListener("click",()=>{const[t,p]=tot();$("cturn").value=t;$("cprofit").value=Math.max(0,p);$("cout").hidden=true;location.hash="calc"});
$("usecheck").addEventListener("click",()=>{const[t,p]=tot();$("turnover").value=t;$("profit").value=Math.max(0,p);$("out").hidden=true;location.hash="check"});
drawL();

// Sources shared by Learn and the built-in assistant. Codes can be combined.
const references={
 L:["Nigeria Tax Act • LIRS-hosted copy","https://lirs.gov.ng/assets/docs/Gazette%20-%20NIGERIA%20TAX%20ACT%2C%202025.pdf#page=126"],
 A:["Nigeria Tax Act • National Assembly","https://www.nass.gov.ng/documents/download/11249"],
 B:["Tax Administration Act • National Assembly","https://nass.gov.ng/documents/download/11250"],
 N:["Tax Administration Act • NRS","https://www.nrs.gov.ng/uploads/NIGERIA_TAX_ADMINISTRATION_ACT_2025_8c945071a7.pdf"],
 J:["JRB • Personal Income Tax Guidelines 2026","https://www.jrb.gov.ng/media-centre/jrb-releases-personal-income-tax-guidelines-2026"],
 P:["Presumptive Tax Regulations • Gazette","https://irs.kg.gov.ng/Nigeria_Presumptive_tax_regulations_Gaze.pdf"],
 K:["KW-IRS • Official payment channels","https://irs.kw.gov.ng/services/make-a-payment"],
 T:["NRS & JRB • Retrieve a Tax ID","https://taxid.nrs.gov.ng/"],
 F:["NEPC • Tax reform examples, pp. 17–18","https://nepc.gov.ng/cms/wp-content/uploads/2026/01/Finance-and-Account-Presentation-on-the-New-Tax.-.pdf"],
 C:["NRS • Company income tax and development levy","https://www.nrs.gov.ng/uploads/INFORMATION_CIRCULAR_ON_ASCERTAINMENT_OF_INCOME_TAX_OF_COMPANIES_AND_DEVELOPMENT_LEVY_1_6eca312ab8.pdf"]
};
// Each entry contains the question, short answer, references, next step and matching phrases.
const bank=[
["I live in Ilorin and work remotely for a Lagos company. Where do I file?","For an ordinary employee resident in Kwara, the state of residence generally handles personal tax, even if the employer is based in Lagos. Confirm your payroll state with HR and KW-IRS. Special categories such as armed forces personnel have different rules.","J","guide",/where.*file|live in|residen|remote work|another state|lagos/],
["I paid two years of house rent in advance. Can I claim it all now?","Allocate the payment to the years it covers. For example, ₦2.4 million covering January 2026 through December 2027 equally gives ₦1.2 million per year. The potential 2026 deduction is ₦240,000. Keep the agreement and receipt showing dates.","J","calc",/rent.*(advance|years|upfront)|(?:two years|2 years|advance|upfront).*rent/],
["What proof do I need for rent relief?","Keep the legal tenant’s name, amount paid, rental period and property address. JRB also asks for the landlord’s full name plus one of their phone number, Tax ID or NIN. Supply details only through the proper tax channel, never here.","J","guide",/rent.*(proof|evidence|document|receipt)|(?:proof|evidence|document|receipt).*rent/],
["Does my pension contribution reduce taxable income?","Eligible pension deductions remitted to an approved pension administrator can reduce chargeable income. Keep the statement showing actual remittances. The calculator only models rent relief, so reconcile other deductions separately before filing.","J","calc",/pension|pfa\b/],
["My employer paid a bonus. Does PAYE apply?","A one-off bonus or overtime payment can attract PAYE. Ask payroll for a breakdown showing the extra earnings and tax deducted. Include both when reconciling your annual income and tax credits.","J","guide",/bonus|overtime/],
["Which is different, filing or paying?","Filing means reporting your income and calculation to the authority. Paying means settling a balance. A trader who files a zero return can have no payment to make. Keep the filing acknowledgement and any payment receipt separately. TaxBuddy cannot submit a return.","BJ","guide",/filing.*paying|paying.*filing|what.*(tax return|filing)|file for me|submit for me/],

["An officer wants cash at my stall. Should I pay?","Ask for the assessment and the official payment channel. Presumptive tax collectors cannot collect cash or stop people at roadblocks. Avoid personal accounts. Check the demand with KW-IRS and keep your receipt.","PK","guide",/roadblock|cash.{0,18}(officer|collector|tax)|officer.{0,20}cash|collector|personal account|scam|bribe|pay.{0,12}cash/],
["How do I pay Kwara tax safely in Ilorin or Offa?","Start on the KW-IRS payment page. Use its Self Service link, match the tax type and year to your assessment, then save your payment reference and receipt. If a debit is missing, ask KW-IRS to trace it before paying again.","K","guide",/kwirs|kw irs|contact|office\b|where.*pay|how.*(pay|remit).*(kwara|safely|online)|payment portal|double debit|pay online/],
["Does my market ticket cover my income tax?","Do not assume a stall ticket settles your annual income tax. Compare the collecting authority, payment name and period on each receipt. If two demands seem to be for the same charge, take both to KW-IRS for verification.","KB","trades",/levies|ticket|stall fee|market fee|park due|council|double tax|local government/],
["How do I get a Tax ID without a registered business?","For a personal ID, choose Individual Taxpayer on the official portal and use your NIN or supported share code. For a registered organisation, select its category and use the registration details. A sole trader can retrieve a personal ID without incorporating a company. Keep identity numbers out of chat.","T","taxid",/tax ?id|\btin\b|\bnin\b|tax identification/],
["Is every bank transfer taxable, including money I send myself?","Moving ₦50,000 between your own accounts creates no new earnings. A customer paying ₦50,000 for goods is a sale, even by transfer. Mark each entry by purpose so you do not count your own money twice. Separate bank charges or stamp duties are a different question.","FA","records",/transfer|bank credit|bank deposit|money sent|remittance|sent me|my account|bank account/],
["I borrowed ₦300,000 to stock my shop. Is that income?","Borrowed principal has to be repaid, so keep it as a loan, separate from sales. Record what you sell from that stock. Keep the loan agreement and repayment trail. Do not deduct the repayment of principal as another stock expense.","FA","records",/borrow|loan|debt/],
["I run a POS stand. Is all the cash I handle my profit?","Separate customer cash from your earnings. If a customer withdraws ₦20,000 and pays a ₦200 service fee, track the ₦200 fee and any commission as business earnings. Reconcile the ₦20,000 against your settlement statement. Keep evidence of agent charges.","FA","records",/\bpos\b|point of sale|cash withdrawal/],
["How do I record a sale with three items?","Choose My records. Enter each item, its unit price and quantity, then choose Add item for another row. Three bags at ₦5,000 make ₦15,000. Save sales as money in and expenses separately as money out. Keep the original receipt too.","","records",/record (a |my |the )?(sale|purchase|expense|transaction)|log a|add item|quantity|unit price|how.*my records/],
["How many years should I keep receipts?","Keep business records for at least six years after the assessment year they relate to. Keep them longer if a dispute is open. Save supplier receipts, daily sales, invoices and bank statements somewhere safe. This browser ledger alone is not a backup.","B","records",/how long|how many years|keep.*(receipt|record|book)|record keeping|proof of sales/],
["I sell food but have no reliable records. What is presumptive tax?","It is a way to assess certain businesses when actual income cannot be reliably worked out. Under the regulations, qualifying turnover up to ₦12 million attracts no presumptive charge. Above that, 1% of total turnover can apply, subject to exclusions. Adequate records rule out this method. Ask KW-IRS to confirm your category.","P","records",/presum|no (reliable )?(book|record|receipt)|without (book|record)|informal|flat tax|1%|12 million|12m\b|don t keep|no get record/],
["My turnover is ₦15 million. Can I just pay ₦150,000 instead?","Only if you fall under the presumptive rules and no exclusion applies. In that case 1% of ₦15 million is ₦150,000. With adequate records, use normal assessment. Do not choose whichever estimate looks cheaper or add both amounts together.","P","check",/150000|cheaper|choose.*method/],
["Can I get proof of a presumptive exemption?","If you qualify under regulation 4, request a free exemption sticker or certificate from the relevant tax authority. It lasts one year. Renewal requires another eligibility check. Keep the document with your business records.","P","guide",/sticker|proof of exemption|exemption certificate/],
["I made a loss or owe zero. Must I still file?","Generally yes. An individual who must report income should still file even when the calculation gives zero. An ordinary small limited company also files annually at 0%. Keep your loss calculation and costs. Ask about simplified filing if you trade informally.","JB","guide",/loss|no profit|zero.*file|file.*(zero|exempt|nothing|no tax)|still file|nil return|no income|didn t make/],
["My employer deducts PAYE. Do I still file personally?","Yes. PAYE is collected through payroll. Your own annual return reports the previous year’s income and tax already deducted. Collect your payroll statement. Include any side income and reconcile PAYE credits so you do not pay twice.","J","guide",/my employer|deducts paye|pay[e]?.*salary.*file|employee.*file|paye.*still|already.*paye/],
["I earn a salary and sell wigs online. How do I report both?","Report employment income and the taxable profit from your sales together. Keep salary statements and business costs separate. Apply the personal bands once and reconcile PAYE already withheld. This calculator does not automatically credit PAYE.","JA","calc",/side (hustle|business|job|income)|salary.*(sell|business|online|also)|two jobs|employed.*sell/],
["I hired two assistants. When do I remit PAYE?","Account for payroll deductions for each employee. Remit PAYE by the 10th of the following month. For example, deductions from May salaries are due by 10 June. The employer’s annual return for 2026 is due by 31 January 2027.","J","guide",/paye|staff|employe|employ |worker|assistant|payroll|hired/],
["When is my first company return due after I register?","Compare two dates, 18 months after incorporation and six months after the first accounting period ends. Use the earlier one. If you incorporate on 1 May 2026 and close on 31 December 2026, file by 30 June 2027.","B","guide",/new.*(ltd|company|incorporat)|first.*(return|fil)|just (registered|incorporated)/],
["My Ltd closes its books in December. When do we file?","An established company normally files within six months of its accounting year end. For 31 December 2026, that means 30 June 2027. A newly incorporated company has a separate first-return rule. A 0% rate does not cancel the annual return.","BC","guide",/(company|ltd|limited|corporate|cit).*(due|fil|deadline|when|date)|(?:when|filing|deadline|file).*(company|ltd|corporat)|year end/],
["I missed a return by two months. What is the penalty?","Where the general late-return penalty applies, the first month costs ₦100,000 and each further month ₦50,000. Two months would be ₦150,000. Check the return type, exemptions and any official extension. File promptly and confirm the assessment. Late payment is a separate issue.","N","guide",/\blate\b|missed|penalt|fine\b|overdue/],
["When do I file a monthly VAT return?","Where ordinary monthly VAT filing applies, submit by the 21st of the next month, including a nil return where required. For example, April is due by 21 May. Check for a different NRS reporting direction or a qualifying small-business exemption.","B","guide",/vat.*(when|due|fil|deadline|month)|(?:when|deadline|file|remit).*vat/],
["When should a sole trader in Kwara file for 2026?","For 2026 income, the normal personal filing deadline is 31 March 2027. A sole trader resident in Kwara generally files with KW-IRS. Gather your annual sales, expenses, other income and evidence of deductions before filing.","JK","guide",/filing|deadline|when.*(file|due|pay)|annual return|due date|how.*file|personal return|march/],
["I sell rice and bread. Do I add 7.5% VAT?","Qualifying basic foods such as rice and white or brown bread are zero-rated. For a VAT-registered shop the VAT on those items is ₦0. Check other goods individually. A cooked restaurant meal should not automatically be treated like uncooked rice.","A","trades",/rice|bread|basic food|zero rated|foodstuff/],
["I am a consultant. Does a small turnover exempt me from VAT?","Professional services are excluded from the small-business VAT exemption. Check registration and monthly reporting with NRS. Charge the standard rate on standard-rated services. For an incorporated practice, check company income tax separately. The VAT exclusion alone does not decide its income tax rate.","AB","check",/consult|architect|accountant|professional|lawyer|legal service/],
["What if my fixed assets are exactly ₦250 million?","Both company income tax texts include the exact ₦250 million asset limit if other tests are met. For VAT the NRS text says below ₦250 million, but the Assembly text includes the boundary. Confirm VAT treatment with NRS.","ALBN","check",/250 ?(m|million)|250000000|exactly.*asset/],
["How do I calculate VAT on a ₦20,000 sale?","If you must charge VAT and the goods are standard-rated, ₦20,000 before VAT adds ₦1,500 at 7.5%, making ₦21,500. If ₦21,500 already includes VAT, the VAT portion is ₦21,500 × 7.5 ÷ 107.5. Do not add it twice.","A","calc",/calculate vat|vat.*(sale|inclusive|included|price|amount|how much|invoice)|how much vat|7\.5/],
["Do I need to charge VAT at my shop?","An ordinary non-professional business with annual turnover up to ₦100 million and fixed assets below ₦250 million generally qualifies for VAT relief unless it opts out. At exactly ₦250 million ask NRS. Outside relief, check the item first. The standard rate is 7.5%, but some supplies are exempt or zero-rated.","BNA","check",/vat|value added/],
["What counts as a fixed asset?","Think of a delivery van, shop equipment or a sewing machine kept for use. Fabric bought for resale is inventory. Keep purchase dates and invoices. Check with your tax office which value to report if equipment has depreciated.","A","check",/fixed asset|equipment|machinery|sewing machine/],
["Do small companies pay the development levy?","NRS guidance excludes small companies and non-resident companies from this levy. For an ordinary resident company in scope, 4% applies to assessable profits. For example, ₦5 million of assessable profit gives ₦200,000. This is separate from company income tax.","C","check",/development levy|4%/],
["My Ltd sells ₦80 million with ₦20 million in assets. Am I small?","At ₦80 million in sales and ₦20 million in assets, an ordinary trading company meets the National Assembly copy’s ₦100 million test but exceeds the LIRS copy’s ₦50 million limit. The LIRS copy also excludes professional services. Ask NRS to confirm which text applies. Keep accounts and file annually. VAT uses a separate test.","ALC","check",/small compan|company tax|company income|corporate tax/],
["I registered a business name with CAC. Am I a company?","If you own a business name alone, you generally report the profit personally. An incorporated limited company files separately. Check whether your certificate says business name or limited company. A partnership needs separate guidance.","AB","check",/business name|cac|registered.*business|sole proprietor|business structure/],
["I share a flat. Can I claim all the rent?","Claim only your own eligible share. If you personally paid ₦600,000 of a ₦1.2 million rent bill, your potential relief is ₦120,000. Keep the agreement and evidence of your share.","J","calc",/share.*(flat|rent|house)|split.*rent|roommate/],
["Can I deduct shop rent, fuel and materials?","Separate costs used wholly and exclusively for the business from household spending. A tailor can document fabric used for orders and workshop rent. A driver can keep business fuel receipts. Large equipment may need capital allowances. Do not deduct the same cost twice.","A","records",/shop rent|rent.*shop|expense|deductible|fuel|cost of|materials|business cost|capital allowance|tailor|driver|keke/],
["I pay ₦1 million home rent. How much relief can I get?","Eligible personal rent relief is 20% of annual rent paid, capped at ₦500,000. Paying ₦1 million gives a ₦200,000 deduction from income, not a ₦200,000 cash refund. Keep proof of rent paid. If you pay no rent there is no rent relief.","J","calc",/rent|landlord/],
["Is ₦800,000 a monthly exemption or a yearly one?","It is the first ₦800,000 of annual chargeable personal income. It is not a monthly allowance or a sales limit. If your only chargeable income is ₦1 million, ₦200,000 falls in the 15% band, giving ₦30,000 for the year.","AJ","calc",/800 ?k|800000|tax free|minimum taxable|tax threshold/],
["How much tax is due on ₦2 million of taxable income?","For ₦2 million in annual chargeable personal income, the first ₦800,000 is at 0%. The remaining ₦1.2 million is at 15%, giving ₦180,000 for the year before credits. Sales alone cannot establish your personal tax.","A","calc",/2 ?million|2m\b|2000000/],
["What are the personal income tax bands?","For annual chargeable income, the first ₦800,000 is at 0%, the next ₦2.2m at 15%, the next ₦9m at 18%, the next ₦13m at 21%, the next ₦25m at 23% and only the excess over ₦50m at 25%. A higher rate applies only to the slice in that band.","A","calc",/band|rate|bracket|personal income tax|\bpit\b|salary/],
["What is turnover and how is it different from profit?","Turnover is sales before costs. A trader selling ₦500,000 of goods with ₦350,000 of related allowable costs has ₦150,000 profit before further adjustments. A sole trader generally starts with profit for personal tax. Do not enter sales as profit.","A","records",/turnover|profit|revenue|gross sales|sales and costs/],
["I sell online. Do cash and Instagram orders both count?","Yes. Count each completed sale once whether the buyer pays cash or by transfer. Match payouts to orders, keep evidence of business expenses and separate loans or transfers between your own accounts. A sales total alone will not tell you what you owe.","AF","records",/online|instagram|whatsapp|freelanc|facebook|tiktok/],
["I run a small business. Do I have to pay tax?","First check how you are registered. A sole trader generally pays personal tax on adjusted profit plus other income after reliefs. For example, ₦700,000 of total annual chargeable income gives ₦0 under the personal bands. A limited company uses separate turnover and asset tests. You may still have to file.","AJB","check",/exempt|check my tax|small business|pay tax|owe tax|how much|calculate|taxable|trader|seller|business tax|tax do i|qualify|tax apply/],
["Who can see my records?","Your ledger stays in this browser profile, so another person using it can see it. Online AI only receives messages you send in that mode and recent online chat context. Never type your ID numbers or banking details into chat.","","records",/privacy|private|safe|data|security/]
];
function addRefs(el,refs){
 for(const key of refs){const [title,url]=references[key];replyLink(el,url,title+" ↗")}
}
const norm=q=>q.toLowerCase().replace(/[,₦]/g,"").replace(/[-’'?]/g," ").replace(/\s+/g," ").trim();
function showFaq(){
 const q=norm($("faqQuery").value);
 $("faq").replaceChildren();
 for(const [question,answer,refs,route,pattern] of bank){
  const text=norm(question+" "+answer);
  if(q&&!q.split(" ").every(word=>text.includes(word))&&!pattern.test(q))continue;
  const d=document.createElement("details"),title=document.createElement("summary"),p=document.createElement("p");
  title.textContent=question;p.textContent=answer;d.append(title,p);addRefs(d,refs);$("faq").append(d)
 }
 const count=$("faq").childElementCount;
 $("count").textContent=count?count+" of "+bank.length+" questions":"No match. Try VAT, rent, PAYE or a shorter phrase."
}
$("faqQuery").oninput=showFaq;showFaq();
function builtIn(question){
 const q=norm(question);
 const direct=bank.find(row=>norm(row[0])===q);
 const asReply=([,answer,refs,route])=>[answer,"#"+route,document.querySelector('nav a[href="#'+route+'"]').textContent,refs];
 if(direct)return asReply(direct);
 if(/dark mode|light mode|text size|font/.test(q))return ["Use the moon to switch to dark mode and the sun to switch back. A fresh load starts in light mode. Use the arrows to resize text."];
 // Match the user's situation before considering examples with fixed numbers.
 const topic=prefix=>asReply(bank.find(row=>row[0].startsWith(prefix)));
 const company=/\b(company|companies|ltd|limited|corporate|cit|incorporat\w*)\b/.test(q);
 const sales=/\b(sales?|turnover|revenue|sell|sold|selling)\b/.test(q);
 const filing=/\b(fil\w*|deadline|returns?|due|when)\b/.test(q);
 const vat=/\bvat\b|value added/.test(q);
 const professional=/consult|architect|accountant|professional|lawyer|legal service/.test(q);
 if(/\bloss(es)?\b|lost money|no profit|didn t make.*profit/.test(q)){
  return ["A trading loss is not a positive profit. If you are a sole trader with no other chargeable income, estimated personal income tax is ₦0. Keep records of the loss. Generally, you must still file an annual return. Check other income and VAT obligations separately.","#guide","Filing guide","AJB"]
 }
 if(filing&&!/late|penalt|missed|overdue|paye/.test(q)){
  if(vat)return topic("When do I file a monthly VAT");
  if(company&&/\b(new|newly|first|just|recently)\b|after (registration|incorporation)/.test(q))return topic("When is my first company");
  if(company&&/deadline|when|due date|filing date/.test(q))return topic("My Ltd closes");
 }
 if(vat&&/rice|bread|basic food/.test(q))return topic("I sell rice");
 if(vat&&professional)return topic("I am a consultant");
 if(/^(what is|define|explain) (vat|value added tax)$/.test(q))return ["VAT means value added tax. Businesses that must charge it collect it on taxable supplies. The standard rate is 7.5%. Some supplies are zero-rated or exempt.","#learn","VAT questions","A"];
 const amounts=[...q.replace(/\b(?:in |for |year )20(?:25|26|27)\b(?!\s*(?:m|k|million|thousand)\b)/g,"")
  .matchAll(/\b(\d+(?:\.\d+)?)\s*(million|thousand|k|m|billion|bn)?\b/g)]
  .map(m=>Number(m[1])*({million:1e6,m:1e6,k:1000,thousand:1000,billion:1e9,bn:1e9}[m[2]]||1));
 const one=amounts.length===1&&Number.isFinite(amounts[0])&&amounts[0]>=0&&amounts[0]<1e13;
 if(company&&!vat&&!/paye|loan|borrow|late|penalt|tax id|business name|development levy/.test(q)&&
    (sales||/small|qualif|exempt|income tax|how much|tax rate|assets|profit/.test(q))){
  const general="The LIRS-hosted Tax Act uses ₦50 million in annual sales and excludes professional services. The National Assembly copy uses ₦100 million. Both cap fixed assets at ₦250 million. Confirm disputed cases with NRS.";
  let result="";
  if(one&&sales&&!/asset|profit|monthly|per month|weekly|daily|less than|more than|below|above|under|over |between|up to/.test(q.replace(/turnover/g,"sales"))){
   const amount=amounts[0];
   result="At "+cash(amount)+" in annual sales, ";
   if(amount>CFG.limit)result+="you exceed both published limits. The ordinary company rate is 30% of taxable profit. Sales alone do not tell us the amount due.";
   else if(amount>CFG.strict||professional)result+="the two published definitions can give different results. "+general;
   else result+="you meet both turnover tests. The 0% rate may apply if fixed assets do not exceed ₦250 million and you do not provide professional services. Confirm eligibility before filing.";
  }else result=general+" Use Check my tax to enter sales, assets and professional status separately.";
  return [result,"#check","Check my tax","ALC"]
 }
 if(!company&&!vat&&sales&&!/profit|presum|record|loan|borrow|payment|transfer|what is turnover|difference|\bpos\b|receipt/.test(q)&&
    /tax|owe|exempt|how much|qualify/.test(q)){
  return ["I need more than sales to estimate that. Is this a sole trade or a limited company? For a sole trader, start with profit after allowable costs and include other income. For a company, check annual sales, fixed assets and professional status.","#check","Check my tax","AB"]
 }
 if(!vat&&sales&&/profit/.test(q)&&amounts.length>1&&/tax|owe/.test(q))return ["Use the profit figure for a sole trader’s personal estimate. Enter turnover separately, and account for other income and reliefs. I cannot safely assign multiple amounts from this message.","#check","Check my tax","AJ"];
 if(one&&amounts[0]>0){
  const n=amounts[0];
  if(!company&&/\brent\b/.test(q)&&!/advance|years|upfront|proof|document|evidence|receipt/.test(q)&&!/shop|office|shared|split|warehouse|business|flatmate|roommate|store|workshop/.test(q)&&n>=100){
   const annual=/month/.test(q)?12*n:n;
   return ["If "+cash(annual)+" is your own eligible rent for the year, your potential deduction is "+cash(relief(annual))+". That is 20% of rent paid, limited to ₦500,000. It reduces taxable income, not your tax bill naira for naira. Keep proof of payment.","#calc","Try rent relief","J"]
  }
  if(vat&&n>=100&&/price|sale|calculate|inclusive|included|how much|invoice|vat on|plus vat/.test(q)&&!/rice|bread|food|turnover|exempt|annual|assets/.test(q)){
   const included=/inclusive|including|includes|included|already|with vat/.test(q);
   const tax=Math.round((included?n*7.5/107.5:n*.075)*100)/100;
   return ["For a standard-rated sale where you must charge VAT, "+cash(n)+(included?" already including VAT contains ":" before VAT attracts ")+cash(tax)+" in VAT at 7.5%. The total including VAT is "+cash(included?n:n+tax)+".","#learn","VAT questions","A"]
  }
  if(!company&&/\b(taxable|chargeable) (personal )?income/.test(q)&&!/company|ltd|vat|sales|rent|loan|turnover|exempt|rate|threshold|deduct|band/.test(q)){
   const annual=/month/.test(q)?12*n:n;
   return ["If your annual chargeable personal income after reliefs is "+cash(annual)+", the estimated personal tax is "+N(pit(annual))+" before tax credits. Only the portion above each threshold enters the next band.","#calc","See tax bands","AJ"]
  }
  if(/month/.test(q)&&/fil.*late|late.*fil|penalty|months? late/.test(q)&&Number.isInteger(n)&&n<=120)return ["For "+n+" month(s) of late filing the general estimate is "+N(100000+(n-1)*50000)+". Confirm the applicable return, any exemption and extensions before payment.","#guide","Filing guide","N"];
 }

 if(/what is tax$|what are taxes|why.*pay tax/.test(q))return ["A tax is a compulsory payment set by law. Income tax is based on taxable earnings. VAT relates to supplies of goods and services. Selling an item does not mean the whole price is your taxable profit.","#learn","Learn about tax","A"];
 if(!company&&/(how much|what.*tax|estimate|calculate)/.test(q)&&/profit/.test(q)&&amounts.length===1&&!/company|ltd|vat|turnover|sales|rent|loss|salary|loan/.test(q)){
  const annual=amounts[0]*(/month/.test(q)?12:1);
  if(Number.isFinite(annual)&&annual<1e13)return ["For a sole trader, if "+cash(annual)+" is your entire yearly chargeable income after deductions, estimated personal tax is "+N(pit(annual))+" before credits. Accounting profit may need adjustment. Include other income before relying on this estimate.","#calc","Check the calculation","AJ"]
 }


 if(/presumptive.*(certificate|proof)|exemption sticker/.test(q))return asReply(bank.find(row=>row[0].startsWith("Can I get proof")));
 const matches=bank.filter(row=>row[4].test(q));
 if(matches.length&&amounts.length&&/^(My Ltd sells|How much tax is due|My turnover is|How do I calculate VAT)/.test(matches[0][0])){
  return ["I cannot reliably match these figures to your tax situation. Enter the amounts separately to avoid using a sample calculation.","#check","Check my tax","AB"]
 }
 if(matches.length){
  let first=matches[0];
  if(/(?:shop|office|business|store|workshop) rent|rent.*(?:shop|workshop)/.test(q))first=bank.find(row=>row[0].startsWith("Can I deduct shop"));
  if(/(?:loan|borrow)/.test(q))first=bank.find(row=>row[0].startsWith("I borrowed"));
  if(/\bpos\b/.test(q)&&!/loan|borrow/.test(q))first=bank.find(row=>row[0].startsWith("I run a POS"));
  return asReply(first)
 }
 if(/^(hi|hello|hey|help)\b/.test(q))return ["Hello! Try asking about shop expenses, salary and a side business, a loan, VAT or a missed filing.","#learn","Browse questions"];
 return ["I cannot confirm that from the built-in guide. Try a short question about Tax ID, PAYE, VAT, business costs or filing dates. For a specific assessment, ask the issuing authority.","#learn","Search the FAQ","K"]
}
const T=[["1. Company, ₦40m turnover, ₦20m assets",{type:"company",prof:false,turnover:40e6,assets:20e6,profit:NaN},{cls:"small"},"Small company, 0%"],["2. Company, ₦80m turnover",{type:"company",prof:false,turnover:80e6,assets:20e6,profit:NaN},{cls:"uncertain"},"Two outcomes: 0% or 30%"],["3. Company, ₦150m turnover",{type:"company",prof:false,turnover:150e6,assets:20e6,profit:NaN},{cls:"notsmall"},"Not small, 30%"],["4. Company, ₦300m assets",{type:"company",prof:false,turnover:40e6,assets:300e6,profit:NaN},{cls:"notsmall"},"Not small, 30%"],["5. Consulting company",{type:"company",prof:true,turnover:30e6,assets:5e6,profit:NaN},{cls:"uncertain"},"Confirm professional status with NRS"],["6. Sole trader, ₦700,000 profit",{type:"sole",prof:false,turnover:1.2e6,profit:7e5},{cls:"pit",tax:0},"₦0"],["7. Sole trader, ₦2m profit",{type:"sole",prof:false,turnover:3e6,profit:2e6},{cls:"pit",tax:18e4},"₦180,000"],["8. Sole trader, ₦6m profit",{type:"sole",prof:false,turnover:10e6,profit:6e6},{cls:"pit",tax:87e4},"₦870,000"],["9. ₦20m turnover, flat method",{type:"sole",prof:false,turnover:20e6,profit:5e6},{cls:"pit",pres:2e5},"₦200,000"],["10. ₦12m turnover, flat method",{type:"sole",prof:false,turnover:12e6,profit:4e6},{cls:"pit",pres:0},"₦0"],["11. Company, ₦40m turnover, ₦10m profit",{type:"company",prof:false,turnover:40e6,assets:20e6,profit:10e6},{cls:"small",cit:0},"Small company, ₦0"],["12. ₦6m profit, ₦1m rent",{type:"sole",prof:false,turnover:10e6,profit:6e6,rent:1e6},{cls:"pit",tax:834e3},"₦834,000 (relief ₦200,000)"],["13. ₦6m profit, ₦4m rent (relief capped)",{type:"sole",prof:false,turnover:10e6,profit:6e6,rent:4e6},{cls:"pit",tax:78e4},"₦780,000 (relief ₦500,000)"],["14. Company, exactly ₦50m turnover",{type:"company",prof:false,turnover:50e6,assets:20e6,profit:NaN},{cls:"small"},"Small company, 0%"],["15. Company, exactly ₦100m turnover",{type:"company",prof:false,turnover:100e6,assets:20e6,profit:NaN},{cls:"uncertain"},"Two outcomes: 0% or 30%"],["16. Company, ₦40m turnover, exactly ₦250m assets",{type:"company",prof:false,turnover:40e6,assets:250e6,profit:NaN},{cls:"small"},"Small company, 0%"],["17. Company, ₦80m turnover, ₦10m profit",{type:"company",prof:false,turnover:80e6,assets:20e6,profit:10e6},{cls:"uncertain",cit:3e6},"₦0 or ₦3,000,000"]];
let ok=0;T.forEach(([n,i,e,t])=>{const r=assess(i);const g=r.cls==="pit"?N(r.tax)+", flat "+N(r.pres):r.cls;
const p=r.cls===e.cls&&(e.tax===undefined||r.tax===e.tax)&&(e.pres===undefined||r.pres===e.pres)&&(e.cit===undefined||r.cit===e.cit);if(p)ok++;
$("tests").tBodies[0].insertAdjacentHTML("beforeend",`<tr><td>${n}</td><td>${t}</td><td>${g}</td><td class="${p?"pass":"fail"}">${p?"Pass":"Fail"}</td></tr>`)});
$("summary").textContent=ok+" of "+T.length+" test cases pass.";

const root=document.documentElement;let FS=100;try{FS=+localStorage.getItem("tb_fs")||100}catch(e){}
function setTheme(t){root.setAttribute("data-theme",t);$("th").title="Switch to "+(t==="dark"?"light":"dark")+" mode";$("th").setAttribute("aria-label",$("th").title)}
setTheme("light");
$("th").onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");
function setFS(n){const direction=n>FS?1:-1;
FS=Math.max(90,Math.min(150,Math.round(n/10)*10));
root.toggleAttribute("data-large",FS>110);const size=$("size");
size.textContent=FS+"%";
$("fsm").disabled=FS===90;
$("fsp").disabled=FS===150;
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
 if(size.animate)size.animate([{transform:"translateX("+direction*18+"px)",opacity:0},{transform:"none",opacity:1}],{duration:240,easing:"ease-out"});
}
root.style.fontSize=FS+"%";try{localStorage.setItem("tb_fs",FS)}catch(e){}}
setFS(FS);$("fsp").addEventListener("click",()=>setFS(FS+10));$("fsm").addEventListener("click",()=>setFS(FS-10));
const V=["home","check","calc","guide","records","trades","taxid","learn"];
function route(){const h=(location.hash||"#home").slice(1);const v=V.includes(h)?h:"home";
V.forEach(n=>{$("v-"+n).classList.toggle("on",n===v)});document.querySelectorAll("nav a").forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+v)||0);
document.querySelectorAll("nav a").forEach(a=>{if(a.getAttribute("href")==="#"+v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});window.scrollTo(0,0)}
addEventListener("hashchange",route);route();
for(const d of [$("start"),$("chat")]){
 d.querySelector(".dismiss").onclick=()=>d.close();
 d.addEventListener("click",e=>{if(e.target.closest("a"))d.close();
 if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
}
$("begin").onclick=()=>$("start").showModal();
$("ask").onclick=()=>{$("chat").showModal();$("question").focus()};
window.addEventListener("hashchange",()=>document.querySelectorAll("dialog[open]").forEach(d=>d.close()));
document.querySelectorAll(".step").forEach(box=>{
 const d=box.querySelector("details"),title=d.querySelector("summary");
 let pinned=false;
 box.onpointerenter=e=>{if(e.pointerType==="mouse"&&matchMedia("(hover:hover)").matches)d.open=true};
 box.onpointerleave=()=>{if(!pinned&&!d.contains(document.activeElement))d.open=false};
 title.onclick=e=>{e.preventDefault();pinned=d.open=!d.open};
 d.ontoggle=()=>title.textContent=d.open?"Hide details":"Show details"
});
function bubble(text,mine=false){
 const p=document.createElement("p");p.textContent=text;if(mine)p.className="mine";$("messages").append(p);p.scrollIntoView({block:"nearest"});return p
}
function replyLink(p,url,label){
 const a=document.createElement("a");a.href=url;a.textContent=label;if(p.lastChild?.nodeName==="A")p.append(" · ");
 if(url.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer"}
 p.append(a)
}
if(location.hostname==="127.0.0.1"&&location.port==="8765")fetch("/api/status").then(r=>r.json()).then(data=>{$("online").hidden=!data.enabled}).catch(()=>{});
const historyAI=[];
$("ai").onchange=()=>{$("mode").textContent=$("ai").checked?"Online AI · only online messages are shared":"Built-in guide · Answers from this prototype";historyAI.length=0};
$("suggest").onclick=e=>{if(e.target.matches("button")){$("question").value=e.target.textContent;$("send").requestSubmit()}};
let busy=false;
$("send").onsubmit=async e=>{
 e.preventDefault();const q=$("question").value.trim();if(!q||busy)return;
 $("question").value="";bubble(q,true);
 const answer=bubble("Looking that up…");
 busy=true;$("ai").disabled=true;$("send").querySelector("button").disabled=true;
 try{
  if(!$("ai").checked)throw null;
  const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[...historyAI.slice(-6),{role:"user",content:q}]}),signal:AbortSignal.timeout(65000)});
  if(!r.ok)throw Error();
  const data=await r.json();if(!data.answer)throw Error();
  answer.textContent=data.answer;historyAI.push({role:"user",content:q},{role:"assistant",content:data.answer.slice(0,2500)});
  for(const link of data.sources||[])if(link.url.startsWith("https://"))replyLink(answer,link.url,link.title||"Official source")
 }catch(err){
  const [msg,url,label,refs=""]=builtIn(q);answer.textContent=(err?"Online AI unavailable. Built-in guide: ":"")+msg;if(url)replyLink(answer,url,label);addRefs(answer,refs)
 }finally{
  busy=false;$("ai").disabled=false;$("send").querySelector("button").disabled=false;
  answer.scrollIntoView({block:"start"})
 }
};
