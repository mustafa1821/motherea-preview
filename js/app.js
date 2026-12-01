// Shared layout, cart and page rendering for the Motherea prototype.
(function () {
  // Clickjacking guard: GitHub Pages can't send frame-ancestors / X-Frame-Options headers.
  if (window.top !== window.self) { document.documentElement.hidden = true; try { window.top.location = window.self.location.href; } catch (e) {} return; }
  const S = window.MOTHEREA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
  const coll = (slug) => S.collections.find((c) => c.slug === slug);
  const prod = (slug) => S.products.find((p) => p.slug === slug);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    lamp: '<svg viewBox="0 0 64 64"><path d="M20 26c0-10 5-18 12-18s12 8 12 18c0 8-5 14-12 14s-12-6-12-14z"/><path d="M26 40l-2 10h16l-2-10M22 54h20"/><path d="M26 18l6 6 6-6M24 30l8 4 8-4"/></svg>',
    blanket: '<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="40" rx="3"/><circle cx="32" cy="28" r="5"/><circle cx="25" cy="33" r="4"/><circle cx="39" cy="33" r="4"/><path d="M32 37v8M28 45h8"/></svg>',
    gift: '<svg viewBox="0 0 64 64"><rect x="12" y="26" width="40" height="28"/><path d="M8 18h48v8H8zM32 18v36"/><path d="M32 18c-6-10-16-8-14-2 2 4 14 2 14 2zM32 18c6-10 16-8 14-2-2 4-14 2-14 2z"/></svg>',
  };
  const collIcon = { "turkish-mosaic-lamps": "lamp", "crochet-bouquet-blankets": "blanket", "decorative-gifts": "gift" };

  // Photo slot. Drop real images into assets/products/<slug>-1.jpg etc. and set `images` on the product.
  function photo(p, i = 0, note = true) {
    const c = coll(p.collection);
    const img = p.images && p.images[i] ? `<img src="${esc(p.images[i])}" alt="${esc(p.title)}" loading="lazy">` : "";
    return `<div class="ph" style="--tone:${c.tone}">${ICON[collIcon[p.collection]]}${note && !img ? '<span class="ph-note">Photo coming soon</span>' : ""}${img}</div>`;
  }

  // ---------- Cart (browser storage for the prototype; Shopify replaces this) ----------
  const CART_KEY = "motherea-cart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  // Never trust browser storage: keep only lines that match a real product, option and stock level.
  cart = (Array.isArray(cart) ? cart : []).filter((l) => {
    const p = l && typeof l.slug === "string" && prod(l.slug);
    if (!p || !Number.isInteger(l.qty) || l.qty < 1) return false;
    if (p.options ? !p.options.values.some((v) => v.label === l.option) : l.option != null) return false;
    l.qty = Math.min(l.qty, p.stock);
    return l.qty > 0;
  }).map((l) => ({ slug: l.slug, option: l.option, qty: l.qty }));
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} renderCart(); };
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => cart.reduce((n, l) => n + l.qty * prod(l.slug).price, 0);

  function addToCart(slug, option, qty) {
    const p = prod(slug);
    const line = cart.find((l) => l.slug === slug && l.option === option);
    const have = line ? line.qty : 0;
    const allowed = Math.min(qty, p.stock - have);
    if (allowed <= 0) return toast("Only " + p.stock + " available");
    if (line) line.qty += allowed; else cart.push({ slug, option, qty: allowed });
    saveCart();
    document.body.classList.add("cart-open");
  }

  function cartLines() {
    if (!cart.length) return '<p class="empty">Your bag is empty.</p>';
    return cart.map((l, i) => {
      const p = prod(l.slug);
      return `<div class="cart-line">
        <a href="product.html?p=${p.slug}">${photo(p, 0, false)}</a>
        <div><a href="product.html?p=${p.slug}">${esc(p.title)}</a>
          ${l.option ? `<div class="meta">${esc(p.options.name)}: ${esc(l.option)}</div>` : ""}
          <div class="qty"><button data-dec="${i}" aria-label="Decrease">−</button><span>${l.qty}</span><button data-inc="${i}" aria-label="Increase">+</button></div>
        </div>
        <div style="text-align:right">${money(p.price * l.qty)}<br><button class="remove" data-rm="${i}">Remove</button></div>
      </div>`;
    }).join("");
  }

  function checkoutBlock() {
    return `<div class="cart-total"><span>Subtotal</span><span>${money(cartTotal())}</span></div>
      <p class="cart-note">Shipping and tax are calculated at checkout.</p>
      <div class="pay-row">
        <button class="btn block" data-checkout ${cart.length ? "" : "disabled"}>Checkout</button>
        <button class="btn block apple" data-checkout ${cart.length ? "" : "disabled"}> Pay</button>
      </div>`;
  }

  function renderCart() {
    const n = cartCount();
    document.querySelectorAll(".cart-count").forEach((el) => (el.textContent = n || ""));
    const body = $("#cart-drawer-body"), foot = $("#cart-drawer-foot");
    if (body) { body.innerHTML = cartLines(); foot.innerHTML = checkoutBlock(); }
    const page = $("#cart-page");
    if (page) page.innerHTML = cartLines() + (cart.length ? `<div style="max-width:380px;margin:24px 0 0 auto">${checkoutBlock()}</div>` : '<p style="text-align:center"><a class="btn" href="shop.html">Continue shopping</a></p>');
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-inc],[data-dec],[data-rm],[data-checkout],[data-open],[data-close]");
    if (!t) return;
    if (t.dataset.inc) { const l = cart[+t.dataset.inc]; if (l.qty < prod(l.slug).stock) l.qty++; else toast("That's all we have in stock"); saveCart(); }
    else if (t.dataset.dec) { const l = cart[+t.dataset.dec]; l.qty--; if (!l.qty) cart.splice(+t.dataset.dec, 1); saveCart(); }
    else if (t.dataset.rm) { cart.splice(+t.dataset.rm, 1); saveCart(); }
    else if ("checkout" in t.dataset) toast("Checkout connects to Shopify in the next phase");
    else if (t.dataset.open) document.body.classList.add(t.dataset.open + "-open");
    else if ("close" in t.dataset) document.body.classList.remove("menu-open", "cart-open");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("menu-open", "cart-open"); });

  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2400);
  }

  // ---------- Header / footer ----------
  const navLinks = [["Shop All", "shop.html"], ...S.collections.map((c) => [c.title, "shop.html?c=" + c.slug]), ["About", "about.html"], ["Contact", "contact.html"]];

  function layout() {
    const header = `
      <div class="announce">${esc(S.announcement)}</div>
      <header class="site-header">
        <div class="header-row">
          <div class="header-left"><button class="icon-btn" data-open="menu" aria-label="Menu">${ICON.menu}</button><a class="icon-btn" href="shop.html" aria-label="Search the shop">${ICON.search}</a></div>
          <a class="brand" href="index.html" aria-label="Motherea home"><img src="assets/logo.svg" alt=""><span>Motherea</span></a>
          <div class="header-right">
            <a class="icon-btn" href="account.html" aria-label="My account">${ICON.user}</a>
            <button class="icon-btn" data-open="cart" aria-label="Shopping bag">${ICON.bag}<span class="cart-count"></span></button>
          </div>
        </div>
        <nav class="desktop-nav">${navLinks.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join("")}</nav>
      </header>
      <div class="drawer-backdrop" data-close></div>
      <aside class="drawer left" aria-label="Menu">
        <div class="drawer-head"><span class="caps">Menu</span><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
        <div class="drawer-body"><nav>${navLinks.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join("")}<a href="account.html">My Account</a><a href="shipping-returns.html">Shipping &amp; Returns</a></nav></div>
      </aside>
      <aside class="drawer right" aria-label="Shopping bag">
        <div class="drawer-head"><span class="caps">Your Bag</span><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
        <div class="drawer-body" id="cart-drawer-body"></div>
        <div class="drawer-foot" id="cart-drawer-foot"></div>
      </aside>`;
    const footer = `
      <footer class="site-footer"><div class="wrap">
        <div class="footer-grid">
          <div><h3>Stay in touch</h3><p style="margin:0 0 12px;color:var(--muted)">New pieces, restocks and the occasional sweet note.</p>
            <form class="newsletter" id="newsletter"><label class="sr" for="nl">Email</label><input id="nl" type="email" placeholder="Email address" required><button>Sign up</button></form></div>
          <div><h3>Shop</h3><ul>${navLinks.slice(0, 4).map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></div>
          <div><h3>Help</h3><ul><li><a href="account.html">My Account</a></li><li><a href="about.html">About Us</a></li><li><a href="contact.html">Contact</a></li><li><a href="shipping-returns.html">Shipping &amp; Returns</a></li></ul></div>
        </div>
        <p class="copyright">© ${new Date().getFullYear()} Motherea · ${esc(S.tagline)}</p>
      </div></footer>`;
    document.body.insertAdjacentHTML("afterbegin", header);
    document.body.insertAdjacentHTML("beforeend", footer);
    $("#newsletter").addEventListener("submit", (e) => { e.preventDefault(); e.target.reset(); toast("Thanks! (Sign-ups go live with Shopify.)"); });
    const h = $(".site-header");
    addEventListener("scroll", () => h.classList.toggle("scrolled", scrollY > 4), { passive: true });
  }

  // ---------- Product card ----------
  function card(p) {
    const sw = p.options && p.options.values[0].swatch ? p.options.values.map((v) => `<i class="swatch-dot" style="--sw:${v.swatch}" title="${esc(v.label)}"></i>`).join("") : "";
    return `<a class="card" href="product.html?p=${p.slug}">
      <div style="position:relative">${photo(p)}${p.stock === 0 ? '<span class="badge">Sold out</span>' : ""}</div>
      <div class="card-body"><div class="swatches">${sw}</div><p class="card-title">${esc(p.title)}</p><div class="card-price">${money(p.price)}</div></div>
    </a>`;
  }

  // ---------- Pages ----------
  const pages = {
    home() {
      $("#tiles").innerHTML = S.collections.map((c) => {
        const p = S.products.find((x) => x.collection === c.slug);
        return `<a class="tile" href="shop.html?c=${c.slug}">${photo(p, 0, false)}<div class="tile-label"><span>${esc(c.title)}</span><small>Shop now</small></div></a>`;
      }).join("");
      $("#featured").innerHTML = S.collections.map((c) => S.products.find((p) => p.collection === c.slug && p.stock > 0)).concat(S.products.filter((p) => p.stock > 0).slice(-1)).map(card).join("");
    },
    shop() {
      const params = new URLSearchParams(location.search);
      let active = params.get("c") || "all";
      let sort = "featured";
      const draw = () => {
        const c = coll(active);
        document.title = (c ? c.title : "Shop All") + " | Motherea";
        $("#shop-title").textContent = c ? c.title : "Shop All";
        $("#chips").innerHTML = [["all", "Shop All"], ...S.collections.map((x) => [x.slug, x.title])].map(([s, t]) => `<button class="chip ${s === active ? "on" : ""}" data-c="${s}">${esc(t)}</button>`).join("");
        let list = S.products.filter((p) => active === "all" || p.collection === active);
        if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
        if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
        list = [...list].sort((a, b) => (a.stock === 0) - (b.stock === 0));
        $("#count").textContent = list.length + (list.length === 1 ? " item" : " items");
        $("#grid").innerHTML = list.map(card).join("");
      };
      $("#chips").addEventListener("click", (e) => {
        const b = e.target.closest("[data-c]"); if (!b) return;
        active = b.dataset.c;
        history.replaceState(null, "", active === "all" ? "shop.html" : "shop.html?c=" + active);
        draw();
      });
      $("#sort").addEventListener("change", (e) => { sort = e.target.value; draw(); });
      draw();
    },
    product() {
      const p = prod(new URLSearchParams(location.search).get("p")) || S.products[0];
      const c = coll(p.collection);
      document.title = p.title + " | Motherea";
      let opt = p.options ? p.options.values[0].label : null, qty = 1;
      const photos = Array.from({ length: p.photos }, (_, i) => photo(p, i)).join("");
      const optHtml = p.options ? `<div class="opt-label">${esc(p.options.name)}: <span id="opt-name">${esc(opt)}</span></div>
        <div class="opt-row" id="opts">${p.options.values.map((v, i) => v.swatch
          ? `<button class="opt-swatch ${i ? "" : "on"}" style="--sw:${v.swatch}" data-v="${esc(v.label)}" aria-label="${esc(v.label)}"></button>`
          : `<button class="opt-pill ${i ? "" : "on"}" data-v="${esc(v.label)}">${esc(v.label)}</button>`).join("")}</div>` : "";
      const soldOut = p.stock === 0;
      $("#pdp").innerHTML = `
        <div><div class="gallery-main" id="gallery">${photos}</div><div class="gallery-dots" id="dots">${Array.from({ length: p.photos }, (_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div></div>
        <div class="pdp-info"><div class="pdp-info-inner">
          <div class="crumbs"><a href="shop.html">Shop</a> / <a href="shop.html?c=${c.slug}">${esc(c.title)}</a></div>
          <h1>${esc(p.title)}</h1>
          <div class="price">${money(p.price)}</div>
          ${optHtml}
          ${soldOut ? "" : `<div class="qty"><button id="q-dec" aria-label="Decrease">−</button><span id="q">1</span><button id="q-inc" aria-label="Increase">+</button></div>`}
          <button class="btn block" id="add" ${soldOut ? "disabled" : ""}>${soldOut ? "Sold out" : "Add to bag"}</button>
          <p class="stock-note">${soldOut ? "This piece is being made — check back soon." : p.stock <= 3 ? "Only " + p.stock + " left — each one is handmade." : "Handmade and ready to ship."}</p>
          <div class="accordion">
            <details open><summary>Description</summary><div class="acc-body">${esc(p.description)}</div></details>
            <details><summary>Details &amp; Care</summary><div class="acc-body"><ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div></details>
            <details><summary>Shipping &amp; Returns</summary><div class="acc-body">Ships in 2–4 business days. Free shipping on orders over $100. See our <a href="shipping-returns.html" style="text-decoration:underline">shipping &amp; returns policy</a>.</div></details>
          </div>
        </div></div>`;
      const opts = $("#opts");
      if (opts) opts.addEventListener("click", (e) => {
        const b = e.target.closest("[data-v]"); if (!b) return;
        opts.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
        b.classList.add("on"); opt = b.dataset.v; $("#opt-name").textContent = opt;
      });
      if (!soldOut) {
        $("#q-dec").onclick = () => { qty = Math.max(1, qty - 1); $("#q").textContent = qty; };
        $("#q-inc").onclick = () => { qty = Math.min(p.stock, qty + 1); $("#q").textContent = qty; };
        $("#add").onclick = () => addToCart(p.slug, opt, qty);
      }
      const g = $("#gallery");
      g.addEventListener("scroll", () => {
        const i = Math.round(g.scrollLeft / g.clientWidth);
        $("#dots").querySelectorAll("i").forEach((d, j) => d.classList.toggle("on", i === j));
      }, { passive: true });
      $("#related").innerHTML = S.products.filter((x) => x.collection === p.collection && x.slug !== p.slug).concat(S.products.filter((x) => x.collection !== p.collection)).slice(0, 4).map(card).join("");
    },
    account() {
      // DEMO ONLY: Shopify customer accounts handle real sign-in, passwords and order history.
      // Here we just remember a name/email in this browser and show sample orders.
      const KEY = "motherea-demo-user";
      const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
      const save = (u) => { try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); } catch (e) {} };
      let user = load();
      if (!user || typeof user.name !== "string" || typeof user.email !== "string") user = null;
      let view = "orders", openOrder = null;

      const P = (s) => prod(s);
      const orders = [
        { no: "1004", date: "Nov 24, 2026", status: "Processing", lines: [["rose-bouquet-blanket", "Blush", 1]], ship: 0 },
        { no: "1003", date: "Nov 12, 2026", status: "Shipped", tracking: "9400 1000 0000 0000 0000 00", lines: [["mosaic-table-lamp", "Amber", 1], ["mosaic-candle-holder", "Turquoise", 2]], ship: 0 },
        { no: "1001", date: "Oct 2, 2026", status: "Delivered", lines: [["keepsake-heart-ornament", "Blush", 2], ["crochet-flower-set", "Roses", 1]], ship: 8 },
      ].map((o) => { const sub = o.lines.reduce((n, [s, , q]) => n + P(s).price * q, 0); const tax = Math.round(sub * 0.0725 * 100) / 100; return { ...o, sub, tax, total: sub + tax + o.ship }; });
      const steps = ["Ordered", "Processing", "Shipped", "Delivered"];

      const signedOut = () => `
        <p class="notice">This is a design preview. Sign-in isn't real yet, so please don't enter a real password.</p>
        <div class="auth-grid" style="margin-top:24px">
          <section><h2>Sign in</h2>
            <form class="form" id="signin">
              <label>Email<input name="email" type="email" autocomplete="email" required></label>
              <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
              <button class="btn block">Sign in</button>
              <a href="#" class="link-sm" id="forgot">Forgot your password?</a>
            </form></section>
          <section><h2>Create account</h2>
            <p class="muted">Track orders, save your address for faster checkout, and see past purchases.</p>
            <form class="form" id="register">
              <label>First name<input name="name" autocomplete="given-name" required></label>
              <label>Email<input name="email" type="email" autocomplete="email" required></label>
              <label>Password<input name="password" type="password" autocomplete="new-password" minlength="6" required></label>
              <button class="btn block outline">Create account</button>
            </form></section>
        </div>`;

      const orderRow = (o) => `<button class="order-row" data-order="${o.no}">
          <span><strong>Order #${o.no}</strong><small>${o.date} · ${((n) => n + (n === 1 ? " item" : " items"))(o.lines.reduce((n, l) => n + l[2], 0))}</small></span>
          <span class="status s-${o.status.toLowerCase()}">${o.status}</span>
          <span>${money(o.total)}</span></button>`;

      const orderDetail = (o) => {
        const at = steps.indexOf(o.status);
        return `<button class="link-sm" data-back>← All orders</button>
          <h2 style="margin-top:14px">Order #${o.no}</h2><p class="muted">Placed ${o.date}</p>
          <ol class="timeline">${steps.map((s, i) => `<li class="${i <= at ? "done" : ""}">${s}</li>`).join("")}</ol>
          ${o.tracking ? `<p class="notice">On its way! Tracking: ${o.tracking}</p>` : ""}
          ${o.lines.map(([s, opt, q]) => { const p = P(s); return `<div class="cart-line"><a href="product.html?p=${p.slug}">${photo(p, 0, false)}</a><div><a href="product.html?p=${p.slug}">${esc(p.title)}</a><div class="meta">${esc(p.options ? p.options.name + ": " + opt : "")} · Qty ${q}</div></div><div>${money(p.price * q)}</div></div>`; }).join("")}
          <dl class="totals"><dt>Subtotal</dt><dd>${money(o.sub)}</dd><dt>Shipping</dt><dd>${o.ship ? money(o.ship) : "Free"}</dd><dt>Tax</dt><dd>${money(o.tax)}</dd><dt class="grand">Total</dt><dd class="grand">${money(o.total)}</dd></dl>
          <div class="order-actions">
            <button class="btn outline" data-reorder="${o.no}">Buy again</button>
            ${o.status === "Processing" ? `<a class="btn outline" href="contact.html">Request cancellation</a>` : ""}
            ${o.status === "Delivered" ? `<a class="btn outline" href="shipping-returns.html">Start a return</a>` : ""}
          </div>`;
      };

      const panel = () => {
        if (view === "orders") return openOrder ? orderDetail(orders.find((o) => o.no === openOrder)) : `<h2>Order history</h2>${orders.map(orderRow).join("")}`;
        if (view === "addresses") return `<h2>Addresses</h2>
          <div class="address-card"><strong>Default</strong><p>${esc(user.name)}<br>123 Maple Street<br>Columbus, OH 43215<br>United States</p><button class="link-sm" data-msg="Address editing connects to Shopify in the next phase">Edit</button></div>
          <button class="btn outline" data-msg="Address editing connects to Shopify in the next phase">Add a new address</button>`;
        return `<h2>Account details</h2>
          <form class="form" id="details"><label>First name<input name="name" value="${esc(user.name)}" required></label>
          <label>Email<input type="email" name="email" value="${esc(user.email)}" required></label>
          <label class="check"><input type="checkbox" name="news" checked> Email me about new pieces and restocks</label>
          <button class="btn">Save changes</button></form>`;
      };

      const signedIn = () => `
        <p class="hello">Hello, ${esc(user.name)}</p>
        <div class="acct">
          <nav class="acct-nav">${[["orders", "Orders"], ["addresses", "Addresses"], ["details", "Account details"]].map(([k, t]) => `<button class="${view === k ? "on" : ""}" data-view="${k}">${t}</button>`).join("")}<button data-signout>Sign out</button></nav>
          <div class="acct-panel">${panel()}</div>
        </div>`;

      const root = $("#account");
      const draw = () => { root.innerHTML = user ? signedIn() : signedOut(); $("#acct-title").textContent = user ? "My Account" : "Account"; };

      root.addEventListener("submit", (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        if (e.target.id === "signin") { const em = f.get("email"); user = { name: em.split("@")[0].replace(/^\w/, (c) => c.toUpperCase()), email: em }; }
        else if (e.target.id === "register") user = { name: f.get("name"), email: f.get("email") };
        else if (e.target.id === "details") { user = { name: f.get("name"), email: f.get("email") }; toast("Saved"); }
        save(user); draw(); scrollTo(0, 0);
      });
      root.addEventListener("click", (e) => {
        const t = e.target.closest("[data-view],[data-order],[data-back],[data-signout],[data-reorder],[data-msg],#forgot");
        if (!t) return;
        e.preventDefault();
        if (t.id === "forgot") return toast("Password reset emails come from Shopify in the next phase");
        if (t.dataset.msg) return toast(t.dataset.msg);
        if (t.dataset.view) { view = t.dataset.view; openOrder = null; }
        if (t.dataset.order) openOrder = t.dataset.order;
        if ("back" in t.dataset) openOrder = null;
        if ("signout" in t.dataset) { user = null; save(null); view = "orders"; openOrder = null; }
        if (t.dataset.reorder) { orders.find((o) => o.no === t.dataset.reorder).lines.forEach(([s, opt, q]) => { if (P(s).stock) addToCart(s, opt, Math.min(q, P(s).stock)); }); return; }
        draw();
      });
      draw();
    },
    contact() {
      $("#contact-form").addEventListener("submit", (e) => {
        e.preventDefault();
        e.target.outerHTML = '<p class="notice">Thank you! Your message has been received. (In the live site this will email Motherea.)</p>';
      });
    },
  };

  layout();
  renderCart();
  const page = document.body.dataset.page;
  if (pages[page]) pages[page]();
})();
