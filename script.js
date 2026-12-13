"use strict";
/* Saffron House — demo front-end logic. No data leaves the browser.
   Passwords are never stored, logged or sent anywhere. */

var MENU = [
  {id:"saffron-biryani",name:"Saffron Royal Biryani",cat:"mains",price:14.9,emoji:"🍛",cls:"v1",badge:"Chef's Pick",desc:"Fragrant basmati layered with saffron, tender chicken, crispy onions and mint raita.",rating:4.9},
  {id:"butter-chicken",name:"Smoky Butter Chicken",cat:"mains",price:13.5,emoji:"🍗",cls:"v2",badge:"Popular",desc:"Char-grilled chicken folded into a silky tomato, butter and cream sauce.",rating:4.8},
  {id:"lamb-rogan",name:"Slow Lamb Rogan",cat:"mains",price:16.9,emoji:"🥘",cls:"v4",badge:"",desc:"Eight-hour braised lamb with warm spices, ginger and fresh coriander.",rating:4.9},
  {id:"paneer-tikka",name:"Paneer Tikka Masala",cat:"mains",price:11.9,emoji:"🧀",cls:"v5",badge:"Vegetarian",desc:"Seared cottage cheese in a spiced tomato-cashew gravy with kasuri methi.",rating:4.7},
  {id:"samosa",name:"Golden Samosa Duo",cat:"starters",price:5.9,emoji:"🥟",cls:"v1",badge:"",desc:"Crisp pastry, spiced potato and peas, served with tamarind and mint chutneys.",rating:4.8},
  {id:"chicken-wings",name:"Tandoor Chicken Wings",cat:"starters",price:8.5,emoji:"🍖",cls:"v2",badge:"Spicy",desc:"Overnight-marinated wings roasted in the clay oven with lemon and chaat masala.",rating:4.7},
  {id:"garden-salad",name:"Saffron Garden Salad",cat:"starters",price:7.9,emoji:"🥗",cls:"v3",badge:"Fresh",desc:"Crunchy greens, pomegranate, cucumber and a honey-lime dressing.",rating:4.6},
  {id:"lentil-soup",name:"Roasted Lentil Soup",cat:"starters",price:6.5,emoji:"🍲",cls:"v4",badge:"",desc:"Slow-simmered red lentils, cumin oil and a swirl of coconut cream.",rating:4.7},
  {id:"garlic-naan",name:"Garlic Butter Naan",cat:"breads",price:3.9,emoji:"🫓",cls:"v1",badge:"",desc:"Pillow-soft clay-oven bread brushed with garlic butter and coriander.",rating:4.9},
  {id:"cheese-naan",name:"Three-Cheese Naan",cat:"breads",price:5.5,emoji:"🧀",cls:"v5",badge:"Popular",desc:"Stuffed with mozzarella, cheddar and paneer, finished with nigella seeds.",rating:4.8},
  {id:"jeera-rice",name:"Jeera Pilau Rice",cat:"breads",price:4.9,emoji:"🍚",cls:"v6",badge:"",desc:"Basmati tempered with cumin, bay leaf and a touch of ghee.",rating:4.6},
  {id:"gulab-jamun",name:"Gulab Jamun & Cream",cat:"desserts",price:6.9,emoji:"🍮",cls:"v5",badge:"Sweet",desc:"Warm milk dumplings in rose syrup with cardamom cream.",rating:4.9},
  {id:"mango-lassi",name:"Mango Saffron Lassi",cat:"drinks",price:5.9,emoji:"🥭",cls:"v1",badge:"House Special",desc:"Alphonso mango, yogurt, saffron strands and crushed pistachio.",rating:4.9},
  {id:"mint-cooler",name:"Mint Lime Cooler",cat:"drinks",price:4.5,emoji:"🍹",cls:"v3",badge:"",desc:"Fresh mint, lime, soda and a pinch of black salt over crushed ice.",rating:4.6},
  {id:"masala-chai",name:"Masala Chai Pot",cat:"drinks",price:4.9,emoji:"☕",cls:"v4",badge:"",desc:"Assam tea simmered with ginger, cardamom and cinnamon.",rating:4.8}
];

function money(n){return "$"+n.toFixed(2);}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}

function toast(msg,type){
  var wrap=$(".toast-wrap");
  if(!wrap){wrap=document.createElement("div");wrap.className="toast-wrap";document.body.appendChild(wrap);}
  var t=document.createElement("div");
  t.className="toast"+(type?" "+type:"");
  t.textContent=msg;
  wrap.appendChild(t);
  setTimeout(function(){t.remove();},3400);
}

/* ---------- Cart (items only; never any credentials) ---------- */
function getCart(){
  try{return JSON.parse(localStorage.getItem("saffron_cart")||"[]");}catch(e){return[];}
}
function saveCart(cart){
  localStorage.setItem("saffron_cart",JSON.stringify(cart));
  updateCartCount();renderDrawer();renderOrderPage();
}
function cartCount(){return getCart().reduce(function(a,i){return a+i.qty;},0);}
function cartSubtotal(){
  return getCart().reduce(function(a,i){
    var d=MENU.filter(function(m){return m.id===i.id;})[0];
    return a+(d?d.price*i.qty:0);
  },0);
}
function updateCartCount(){
  $$(".cart-count").forEach(function(el){
    var c=cartCount();el.textContent=c;el.style.display=c?"grid":"none";
  });
}
function addToCart(id){
  var cart=getCart();
  var found=cart.filter(function(i){return i.id===id;})[0];
  if(found){found.qty+=1;}else{cart.push({id:id,qty:1});}
  saveCart(cart);
  var dish=MENU.filter(function(m){return m.id===id;})[0];
  toast((dish?dish.name:"Dish")+" added to your order ✓","success");
}
function setQty(id,delta){
  var cart=getCart().map(function(i){
    if(i.id===id){i.qty+=delta;}return i;
  }).filter(function(i){return i.qty>0;});
  saveCart(cart);
}
function cartItemHTML(item){
  var d=MENU.filter(function(m){return m.id===item.id;})[0];
  if(!d)return "";
  return '<div class="cart-item"><div><strong>'+d.emoji+" "+d.name+"</strong><br>"+
    '<span style="color:var(--muted)">'+money(d.price)+" each</span></div>"+
    '<div style="text-align:right"><div class="qty">'+
    '<button type="button" data-qty="-1" data-id="'+d.id+'" aria-label="Decrease">−</button>'+
    "<strong>"+item.qty+"</strong>"+
    '<button type="button" data-qty="1" data-id="'+d.id+'" aria-label="Increase">+</button></div>'+
    "<div><strong>"+money(d.price*item.qty)+"</strong></div></div></div>";
}
function bindQtyButtons(root){
  $$("[data-qty]",root).forEach(function(btn){
    btn.addEventListener("click",function(){setQty(btn.getAttribute("data-id"),parseInt(btn.getAttribute("data-qty"),10));});
  });
}

/* ---------- Cart drawer ---------- */
function ensureDrawer(){
  if($(".drawer"))return;
  var overlay=document.createElement("div");overlay.className="drawer-overlay";
  var drawer=document.createElement("aside");drawer.className="drawer";drawer.setAttribute("aria-label","Your order");
  drawer.innerHTML='<div class="drawer-head"><h3 style="margin:0">Your Order</h3>'+
    '<button class="icon-btn" type="button" data-close-drawer aria-label="Close">✕</button></div>'+
    '<div class="drawer-body"></div>'+
    '<div class="drawer-foot"><div class="summary-row"><span>Subtotal</span><strong class="drawer-subtotal">$0.00</strong></div>'+
    '<a class="btn btn-primary" href="order.html" style="width:100%;margin-top:.7rem">Go to Checkout →</a>'+
    '<a class="btn btn-ghost" href="menu.html" style="width:100%;margin-top:.5rem">Add More Dishes</a></div>';
  document.body.appendChild(overlay);document.body.appendChild(drawer);
  overlay.addEventListener("click",closeDrawer);
  drawer.querySelector("[data-close-drawer]").addEventListener("click",closeDrawer);
}
function openDrawer(){ensureDrawer();renderDrawer();$(".drawer").classList.add("open");$(".drawer-overlay").classList.add("open");}
function closeDrawer(){
  var d=$(".drawer"),o=$(".drawer-overlay");
  if(d)d.classList.remove("open");if(o)o.classList.remove("open");
}
function renderDrawer(){
  var body=$(".drawer-body");if(!body)return;
  var cart=getCart();
  body.innerHTML=cart.length?cart.map(cartItemHTML).join(""):
    '<div class="empty"><div class="big">🧺</div><p>Your order is empty.<br>Add something delicious from the menu.</p></div>';
  bindQtyButtons(body);
  var sub=$(".drawer-subtotal");if(sub)sub.textContent=money(cartSubtotal());
}

/* ---------- Dish cards / menu filter ---------- */
function dishCard(d){
  return '<article class="card dish-card" data-cat="'+d.cat+'" data-name="'+d.name.toLowerCase()+'">'+
    '<div class="dish-visual '+d.cls+'">'+(d.badge?'<span class="badge">'+d.badge+"</span>":"")+
    "<span>"+d.emoji+"</span></div>"+
    '<div class="card-body"><div class="stars">★★★★★ <span style="color:var(--muted)">'+d.rating+"</span></div>"+
    "<h3>"+d.name+"</h3><p>"+d.desc+"</p>"+
    '<div class="meta"><span class="price">'+money(d.price)+"</span>"+
    '<button class="add-btn" type="button" data-add="'+d.id+'">Add to Order +</button></div></div></article>';
}
function renderDishes(){
  var popular=$("#popular-dishes");
  if(popular){
    popular.innerHTML=MENU.slice(0,6).map(dishCard).join("");
  }
  var grid=$("#menu-grid");
  if(grid){grid.innerHTML=MENU.map(dishCard).join("");}
  $$("[data-add]").forEach(function(btn){
    btn.addEventListener("click",function(){addToCart(btn.getAttribute("data-add"));});
  });
}
function initMenuFilter(){
  var tabs=$$(".tab");if(!tabs.length)return;
  var search=$("#menu-search");
  function apply(){
    var active=$(".tab.active");
    var cat=active?active.getAttribute("data-filter"):"all";
    var q=search?search.value.trim().toLowerCase():"";
    var visible=0;
    $$(".dish-card").forEach(function(card){
      var ok=(cat==="all"||card.getAttribute("data-cat")===cat)&&
             (!q||card.getAttribute("data-name").indexOf(q)>-1);
      card.style.display=ok?"":"none";
      if(ok)visible+=1;
    });
    var none=$("#no-results");
    if(none)none.style.display=visible?"none":"block";
  }
  tabs.forEach(function(tab){
    tab.addEventListener("click",function(){
      tabs.forEach(function(t){t.classList.remove("active");});
      tab.classList.add("active");apply();
    });
  });
  if(search)search.addEventListener("input",apply);
}

/* ---------- Order page ---------- */
function renderOrderPage(){
  var list=$("#order-items");if(!list)return;
  var cart=getCart();
  list.innerHTML=cart.length?cart.map(cartItemHTML).join(""):
    '<div class="empty"><div class="big">🧺</div><p>Your order is empty.</p>'+
    '<a class="btn btn-primary" href="menu.html">Browse the Menu</a></div>';
  bindQtyButtons(list);
  var sub=cartSubtotal();
  var delivery=sub===0?0:(sub>=30?0:3.5);
  var tax=sub*0.08;
  var set=function(id,v){var el=$(id);if(el)el.textContent=v;};
  set("#sum-subtotal",money(sub));
  set("#sum-delivery",delivery===0?(sub?"FREE":"$0.00"):money(delivery));
  set("#sum-tax",money(tax));
  set("#sum-total",money(sub+delivery+tax));
}
function initOrderForm(){
  var form=$("#order-form");if(!form)return;
  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(!getCart().length){toast("Your order is empty — add a dish first.","error-toast");return;}
    var name=$("#ord-name").value.trim();
    var phone=$("#ord-phone").value.trim();
    var address=$("#ord-address").value.trim();
    if(name.length<2){toast("Please enter your name.","error-toast");$("#ord-name").focus();return;}
    if(phone.replace(/[^0-9]/g,"").length<7){toast("Please enter a valid phone number.","error-toast");$("#ord-phone").focus();return;}
    if(address.length<8){toast("Please enter your full delivery address.","error-toast");$("#ord-address").focus();return;}
    var total=$("#sum-total").textContent;
    var code="SH-"+Math.floor(1000+Math.random()*9000);
    var items=getCart().map(function(i){
      var d=MENU.filter(function(m){return m.id===i.id;})[0];
      return d?{name:d.name,emoji:d.emoji,qty:i.qty,price:d.price}:null;
    }).filter(Boolean);
    pushHistory("saffron_orders",{code:code,total:total,items:items,name:name,
      time:$("#ord-time").value,payment:$("#ord-pay").value,placedAt:new Date().toISOString()});
    var box=$("#order-success");
    box.innerHTML="<h3 style='margin:.2rem 0'>🎉 Order confirmed (demo)!</h3>"+
      "<p>Thanks, <strong>"+esc(name)+"</strong>. Order <strong>"+code+"</strong> totalling <strong>"+total+
      "</strong> would arrive in about 35–45 minutes. This is a front-end demo — no real order was placed and no payment was taken.</p>"+
      '<a class="btn btn-primary" href="account.html">View in My Account</a> '+
      '<a class="btn btn-ghost" href="menu.html">Order More</a>';
    box.classList.add("show");
    box.scrollIntoView({behavior:"smooth",block:"center"});
    localStorage.removeItem("saffron_cart");
    updateCartCount();renderDrawer();renderOrderPage();
    toast("Demo order confirmed ✓","success");
  });
}

/* ---------- Reservation ---------- */
function initReservation(){
  var form=$("#reservation-form");if(!form)return;
  var dateInput=$("#res-date");
  if(dateInput){
    var today=new Date();
    var iso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
    dateInput.min=iso;
  }
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var name=$("#res-name").value.trim();
    var phone=$("#res-phone").value.trim();
    var date=$("#res-date").value;
    var time=$("#res-time").value;
    var guests=$("#res-guests").value;
    if(name.length<2){toast("Please enter your name.","error-toast");$("#res-name").focus();return;}
    if(phone.replace(/[^0-9]/g,"").length<7){toast("Please enter a valid phone number.","error-toast");$("#res-phone").focus();return;}
    if(!date){toast("Please choose a date.","error-toast");$("#res-date").focus();return;}
    if(new Date(date+"T23:59:59")<new Date()){toast("Please choose a date in the future.","error-toast");return;}
    if(!time){toast("Please choose a time.","error-toast");$("#res-time").focus();return;}
    if(!guests){toast("Please select number of guests.","error-toast");$("#res-guests").focus();return;}
    pushHistory("saffron_reservations",{name:name,date:date,time:time,guests:guests,
      area:$("#res-area").value,bookedAt:new Date().toISOString()});
    var niceDate=new Date(date+"T12:00:00").toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});
    var box=$("#reservation-success");
    box.innerHTML="<h3 style='margin:.2rem 0'>🎉 Table reserved (demo)!</h3>"+
      "<p><strong>"+esc(name)+"</strong>, your table for <strong>"+guests+"</strong> is held for <strong>"+
      niceDate+"</strong> at <strong>"+time+"</strong>. A confirmation would normally be sent to "+esc(phone)+
      ". This is a front-end demo — no real booking was made.</p>"+
      '<a class="btn btn-primary" href="account.html">View in My Account</a> '+
      '<a class="btn btn-ghost" href="menu.html">Preview the Menu</a>';
    box.classList.add("show");
    box.scrollIntoView({behavior:"smooth",block:"center"});
    toast("Demo reservation confirmed ✓","success");
  });
}

/* ---------- Demo auth (password is never stored/sent/logged) ---------- */
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function getUser(){try{return JSON.parse(localStorage.getItem("saffron_demo_user")||"null");}catch(e){return null;}}
function getHistory(key){try{var v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[];}catch(e){return[];}}
function pushHistory(key,entry){var list=getHistory(key);list.unshift(entry);localStorage.setItem(key,JSON.stringify(list.slice(0,30)));}
function initAuth(){
  var login=$("#login-form");
  if(login){
    login.addEventListener("submit",function(e){
      e.preventDefault();
      var email=$("#login-email").value.trim();
      var pass=$("#login-password").value;
      if(!validEmail(email)){toast("Please enter a valid email address.","error-toast");$("#login-email").focus();return;}
      if(pass.length<6){toast("Password must be at least 6 characters (demo check).","error-toast");$("#login-password").focus();return;}
      /* Demo only: keep display name/email locally, never the password. */
      var prev=getUser()||{};
      var displayName=(prev.email===email&&prev.name)?prev.name:email.split("@")[0];
      localStorage.setItem("saffron_demo_user",JSON.stringify(
        Object.assign({},prev,{name:displayName,email:email})));
      $("#login-password").value="";
      var box=$("#auth-success");
      box.innerHTML="<h3 style='margin:.2rem 0'>👋 Welcome back (demo)!</h3><p>Signed in locally as <strong>"+
        esc(email)+"</strong>. No password was sent or stored anywhere. Taking you to your account…</p>"+
        '<a class="btn btn-primary" href="account.html">Go to My Account →</a>';
      box.classList.add("show");
      toast("Demo sign-in successful ✓","success");
      setTimeout(function(){window.location.href="account.html";},1100);
    });
  }
  var signup=$("#signup-form");
  if(signup){
    signup.addEventListener("submit",function(e){
      e.preventDefault();
      var name=$("#signup-name").value.trim();
      var email=$("#signup-email").value.trim();
      var pass=$("#signup-password").value;
      var confirm=$("#signup-confirm").value;
      if(name.length<2){toast("Please enter your full name.","error-toast");$("#signup-name").focus();return;}
      if(!validEmail(email)){toast("Please enter a valid email address.","error-toast");$("#signup-email").focus();return;}
      if(pass.length<6){toast("Password must be at least 6 characters (demo check).","error-toast");$("#signup-password").focus();return;}
      if(pass!==confirm){toast("Passwords do not match.","error-toast");$("#signup-confirm").focus();return;}
      localStorage.setItem("saffron_demo_user",JSON.stringify({name:name,email:email}));
      $("#signup-password").value="";$("#signup-confirm").value="";
      var box=$("#auth-success");
      box.innerHTML="<h3 style='margin:.2rem 0'>🎉 Account created (demo)!</h3><p>Welcome, <strong>"+esc(name)+
        "</strong> ("+esc(email)+"). This demo account lives only in your browser — no password was sent or stored. Taking you to your account…</p>"+
        '<a class="btn btn-primary" href="account.html">Go to My Account →</a>';
      box.classList.add("show");
      toast("Demo account created ✓","success");
      setTimeout(function(){window.location.href="account.html";},1100);
    });
  }
}

/* ---------- Newsletter / misc ---------- */
function initNewsletter(){
  $$(".newsletter-form").forEach(function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var input=form.querySelector("input[type='email']");
      if(!input||!validEmail(input.value.trim())){toast("Please enter a valid email address.","error-toast");return;}
      toast("Thanks for subscribing (demo) ✓","success");
      input.value="";
    });
  });
}


/* ---------- Theme (light/dark, preference in localStorage) ---------- */
function currentTheme(){return document.documentElement.dataset.theme==="dark"?"dark":"light";}
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem("saffron_theme",theme);}catch(e){}
  $$(".theme-toggle").forEach(function(btn){
    btn.textContent=theme==="dark"?"☀️":"🌙";
    btn.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");
  });
  var sel=$("#pref-theme");if(sel)sel.value=theme;
}
function initTheme(){
  var saved="light";
  try{saved=localStorage.getItem("saffron_theme")||"light";}catch(e){}
  applyTheme(saved==="dark"?"dark":"light");
  $$(".theme-toggle").forEach(function(btn){
    btn.addEventListener("click",function(){
      var next=currentTheme()==="dark"?"light":"dark";
      applyTheme(next);
      toast(next==="dark"?"Dark theme on 🌙":"Light theme on ☀️","success");
    });
  });
}

/* ---------- Forgot password (demo modal; nothing stored/sent) ---------- */
function initForgot(){
  var modal=$("#forgot-modal");if(!modal)return;
  var openBtn=$("#forgot-open"),closeBtn=$("#forgot-close"),backBtn=$("#forgot-back");
  function open(){modal.hidden=false;var i=$("#forgot-email");if(i)i.focus();}
  function close(){modal.hidden=true;if(openBtn)openBtn.focus();}
  if(openBtn)openBtn.addEventListener("click",open);
  if(closeBtn)closeBtn.addEventListener("click",close);
  if(backBtn)backBtn.addEventListener("click",close);
  modal.addEventListener("click",function(e){if(e.target===modal)close();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!modal.hidden)close();});
  var form=$("#forgot-form");
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var email=$("#forgot-email").value.trim();
    if(!validEmail(email)){toast("Please enter a valid email address.","error-toast");$("#forgot-email").focus();return;}
    var box=$("#forgot-success");
    box.innerHTML="<h3 style='margin:.2rem 0'>📧 Reset link sent (demo)</h3><p>If an account exists for <strong>"+
      esc(email)+"</strong>, a password reset link would be emailed there. This is a front-end demo — no email was sent and nothing was stored.</p>";
    box.classList.add("show");
    toast("Demo reset link sent ✓","success");
  });
}

/* ---------- Contact form + FAQ accordion ---------- */
function initContact(){
  var form=$("#contact-form");
  if(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var name=$("#contact-name").value.trim();
      var email=$("#contact-email").value.trim();
      var topic=$("#contact-topic").value;
      var msg=$("#contact-message").value.trim();
      if(name.length<2){toast("Please enter your name.","error-toast");$("#contact-name").focus();return;}
      if(!validEmail(email)){toast("Please enter a valid email address.","error-toast");$("#contact-email").focus();return;}
      if(msg.length<10){toast("Please write a message of at least 10 characters.","error-toast");$("#contact-message").focus();return;}
      var box=$("#contact-success");
      box.innerHTML="<h3 style='margin:.2rem 0'>🎉 Message received (demo)!</h3><p>Thanks, <strong>"+esc(name)+
        "</strong>. Your “"+esc(topic)+"” message would be answered at <strong>"+esc(email)+
        "</strong> within one working day. Demo only — nothing was emailed or stored.</p>"+
        '<a class="btn btn-primary" href="menu.html">Browse the Menu</a> '+
        '<a class="btn btn-ghost" href="index.html">Back to Home</a>';
      box.classList.add("show");
      box.scrollIntoView({behavior:"smooth",block:"center"});
      form.reset();
      toast("Demo message sent ✓","success");
    });
  }
  $$(".faq-q").forEach(function(btn){
    btn.addEventListener("click",function(){
      var panel=btn.nextElementSibling;
      var open=btn.getAttribute("aria-expanded")==="true";
      $$(".faq-q").forEach(function(b){
        b.setAttribute("aria-expanded","false");
        if(b.nextElementSibling)b.nextElementSibling.hidden=true;
        var ic=b.querySelector(".faq-icon");if(ic)ic.textContent="+";
      });
      if(!open&&panel){
        btn.setAttribute("aria-expanded","true");panel.hidden=false;
        var icon=btn.querySelector(".faq-icon");if(icon)icon.textContent="−";
      }
    });
  });
}

/* ---------- Account page ---------- */
function fmtDate(iso){
  var d=new Date(iso);if(isNaN(d))return "";
  return d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"})+
    " · "+d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
}
function renderHistory(){
  var ordersEl=$("#order-history"),resEl=$("#reservation-history");
  if(ordersEl){
    var orders=getHistory("saffron_orders");
    ordersEl.innerHTML=orders.length?orders.map(function(o){
      var lines=(o.items||[]).map(function(i){
        return esc(i.emoji||"🍽️")+" "+esc(i.name)+" × "+i.qty+" — "+money(i.price*i.qty);
      }).join("<br>");
      return '<div class="history-item"><div class="history-meta"><span>Order '+esc(o.code)+
        '</span><span>'+esc(o.total)+'</span></div><p>'+lines+'</p><p>'+esc(fmtDate(o.placedAt))+
        (o.time?" · "+esc(o.time):"")+(o.payment?" · "+esc(o.payment):"")+'</p></div>';
    }).join(""):
      '<div class="empty"><div class="big">🧺</div><p>No demo orders yet.</p><a class="btn btn-primary" href="menu.html">Browse the Menu</a></div>';
    var cw=$("#clear-orders-wrap");if(cw)cw.hidden=!orders.length;
  }
  if(resEl){
    var res=getHistory("saffron_reservations");
    resEl.innerHTML=res.length?res.map(function(r){
      var nice=new Date(r.date+"T12:00:00").toLocaleDateString(undefined,
        {weekday:"long",year:"numeric",month:"long",day:"numeric"});
      return '<div class="history-item"><div class="history-meta"><span>🍽️ '+esc(r.guests)+
        '</span><span>'+esc(r.time)+'</span></div><p><strong>'+esc(nice)+'</strong>'+
        (r.area?" · "+esc(r.area):"")+'</p><p>Booked for '+esc(r.name)+' · '+esc(fmtDate(r.bookedAt))+'</p></div>';
    }).join(""):
      '<div class="empty"><div class="big">🍽️</div><p>No demo reservations yet.</p><a class="btn btn-primary" href="reservation.html">Book a Table</a></div>';
    var rw=$("#clear-reservations-wrap");if(rw)rw.hidden=!res.length;
  }
}
function initAccount(){
  if(!$("#account-main"))return;
  var user=getUser();
  var guest=$("#account-guest");
  if(guest)guest.hidden=!!user;
  var name=user&&user.name?user.name:"Demo Guest";
  var email=user&&user.email?user.email:"Not signed in (demo)";
  $("#account-name").textContent=name;
  $("#account-email").textContent=email;
  $("#account-avatar").textContent=name.charAt(0).toUpperCase();
  if(user){
    $("#profile-name").value=user.name||"";
    $("#profile-email").value=user.email||"";
    $("#profile-phone").value=user.phone||"";
    $("#profile-address").value=user.address||"";
    $("#pref-offers").checked=!!user.offers;
    $("#pref-reminders").checked=!!user.reminders;
  }
  var themeSel=$("#pref-theme");
  if(themeSel){
    themeSel.value=currentTheme();
    themeSel.addEventListener("change",function(){applyTheme(themeSel.value);});
  }
  renderHistory();
  var clearO=$("#clear-orders"),clearR=$("#clear-reservations");
  if(clearO)clearO.addEventListener("click",function(){
    localStorage.removeItem("saffron_orders");renderHistory();toast("Order history cleared","success");});
  if(clearR)clearR.addEventListener("click",function(){
    localStorage.removeItem("saffron_reservations");renderHistory();toast("Reservation history cleared","success");});
  var logout=$("#logout-btn");
  if(logout)logout.addEventListener("click",function(){
    localStorage.removeItem("saffron_demo_user");
    toast("Logged out (demo) ✓","success");
    setTimeout(function(){window.location.href="login.html";},700);
  });
  var form=$("#profile-form");
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var pname=$("#profile-name").value.trim();
    var pemail=$("#profile-email").value.trim();
    var phone=$("#profile-phone").value.trim();
    if(pname.length<2){toast("Please enter your full name.","error-toast");$("#profile-name").focus();return;}
    if(!validEmail(pemail)){toast("Please enter a valid email address.","error-toast");$("#profile-email").focus();return;}
    if(phone&&phone.replace(/[^0-9]/g,"").length<7){toast("Please enter a valid phone number, or leave it blank.","error-toast");$("#profile-phone").focus();return;}
    /* Profile only — never any password. */
    localStorage.setItem("saffron_demo_user",JSON.stringify({
      name:pname,email:pemail,phone:phone,address:$("#profile-address").value.trim(),
      offers:$("#pref-offers").checked,reminders:$("#pref-reminders").checked}));
    applyTheme(themeSel?themeSel.value:currentTheme());
    $("#account-name").textContent=pname;
    $("#account-email").textContent=pemail;
    $("#account-avatar").textContent=pname.charAt(0).toUpperCase();
    if(guest)guest.hidden=true;
    var box=$("#profile-success");
    box.innerHTML="<h3 style='margin:.2rem 0'>✅ Profile saved (demo)</h3><p>Your settings are saved only in this browser.</p>";
    box.classList.add("show");
    toast("Profile saved ✓","success");
  });
}

document.addEventListener("DOMContentLoaded",function(){
  var toggle=$(".menu-toggle"),links=$(".nav-links");
  if(toggle&&links){
    toggle.addEventListener("click",function(){
      links.classList.toggle("open");
      toggle.textContent=links.classList.contains("open")?"✕":"☰";
    });
  }
  $$("[data-open-cart]").forEach(function(btn){
    btn.addEventListener("click",function(e){e.preventDefault();openDrawer();});
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeDrawer();});
  renderDishes();
  initMenuFilter();
  renderOrderPage();
  initOrderForm();
  initReservation();
  initAuth();
  initForgot();
  initContact();
  initAccount();
  initTheme();
  initNewsletter();
  updateCartCount();
  ensureDrawer();
  renderDrawer();
});
