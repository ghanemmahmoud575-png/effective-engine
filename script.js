const header = document.getElementById("header");
const pn = document.getElementById("pn");
const pc = document.getElementById("pc");
const ps = document.getElementById("ps");
const pp = document.getElementById("pp");
const pq = document.getElementById("pq");
const sp = document.getElementById("sp");
const sq = document.getElementById("sq");
const plist = document.getElementById("plist");
const ilist = document.getElementById("ilist");
const alist = document.getElementById("alist");
const cashTotal = document.getElementById("cashTotal");
const reportData = document.getElementById("reportData");
const expenseAmount = document.getElementById("expenseAmount");
const expenseNote = document.getElementById("expenseNote");
const extraAmount = document.getElementById("extraAmount");
const extraNote = document.getElementById("extraNote");

let currentType = "";
let db = JSON.parse(localStorage.getItem("BM_DB")) || {
  library: initDB(),
  market: initDB()
};

function initDB(){ return { products:[], cash:0, sales:[], purchases:[], expenses:[] }; }
function save(){ localStorage.setItem("BM_DB", JSON.stringify(db)); }

function selectBusiness(type){
  currentType = type;
  document.documentElement.style.setProperty("--main", type==="library" ? "#1976d2" : "#2e7d32");
  header.innerText = type==="library" ? "Library Manager" : "Mini Market Manager";
  openPage("home");
}
function backToSelect(){ openPage("selectType"); }
function openPage(id){ document.querySelectorAll(".page").forEach(p=>p.classList.remove("active")); document.getElementById(id).classList.add("active"); render(); }
function goHome(){ openPage("home"); }
function now(){ return new Date().toISOString(); }
function data(){ return db[currentType]; }

/* PRODUCTS */
function addProduct(){
  if(!pn.value) return;
  data().products.push({ name:pn.value, cost:+pc.value, sell:+ps.value, stock:0, monthStart:0, monthSold:0 });
  pn.value=pc.value=ps.value="";
  alert("Product added successfully");
  save(); render();
}

function deleteProduct(index){
  if(!confirm("Are you sure you want to delete this product?")) return;
  data().products.splice(index,1);
  save(); render();
}

/* PURCHASE */
function addPurchase(){
  let p=data().products[pp.value], q=+pq.value;
  if(!p||q<=0) return;
  p.stock+=q; p.monthStart+=q;
  data().purchases.push({product:p.name,qty:q,date:now()});
  pq.value="";
  alert("Purchase added successfully");
  save(); render();
}

/* SALE */
function addSale(){
  let p=data().products[sp.value], q=+sq.value;
  if(!p||q<=0||p.stock<q) return;
  p.stock-=q; p.monthSold+=q;
  let profit=q*(p.sell-p.cost);
  data().cash+=q*p.sell;
  data().sales.push({product:p.name,profit,date:now()});
  sq.value="";
  alert("Sale added successfully");
  save(); render();
}

/* CASHBOX */
function addExpense(){
  let a=+expenseAmount.value, n=expenseNote.value;
  if(a<=0) return;
  data().cash-=a;
  data().expenses.push({amount:a,note:n,date:now()});
  expenseAmount.value=expenseNote.value="";
  alert("Expense added successfully");
  save(); render();
}
function addExtra(){
  let a=+extraAmount.value, n=extraNote.value;
  if(a<=0) return;
  data().cash+=a;
  data().expenses.push({amount:a,note:n,type:"extra",date:now()});
  extraAmount.value=extraNote.value="";
  alert("Extra income added successfully");
  save(); render();
}

/* RENDER */
function render(){
  if(!currentType) return;
  plist.innerHTML=ilist.innerHTML=alist.innerHTML="";
  pp.innerHTML=sp.innerHTML="";
  let profit=0, perProduct={};

  data().products.forEach((p,i)=>{
    plist.innerHTML+=`<li>${p.name} <button onclick="deleteProduct(${i})">Delete</button></li>`;
    ilist.innerHTML+=`<li>${p.name} | Stock: ${p.stock}</li>`;
    pp.innerHTML+=`<option value="${i}">${p.name}</option>`;
    sp.innerHTML+=`<option value="${i}">${p.name}</option>`;
    if(p.monthStart>0 && p.monthSold/p.monthStart>=0.8)
      alist.innerHTML+=`<li>⚠ ${p.name} - Urgent Order</li>`;
  });

  data().sales.forEach(s=>{
    profit+=s.profit;
    perProduct[s.product]=(perProduct[s.product]||0)+s.profit;
  });

  cashTotal.innerText="Cash Balance: "+data().cash;
  reportData.innerHTML=
    `<p>Total Profit: ${profit}</p>
     <h3>Profit per Product</h3>`+
     Object.entries(perProduct)
       .map(p=>`<p>${p[0]}: ${p[1]}</p>`).join("");
}