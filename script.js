const PRODUCTS = [
  { id: 1, name: 'Vestido Aurora Rosa', cat: 'vestidos', price: 149000, oldPrice: 189000, badge: 'Oferta', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80', desc: 'Vestido midi de tejido fluido con detalles dorados. Perfecto para ocasiones especiales.', sizes: ['XS','S','M','L','XL'] },
  { id: 2, name: 'Blusa Seda Perla', cat: 'blusas', price: 89000, oldPrice: null, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=500&q=80', desc: 'Blusa de seda artificial con acabado nacarado. Elegante y versátil para el día a día.', sizes: ['XS','S','M','L'] },
  { id: 3, name: 'Conjunto Lino Beige', cat: 'conjuntos', price: 195000, oldPrice: 230000, badge: 'Top ventas', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e6b?w=500&q=80', desc: 'Conjunto pantalón y top de lino premium en tono beige. Fresco y sofisticado.', sizes: ['XS','S','M','L','XL'] },
  { id: 4, name: 'Vestido Floral Crema', cat: 'vestidos', price: 129000, oldPrice: null, badge: null, img: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=500&q=80', desc: 'Vestido floral de largo midi con estampado suave. Ideal para brunch y eventos al aire libre.', sizes: ['S','M','L','XL'] },
  { id: 5, name: 'Bolso Dorado Tejido', cat: 'accesorios', price: 79000, oldPrice: 95000, badge: 'Oferta', img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80', desc: 'Bolso tejido en tono dorado con asas de cadena. El complemento perfecto para tu look.', sizes: ['Único'] },
  { id: 6, name: 'Blusa Lazada Rosa', cat: 'blusas', price: 69000, oldPrice: null, badge: 'Nuevo', img: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=500&q=80', desc: 'Blusa con lazo en tono rosa pastel. Femenina y delicada para cualquier ocasión.', sizes: ['XS','S','M','L'] },
  { id: 7, name: 'Vestido Encaje Ivory', cat: 'vestidos', price: 215000, oldPrice: 260000, badge: 'Premium', img: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=500&q=80', desc: 'Vestido de encaje color marfil con forro interior. Diseño exclusivo para momentos únicos.', sizes: ['XS','S','M','L'] },
  { id: 8, name: 'Collar Perlas Doradas', cat: 'accesorios', price: 55000, oldPrice: null, badge: null, img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=80', desc: 'Collar con perlas sintéticas y detalles dorados. El toque final que eleva cualquier conjunto.', sizes: ['Único'] },
];

const WA_NUMBER = '573218434317';
let cart = JSON.parse(localStorage.getItem('ashley_cart') || '[]');
let favorites = JSON.parse(localStorage.getItem('ashley_favs') || '[]');
let activeFilter = 'all';

const $ = id => document.getElementById(id);

function fmt(n) { return '$' + n.toLocaleString('es-CO'); }

function saveCart() { localStorage.setItem('ashley_cart', JSON.stringify(cart)); }
function saveFavs() { localStorage.setItem('ashley_favs', JSON.stringify(favorites)); }

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}

function updateBadges() {
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const favCount = favorites.length;
  const cb = $('cartBadge'), fb = $('favBadge');
  cb.textContent = cartCount;
  fb.textContent = favCount;
  cb.classList.toggle('visible', cartCount > 0);
  fb.classList.toggle('visible', favCount > 0);
}

function renderProducts(filter = 'all', search = '') {
  const grid = $('productGrid');
  const filtered = PRODUCTS.filter(p => {
    const matchCat = filter === 'all' || p.cat === filter;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.cat.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  grid.innerHTML = filtered.length ? filtered.map(p => `
    <div class="product-card" data-id="${p.id}">
      <div class="card-img">
        ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ''}
        <button class="card-fav ${favorites.includes(p.id) ? 'active' : ''}" onclick="toggleFav(${p.id},event)">
          <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-body">
        <p class="card-cat">${p.cat}</p>
        <h3 class="card-name">${p.name}</h3>
        <div class="card-prices">
          ${p.oldPrice ? `<span class="price-old">${fmt(p.oldPrice)}</span>` : ''}
          <span class="price-new">${fmt(p.price)}</span>
        </div>
        <div class="card-actions">
          <button class="btn-outline" onclick="openModal(${p.id})">Ver</button>
          <button class="btn-primary" onclick="addToCart(${p.id})">Añadir</button>
        </div>
      </div>
    </div>
  `).join('') : `<div class="empty-state" style="grid-column:1/-1"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><p>No se encontraron productos</p></div>`;
}

function addToCart(id, qty = 1) {
  const p = PRODUCTS.find(x => x.id === id);
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, name: p.name, price: p.price, img: p.img, qty });
  saveCart();
  updateBadges();
  renderCart();
  showToast(`✓ ${p.name} añadido al carrito`);
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  saveCart();
  updateBadges();
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else { saveCart(); updateBadges(); renderCart(); }
}

function renderCart() {
  const container = $('cartItems');
  if (!cart.length) {
    container.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><p>Tu carrito está vacío</p></div>`;
    $('cartTotal').textContent = '$0';
    return;
  }
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${fmt(item.price)}</p>
      </div>
      <div class="cart-item-controls">
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty(${item.id},-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id},1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">Eliminar</button>
      </div>
    </div>
  `).join('');
  $('cartTotal').textContent = fmt(total);
}

function toggleFav(id, e) {
  if (e) e.stopPropagation();
  const p = PRODUCTS.find(x => x.id === id);
  if (favorites.includes(id)) {
    favorites = favorites.filter(x => x !== id);
    showToast(`♡ ${p.name} removido de favoritos`);
  } else {
    favorites.push(id);
    showToast(`♥ ${p.name} añadido a favoritos`);
  }
  saveFavs();
  updateBadges();
  renderProducts(activeFilter, $('searchInput').value);
  renderFavs();
}

function renderFavs() {
  const container = $('favItems');
  const favProducts = PRODUCTS.filter(p => favorites.includes(p.id));
  if (!favProducts.length) {
    container.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><p>No tienes favoritos aún</p></div>`;
    return;
  }
  container.innerHTML = favProducts.map(p => `
    <div class="cart-item">
      <img src="${p.img}" alt="${p.name}">
      <div class="cart-item-info">
        <h4>${p.name}</h4>
        <p>${fmt(p.price)}</p>
      </div>
      <div class="cart-item-controls">
        <button class="btn-primary" style="padding:.5rem 1rem;font-size:.75rem" onclick="addToCart(${p.id})">Añadir</button>
        <button class="remove-btn" onclick="toggleFav(${p.id})">Quitar</button>
      </div>
    </div>
  `).join('');
}

let modalQty = 1, modalSize = '', modalProductId = null;

function openModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  modalProductId = id;
  modalQty = 1;
  modalSize = p.sizes[0];
  $('modalContent').innerHTML = `
    <div class="modal-img"><img src="${p.img}" alt="${p.name}"></div>
    <div class="modal-info">
      <p class="card-cat">${p.cat}</p>
      <h2>${p.name}</h2>
      <div class="card-prices">
        ${p.oldPrice ? `<span class="price-old">${fmt(p.oldPrice)}</span>` : ''}
        <span class="price-new">${fmt(p.price)}</span>
      </div>
      <p class="modal-desc">${p.desc}</p>
      <div class="size-selector">
        <h4>Talla</h4>
        <div class="sizes">${p.sizes.map((s,i) => `<button class="size-btn ${i===0?'active':''}" onclick="selectSize(this,'${s}')">${s}</button>`).join('')}</div>
      </div>
      <div class="qty-selector">
        <h4>Cantidad</h4>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeModalQty(-1)">−</button>
          <span class="qty-val" id="modalQtyVal">1</span>
          <button class="qty-btn" onclick="changeModalQty(1)">+</button>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn-primary full-width" onclick="addFromModal()">Añadir al carrito</button>
        <button class="btn-outline full-width" onclick="toggleFav(${p.id})">
          ${favorites.includes(id) ? '♥ En favoritos' : '♡ Añadir a favoritos'}
        </button>
      </div>
    </div>
  `;
  $('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function selectSize(btn, size) {
  modalSize = size;
  btn.closest('.sizes').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function changeModalQty(d) {
  modalQty = Math.max(1, modalQty + d);
  $('modalQtyVal').textContent = modalQty;
}

function addFromModal() {
  addToCart(modalProductId, modalQty);
  closeModal();
}

function closeModal() {
  $('modalOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

function openSidebar(id) {
  $('overlay').classList.add('active');
  $(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSidebars() {
  $('overlay').classList.remove('active');
  $('cartSidebar').classList.remove('open');
  $('favSidebar').classList.remove('open');
  document.body.style.overflow = '';
}

function addFeaturedToCart() {
  addToCart(1);
}

function checkout() {
  if (!cart.length) { showToast('Tu carrito está vacío'); return; }
  const lines = cart.map(i => `• ${i.name} x${i.qty} = ${fmt(i.price * i.qty)}`).join('\n');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const msg = encodeURIComponent(`Hola Ashley Fashion! 👗\n\nMe interesa realizar el siguiente pedido:\n\n${lines}\n\n💰 *Total: ${fmt(total)}*\n\n¿Pueden confirmarme disponibilidad y opciones de envío? ¡Gracias!`);
  window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank');
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
  renderFavs();
  updateBadges();

  $('cartToggle').onclick = () => { renderCart(); openSidebar('cartSidebar'); };
  $('favToggle').onclick = () => { renderFavs(); openSidebar('favSidebar'); };
  $('cartClose').onclick = closeSidebars;
  $('favClose').onclick = closeSidebars;
  $('overlay').onclick = closeSidebars;
  $('checkoutBtn').onclick = checkout;
  $('modalClose').onclick = closeModal;
  $('modalOverlay').onclick = e => { if (e.target === $('modalOverlay')) closeModal(); };

  $('searchToggle').onclick = () => {
    $('searchBar').classList.toggle('active');
    if ($('searchBar').classList.contains('active')) $('searchInput').focus();
  };
  $('searchClose').onclick = () => {
    $('searchBar').classList.remove('active');
    $('searchInput').value = '';
    renderProducts(activeFilter);
  };
  $('searchInput').addEventListener('input', e => renderProducts(activeFilter, e.target.value));

  document.querySelectorAll('.cat-pill').forEach(pill => {
    pill.onclick = () => {
      document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter;
      renderProducts(activeFilter, $('searchInput').value);
    };
  });

  $('hamburger').onclick = () => {
    $('navLinks').classList.toggle('open');
  };
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.onclick = () => $('navLinks').classList.remove('open');
  });

  $('newsletterForm').onsubmit = e => {
    e.preventDefault();
    showToast('✓ ¡Suscripción exitosa! Bienvenida al club Ashley');
    e.target.reset();
  };

  window.addEventListener('scroll', () => {
    $('header').style.boxShadow = window.scrollY > 20 ? '0 4px 32px rgba(42,31,31,.08)' : 'none';
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = '1'; e.target.style.transform = 'translateY(0)'; } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.product-card, .testimonial, .featured-inner').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
    observer.observe(el);
  });
});
