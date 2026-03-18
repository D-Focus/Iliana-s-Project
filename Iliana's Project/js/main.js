/**
 * AURA — Гривни & Постери — Main JavaScript
 */

// Products data — цени в евро (€)
const products = [
  { id:1, type:'bracelet', name:'Crystal Dream', price:14, imageBase:'images/bracelet/firstproduct-one', images:['images/bracelet/firstproduct-one','images/bracelet/firstproduct-two'], badge:'Ново', desc:'Деликатна гривна с естествен кристал и злато. Ръчно нанизана, идеална за всекидневно носене. Регулируем размер.', bg:'#1a3d3e' },
  { id:2, type:'bracelet', name:'Magenta Rush', price:18, imageBase:'images/bracelet/2', badge:null, desc:'Смела гривна с розови кристали и сребърни детайли. Перфектна за дамата с характер и стил.', bg:'#5c0a48' },
  { id:3, type:'bracelet', name:'Ocean Wave', price:12, imageBase:'images/bracelet/3', badge:'Хит', desc:'Вдъхновена от морето — тюркоазени перли, сребро и морско стъкло. Лека и свежа за лятото.', bg:'#0d3b4a' },
  { id:4, type:'bracelet', name:'Mystic Band', price:16, imageBase:'images/bracelet/4', badge:null, desc:'Гривна с тъмни кристали и магнетизъм. За тези, които обичат мистерията. Handmade с душа.', bg:'#1e1040' },
  { id:5, type:'poster', name:'Bloom Garden', price:23, imageBase:'images/poster/1', badge:'Ново', desc:'Авторски постер с акварелни цветя в ярко розово и тюркоазено. Формат A3, висококачествена мат хартия.', bg:'#3d1030' },
  { id:6, type:'poster', name:'Cosmic Night', price:29, imageBase:'images/poster/2', badge:null, desc:'Космически постер с дълбоки сини и лилави тонове. Луксозен печат. Размер 50x70 см.', bg:'#0a0a28' },
  { id:7, type:'poster', name:'Forest Spirit', price:22, imageBase:'images/poster/3', badge:'Sale', desc:'Минималистичен ботанически постер в зелено и маджента. Перфектен за модерен интериор. A2 формат.', bg:'#1a3a20' },
  { id:8, type:'poster', name:'Wild Sunset', price:25, imageBase:'images/poster/4', badge:null, desc:'Топъл постер с красив залез. Оранжево, розово и тюркоаз в хармония. A3 на премиум хартия.', bg:'#3d1a0a' },
];

const CART_KEY = 'artandlife_cart';

function getCart() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = total;
}

let currentProduct = null;
let currentModalImages = [];
let currentModalImageIndex = 0;

function setModalImageByIndex(idx) {
  if (!currentProduct) return;
  if (!currentModalImages || currentModalImages.length === 0) return;
  const modalImg = document.getElementById('modalProductImg');
  const modalEmoji = document.getElementById('modalEmoji');
  const prevBtn = document.getElementById('modalImgPrev');
  const nextBtn = document.getElementById('modalImgNext');
  if (!modalImg || !modalEmoji) return;

  currentModalImageIndex = (idx + currentModalImages.length) % currentModalImages.length;
  const base = currentModalImages[currentModalImageIndex];

  modalImg.src = base + '.png';
  modalImg.alt = currentProduct.name || '';
  modalImg.style.display = '';
  modalEmoji.style.display = 'none';
  modalImg.onerror = function() {
    if (this.src.indexOf('.png') !== -1) {
      this.src = base + '.jpg';
      this.onerror = function() {
        this.style.display = 'none';
        modalEmoji.style.display = '';
      };
    } else {
      this.style.display = 'none';
      modalEmoji.style.display = '';
    }
  };

  const showNav = currentModalImages.length > 1;
  if (prevBtn) prevBtn.style.display = showNav ? '' : 'none';
  if (nextBtn) nextBtn.style.display = showNav ? '' : 'none';
}

function nextModalImage() { setModalImageByIndex(currentModalImageIndex + 1); }
function prevModalImage() { setModalImageByIndex(currentModalImageIndex - 1); }

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  const list = filter === 'all' ? products : products.filter(p => p.type === filter);
  grid.innerHTML = list.map(p => {
    const base = p.imageBase;
    const imgHtml = base
      ? `<img src="${base}.png" alt="${p.name}" onerror="if(this.src.indexOf('.png')!==-1){this.src='${base}.jpg';this.onerror=function(){this.style.display='none';this.nextElementSibling.classList.add('show');};}else{this.style.display='none';this.nextElementSibling.classList.add('show');}">`
      : '';
    const fallbackHtml = base
      ? `<span class="product-emoji product-fallback">✦</span>`
      : `<span class="product-emoji">✦</span>`;
    return `
    <div class="product-card" onclick="openModal(${p.id})">
      ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      <div class="product-image" style="background:${p.bg}">
        ${imgHtml}
        ${fallbackHtml}
        <button class="product-quick" onclick="event.stopPropagation();addToCart(${p.id})">+ Добави</button>
      </div>
      <div class="product-info">
        <p class="product-cat">${p.type === 'bracelet' ? 'Гривна' : 'Постер'}</p>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-price"><b>${p.price} €</b></p>
      </div>
    </div>
  `}).join('');
}

function filterProducts(type, btn) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(type);
}

function filterAndScroll(type) {
  const tabs = document.querySelectorAll('.filter-tab');
  tabs.forEach(t => t.classList.remove('active'));
  const idx = type === 'bracelet' ? 1 : 2;
  tabs[idx].classList.add('active');
  renderProducts(type);
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

function scrollToProducts() {
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

function openModal(id) {
  const p = products.find(x => x.id === id);
  currentProduct = p;
  const modalLeft = document.getElementById('modalLeft');
  const modalImg = document.getElementById('modalProductImg');
  const modalEmoji = document.getElementById('modalEmoji');

  // Images: if product has multiple, use them; else fallback to imageBase (single)
  currentModalImages = Array.isArray(p.images) && p.images.length ? p.images : (p.imageBase ? [p.imageBase] : []);
  currentModalImageIndex = 0;

  if (currentModalImages.length) {
    setModalImageByIndex(0);
  } else {
    modalImg.style.display = 'none';
    modalEmoji.style.display = '';
    modalEmoji.textContent = p.type === 'bracelet' ? '💎' : '🌺';
  }
  modalLeft.style.background = p.bg;
  document.getElementById('modalCat').textContent = p.type === 'bracelet' ? '— Гривна' : '— Постер';
  document.getElementById('modalTitle').textContent = p.name;
  document.getElementById('modalPrice').textContent = p.price + ' €';
  document.getElementById('modalDesc').textContent = p.desc;
  document.getElementById('modalOverlay').classList.add('open');
}
function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }
function closeModalOutside(e) { if (e.target.id === 'modalOverlay') closeModal(); }
function addFromModal() { if (currentProduct) { addToCart(currentProduct.id); closeModal(); } }

function addToCart(productId) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  const cart = getCart();
  const existing = cart.find(x => x.id === productId);
  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, type: p.type, quantity: 1, imageBase: p.imageBase });
  }
  saveCart(cart);
  updateCartCount();
  const countEl = document.getElementById('cartCount');
  if (countEl) { countEl.classList.remove('bump'); countEl.offsetHeight; countEl.classList.add('bump'); }
  showToast('✦ "' + p.name + '" добавена в количката');
}
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
function subscribeNewsletter() {
  const v = document.getElementById('emailInput').value;
  if (v && v.includes('@')) {
    showToast('✦ Абонирахте се успешно! Очаквай 10% отстъпка');
    document.getElementById('emailInput').value = '';
  } else {
    showToast('⚠ Моля въведи валиден имейл адрес');
  }
}

function submitCustomOrder(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const phone = form.phone ? form.phone.value.trim() : '';
  const type = form.type.value;
  const message = form.message.value.trim();
  if (!name || !email || !message) {
    showToast('⚠ Моля попълни всички полета');
    return;
  }
  showToast('★ Запитването е изпратено! Ще се свържа с теб скоро.');
  form.reset();
}

renderProducts();
updateCartCount();

// От количката: при линк към ?open=ID#products — скрол до продукти и отваряне на модала за този артикул
(function checkOpenFromCart() {
  const match = location.search.match(/[?&]open=(\d+)/);
  if (!match || location.hash !== '#products') return;
  const productId = parseInt(match[1], 10);
  const p = products.find(function(x) { return x.id === productId; });
  if (!p) return;
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  const tabs = document.querySelectorAll('.filter-tab');
  const tabIndex = p.type === 'bracelet' ? 1 : 2;
  if (tabs[tabIndex]) filterProducts(p.type, tabs[tabIndex]);
  setTimeout(function() { openModal(productId); }, 400);
})();

// Nav: Гривни/Постери — scroll to products and filter
document.querySelectorAll('a[data-filter]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    filterAndScroll(a.getAttribute('data-filter'));
    closeNavMenu();
  });
});

// Mobile nav toggle
function toggleNavMenu() {
  document.body.classList.toggle('nav-open');
}
function closeNavMenu() {
  document.body.classList.remove('nav-open');
}

// Close mobile menu on any nav link click (works for page links too)
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => closeNavMenu());
});
