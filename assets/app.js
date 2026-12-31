(function(){
  var S = window.SITE || {}; var P = window.PRODUCTS || [];
  var KEY = 'zero_cart_' + (S.slug || 'site');
  var cart = []; try { cart = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch(e) { cart = []; }
  var cur = 'all';
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(e) {} }
  function money(n){ n = Number(n) || 0; var t = (Math.round(n * 100) / 100).toString(); return t + ' ' + (S.currency || 'ج.م'); }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ph(p){ return '<div class="z-ph"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 9h16l-1.2 10.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8Z"/><path d="M8.5 9V6.6a3.5 3.5 0 0 1 7 0V9"/></svg></div>'; }
  function imgHtml(p){ var s = String(p.img || '');
    return '<div class="z-ph" style="background:' + (s || 'linear-gradient(135deg,#1d2436,#0f1422)') + '"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 9h16l-1.2 10.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8Z"/><path d="M8.5 9V6.6a3.5 3.5 0 0 1 7 0V9"/></svg></div>';
    return '<div class="z-ph" style="background:' + (s || 'linear-gradient(135deg,#1d2436,#0f1422)') + '"><span>' + String(p.name || '?').charAt(0) + '</span></div>'; }
  function catList(){ var out = ['all'], seen = {}; P.forEach(function(p){ var c = String(p.cat || '').trim(); if (c && !seen[c]) { seen[c] = 1; out.push(c); } }); return out; }
  function renderCats(){ var box = document.getElementById('zcats'); if (!box) return; box.innerHTML = '';
    var list = catList(); if (list.length < 2) { box.style.display = 'none'; return; }
    list.forEach(function(c){ var b = el('button', 'z-cat' + (c === cur ? ' on' : ''), c === 'all' ? 'الكل' : c);
      b.type = 'button'; b.onclick = function(){ cur = c; renderCats(); renderProducts(); }; box.appendChild(b); }); }
  function renderProducts(){ var box = document.getElementById('products'); if (!box) return; box.innerHTML = '';
    var list = P.filter(function(p){ return cur === 'all' || String(p.cat || '') === cur; });
    if (!list.length) { box.appendChild(el('p', 'z-empty', 'مفيش منتجات هنا دلوقتي.')); return; }
    list.forEach(function(p, i){ var card = el('article', 'z-card'); card.setAttribute('data-id', String(p.id || i));
      card.innerHTML = imgHtml(p) + '<div class="z-body"><h3 class="z-name">' + String(p.name || '') + '</h3>' +
        (p.desc ? '<p class="z-desc">' + String(p.desc) + '</p>' : '') +
        (Number(p.price) > 0
          ? '<div class="z-row"><span class="z-price">' + money(p.price) + '</span><button class="z-add" type="button">أضف للسلة</button></div>'
          : '<div class="z-row">' + (p.link ? '<a class="z-add" href="' + String(p.link) + '" target="_blank" rel="noopener">شوف المشروع</a>' : '') + '</div>') +
        '</div></div>';
      var addB = card.querySelector('button.z-add');
      if (addB) addB.onclick = function(){ add(p); };
      box.appendChild(card); }); }
  function count(){ var n = 0; cart.forEach(function(x){ n += x.qty; }); return n; }
  function total(){ var t = 0; cart.forEach(function(x){ t += x.qty * x.price; }); return t; }
  function add(p){ var f = null; cart.forEach(function(x){ if (x.id === p.id) f = x; });
    if (f) f.qty += 1; else cart.push({ id: p.id, name: p.name, price: Number(p.price) || 0, qty: 1 });
    save(); paint(); toast('اتضاف للسلة: ' + p.name); }
  function toast(msg){ var t = document.getElementById('ztoast'); if (!t) return;
    t.textContent = msg; t.classList.add('on'); clearTimeout(window.__zt); window.__zt = setTimeout(function(){ t.classList.remove('on'); }, 2200); }
  function paint(){ var b = document.getElementById('zcount'); if (b) { b.textContent = String(count()); b.style.display = count() ? 'flex' : 'none'; } renderCart(); }
  function renderCart(){ var box = document.getElementById('zcartList'); if (!box) return; box.innerHTML = '';
    if (!cart.length) { box.appendChild(el('p', 'z-empty', 'السلة فاضية.')); }
    cart.forEach(function(x, i){ var row = el('div', 'z-line');
      row.innerHTML = '<div class="z-lname">' + String(x.name) + '</div><div class="z-lq">' +
        '<button type="button" data-m="-">−</button><b>' + x.qty + '</b><button type="button" data-m="+">+</button></div>' +
        '<div class="z-lp">' + money(x.qty * x.price) + '</div><button type="button" class="z-del">حذف</button>';
      row.querySelector('[data-m="-"]').onclick = function(){ x.qty -= 1; if (x.qty < 1) cart.splice(i, 1); save(); paint(); };
      row.querySelector('[data-m="+"]').onclick = function(){ x.qty += 1; save(); paint(); };
      row.querySelector('.z-del').onclick = function(){ cart.splice(i, 1); save(); paint(); };
      box.appendChild(row); });
    var tt = document.getElementById('ztotal'); if (tt) tt.textContent = money(total());
    var ob = document.getElementById('zorder'); if (ob) ob.disabled = !cart.length; }
  function orderText(){ var L = ['طلب جديد من ' + (S.name || 'الموقع'), ''];
    cart.forEach(function(x, i){ L.push((i + 1) + ') ' + x.name + ' × ' + x.qty + ' = ' + money(x.qty * x.price)); });
    L.push('', 'الإجمالي: ' + money(total()));
    if (S.address) L.push('العنوان: ' + S.address);
    return L.join('\n'); }
  function wa(text){ var ph = String(S.phone || '').replace(/[^0-9]/g, '');
    return 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text); }
  function openCart(on){ var p = document.getElementById('zcart'); if (!p) return; p.classList[on ? 'add' : 'remove']('on'); }
  function build(){ var root = document.getElementById('zroot'); if (!root) return;
    root.innerHTML = '<button type="button" id="zbtn" aria-label="السلة">🛒<b id="zcount">0</b></button>' +
      '<div id="zcart"><div class="z-grab"></div><div class="z-head"><h3>سلة الطلب</h3><button type="button" id="zx">✕</button></div>' +
      '<div id="zcartList"></div><div class="z-foot"><div class="z-tot">الإجمالي <b id="ztotal">0</b></div>' +
      '<button type="button" id="zorder">أرسل الطلب واتساب</button></div></div><div id="ztoast"></div>';
    document.getElementById('zbtn').onclick = function(){ openCart(true); };
    document.getElementById('zx').onclick = function(){ openCart(false); };
    document.getElementById('zorder').onclick = function(){ if (!cart.length) return;
      var url = wa(orderText()); window.__zOrderUrl = url; window.open(url, '_blank'); };
    if (!P.some(function(p){ return Number(p.price) > 0; })) { var b0 = document.getElementById('zbtn'); if (b0) b0.style.display = 'none'; }
    var f = document.getElementById('contactForm');
    if (f) f.addEventListener('submit', function(ev){ ev.preventDefault();
      var g = function(n){ var e = f.querySelector('[name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; };
      var msg = 'رسالة من موقع ' + (S.name || '') + '\nالاسم: ' + g('name') + '\nالتليفون: ' + g('phone') + '\nالرسالة: ' + g('message');
      window.__zContactUrl = wa(msg); window.open(window.__zContactUrl, '_blank'); }); }
  function css(){ var s = document.createElement('style');
    s.textContent = '#zbtn{position:fixed;inset-inline-start:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9000;width:56px;height:56px;border-radius:50%;border:0;background:#111;color:#fff;font-size:22px;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer}' +
      '#zbtn b{position:absolute;top:-4px;inset-inline-end:-4px;min-width:20px;height:20px;border-radius:10px;background:#e0245e;color:#fff;font-size:12px;display:none;align-items:center;justify-content:center;padding:0 4px}' +
      '#zcart{position:fixed;inset:auto 0 0 0;max-height:86vh;background:#fff;z-index:9500;display:none;flex-direction:column;color:#111;border-radius:18px 18px 0 0;box-shadow:0 -14px 40px rgba(0,0,0,.28)}' +
      '#zcart .z-grab{width:44px;height:4px;border-radius:2px;background:#ddd;margin:8px auto 0}' +
      '#zcart.on{display:flex}' +
      '#zcart .z-head{display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid #eee}' +
      '#zcart .z-head h3{margin:0;font-size:18px}#zcart .z-head button{border:0;background:none;font-size:20px;cursor:pointer}' +
      '#zcartList{flex:0 1 auto;overflow:auto;max-height:52vh;padding:12px 16px}' +
      '#zcart .z-line{display:grid;grid-template-columns:1fr auto;gap:6px 10px;padding:10px 0;border-bottom:1px solid #f1f1f1;align-items:center}' +
      '#zcart .z-lname{font-weight:600}#zcart .z-lq{display:flex;align-items:center;gap:8px}' +
      '#zcart .z-lq button{width:26px;height:26px;border-radius:8px;border:1px solid #ddd;background:#fafafa;cursor:pointer}' +
      '#zcart .z-lp{grid-column:1;color:#666;font-size:14px}' +
      '#zcart .z-del{grid-column:2;grid-row:2;border:0;background:none;color:#e0245e;font-size:13px;cursor:pointer}' +
      '#zcart .z-foot{padding:16px;border-top:1px solid #eee}' +
      '#zcart .z-tot{display:flex;justify-content:space-between;font-size:17px;margin-bottom:10px}' +
      '#zorder{width:100%;padding:14px;border:0;border-radius:12px;background:#25D366;color:#08301a;font-size:17px;font-weight:700;cursor:pointer}' +
      '#zorder:disabled{opacity:.4}' +
      '#ztoast{position:fixed;inset-inline:16px;top:calc(14px + env(safe-area-inset-top));bottom:auto;background:#111;color:#fff;padding:10px 14px;border-radius:10px;font-size:14px;opacity:0;transition:.2s;z-index:9600;text-align:center;pointer-events:none}' +
      '#ztoast.on{opacity:1}' +
      '.z-card{overflow:hidden;border-radius:14px;background:#fff;border:1px solid #eee;display:flex;flex-direction:column;color:#141414}' +
      '.z-card .z-name{color:#141414}' +
      '.z-card .z-desc{color:#5c5c5c}' +
      '.z-card img,.z-card .z-ph{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}' +
      '.z-ph{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1d2436,#0f1422);color:rgba(255,255,255,.72)}' +
      '.z-card .z-body{padding:12px;display:flex;flex-direction:column;gap:6px;flex:1}' +
      '.z-card .z-name{margin:0;font-size:15px}.z-card .z-desc{margin:0;font-size:13px;color:#666;line-height:1.6}' +
      '.z-card .z-row{margin-top:auto;display:block}' +
      '.z-card .z-row>*{display:block;width:100%}' +
      '.z-card .z-price{white-space:nowrap}' +
      '.z-card .z-add{margin-top:8px;white-space:nowrap;text-align:center}' +
      '.z-card .z-price{font-weight:800}.z-card .z-add{border:0;border-radius:10px;background:#111;color:#fff;padding:10px 12px;font-size:13px;cursor:pointer;text-decoration:none}' +
      '.z-empty{color:#888;font-size:14px}' +
      '#zcats{display:flex;gap:8px;overflow:auto;padding:4px 0}#zcats .z-cat{border:1px solid #ddd;background:#fff;border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer;white-space:nowrap}' +
      '#zcats .z-cat.on{background:#111;color:#fff;border-color:#111}' +
      '#products{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
      '@media(min-width:760px){#products{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}}';
    document.head.appendChild(s); }
  function boot(){ css(); build(); renderCats(); renderProducts(); paint(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.ZERO = { add: add, cart: function(){ return cart.slice(); }, total: total, orderUrl: function(){ return wa(orderText()); } };
})();