/* ====== Default Products (ပထမဆုံး အသုံးပြုချိန် ပြသမည့် product များ) ====== */
const defaultProducts = [
  {id:1, name:"Classic White Shirt", category:"Men", price:25000, desc:"Cotton 100%", image:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=500&q=80"},
  {id:2, name:"Summer Floral Dress", category:"Women", price:38000, desc:"အ‌ပေါ့စား", image:"https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=500&q=80"},
  {id:3, name:"Denim Jacket", category:"Men", price:55000, desc:"Slim fit", image:"https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=500&q=80"},
  {id:4, name:"Knit Sweater", category:"Women", price:42000, desc:"နွေးထွေး", image:"https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=500&q=80"},
  {id:5, name:"Kids Hoodie", category:"Kids", price:22000, desc:"3-8 နှစ်", image:"https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=500&q=80"},
  {id:6, name:"Leather Handbag", category:"Accessories", price:65000, desc:"Premium", image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80"},
];

/* ====== Config ====== */
const ADMIN_PASSWORD = "admin123";          // <-- ဒီနေရာမှာ password ပြောင်းနိုင်သည်
const VIBER_NUMBER   = "09xxxxxxxxx";       // <-- သင့်ဖုန်းနံပါတ် ထည့်ပါ

/* ====== State ====== */
let products = JSON.parse(localStorage.getItem("products")) || defaultProducts;
let cart     = JSON.parse(localStorage.getItem("cart")) || [];
let activeFilter = "All";

const $ = id => document.getElementById(id);
const save = () => localStorage.setItem("products", JSON.stringify(products));
const saveCart = () => localStorage.setItem("cart", JSON.stringify(cart));
const fmt = n => Number(n).toLocaleString();

/* ====== Render Products ====== */
function renderFilters(){
  const cats = ["All", ...new Set(products.map(p=>p.category))];
  $("filters").innerHTML = cats.map(c=>
    `<button class="filter-btn ${c===activeFilter?'active':''}" data-cat="${c}">${c}</button>`
  ).join("");
  document.querySelectorAll(".filter-btn").forEach(b=>{
    b.onclick = ()=>{ activeFilter = b.dataset.cat; renderFilters(); renderProducts(); };
  });
}

function renderProducts(){
  const q = $("searchInput").value.toLowerCase();
  let list = products.filter(p=>
    (activeFilter==="All" || p.category===activeFilter) &&
    (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
  );
  const grid = $("productGrid");
  if(!list.length){ grid.innerHTML = `<p class="empty">ထုတ်ကုန် မတွေ့ပါ 😔</p>`; return; }
  grid.innerHTML = list.map(p=>`
    <div class="product-card">
      <div class="img-wrap">
        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/400x500?text=No+Image'">
        <span class="cat-badge">${p.category}</span>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p class="desc">${p.desc||""}</p>
        <p class="price">${fmt(p.price)} ကျပ်</p>
        <button class="add-cart" onclick="addToCart(${p.id})">🛒 ထည့်မည်</button>
      </div>
    </div>`).join("");
}

/* ====== Cart ====== */
function addToCart(id){
  const p = products.find(x=>x.id===id);
  const item = cart.find(x=>x.id===id);
  if(item) item.qty++;
  else cart.push({...p, qty:1});
  saveCart(); renderCart(); toast(`"${p.name}" ထည့်ပြီးပါပြီ ✅`);
}
function changeQty(id,d){
  const item = cart.find(x=>x.id===id);
  if(!item) return;
  item.qty += d;
  if(item.qty<=0) cart = cart.filter(x=>x.id!==id);
  saveCart(); renderCart();
}
function removeItem(id){ cart = cart.filter(x=>x.id!==id); saveCart(); renderCart(); }

function renderCart(){
  $("cartCount").textContent = cart.reduce((s,i)=>s+i.qty,0);
  const body = $("cartBody");
  if(!cart.length){ body.innerHTML = `<p class="cart-empty">ခြင်းတောင်း ဗလာဖြစ်နေပါသည် 🛒</p>`; }
  else{
    body.innerHTML = cart.map(i=>`
      <div class="cart-item">
        <img src="${i.image}" alt="">
        <div class="ci-info">
          <h5>${i.name}</h5>
          <p>${fmt(i.price)} ကျပ်</p>
          <div class="qty">
            <button onclick="changeQty(${i.id},-1)">−</button>
            <span>${i.qty}</span>
            <button onclick="changeQty(${i.id},1)">+</button>
          </div>
        </div>
        <button class="ci-remove" onclick="removeItem(${i.id})">🗑</button>
      </div>`).join("");
  }
  $("cartTotal").textContent = fmt(cart.reduce((s,i)=>s+i.price*i.qty,0));
}

/* Checkout -> Viber/Messenger text */
$("checkoutBtn").onclick = ()=>{
  if(!cart.length){ toast("ခြင်းတောင်းထဲ ဘာမှ မရှိသေးပါ"); return; }
  let msg = "မင်္ဂလာပါ၊ အောက်ပါ ပစ္စည်းများ မှာယူလိုပါသည်:%0A";
  cart.forEach(i=> msg += `• ${i.name} x${i.qty} = ${fmt(i.price*i.qty)} ကျပ်%0A`);
  msg += `စုစုပေါင်း: ${fmt(cart.reduce((s,i)=>s+i.price*i.qty,0))} ကျပ်`;
  window.open(`viber://forward?text=${msg}`,"_blank");
};

/* ====== Drawer / Menu ====== */
$("cartBtn").onclick = ()=>{ $("cartDrawer").classList.add("open"); $("overlay").classList.add("active"); };
const closeDrawer = ()=>{ $("cartDrawer").classList.remove("open"); $("overlay").classList.remove("active"); };
$("closeCart").onclick = closeDrawer;
$("overlay").onclick = closeDrawer;
$("menuToggle").onclick = ()=> $("nav").classList.toggle("show");
document.querySelectorAll(".nav a").forEach(a=> a.onclick = ()=> $("nav").classList.remove("show"));

/* ====== Admin ====== */
$("adminBtn").onclick = ()=> $("adminModal").classList.add("active");
$("closeAdmin").onclick = ()=> $("adminModal").classList.remove("active");

$("loginBtn").onclick = ()=>{
  if($("adminPass").value === ADMIN_PASSWORD){
    $("adminLogin").style.display="none";
    $("adminPanel").style.display="block";
    renderAdminList();
  } else toast("Password မှားနေပါသည် ❌");
};
$("logoutBtn").onclick = ()=>{
  $("adminLogin").style.display="block";
  $("adminPanel").style.display="none";
  $("adminPass").value="";
};

$("productForm").onsubmit = e=>{
  e.preventDefault();
  const data = {
    name:$("pName").value.trim(),
    category:$("pCategory").value.trim(),
    price:Number($("pPrice").value),
    image:$("pImage").value.trim(),
    desc:$("pDesc").value.trim()
  };
  const editId = $("editId").value;
  if(editId){
    const p = products.find(x=>x.id===Number(editId));
    Object.assign(p, data);
    toast("ပြင်ဆင်ပြီးပါပြီ ✅");
  } else {
    data.id = Date.now();
    products.push(data);
    toast("ထုတ်ကုန်အသစ် ထည့်ပြီးပါပြီ ✅");
  }
  save(); resetForm(); renderAll(); renderAdminList();
};

function editProduct(id){
  const p = products.find(x=>x.id===id);
  $("editId").value=p.id; $("pName").value=p.name; $("pCategory").value=p.category;
  $("pPrice").value=p.price; $("pImage").value=p.image; $("pDesc").value=p.desc||"";
  $("saveBtn").textContent="💾 ပြင်မည်";
  $("adminModal").scrollTop=0;
}
function deleteProduct(id){
  if(!confirm("ဒီ ထုတ်ကုန်ကို ဖျက်မှာ သေချာပါသလား?")) return;
  products = products.filter(x=>x.id!==id);
  save(); renderAll(); renderAdminList(); toast("ဖျက်ပြီးပါပြီ 🗑");
}
function resetForm(){
  $("productForm").reset(); $("editId").value="";
  $("saveBtn").textContent="➕ ထည့်မည်";
}
$("resetForm").onclick = resetForm;

function renderAdminList(){
  $("adminList").innerHTML = products.map(p=>`
    <div class="admin-row">
      <img src="${p.image}" alt="">
      <div class="ar-info">
        <h5>${p.name}</h5>
        <p>${fmt(p.price)} ကျပ် · ${p.category}</p>
      </div>
      <button class="ar-edit" onclick="editProduct(${p.id})">✏️</button>
      <button class="ar-del" onclick="deleteProduct(${p.id})">🗑</button>
    </div>`).join("") || `<p class="muted">ထုတ်ကုန် မရှိသေးပါ</p>`;
}

/* ====== Toast ====== */
let toastTimer;
function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2500);
}

/* ====== Init ====== */
$("searchInput").oninput = renderProducts;
function renderAll(){ renderFilters(); renderProducts(); }
renderAll(); renderCart();
