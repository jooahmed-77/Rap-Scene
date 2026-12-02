(async () => {
  'use strict';

  // ---------- Settings ----------
  const TEXT = 'RAP SCENE';
  const LOAD_TIMEOUT = 9000;
  const CART_KEY = 'sobkyy_eg_cart_items';
  const ORDERS_KEY = 'sobkyy_eg_orders';
  const WHATSAPP_NUMBER = ''; // e.g. '201012345678' -> orders open a WhatsApp message to you
  const LIBS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js'
  ];

  // ---------- Fallback Image Helper ----------
  function fallbackSvg(title, sub, bgA, bgB, accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="920" viewBox="0 0 800 920">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
      </linearGradient></defs>
      <rect width="800" height="920" fill="url(#g)"/>
      <circle cx="400" cy="410" r="220" fill="${accent}" opacity="0.16"/>
      <path d="M275,255 L350,215 L450,215 L525,255 L615,375 L555,420 L505,340 L505,665 L295,665 L295,340 L245,420 L185,375 Z" fill="${accent}" opacity="0.9"/>
      <text x="400" y="755" font-family="Arial Black,sans-serif" font-size="34" font-weight="900" fill="#fff" text-anchor="middle">${title}</text>
      <text x="400" y="796" font-family="Arial,sans-serif" font-size="20" fill="#cbd5e1" text-anchor="middle">${sub}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  // ---------- Products Data (Replace `image` & `colors[i].img` with your own photos) ----------
  const SEED_PRODUCTS = [
    {
      id: 'p-hoodie-1',
      title: 'Heavyweight Boxy Hoodie',
      category: 'HOODIES',
      price: 1250,
      description: '480 GSM heavyweight cotton hoodie with boxy silhouette, dropped shoulders, and double-layer hood.',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('BOXY HOODIE', 'Rap Scene', '#1d212b', '#0b0d12', '#9ca3af'),
      colors: [
        { name: 'Heather Ash', hex: '#6b707a', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80' },
        { name: 'Void Black', hex: '#17191e', img: 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=900&q=80' },
        { name: 'Warm Sand', hex: '#c8b89d', img: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80' }
      ]
    },
    {
      id: 'p-pants-1',
      title: 'Wide Baggy Parachute Pants',
      category: 'PANTS',
      price: 1380,
      description: 'Relaxed full-length baggy pants with knee pleats, clean drape, and adjustable leg openings.',
      image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('BAGGY PANTS', 'Rap Scene', '#19212c', '#0a0d12', '#60a5fa'),
      colors: [
        { name: 'Washed Blue', hex: '#3b5978', img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80' },
        { name: 'Carbon', hex: '#181a20', img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80' }
      ]
    },
    {
      id: 'p-tee-1',
      title: 'Oversized Studio Tee',
      category: 'TEES',
      price: 720,
      description: 'Structured boxy tee crafted from dense cotton jersey with a thick ribbed neckline.',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('STUDIO TEE', 'Rap Scene', '#24221f', '#100f0d', '#f5f5f4'),
      colors: [
        { name: 'Off White', hex: '#f2efe9', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80' },
        { name: 'Jet Black', hex: '#191a1f', img: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80' }
      ]
    },
    {
      id: 'p-outer-1',
      title: 'Cropped Street Jacket',
      category: 'OUTERWEAR',
      price: 1690,
      description: 'Cropped outerwear jacket with clean lines, structured shoulders, and modern street proportions.',
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('STREET JACKET', 'Rap Scene', '#291d17', '#110c09', '#fb923c'),
      colors: [
        { name: 'Chestnut', hex: '#4f3124', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80' },
        { name: 'Slate', hex: '#334155', img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80' }
      ]
    },
    {
      id: 'p-pants-2',
      title: 'Utility Cargo Trousers',
      category: 'PANTS',
      price: 1450,
      description: 'Wide-cut cargo trousers with utility pockets and balanced movement.',
      image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('CARGO PANTS', 'Rap Scene', '#18211d', '#0a0e0c', '#34d399'),
      colors: [
        { name: 'Olive Slate', hex: '#2e3a34', img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80' },
        { name: 'Indigo', hex: '#2b4360', img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80' }
      ]
    },
    {
      id: 'p-hoodie-2',
      title: 'Full-Zip Heavy Hoodie',
      category: 'HOODIES',
      price: 1320,
      description: 'Heavyweight zip hoodie designed for easy layering with deep hood and clean rib trim.',
      image: 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=900&q=80',
      fallback: fallbackSvg('ZIP HOODIE', 'Rap Scene', '#1b1d24', '#0b0c10', '#f97316'),
      colors: [
        { name: 'Obsidian', hex: '#191b22', img: 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=900&q=80' },
        { name: 'Ash Grey', hex: '#7c8088', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80' }
      ]
    }
  ];

  // Initialize the remote catalog before rendering the store.
  try { await RS_DB.init(SEED_PRODUCTS); } catch (error) { document.body.innerHTML = `<main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#090909;color:#fff;font:16px Inter,Arial;text-align:center"><div><h1>Rap Scene is setting up</h1><p>${String(error.message || 'Could not connect to the store server.')}</p><p>Check the deployment setup and Supabase environment variables.</p></div></main>`; return; }

  // Products now come from the shared database.
  const PRODUCTS = RS_DB.getProducts(SEED_PRODUCTS).map((p) => ({
    ...p,
    sizes: p.sizes && p.sizes.length ? p.sizes : ['S', 'M', 'L', 'XL'],
    inventory: p.inventory && typeof p.inventory === 'object' ? p.inventory : {},
    fallback: fallbackSvg(String(p.title).toUpperCase().slice(0, 18), 'Rap Scene', '#1d212b', '#0b0d12', (p.colors[0] && p.colors[0].hex) || '#9ca3af')
  }));

  function getStock(product, colorName, size) {
    if (!product || !product.inventory) return 0;
    const key = `${String(colorName || '').trim()}::${String(size || '').trim().toUpperCase()}`;
    const raw = product.inventory[key];
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 ? n : 0;
  }

  function getTotalProductStock(product) {
    if (!product || !product.inventory) return 0;
    return Object.values(product.inventory).reduce((sum, v) => {
      const n = Number(v);
      return sum + (Number.isInteger(n) && n > 0 ? n : 0);
    }, 0);
  }

  // Filter buttons follow whatever categories exist in the catalog.
  (function buildFilters() {
    const bar = document.getElementById('filterBar');
    if (!bar) return;
    const cats = [...new Set(PRODUCTS.map((p) => p.category))];
    bar.innerHTML = ['ALL', ...cats].map((c, i) => `<button type="button" data-cat="${c}" class="filter-btn${i ? '' : ' active'}">${c}</button>`).join('');
  })();

  // ---------- DOM & App State ----------
  const $ = (id) => document.getElementById(id);
  const reducedMotion = false;

  let cart = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(parsed)) cart = parsed;
  } catch (_) {
    cart = [];
  }

  let currentFilter = 'ALL';
  let orbitActiveIdx = 0;
  let activeModalProductId = PRODUCTS[0].id;
  let activeColorIdx = 0;
  let activeSize = 'M';

  function notify(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2400);
  }

  // Dynamic liquid sheen follow on pointer
  document.addEventListener('pointermove', (e) => {
    const target = e.target.closest('.liquid');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    target.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });

  function flyOrbToBag(fromEl) {
    const bagBtn = $('openCartBtn');
    if (!fromEl || !bagBtn || reducedMotion) return;
    const r1 = fromEl.getBoundingClientRect();
    const r2 = bagBtn.getBoundingClientRect();
    const orb = document.createElement('div');
    orb.className = 'fly-orb';
    orb.style.left = `${r1.left + r1.width / 2}px`;
    orb.style.top = `${r1.top + r1.height / 2}px`;
    document.body.appendChild(orb);

    if (window.gsap) {
      gsap.to(orb, {
        left: r2.left + r2.width / 2,
        top: r2.top + r2.height / 2,
        scale: 0.35,
        duration: 0.62,
        ease: 'power3.inOut',
        onComplete: () => {
          orb.remove();
          gsap.fromTo(bagBtn, { scale: 1.13 }, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.4)' });
        }
      });
    } else {
      orb.remove();
    }
  }

  function renderCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (_) {}
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    const totalPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

    $('bagCount').textContent = String(totalQty);
    $('cartTotal').textContent = `${totalPrice.toLocaleString()} EGP`;
    $('goCheckoutBtn').disabled = cart.length === 0;

    const list = $('cartList');
    if (!cart.length) {
      list.innerHTML = `<div class="empty-bag">Your bag is empty.</div>`;
      return;
    }

    list.innerHTML = cart.map((item, idx) => {
      const prod = PRODUCTS.find((p) => p.id === item.id);
      const maxStock = prod ? getStock(prod, item.colorName, item.size) : item.qty;
      return `
      <div class="cart-row liquid">
        <div class="row-left">
          <img src="${item.img}" alt="${item.title}" onerror="this.src='${item.fallback}'" />
          <div style="min-width: 0;">
            <div class="item-t">${item.title}</div>
            <div class="item-m">${item.colorName} &middot; Size <strong>${item.size}</strong> (${maxStock} left)</div>
            <div class="item-p">${(item.price * item.qty).toLocaleString()} EGP</div>
          </div>
        </div>
        <div class="qty-box">
          <button type="button" data-qact="minus" data-qidx="${idx}">&minus;</button>
          <span>${item.qty}</span>
          <button type="button" data-qact="plus" data-qidx="${idx}" ${item.qty >= maxStock ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
    }).join('');

    list.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qidx);
        const item = cart[idx];
        if (!item) return;
        const prod = PRODUCTS.find((p) => p.id === item.id);
        const maxStock = prod ? getStock(prod, item.colorName, item.size) : item.qty;

        if (btn.dataset.qact === 'plus') {
          if (item.qty >= maxStock) {
            notify(`Only ${maxStock} left in stock for ${item.colorName} (${item.size}).`);
            return;
          }
          item.qty += 1;
        } else {
          item.qty -= 1;
          if (item.qty <= 0) cart.splice(idx, 1);
        }
        renderCart();
      });
    });
  }

  function addToCart(product, colorObj, size, triggerEl = null) {
    const stock = getStock(product, colorObj.name, size);
    if (stock <= 0) {
      notify(`Out of stock for ${product.title} (${colorObj.name}, ${size}).`);
      return false;
    }

    const existing = cart.find(
      (c) => c.id === product.id && c.colorName === colorObj.name && c.size === size
    );
    const currentQtyInCart = existing ? existing.qty : 0;

    if (currentQtyInCart + 1 > stock) {
      notify(`Only ${stock} available in stock for ${colorObj.name} (${size}).`);
      return false;
    }

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        colorName: colorObj.name,
        size,
        img: colorObj.img || product.image,
        fallback: product.fallback,
        qty: 1
      });
    }
    renderCart();
    flyOrbToBag(triggerEl);
    notify(`Added ${product.title} (${size})`);
    return true;
  }

  // ---------- Shopify Catalog Grid ----------
  function renderCatalogGrid() {
    const grid = $('productsGrid');
    const list = currentFilter === 'ALL'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === currentFilter);

    grid.innerHTML = list.map((p, idx) => {
      const totalSt = getTotalProductStock(p);
      return `
      <article class="product-card liquid card-3d reveal" data-pid="${p.id}" style="--i:${idx}">
        <div class="product-img-box">
          <img src="${p.image}" alt="${p.title}" loading="lazy" onerror="this.src='${p.fallback}'" />
        </div>
        <div class="product-card-body">
          <div>
            <div class="product-cat-line">${p.category} · ${totalSt > 0 ? `${totalSt} in stock` : 'Sold out'}</div>
            <div class="product-title-row">
              <h3 class="product-title">${p.title}</h3>
              <span class="product-price">${p.price.toLocaleString()} EGP</span>
            </div>
            <div class="swatch-dots">
              ${p.colors.map((c) => `<span class="swatch-dot" title="${c.name}" style="background:${c.hex};"></span>`).join('')}
            </div>
          </div>
          <div class="card-footer-actions">
            <span>${totalSt > 0 ? 'Select color & size' : 'Out of stock'}</span>
            <button type="button" class="ghost-btn" data-quick-open="${p.id}">View Piece &rarr;</button>
          </div>
        </div>
      </article>
    `;
    }).join('');

    observeReveals();
    grid.querySelectorAll('[data-quick-open]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openProductDetail(btn.dataset.quickOpen, 0);
      });
    });

    grid.querySelectorAll('.product-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (reducedMotion) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
        const py = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-4px)`;
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });

      card.addEventListener('click', () => {
        openProductDetail(card.dataset.pid, 0);
      });
    });
  }

  $('filterBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    currentFilter = btn.dataset.cat;
    $('filterBar').querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderCatalogGrid();
  });

  // ---------- Closest Matching "You May Also Like" ----------
  function getClosestRecommendations(targetProd) {
    return PRODUCTS
      .filter((p) => p.id !== targetProd.id)
      .map((p) => {
        let score = 0;
        if (p.category === targetProd.category) score += 100;
        const priceDiff = Math.abs(p.price - targetProd.price);
        score += Math.max(0, 40 - priceDiff / 35);
        const sharedColors = p.colors.filter((c1) =>
          targetProd.colors.some((c2) => c2.name.toLowerCase() === c1.name.toLowerCase())
        ).length;
        score += sharedColors * 12;
        return { prod: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.prod);
  }

  // ---------- Product Detail Modal ----------
  function syncDetailStockUI() {
    const prod = PRODUCTS.find((p) => p.id === activeModalProductId) || PRODUCTS[0];
    const colorObj = prod.colors[activeColorIdx] || prod.colors[0];
    const stock = getStock(prod, colorObj.name, activeSize);

    if ($('detailSizeLabel')) {
      $('detailSizeLabel').textContent = stock > 0 ? `${activeSize} · ${stock} left` : `${activeSize} · Out of stock`;
    }
    if ($('detailAddBtn')) {
      $('detailAddBtn').disabled = stock <= 0;
      $('detailAddBtn').textContent = stock > 0 ? 'Add to Bag' : 'Out of Stock';
    }
    if ($('detailBuyNowBtn')) {
      $('detailBuyNowBtn').disabled = stock <= 0;
    }
  }

  function syncDetailColorUI() {
    const prod = PRODUCTS.find((p) => p.id === activeModalProductId) || PRODUCTS[0];
    const colorObj = prod.colors[activeColorIdx] || prod.colors[0];

    $('detailColorLabel').textContent = colorObj.name;
    const mainImg = $('detailMainImg');
    mainImg.src = colorObj.img || prod.image;
    mainImg.alt = `${prod.title} - ${colorObj.name}`;
    mainImg.onerror = () => { mainImg.src = prod.fallback; };

    $('detailSwatches').innerHTML = prod.colors.map((c, idx) => `
      <button type="button" class="swatch-btn ${idx === activeColorIdx ? 'active' : ''}" data-cidx="${idx}" title="${c.name}" style="background:${c.hex};"></button>
    `).join('');

    $('detailSwatches').querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeColorIdx = Number(btn.dataset.cidx);
        syncDetailColorUI();
      });
    });

    $('detailThumbs').innerHTML = prod.colors.map((c, idx) => `
      <button type="button" class="thumb-btn ${idx === activeColorIdx ? 'active' : ''}" data-tidx="${idx}">
        <img src="${c.img || prod.image}" alt="${c.name}" onerror="this.src='${prod.fallback}'" />
      </button>
    `).join('');

    $('detailThumbs').querySelectorAll('.thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeColorIdx = Number(btn.dataset.tidx);
        syncDetailColorUI();
      });
    });

    syncDetailStockUI();
  }

  function openProductDetail(productId, colorIndex = 0) {
    const prod = PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    activeModalProductId = prod.id;
    activeColorIdx = Math.min(colorIndex, prod.colors.length - 1);
    const col = prod.colors[activeColorIdx] || prod.colors[0];
    const firstInStockSize = prod.sizes.find((s) => getStock(prod, col.name, s) > 0);
    activeSize = firstInStockSize || (prod.sizes.includes('M') ? 'M' : prod.sizes[0]);

    $('detailSizes').innerHTML = prod.sizes.map((s) => {
      const st = getStock(prod, col.name, s);
      return `<button type="button" data-sz="${s}" class="size-btn" title="${st > 0 ? `${st} in stock` : 'Out of stock'}">${s}</button>`;
    }).join('');

    $('detailCat').textContent = prod.category;
    $('detailTitle').textContent = prod.title;
    $('detailPrice').textContent = `${prod.price.toLocaleString()} EGP`;
    $('detailDesc').textContent = prod.description;

    $('detailSizes').querySelectorAll('.size-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.sz === activeSize);
    });

    syncDetailColorUI();

    const related = getClosestRecommendations(prod);
    $('relatedGrid').innerHTML = related.map((rel) => `
      <div class="related-card liquid" data-rel-id="${rel.id}">
        <img src="${rel.image}" alt="${rel.title}" onerror="this.src='${rel.fallback}'" />
        <div style="min-width: 0;">
          <div class="rel-cat">${rel.category}</div>
          <div class="rel-title">${rel.title}</div>
          <div class="rel-price">${rel.price.toLocaleString()} EGP</div>
        </div>
      </div>
    `).join('');

    $('relatedGrid').querySelectorAll('.related-card').forEach((card) => {
      card.addEventListener('click', () => openProductDetail(card.dataset.relId, 0));
    });

    setHash(prod.id);
    const modal = $('detailModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    modal.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  let detailPushed = false;
  function setHash(id) {
    const hh = '#product-' + id;
    if (location.hash === hh) return;
    if ($('detailModal').classList.contains('open')) history.replaceState(null, '', hh);
    else { history.pushState(null, '', hh); detailPushed = true; }
  }
  function hideDetail() {
    const modal = $('detailModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function closeProductDetail() {
    if (detailPushed) { detailPushed = false; history.back(); return; }
    hideDetail();
    if (location.hash.startsWith('#product-')) history.replaceState(null, '', location.pathname + location.search);
  }
  function onRoute() {
    const m = location.hash.match(/^#product-(.+)$/);
    if (m && PRODUCTS.some((p) => p.id === m[1])) openProductDetail(m[1], 0);
    else { detailPushed = false; hideDetail(); }
  }
  window.addEventListener('popstate', onRoute);

  $('closeDetailBtn').addEventListener('click', closeProductDetail);
  $('detailModal').addEventListener('click', (e) => {
    if (e.target === $('detailModal') || e.target.classList.contains('modal-center')) closeProductDetail();
  });

  $('detailSizes').addEventListener('click', (e) => {
    const btn = e.target.closest('.size-btn');
    if (!btn) return;
    activeSize = btn.dataset.sz;
    $('detailSizes').querySelectorAll('.size-btn').forEach((b) => b.classList.toggle('active', b === btn));
    syncDetailStockUI();
  });

  $('detailAddBtn').addEventListener('click', (e) => {
    const prod = PRODUCTS.find((p) => p.id === activeModalProductId) || PRODUCTS[0];
    const colorObj = prod.colors[activeColorIdx] || prod.colors[0];
    addToCart(prod, colorObj, activeSize, e.currentTarget);
  });

  $('detailBuyNowBtn').addEventListener('click', (e) => {
    const prod = PRODUCTS.find((p) => p.id === activeModalProductId) || PRODUCTS[0];
    const colorObj = prod.colors[activeColorIdx] || prod.colors[0];
    const added = addToCart(prod, colorObj, activeSize, e.currentTarget);
    if (!added) return;
    closeProductDetail();
    openCheckoutModal();
  });

  // ---------- Cart Drawer & Checkout ----------
  function openCartDrawer() {
    $('cartDrawer').classList.add('open');
    $('cartDrawer').setAttribute('aria-hidden', 'false');
  }

  function closeCartDrawer() {
    $('cartDrawer').classList.remove('open');
    $('cartDrawer').setAttribute('aria-hidden', 'true');
  }

  function openCheckoutModal() {
    const user = RS_DB.currentUser();
    if (!user) {
      notify('Please log in to place your order.');
      setTimeout(() => { location.href = 'login.html?next=index.html'; }, 900);
      return;
    }
    if (!$('cName').value) $('cName').value = user.name || '';
    if (!$('cPhone').value) $('cPhone').value = user.phone || '';
    if (!$('cAddress').value) $('cAddress').value = user.address || '';
    const pays = RS_DB.getSettings().payments.filter((p) => p.enabled);
    $('cPay').innerHTML = pays.map((p) => `<option value="${p.id}">${p.label}</option>`).join('');
    const totalPrice = cart.reduce((s, item) => s + item.price * item.qty, 0);
    $('cDiscount').value = '';
    const totalQty = cart.reduce((s, item) => s + item.qty, 0);
    $('checkoutSummary').textContent = `${totalQty} item(s) · Total: ${totalPrice.toLocaleString()} EGP`;
    $('checkoutFormBox').style.display = 'block';
    $('checkoutDoneBox').style.display = 'none';
    $('checkoutModal').classList.add('open');
    $('checkoutModal').setAttribute('aria-hidden', 'false');
  }

  function closeCheckoutModal() {
    $('checkoutModal').classList.remove('open');
    $('checkoutModal').setAttribute('aria-hidden', 'true');
  }

  $('openCartBtn').addEventListener('click', openCartDrawer);
  $('closeCartBtn').addEventListener('click', closeCartDrawer);
  $('goCheckoutBtn').addEventListener('click', () => {
    closeCartDrawer();
    openCheckoutModal();
  });
  $('closeCheckoutBtn').addEventListener('click', closeCheckoutModal);
  $('finishCheckoutBtn').addEventListener('click', closeCheckoutModal);

  $('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = RS_DB.currentUser();
    const name = $('cName').value.trim(), phone = $('cPhone').value.trim(), address = $('cAddress').value.trim();
    const payOpt = $('cPay').selectedOptions[0];
    if (!user) { location.href = 'login.html?next=index.html'; return; }
    if (!name || !/^01[0-9]{9}$/.test(phone) || address.length < 8 || !payOpt) { notify('Please complete name, phone, address and payment method.'); return; }
    if (!cart.length) { notify('Your bag is empty.'); return; }
    let order;
    const submit = e.submitter || $('checkoutForm').querySelector('[type=submit]');
    if (submit) submit.disabled = true;
    try { order = await RS_DB.addOrder({ name, phone, address, paymentId: payOpt.value, items: cart.slice(), shippingArea: $('cArea').value, discountCode: $('cDiscount').value.trim() }); }
    catch (error) { notify(error.message || 'Could not place your order.'); if (submit) submit.disabled = false; return; }
    if (submit) submit.disabled = false;
    const code = order.code;
    if (WHATSAPP_NUMBER) {
      const lines = order.items.map((it) => `- ${it.title} | ${it.colorName} | ${it.size} x${it.qty}`).join('\n');
      const msg = `New order ${code}\n${order.name} - ${order.phone}\n${order.address}\n${lines}\nSubtotal: ${order.subtotal} EGP\nShipping: ${order.shippingFee} EGP\nTotal: ${order.total.toLocaleString('en-US')} EGP`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    }
    $('orderCodeText').textContent = code;
    cart = [];
    renderCart();
    $('checkoutFormBox').style.display = 'none';
    $('checkoutDoneBox').style.display = 'block';
    $('checkoutForm').reset();
  });

  // ---------- Header login state ----------
  (function initAuthBtn() {
    const btn = $('authBtn'), u = RS_DB.currentUser();
    if (btn && RS_DB.isAdmin()) { btn.textContent = 'Admin Dashboard'; btn.href = 'admin.html'; return; }
    if (!btn || !u) return;
    btn.textContent = `Hi, ${u.name.split(' ')[0]} · Log out`;
    btn.href = '#';
    btn.addEventListener('click', (e) => { e.preventDefault(); RS_DB.logout(); location.reload(); });
  })();

  // ---------- Load Three.js + GSAP Safely With Timeout ----------
  const loadScript = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Failed to load ' + src));
    document.head.appendChild(s);
  });

  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('3D libraries timeout')), LOAD_TIMEOUT);
  });

  // ---------- Reveal-on-scroll (3D rise) ----------
  const revealIO = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
      }, { threshold: 0.12 })
    : null;
  function observeReveals() {
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => (revealIO ? revealIO.observe(el) : el.classList.add('in')));
  }

  // ---------- Clothing rail ----------
  function renderRail() {
    const track = $('railTrack');
    if (!track) return;
    track.innerHTML = PRODUCTS.map((p, i) => `
      <button type="button" class="hanger" data-pid="${p.id}" style="--d:${(i * 0.37).toFixed(2)}s" aria-label="Open ${p.title}">
        <span class="hanger-hook"></span>
        <span class="hanger-tag">${p.price.toLocaleString('en-US')} EGP</span>
        <span class="hanger-body liquid"><img src="${p.colors[0].img || p.image}" alt="${p.title}" loading="lazy" onerror="this.src='${p.fallback}'" /></span>
        <span class="hanger-name">${p.title}</span>
        <span class="hanger-cat">${p.category}</span>
      </button>`).join('');
    track.querySelectorAll('.hanger').forEach((b) => b.addEventListener('click', () => openProductDetail(b.dataset.pid, 0)));

    const rv = $('railViewport');
    let down = false, sx = 0, sl = 0, moved = false, lastL = 0;
    rv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rv.scrollLeft; rv.classList.add('grab'); });
    window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; rv.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { down = false; rv.classList.remove('grab'); });
    rv.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    rv.addEventListener('scroll', () => {
      const d = rv.scrollLeft - lastL; lastL = rv.scrollLeft;
      rv.style.setProperty('--sway', Math.max(-18, Math.min(18, -d * 1.1)) + 'deg');
      clearTimeout(rv._t);
      rv._t = setTimeout(() => rv.style.setProperty('--sway', '0deg'), 140);
    }, { passive: true });
  }

  $('backDetailBtn').addEventListener('click', closeProductDetail);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeProductDetail(); closeCheckoutModal(); closeCartDrawer();
  });
  const mpf = document.querySelector('.main-photo-frame');
  mpf.addEventListener('pointermove', (e) => {
    const r = mpf.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
    const py = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
    mpf.style.transform = `perspective(900px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg)`;
  });
  mpf.addEventListener('pointerleave', () => { mpf.style.transform = ''; });

  renderCart();
  renderCatalogGrid();
  renderRail();
  observeReveals();
  if (location.hash.startsWith('#product-')) onRoute();

  Promise.race([Promise.all(LIBS.map(loadScript)), timeoutPromise])
    .then(() => {
      clearTimeout(timerId);
      start3DExperience();
    })
    .catch(() => {
      clearTimeout(timerId);
      $('intro').style.display = 'none';
    });

  function start3DExperience() {
    if (!window.THREE || !window.gsap) {
      $('intro').style.display = 'none';
      return;
    }

    const introEl = $('intro');
    const introCanvas = $('introCanvas');
    const orbitCanvas = $('orbitCanvas');

    let introRenderer = null, introScene = null, introRaf = 0, introTl = null, introEnded = false;
    const cleanups = [];

    function disposeIntroGL() {
      if (!introRenderer) return;
      if (introScene) {
        introScene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
          mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
        });
        if (introScene.environment) introScene.environment.dispose();
      }
      introRenderer.dispose();
      introRenderer.forceContextLoss();
      introRenderer = null;
    }

    function endIntro() {
      if (introEnded) return;
      introEnded = true;
      if (introTl) introTl.kill();
      cancelAnimationFrame(introRaf);
      cleanups.forEach((fn) => fn());
      introEl.classList.add('hide');
      setTimeout(() => {
        introEl.style.display = 'none';
        disposeIntroGL();
      }, 900);
    }

    $('skip').addEventListener('click', endIntro);
    const onEsc = (e) => {
      if (e.key === 'Escape' && !introEnded) endIntro();
    };
    document.addEventListener('keydown', onEsc);
    cleanups.push(() => document.removeEventListener('keydown', onEsc));

    try {
      introRenderer = new THREE.WebGLRenderer({ canvas: introCanvas, antialias: true });
    } catch (_) {
      endIntro();
    }

    if (introRenderer && !reducedMotion) {
      const W = () => window.innerWidth;
      const H = () => window.innerHeight;
      const isMob = W() < 700;
      const aspect0 = Math.max(W(), 1) / Math.max(H(), 1);
      const Z_T = 12;
      const TY = 3.3;
      const IX = 0.3;
      const zShot = aspect0 < 1 ? 9.5 : 5.8;

      introRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2));
      introRenderer.setSize(W(), H(), false);
      introRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      introRenderer.toneMappingExposure = 0;
      introRenderer.outputEncoding = THREE.sRGBEncoding;

      introScene = new THREE.Scene();
      introScene.background = new THREE.Color(0x000000);
      const iCam = new THREE.PerspectiveCamera(50, aspect0, 0.1, 200);
      const cam = { x: 3.2, y: 0.2, z: zShot + 2.5 };
      const look = { x: -1.2, y: -0.3, z: 0 };

      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x020203);
      const panel = (w, h, c, x, y, z, rx, ry) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, 0);
        envScene.add(m);
      };
      panel(12, 1.6, new THREE.Color(6, 6, 6), 0, 6, 0, Math.PI / 2, 0);
      panel(1.6, 9, new THREE.Color(2.4, 3.2, 4.4), -6, 0, 0, 0, Math.PI / 2);
      panel(1.6, 9, new THREE.Color(4.4, 2.4, 1.1), 6, 0, 1, 0, Math.PI / 2);
      panel(10, 2, new THREE.Color(2, 2, 2), 0, 1, -6, 0, 0);
      panel(6, 3, new THREE.Color(0.7, 0.7, 0.8), 0, -1, 6, 0, 0);
      const pm = new THREE.PMREMGenerator(introRenderer);
      introScene.environment = pm.fromScene(envScene, 0.03).texture;
      pm.dispose();

      const rimLight = new THREE.DirectionalLight(0x9fb8ff, 1.2);
      rimLight.position.set(-4, 5, -6);
      introScene.add(rimLight);
      const keyLight = new THREE.DirectionalLight(0xffd0a0, 0.8);
      keyLight.position.set(5, 3, 5);
      introScene.add(keyLight);
      const sweep = new THREE.PointLight(0xffffff, 0, 12, 2);
      sweep.position.set(-3, 1, 3);
      introScene.add(sweep);
      const flashLight = new THREE.PointLight(0xff8a2a, 0, 30, 1.5);
      introScene.add(flashLight);

      function woodTex() {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#3a2112';
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 160; i++) {
          const y = Math.random() * 256;
          g.strokeStyle = i % 2 ? 'rgba(95,55,28,0.28)' : 'rgba(18,9,4,0.32)';
          g.lineWidth = 0.5 + Math.random() * 2.5;
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4);
          g.stroke();
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.center.set(0.5, 0.5);
        t.rotation = 1.3;
        return t;
      }

      const steel = new THREE.MeshStandardMaterial({ color: 0xa9afba, metalness: 1, roughness: 0.22 });
      const blued = new THREE.MeshStandardMaterial({ color: 0x20242c, metalness: 1, roughness: 0.3 });
      const woodM = new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.5, metalness: 0.05 });
      const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const flute = new THREE.MeshStandardMaterial({ color: 0x050607, metalness: 1, roughness: 0.5 });

      const gunRoot = new THREE.Group();
      gunRoot.position.set(-1.8, -1.1, 0);
      gunRoot.rotation.y = -1.0;
      introScene.add(gunRoot);
      const tilt = new THREE.Group();
      tilt.rotation.z = 0.8;
      gunRoot.add(tilt);

      const ext = (shape, depth, bev) => {
        const g = new THREE.ExtrudeGeometry(shape, {
          depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 24
        });
        g.translate(0, 0, -depth / 2);
        return g;
      };
      const add = (geo, mat, x, y, z, parent) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        (parent || tilt).add(m);
        return m;
      };

      const rec = new THREE.Shape();
      rec.moveTo(0.5, 0.3); rec.lineTo(-0.42, 0.3); rec.lineTo(-0.6, 0.2);
      rec.lineTo(-0.6, -0.1); rec.lineTo(-0.25, -0.3); rec.lineTo(0.5, -0.3); rec.closePath();
      const win = new THREE.Path();
      win.moveTo(-0.3, -0.2); win.lineTo(0.42, -0.2); win.lineTo(0.42, 0.2); win.lineTo(-0.3, 0.2); win.closePath();
      rec.holes.push(win);
      add(ext(rec, 0.5, 0.025), steel, 0, 0, 0);

      const grip = new THREE.Shape();
      grip.moveTo(-0.6, 0.1);
      grip.bezierCurveTo(-0.8, -0.3, -1.0, -0.8, -1.1, -1.2);
      grip.lineTo(-0.62, -1.24);
      grip.bezierCurveTo(-0.55, -0.9, -0.45, -0.6, -0.3, -0.3);
      grip.lineTo(-0.3, 0.1);
      grip.closePath();
      add(ext(grip, 0.2, 0.02), steel, 0, 0, 0);
      const wood = add(ext(grip, 0.36, 0.03), woodM, -0.075, -0.0455, 0);
      wood.scale.set(0.9, 0.93, 1);

      const guard = add(new THREE.TorusGeometry(0.28, 0.03, 10, 32, Math.PI), steel, 0, -0.3, 0);
      guard.rotation.z = Math.PI;
      const trig = add(new THREE.BoxGeometry(0.04, 0.2, 0.05), steel, -0.02, -0.2, 0);
      trig.rotation.z = 0.3;

      const hammer = new THREE.Group();
      hammer.position.set(-0.55, 0.2, 0);
      tilt.add(hammer);
      const hs = new THREE.Shape();
      hs.moveTo(0, 0); hs.lineTo(-0.1, 0.08); hs.lineTo(-0.28, 0.3); hs.lineTo(-0.2, 0.4);
      hs.lineTo(-0.04, 0.22); hs.lineTo(0.1, 0.1); hs.closePath();
      add(ext(hs, 0.1, 0.012), steel, 0, 0, 0, hammer);

      const drum = new THREE.Group();
      drum.position.set(0.06, 0, 0);
      tilt.add(drum);
      const dc = add(new THREE.CylinderGeometry(0.31, 0.31, 0.8, 64), blued, 0, 0, 0, drum);
      dc.rotation.z = Math.PI / 2;
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const fr = add(new THREE.CircleGeometry(0.06, 24), black, 0.401, 0.19 * Math.cos(a), 0.19 * Math.sin(a), drum);
        fr.rotation.y = Math.PI / 2;
        const rr = add(new THREE.CircleGeometry(0.06, 24), black, -0.401, 0.19 * Math.cos(a), 0.19 * Math.sin(a), drum);
        rr.rotation.y = -Math.PI / 2;
        const a2 = a + Math.PI / 6;
        const fl = add(new THREE.BoxGeometry(0.55, 0.03, 0.12), flute, 0, 0.31 * Math.cos(a2), 0.31 * Math.sin(a2), drum);
        fl.rotation.x = a2;
      }

      const barrel = add(new THREE.CylinderGeometry(0.1, 0.115, 2.2, 40), blued, 1.6, 0.19, 0);
      barrel.rotation.z = Math.PI / 2;
      const ring = add(new THREE.TorusGeometry(0.108, 0.018, 12, 40), blued, 2.69, 0.19, 0);
      ring.rotation.y = Math.PI / 2;
      const bore = add(new THREE.CircleGeometry(0.062, 24), black, 2.701, 0.19, 0);
      bore.rotation.y = Math.PI / 2;
      add(new THREE.BoxGeometry(0.05, 0.07, 0.03), blued, 2.6, 0.32, 0);
      const rod = add(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 20), blued, 1.25, -0.05, 0);
      rod.rotation.z = Math.PI / 2;
      add(new THREE.SphereGeometry(0.05, 16, 12), blued, 1.98, -0.05, 0);

      const visH = 2 * Z_T * Math.tan(THREE.MathUtils.degToRad(iCam.fov / 2));
      const worldW = 8;
      const fitScale = () => Math.min(visH * iCam.aspect * 0.86, worldW) / worldW;

      const cw = 900, ch = 260, step = 6;
      const tc = document.createElement('canvas');
      tc.width = cw; tc.height = ch;
      const tg = tc.getContext('2d', { willReadFrequently: true });
      const fontOf = (s) => `900 ${s}px 'Arial Black', Impact, Arial, sans-serif`;
      tg.font = fontOf(100);
      const fs = Math.min((100 * 860) / tg.measureText(TEXT).width, ch * 0.8);
      tg.font = fontOf(fs);
      tg.textAlign = 'center';
      tg.textBaseline = 'middle';
      tg.fillStyle = '#fff';
      tg.fillText(TEXT, cw / 2, ch / 2);
      const td = tg.getImageData(0, 0, cw, ch).data;

      const unit = worldW / cw;
      const cs = unit * step;
      const maxD = (worldW / 2) * 1.05;
      const wordPts = [];
      for (let y = 0; y + 3 < ch; y += step) {
        for (let x = 0; x + 3 < cw; x += step) {
          if (td[((y + 3) * cw + (x + 3)) * 4 + 3] > 128) {
            const tx = (x + 3 - cw / 2) * unit;
            const ty = -(y + 3 - ch / 2) * unit;
            wordPts.push({
              tx, ty,
              dl: Math.min(1, Math.hypot(tx, ty) / maxD) * 0.7 + Math.random() * 0.3,
              rx: (Math.random() - 0.5) * 6,
              ry: (Math.random() - 0.5) * 6
            });
          }
        }
      }

      const textMat = new THREE.MeshStandardMaterial({
        color: 0xffffff, emissive: 0x9a9da2, emissiveIntensity: 1.6, metalness: 0.3, roughness: 0.35
      });
      const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(cs * 0.94, cs * 0.94, cs * 1.8), textMat, Math.max(wordPts.length, 1));
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      inst.frustumCulled = false;
      inst.position.set(IX, TY, 0);
      inst.scale.setScalar(fitScale());
      introScene.add(inst);

      const origin = new THREE.Vector3();
      const o = new THREE.Object3D();
      const back = (p) => 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);

      function placeText(r) {
        for (let i = 0; i < wordPts.length; i++) {
          const d = wordPts[i];
          const p = Math.min(1, Math.max(0, r * 1.7 - d.dl * 0.7));
          const e = 1 - Math.pow(1 - p, 3);
          o.position.set(
            origin.x + (d.tx - origin.x) * e,
            origin.y + (d.ty - origin.y) * e + Math.sin(e * Math.PI) * 0.8,
            origin.z * (1 - e)
          );
          o.rotation.set(d.rx * (1 - e), d.ry * (1 - e), 0);
          o.scale.setScalar(p <= 0 ? 0.0001 : Math.max(back(p), 0.0001));
          o.updateMatrix();
          inst.setMatrixAt(i, o.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
      placeText(0);

      const radial = (stops, size) => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        stops.forEach((s) => gr.addColorStop(s[0], s[1]));
        g.fillStyle = gr;
        g.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(c);
      };
      const spriteMat = (map, additive) => new THREE.SpriteMaterial({
        map, transparent: true, opacity: 0, depthWrite: false, fog: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
      });

      const flash = new THREE.Sprite(spriteMat(radial([
        [0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,225,150,0.95)'], [0.5, 'rgba(255,120,30,0.5)'], [1, 'rgba(255,80,0,0)']
      ], 128), true));
      flash.scale.set(0.3, 0.3, 1);
      introScene.add(flash);

      const fc = document.createElement('canvas');
      fc.width = 256; fc.height = 128;
      const fg = fc.getContext('2d');
      fg.translate(0, 64);
      fg.scale(1, 0.35);
      const fgr = fg.createRadialGradient(36, 0, 0, 36, 0, 128);
      fgr.addColorStop(0, 'rgba(255,255,240,1)');
      fgr.addColorStop(0.25, 'rgba(255,190,90,0.9)');
      fgr.addColorStop(0.6, 'rgba(255,90,20,0.4)');
      fgr.addColorStop(1, 'rgba(255,60,0,0)');
      fg.fillStyle = fgr;
      fg.fillRect(0, -200, 256, 400);
      const cone = new THREE.Sprite(spriteMat(new THREE.CanvasTexture(fc), true));
      cone.center.set(0.12, 0.5);
      cone.scale.set(4.5, 1.6, 1);
      introScene.add(cone);

      const smokeTex = radial([[0, 'rgba(170,170,180,0.6)'], [1, 'rgba(120,120,130,0)']], 128);
      const smoke = [];
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Sprite(spriteMat(smokeTex, false));
        introScene.add(s);
        smoke.push(s);
      }

      const SN = 140;
      const sPos = new Float32Array(SN * 3);
      const sVel = [];
      for (let i = 0; i < SN; i++) sVel.push([0, 0, 0]);
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({
        color: 0xffb347, size: 0.09, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sparks.frustumCulled = false;
      introScene.add(sparks);

      const wave = new THREE.Mesh(
        new THREE.RingGeometry(0.985, 1, 96),
        new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
      );
      wave.scale.setScalar(0.1);
      introScene.add(wave);

      const rev = { v: 0 };
      const shake = { a: 0 };
      const fireP = new THREE.Vector3();
      const fireDir = new THREE.Vector3();
      const muzzle = new THREE.Vector3();
      const dirW = new THREE.Vector3(1, 0, 0);
      const tmpA = new THREE.Vector3();
      const tmpB = new THREE.Vector3();
      let firing = false, sparkT = 0, lightFollow = true, fired = false;

      function fire() {
        fired = true;
        firing = true;
        fireP.copy(muzzle);
        fireDir.copy(dirW);
        for (let i = 0; i < SN; i++) {
          const sp = 3 + Math.random() * 9;
          sVel[i][0] = fireDir.x * sp + (Math.random() - 0.5) * 3;
          sVel[i][1] = fireDir.y * sp + (Math.random() - 0.5) * 3;
          sVel[i][2] = fireDir.z * sp + (Math.random() - 0.5) * 4;
        }
        smoke.forEach((s, i) => {
          s.position.copy(fireP).addScaledVector(fireDir, i * 0.12);
          s.scale.set(0.4, 0.4, 1);
          gsap.to(s.position, {
            x: s.position.x + fireDir.x * 1.2 + (Math.random() - 0.5) * 0.6,
            y: s.position.y + fireDir.y * 1.2 + 1.2, duration: 2.2, ease: 'power2.out'
          });
          gsap.to(s.scale, { x: 2.6, y: 2.6, duration: 2.2 });
          gsap.fromTo(s.material, { opacity: 0.45 }, { opacity: 0, duration: 2.2, ease: 'power1.in' });
        });
      }

      introTl = gsap.timeline({ onComplete: endIntro });
      introTl
        .to(introRenderer, { toneMappingExposure: 1.05, duration: 1.6, ease: 'power1.in' }, 0)
        .to(gunRoot.rotation, { y: -0.3, duration: 3.3, ease: 'power1.inOut' }, 0)
        .to(cam, { x: 0.4, y: 0.3, z: zShot, duration: 3.3, ease: 'power1.inOut' }, 0)
        .to(look, { x: -1.0, y: -0.2, duration: 3.3, ease: 'power1.inOut' }, 0)
        .set(sweep, { intensity: 5 }, 0.6)
        .to(sweep.position, { x: 5, duration: 1.8, ease: 'power1.inOut' }, 0.6)
        .to(sweep, { intensity: 0, duration: 0.4 }, 2.0)
        .to(hammer.rotation, { z: 0.55, duration: 0.35, ease: 'power1.out' }, 2.3)
        .to(drum.rotation, { x: Math.PI / 3, duration: 0.35, ease: 'power1.out' }, 2.3)
        .call(fire, null, 3.4)
        .to(hammer.rotation, { z: 0, duration: 0.05, ease: 'power4.in' }, 3.4)
        .to(tilt.rotation, { z: 1.12, duration: 0.06, ease: 'power3.out' }, 3.4)
        .to(tilt.rotation, { z: 0.8, duration: 0.8, ease: 'elastic.out(1,0.4)' }, 3.46)
        .to(tilt.position, { x: -0.3, duration: 0.06, ease: 'power3.out' }, 3.4)
        .to(tilt.position, { x: 0, duration: 0.7, ease: 'power2.out' }, 3.46)
        .to(flash.material, { opacity: 1, duration: 0.02 }, 3.4)
        .fromTo(flash.scale, { x: 0.3, y: 0.3 }, { x: 7, y: 7, duration: 0.14, ease: 'power4.out', immediateRender: false }, 3.4)
        .to(flash.material, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 3.45)
        .to(cone.material, { opacity: 1, duration: 0.02 }, 3.4)
        .to(cone.material, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 3.42)
        .to(flashLight, { intensity: 14, duration: 0.04 }, 3.4)
        .to(flashLight, { intensity: 2.2, duration: 0.7, ease: 'power2.out' }, 3.45)
        .set(sparks.material, { opacity: 1 }, 3.4)
        .to(sparks.material, { opacity: 0, duration: 1.3, ease: 'power1.in' }, 3.45)
        .set(wave.material, { opacity: 0.9 }, 3.4)
        .to(wave.scale, { x: 12, y: 12, z: 12, duration: 0.9, ease: 'power2.out' }, 3.4)
        .to(wave.material, { opacity: 0, duration: 0.9 }, 3.4)
        .set(shake, { a: 0.35 }, 3.4)
        .to(shake, { a: 0, duration: 0.6, ease: 'power2.out' }, 3.4)
        .set($('flash'), { backgroundColor: '#ff9a3c', opacity: 0.6 }, 3.4)
        .to($('flash'), { opacity: 0, duration: 0.35 }, 3.42)
        .set($('flash'), { backgroundColor: '#ffffff' }, 6.0)
        .to(rev, { v: 1, duration: 1.7, ease: 'power2.out' }, 3.45)
        .to(cam, { x: IX, y: TY - 0.2, z: Z_T, duration: 1.8, ease: 'power2.inOut' }, 3.5)
        .to(look, { x: IX, y: TY, z: 0, duration: 1.8, ease: 'power2.inOut' }, 3.5)
        .call(() => { lightFollow = false; }, null, 4.0)
        .to(flashLight.position, { x: IX, y: TY, z: 5, duration: 0.8 }, 4.0)
        .to(flashLight, { intensity: 1.2, duration: 1, ease: 'power1.out' }, 4.2)
        .to(textMat.emissive, { r: 0.3, g: 0.31, b: 0.33, duration: 1.5 }, 4.2)
        .to(textMat, { emissiveIntensity: 0.7, duration: 1.5 }, 4.2)
        .to([$('barT'), $('barB')], { height: 0, duration: 0.8, ease: 'power2.in' }, 5.9)
        .to(cam, { y: TY, z: -3, duration: 1.5, ease: 'power3.in' }, 6.2)
        .to($('flash'), { opacity: 1, duration: 0.6, ease: 'power2.in' }, 7.0);

      const par = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e) => {
        par.tx = (e.clientX / Math.max(W(), 1) - 0.5) * 2;
        par.ty = (e.clientY / Math.max(H(), 1) - 0.5) * 2;
      };
      const onResizeIntro = () => {
        if (!introRenderer) return;
        iCam.aspect = Math.max(W(), 1) / Math.max(H(), 1);
        iCam.updateProjectionMatrix();
        introRenderer.setSize(W(), H(), false);
        inst.scale.setScalar(fitScale());
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('resize', onResizeIntro);
      cleanups.push(
        () => window.removeEventListener('pointermove', onPointer),
        () => window.removeEventListener('resize', onResizeIntro),
        () => smoke.forEach((s) => gsap.killTweensOf([s.position, s.scale, s.material]))
      );

      const clock = new THREE.Clock();
      let lastRev = 0, bobT0 = -1;

      function introLoop() {
        if (introEnded) return;
        introRaf = requestAnimationFrame(introLoop);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        tilt.getWorldPosition(tmpA);
        tmpB.set(1, 0, 0);
        tilt.localToWorld(tmpB);
        dirW.copy(tmpB).sub(tmpA).normalize();
        tmpB.set(2.71, 0.19, 0);
        muzzle.copy(tilt.localToWorld(tmpB));

        if (rev.v < 0.01) {
          const k = inst.scale.x || 1;
          origin.set((muzzle.x - IX) / k, (muzzle.y - TY) / k, muzzle.z / k);
        }
        if (lightFollow) flashLight.position.copy(muzzle);
        flash.position.copy(muzzle);
        cone.position.copy(muzzle);
        tmpB.copy(dirW).transformDirection(iCam.matrixWorldInverse);
        cone.material.rotation = Math.atan2(tmpB.y, tmpB.x);

        if (!fired) gunRoot.position.y = -1.1 + Math.sin(t * 1.1) * 0.04;

        if (firing) {
          sparkT += dt;
          for (let i = 0; i < SN; i++) {
            const v = sVel[i];
            sPos[i * 3] = fireP.x + v[0] * sparkT;
            sPos[i * 3 + 1] = fireP.y + v[1] * sparkT - 3 * sparkT * sparkT;
            sPos[i * 3 + 2] = fireP.z + v[2] * sparkT;
          }
          sGeo.attributes.position.needsUpdate = true;
          wave.position.copy(fireP);
          wave.lookAt(iCam.position);
        }

        if (Math.abs(rev.v - lastRev) > 0.0001) { placeText(rev.v); lastRev = rev.v; }
        if (rev.v >= 1) {
          if (bobT0 < 0) bobT0 = t;
          inst.position.y = TY + Math.sin((t - bobT0) * 1.2) * 0.05;
        }

        par.x += (par.tx - par.x) * 0.05;
        par.y += (par.ty - par.y) * 0.05;
        iCam.position.set(
          cam.x + par.x * 0.4 + (Math.random() - 0.5) * shake.a,
          cam.y - par.y * 0.25 + (Math.random() - 0.5) * shake.a,
          cam.z
        );
        iCam.lookAt(look.x, look.y, Math.min(look.z, cam.z - 5));
        introRenderer.render(introScene, iCam);
      }
      introLoop();
    } else {
      endIntro();
    }

    const orbitRenderer = new THREE.WebGLRenderer({ canvas: orbitCanvas, antialias: true, alpha: true });
    orbitRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2));
    orbitRenderer.outputEncoding = THREE.sRGBEncoding;

    const orbitScene = new THREE.Scene();
    const orbitCam = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    orbitCam.position.set(0, 0.2, 7.6);

    orbitScene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const oKey = new THREE.DirectionalLight(0xffdfba, 1.1);
    oKey.position.set(4, 5, 6);
    orbitScene.add(oKey);
    const oFill = new THREE.DirectionalLight(0x9ec5ff, 0.7);
    oFill.position.set(-4, 2, 4);
    orbitScene.add(oFill);

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    const orbitCards = PRODUCTS.map((prod, idx) => {
      const group = new THREE.Group();
      group.userData = { pid: prod.id, idx };

      const backGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x161b26,
        roughness: 0.14,
        metalness: 0.05,
        transmission: 0.35,
        transparent: true,
        opacity: 0.68
      });
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(1.88, 2.22, 0.045), backGlassMat);
      backGlass.position.z = -0.025;
      group.add(backGlass);

      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.05,
        transparent: true
      });

      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.06), mat);
      plane.position.z = 0.01;
      group.add(plane);

      const frameBorder = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.9, 2.24, 0.05)),
        new THREE.LineBasicMaterial({ color: 0xA7A9AC, transparent: true, opacity: 0.45 })
      );
      group.add(frameBorder);

      const loadImgTex = (src) => {
        texLoader.load(
          src,
          (tex) => {
            tex.encoding = THREE.sRGBEncoding;
            tex.anisotropy = 4;
            mat.map = tex;
            mat.needsUpdate = true;
          },
          undefined,
          () => {
            if (src !== prod.fallback) loadImgTex(prod.fallback);
          }
        );
      };
      loadImgTex(prod.image);

      orbitScene.add(group);
      return group;
    });

    let targetYaw = 0, currentYaw = 0, dragSpin = 0;
    let dragging = false, lastX = 0, moveDist = 0;
    const ptr = { x: 0, y: 0 };

    function syncOrbitHUD() {
      const p = PRODUCTS[orbitActiveIdx];
      $('stageNum').textContent = `${String(orbitActiveIdx + 1).padStart(2, '0')} / ${String(PRODUCTS.length).padStart(2, '0')}`;
      $('stageCat').textContent = p.category;
      if ($('stageColorPill') && p.colors[0]) $('stageColorPill').textContent = p.colors[0].name;
      $('stageName').textContent = p.title;
      $('stageCost').textContent = `${p.price.toLocaleString()} EGP`;
    }

    function setOrbitIndex(idx) {
      orbitActiveIdx = ((idx % PRODUCTS.length) + PRODUCTS.length) % PRODUCTS.length;
      const step = (Math.PI * 2) / PRODUCTS.length;
      const desired = -orbitActiveIdx * step;
      let diff = desired - targetYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      targetYaw += diff;
      dragSpin = 0;
      syncOrbitHUD();
    }

    syncOrbitHUD();

    let lastTouch = 0;
    $('orbitSection').addEventListener('pointerdown', () => { lastTouch = Date.now(); });
    setInterval(() => {
      if (!dragging && !document.hidden && Date.now() - lastTouch > 6000) setOrbitIndex(orbitActiveIdx + 1);
    }, 4500);

    $('prevOrbitBtn').addEventListener('click', () => setOrbitIndex(orbitActiveIdx - 1));
    $('nextOrbitBtn').addEventListener('click', () => setOrbitIndex(orbitActiveIdx + 1));
    $('stageOpenBtn').addEventListener('click', () => openProductDetail(PRODUCTS[orbitActiveIdx].id, 0));
    $('stageQuickAddBtn').addEventListener('click', (e) => {
      const p = PRODUCTS[orbitActiveIdx];
      addToCart(p, p.colors[0], 'M', e.currentTarget);
    });

    orbitCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      moveDist = 0;
    });

    window.addEventListener('pointermove', (e) => {
      ptr.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      ptr.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      if (dragging) {
        const dx = e.clientX - lastX;
        moveDist += Math.abs(dx);
        dragSpin += dx * 0.008;
        lastX = e.clientX;
      }
    }, { passive: true });

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (moveDist < 6) {
        const r = orbitCanvas.getBoundingClientRect();
        ndc.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
        ndc.y = -((e.clientY - r.top) / Math.max(r.height, 1)) * 2 + 1;
        raycaster.setFromCamera(ndc, orbitCam);
        const hits = raycaster.intersectObjects(orbitCards, true);
        if (hits.length) {
          let g = hits[0].object;
          while (g && g.userData.pid === undefined) g = g.parent;
          if (g) {
            if (g.userData.idx === orbitActiveIdx) openProductDetail(g.userData.pid, 0);
            else setOrbitIndex(g.userData.idx);
          }
        }
      }
    });

    function resizeOrbit() {
      const r = $('orbitSection').getBoundingClientRect();
      const w = Math.max(r.width, 1);
      const h = Math.max(r.height, 1);
      orbitCam.aspect = w / h;
      orbitCam.position.z = orbitCam.aspect < 0.8 ? 8.4 : 7.6;
      orbitCam.updateProjectionMatrix();
      orbitRenderer.setSize(w, h, false);
    }

    window.addEventListener('resize', resizeOrbit);
    resizeOrbit();

    let orbitOff = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { orbitOff = !en.isIntersecting; }).observe($('orbitSection'));
    const orbitClock = new THREE.Clock();
    function orbitLoop() {
      requestAnimationFrame(orbitLoop);
      if (orbitOff) return;
      const t = orbitClock.getElapsedTime();

      currentYaw += (targetYaw - currentYaw) * 0.085;
      const isSmall = window.innerWidth < 640;
      const rx = isSmall ? 1.5 : 3.2;
      const rz = isSmall ? 1.3 : 2.1;

      orbitCards.forEach((card, i) => {
        const ang = (i * Math.PI * 2) / orbitCards.length + currentYaw + (reducedMotion ? 0 : Math.sin(t * 0.35) * 0.08);
        const isFront = i === orbitActiveIdx;

        const tx = Math.sin(ang) * rx;
        const tz = Math.cos(ang) * rz;
        const ty = (reducedMotion ? 0 : Math.sin(t * 1.5 + i * 1.25) * 0.16) + (isFront ? 0.12 : -0.05);

        card.position.x += (tx - card.position.x) * 0.11;
        card.position.z += (tz - card.position.z) * 0.11;
        card.position.y += (ty - card.position.y) * 0.1;

        const yaw = (reducedMotion ? 0 : Math.sin(t * 0.7 + i) * 0.2) + (isFront ? dragSpin : 0) + ptr.x * 0.24;
        card.rotation.y += (yaw - card.rotation.y) * 0.1;
        card.rotation.x = (reducedMotion ? 0 : Math.cos(t * 1.0 + i) * 0.04) - ptr.y * 0.1;
        card.rotation.z = reducedMotion ? 0 : Math.sin(t * 0.8 + i) * 0.03;

        const depthFactor = (card.position.z + rz) / (2 * rz);
        const targetSc = (isFront ? 1.12 : 0.72 + depthFactor * 0.22) * (isSmall ? 0.78 : 1);
        card.scale.setScalar(THREE.MathUtils.lerp(card.scale.x, targetSc, 0.1));
      });

      orbitCam.position.x += (ptr.x * 0.42 - orbitCam.position.x) * 0.05;
      orbitCam.position.y += (-ptr.y * 0.22 + 0.2 - orbitCam.position.y) * 0.05;
      orbitCam.lookAt(0, 0, 0);
      orbitRenderer.render(orbitScene, orbitCam);
    }
    orbitLoop();

    $('replayBtn').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.location.reload();
    });
  }
})();
