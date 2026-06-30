/* ====== ApeMaia Outlet — bozza demo ====== */

// Placeholder grafico di ripiego se l'immagine non carica
const PH = '<svg class="ph" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M22 12 L9 20 L14 28 L19 25 L19 52 L45 52 L45 25 L50 28 L55 20 L42 12 C42 16 37 18 32 18 C27 18 22 16 22 12 Z" stroke-linejoin="round"/></svg>';
window.PH = PH;

// Foto prodotto scaricate dal Drive e ottimizzate in assets/prodotti/ (nome = ID Drive)
const driveImg = id => `assets/prodotti/${id}.jpg`;

// Catalogo demo — scope di test: Bambina 6-36 mesi (i dati reali arriveranno dal foglio / gestionale)
const PRODUCTS = [
  { id: 1, brand: 'Liu Jo',       sku: '161204', name: 'Vestito a fiori in jersey',   price: 18.90, old: 34.90, sizes: ['9M','12M','18M','24M'], tags: ['saldi','novita'], drive: '1FrppKLj_7ZXOZaadpWnd9ytZ04i1e784' },
  { id: 2, brand: 'Twinset',      sku: '161208', name: 'Tutina in ciniglia',          price: 16.50, old: 29.00, sizes: ['6M','9M','12M'],        tags: ['saldi'],          drive: '1GXqAIDh7hRwpzWJB1mk2jhmX--J05nFy' },
  { id: 3, brand: 'Trussardi',    sku: '161215', name: 'Abito jersey con fiocco',      price: 29.90, old: 55.00, sizes: ['12M','18M','24M','36M'], tags: ['saldi','novita'], drive: '1usJ7SSbvq7g61qHUOkOQNVkSf39zY_iR' },
  { id: 4, brand: 'Barrow',       sku: '161221', name: 'Body con volant in pizzo',     price: 24.00, old: 42.00, sizes: ['6M','9M','12M','18M'],  tags: ['saldi'],          drive: '1g_tL8KzGlWyLC2onNMIOCmdTpBTq1PZd' },
  { id: 5, brand: 'Mayoral',      sku: '161230', name: 'Giubbino primaverile',         price: 39.90, old: 69.00, sizes: ['12M','18M','24M'],      tags: ['saldi','novita'], drive: '1IPFo_Gn7c4X1WHldBxlkl-QQ8AaTLiRP' },
  { id: 6, brand: 'Diadora',      sku: '161237', name: 'Completo due pezzi a pois',     price: 19.90, old: 35.00, sizes: ['9M','12M','18M','24M','36M'], tags: ['saldi'],     drive: '1P8hVHD6blHNa1T705QvlJ46y4P2YbZVe' },
  { id: 7, brand: 'Bikkembergs',  sku: '161244', name: 'Salopette in jeans morbido',   price: 17.90, old: null,  sizes: ['18M'],                 tags: ['novita'],         drive: '1GXYxrc8R99htZzPVxYVQUdpNdXxXFPwX' },
  { id: 8, brand: 'John Richmond', sku: '161250', name: 'Cardigan in cotone',          price: 14.90, old: 26.00, sizes: ['6M','9M','12M','18M'],  tags: ['saldi'],          drive: '1nj4xquJ3hRPQKxgn_XxTYD326yirmOmz' },
].map(p => ({ ...p, img: p.drive ? driveImg(p.drive) : null }));

const fmt = n => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const FREE_SHIP = 49;

let cart = [];
let activeFilter = 'all';
let searchTerm = '';

/* ---------- RENDER PRODOTTI ---------- */
const grid = document.getElementById('productGrid');
const noResults = document.getElementById('noResults');

function matchesFilter(p) {
  if (activeFilter === 'all') return true;
  if (activeFilter === 'saldi') return p.tags.includes('saldi');
  if (activeFilter === 'novita') return p.tags.includes('novita');
  return true;
}
function matchesSearch(p) {
  if (!searchTerm) return true;
  const t = searchTerm.toLowerCase();
  return p.name.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t);
}

function renderProducts() {
  const list = PRODUCTS.filter(p => matchesFilter(p) && matchesSearch(p));
  noResults.hidden = list.length > 0;
  grid.innerHTML = list.map(p => {
    const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
    const lastPiece = p.sizes.length === 1;
    const priceFrom = p.sizes.length > 1;
    const shown = p.sizes.slice(0, 4);
    const more = p.sizes.length - shown.length;
    const tags = [];
    if (lastPiece) tags.push('<span class="tag tag-last">Ultimo pezzo</span>');
    if (p.tags.includes('novita')) tags.push('<span class="tag">Novità</span>');
    tags.push('<span class="tag tag-count">1/6</span>');
    const media = p.img
      ? `<img class="card-img" src="${p.img}" alt="${p.brand} ${p.name}" onerror="this.style.display='none';this.insertAdjacentHTML('afterend', window.PH)">`
      : PH;
    return `
    <article class="card">
      <div class="card-media">
        ${p.old ? `<span class="disc-badge">−${off}%</span>` : ''}
        <button class="wish" aria-label="Aggiungi ai preferiti">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20.5S4 16 4 9.8C4 7 6 5.2 8.3 5.2c1.6 0 3 .9 3.7 2.3.7-1.4 2.1-2.3 3.7-2.3C18 5.2 20 7 20 9.8c0 6.2-8 10.7-8 10.7z" stroke-linejoin="round"/></svg>
        </button>
        ${media}
        <button class="card-add" data-add="${p.id}">Aggiungi al carrello</button>
      </div>
      <div class="card-body">
        <div class="card-brand">${p.brand}</div>
        <div class="card-sku">Cod. ${p.sku}</div>
        <div class="card-tags">${tags.join('')}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-price">
          <span class="price-now${p.old ? ' is-sale' : ''}">${priceFrom ? 'da ' : ''}${fmt(p.price)}</span>
          ${p.old ? `<span class="price-old">${fmt(p.old)}</span>` : ''}
        </div>
        <div class="card-sizes">
          ${shown.map(s => `<span class="size-chip">${s}</span>`).join('')}
          ${more > 0 ? `<span class="size-more">+${more}</span>` : ''}
        </div>
      </div>
    </article>`;
  }).join('');
}

/* ---------- FILTRI ---------- */
const filterBtns = document.querySelectorAll('.filter-chip');
filterBtns.forEach(btn => btn.addEventListener('click', () => {
  activeFilter = btn.dataset.filter;
  filterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
  renderProducts();
}));

document.querySelectorAll('[data-filter]').forEach(el => {
  if (el.classList.contains('filter-chip')) return;
  el.addEventListener('click', () => {
    activeFilter = el.dataset.filter;
    filterBtns.forEach(b => b.classList.toggle('is-active', b.dataset.filter === activeFilter));
    renderProducts();
    document.getElementById('prodotti').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('mainNav').classList.remove('open');
  });
});

/* ---------- RICERCA ---------- */
document.getElementById('searchInput').addEventListener('input', e => {
  searchTerm = e.target.value.trim();
  renderProducts();
});
const header = document.querySelector('.header');
document.getElementById('searchToggle').addEventListener('click', () => {
  header.classList.toggle('search-open');
  if (header.classList.contains('search-open')) document.getElementById('searchInput').focus();
});

/* ---------- MENU MOBILE ---------- */
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('mainNav').classList.toggle('open');
});

/* ---------- PROMO ROTATOR ---------- */
const promoMsgs = [...document.querySelectorAll('#promoMsgs span')];
let promoIdx = 0;
function showPromo(i) {
  promoIdx = (i + promoMsgs.length) % promoMsgs.length;
  promoMsgs.forEach((s, k) => s.classList.toggle('is-active', k === promoIdx));
}
document.getElementById('promoPrev').addEventListener('click', () => showPromo(promoIdx - 1));
document.getElementById('promoNext').addEventListener('click', () => showPromo(promoIdx + 1));
let promoTimer = setInterval(() => showPromo(promoIdx + 1), 4500);

/* ---------- CARRELLO ---------- */
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const cartShippingEl = document.getElementById('cartShipping');

function openCart() { cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); }
function closeCart() { cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); }
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function addToCart(id) {
  const prod = PRODUCTS.find(p => p.id === id);
  const row = cart.find(c => c.id === id);
  if (row) row.qty++;
  else cart.push({ ...prod, qty: 1 });
  renderCart();
  toast('Aggiunto al carrello');
}

grid.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) { addToCart(Number(addBtn.dataset.add)); openCart(); }
  const wish = e.target.closest('.wish');
  if (wish) wish.classList.toggle('is-on');
});

function changeQty(id, d) {
  const row = cart.find(c => c.id === id);
  if (!row) return;
  row.qty += d;
  if (row.qty <= 0) cart = cart.filter(c => c.id !== id);
  renderCart();
}
function removeItem(id) { cart = cart.filter(c => c.id !== id); renderCart(); }

function renderCart() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  cartCountEl.textContent = count;
  cartCountEl.style.display = count ? 'grid' : 'none';

  if (!cart.length) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Il tuo carrello è vuoto.</p>';
    cartTotalEl.textContent = fmt(0);
    cartShippingEl.textContent = '';
    return;
  }

  cartItemsEl.innerHTML = cart.map(c => `
    <div class="cart-row">
      <div class="cart-thumb">${c.img ? `<img class="card-img" src="${c.img}" alt="" onerror="this.style.display='none';this.insertAdjacentHTML('afterend', window.PH)">` : PH}</div>
      <div class="cart-info">
        <div class="ci-brand">${c.brand}</div>
        <div class="ci-name">${c.name}</div>
        <div class="ci-price">${fmt(c.price)}</div>
        <div class="qty">
          <button data-dec="${c.id}" aria-label="Riduci">−</button>
          <span>${c.qty}</span>
          <button data-inc="${c.id}" aria-label="Aumenta">+</button>
        </div>
      </div>
      <button class="ci-remove" data-rm="${c.id}" aria-label="Rimuovi">Rimuovi</button>
    </div>`).join('');

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  cartTotalEl.textContent = fmt(total);
  cartShippingEl.textContent = total >= FREE_SHIP
    ? 'Hai diritto alla spedizione gratuita.'
    : `Aggiungi ${fmt(FREE_SHIP - total)} per la spedizione gratuita.`;
}

cartItemsEl.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  const rm = e.target.closest('[data-rm]');
  if (inc) changeQty(Number(inc.dataset.inc), 1);
  if (dec) changeQty(Number(dec.dataset.dec), -1);
  if (rm) removeItem(Number(rm.dataset.rm));
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (!cart.length) { toast('Il carrello è vuoto'); return; }
  toast('Checkout demo — disponibile nella versione finale');
});

/* ---------- NEWSLETTER ---------- */
document.getElementById('newsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('newsletterMsg').textContent = 'Iscrizione completata. Controlla la tua email per il −5%.';
  e.target.reset();
});

/* ---------- TOAST ---------- */
let toastTimer;
const toastEl = document.getElementById('toast');
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* ---------- MAPPA (Leaflet + OpenStreetMap) ---------- */
function initMap() {
  const el = document.getElementById('map');
  if (!el || !window.L) return;
  const coords = [41.1312, 16.5460]; // Corso Vittorio Emanuele, Terlizzi (BA)
  const map = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView(coords, 16);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© OpenStreetMap'
  }).addTo(map);
  const pin = L.divIcon({ className: 'map-pin', html: '<span></span>', iconSize: [16, 16], iconAnchor: [8, 8] });
  L.marker(coords, { icon: pin }).addTo(map)
    .bindPopup('<strong>ApeMaia Outlet</strong><br>Corso Vittorio Emanuele 82');
  setTimeout(() => map.invalidateSize(), 200);
}
initMap();

/* ---------- INIT ---------- */
renderProducts();
renderCart();
