
(() => {
const cfg=window.GMG_CONFIG, products=window.GMG_PRODUCTS||[];
const $=s=>document.querySelector(s);
const grid=$("#productGrid"), overlay=$("#overlay"), drawer=$("#cartDrawer"), modal=$("#productModal"), checkout=$("#checkoutModal");
let cart=JSON.parse(localStorage.getItem("gmg108_cart")||"[]"), activeFilter="All", activeGender="All", currentProduct=null, selectedColor="";
const money=p=>`Rs. ${Number(p.price||1999).toLocaleString("en-PK")}`;
const wa=(msg)=>`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(msg)}`;
function persist(){localStorage.setItem("gmg108_cart",JSON.stringify(cart));renderCart()}
function visibleProducts(){return products.filter(p=>(activeFilter==="All"||p.category===activeFilter)&&(activeGender==="All"||p.gender===activeGender))}
function renderProducts(){
 const list=visibleProducts();
 grid.innerHTML=list.length?list.map(p=>`<article class="product-card" data-id="${p.id}">
 <div class="product-image"><img loading="lazy" src="${p.images[0]}" alt="${p.name}"></div>
 <div class="product-info"><span class="product-cat">${p.category.toUpperCase()} · ${p.gender.toUpperCase()}</span><h3>${p.name}</h3><p class="product-desc">${p.description}</p><div class="price-row"><b>${money(p)}</b><button class="quick-add" data-add="${p.id}">ADD TO BAG +</button></div></div></article>`).join(""):`<div class="empty-state">Women's collection is being prepared. Check back soon.</div>`;
}
function count(){return cart.reduce((a,x)=>a+x.qty,0)}
function renderCart(){
 $("#cartCount").textContent=count();$("#drawerCount").textContent=count();
 $("#cartItems").innerHTML=cart.length?cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-line"><img src="${p.images[0]}" alt=""><div><h4>${p.name}</h4><small>${x.color||"Selected style"} · ${money(p)}</small><div class="qty"><button data-dec="${p.id}">−</button><span>${x.qty}</span><button data-inc="${p.id}">+</button></div></div><button class="remove" data-remove="${p.id}">Remove</button></div>`}).join(""):`<p class="muted">Your bag is waiting for its first watch.</p>`;
}
function add(id,color=""){
 const found=cart.find(x=>x.id===id&&x.color===color);
 if(found)found.qty++;else cart.push({id,qty:1,color});
 persist();openDrawer();
}
function openDrawer(){overlay.classList.add("show");drawer.classList.add("open")}
function closeAll(){overlay.classList.remove("show");drawer.classList.remove("open");modal.classList.remove("show");checkout.classList.remove("show");$("#searchModal").classList.remove("show")}
function showProduct(id){
 const p=products.find(x=>x.id===id);if(!p)return;currentProduct=p;selectedColor=p.colors[0]||"";
 $("#productModalContent").innerHTML=`<div class="product-detail"><div><div class="detail-main"><img id="detailImage" src="${p.images[0]}" alt="${p.name}"></div><div class="detail-thumbs">${p.images.map((im,i)=>`<button data-image="${im}"><img src="${im}" alt="View ${i+1}"></button>`).join("")}</div></div><div class="detail-copy"><span class="eyebrow">${p.category.toUpperCase()} COLLECTION</span><h2>${p.name}</h2><p>${p.description}. Product photos show the selected design. Please confirm stock, final price and delivery details with GMG 108 before payment.</p><div class="detail-price">${money(p)}</div><b class="eyebrow">DIAL / STYLE OPTION</b><div class="color-options">${p.colors.map((c,i)=>`<button class="color-chip ${i===0?"selected":""}" data-color="${c}">${c}</button>`).join("")}</div><div class="detail-actions"><button class="gold-btn" id="detailAdd">ADD TO BAG</button><button class="gold-btn" id="detailBuy">BUY NOW ↗</button></div><p class="form-note">Free delivery across Pakistan. COD subject to courier service availability.</p></div></div>`;
 modal.classList.add("show");overlay.classList.add("show");
}
grid.addEventListener("click",e=>{const addBtn=e.target.closest("[data-add]");if(addBtn){e.stopPropagation();add(addBtn.dataset.add);return}const card=e.target.closest("[data-id]");if(card)showProduct(card.dataset.id)});
$("#productModalContent").addEventListener("click",e=>{
 const im=e.target.closest("[data-image]");if(im)$("#detailImage").src=im.dataset.image;
 const c=e.target.closest("[data-color]");if(c){selectedColor=c.dataset.color;document.querySelectorAll(".color-chip").forEach(b=>b.classList.toggle("selected",b===c))}
 if(e.target.id==="detailAdd")add(currentProduct.id,selectedColor);
 if(e.target.id==="detailBuy"){cart=[{id:currentProduct.id,qty:1,color:selectedColor}];persist();closeAll();checkout.classList.add("show");}
});
$("#cartItems").addEventListener("click",e=>{
 const id=e.target.dataset.inc||e.target.dataset.dec||e.target.dataset.remove;if(!id)return;
 const x=cart.find(x=>x.id===id);if(e.target.dataset.inc&&x)x.qty++;if(e.target.dataset.dec&&x){x.qty--;if(x.qty<=0)cart=cart.filter(z=>z!==x)}if(e.target.dataset.remove)cart=cart.filter(z=>z.id!==id);persist();
});
$("#cartOpen").onclick=openDrawer;$("#checkoutBtn").onclick=()=>{if(!cart.length){alert("Please add a watch to your bag first.");return}closeAll();checkout.classList.add("show");overlay.classList.add("show")};
overlay.onclick=closeAll;document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;activeGender="All";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
document.querySelectorAll(".collection-card").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;activeGender="All";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===activeFilter));renderProducts();$("#featured").scrollIntoView({behavior:"smooth"})});
document.querySelectorAll(".gender-card").forEach(b=>b.onclick=()=>{activeGender=b.dataset.gender;activeFilter="All";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter==="All"));renderProducts();$("#featured").scrollIntoView({behavior:"smooth"})});
$("#checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();if(!cart.length){alert("Your bag is empty.");return}
 const f=new FormData(e.currentTarget), lines=cart.map(x=>{const p=products.find(p=>p.id===x.id);return `• ${p.name} | Qty: ${x.qty} | Option: ${x.color||"Default"}`}).join("\n");
 const total=cart.reduce((sum,x)=>{const p=products.find(p=>p.id===x.id);return sum+(Number(p.price||1999)*x.qty)},0);
 const msg=`GMG 108 — NEW ORDER REQUEST\n\n${lines}\n\nEstimated total: Rs. ${total.toLocaleString("en-PK")}\n\nCustomer: ${f.get("name")}\nPhone: ${f.get("phone")}\nEmail: ${f.get("email")}\nCity: ${f.get("city")}\nCountry: ${f.get("country")}\nAddress: ${f.get("address")}\nPayment: ${f.get("payment")}\n\nPlease confirm stock, final amount and delivery.`;
 window.open(wa(msg),"_blank","noopener"); 
});
$("#whatsappBrowse").href=wa("Assalam-o-Alaikum GMG 108, I would like to browse your watch collection.");
$("#searchBtn").onclick=()=>{overlay.classList.add("show");$("#searchModal").classList.add("show");$("#searchInput").focus()};
$("#searchInput").addEventListener("input",e=>{const q=e.target.value.toLowerCase();grid.innerHTML=products.filter(p=>(p.name+" "+p.category+" "+p.description).toLowerCase().includes(q)).map(p=>`<article class="product-card" data-id="${p.id}"><div class="product-image"><img src="${p.images[0]}" alt=""></div><div class="product-info"><span class="product-cat">${p.category.toUpperCase()}</span><h3>${p.name}</h3><div class="price-row"><b>${money(p)}</b><button class="quick-add" data-add="${p.id}">ADD +</button></div></div></article>`).join("")||"<p>No matching watches found.</p>"});
$("#menuBtn").onclick=()=>document.querySelector("#collections").scrollIntoView({behavior:"smooth"});
$("#year").textContent=new Date().getFullYear();
renderProducts();renderCart();
})();
