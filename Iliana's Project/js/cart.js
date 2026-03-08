/**
 * Cart page — load cart from localStorage, render list, checkout form
 */
const CART_KEY = 'artandlife_cart';

// Същите пътища до снимките като на главната страница (за резерв при стари записи в количката)
const PRODUCT_IMAGES = {
  1: 'images/bracelet/1', 2: 'images/bracelet/2', 3: 'images/bracelet/3', 4: 'images/bracelet/4',
  5: 'images/poster/1', 6: 'images/poster/2', 7: 'images/poster/3', 8: 'images/poster/4'
};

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

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const listEl = document.getElementById('cartList');
  const emptyEl = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');
  const btnEl = document.getElementById('checkoutBtn');

  updateCartCount();

  if (cart.length === 0) {
    if (listEl) listEl.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    if (totalEl) totalEl.textContent = '0 €';
    if (btnEl) btnEl.disabled = true;
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (btnEl) btnEl.disabled = false;

  let total = 0;
  listEl.innerHTML = cart.map((item, i) => {
    const qty = item.quantity || 1;
    const subtotal = item.price * qty;
    total += subtotal;
    const typeLabel = item.type === 'bracelet' ? 'Гривна' : 'Постер';
    const base = item.imageBase || PRODUCT_IMAGES[item.id] || '';
    let thumbHtml;
    if (base) {
      thumbHtml = `<img src="${base}.png" alt="${item.name}" onerror="if(this.src.indexOf('.png')!==-1){this.src='${base}.jpg';this.onerror=function(){this.style.display='none';this.nextElementSibling.style.display='flex';};}else{this.style.display='none';this.nextElementSibling.style.display='flex';}"><span class="cart-item-no-img" style="display:none">✦</span>`;
    } else {
      thumbHtml = '<span class="cart-item-no-img">✦</span>';
    }
    return `
      <li class="cart-item" data-index="${i}">
        <a href="index.html?open=${item.id}#products" class="cart-item-link">
          <div class="cart-item-thumb">${thumbHtml}</div>
          <div class="cart-item-info">
            <span class="cart-item-type">${typeLabel}</span>
            <span class="cart-item-name">${item.name}</span>
            <span class="cart-item-qty">${qty} бр.</span>
          </div>
        </a>
        <div class="cart-item-right">
          <span class="cart-item-price">${subtotal} €</span>
          <button type="button" class="cart-item-remove" onclick="event.stopPropagation();removeFromCart(${i})" aria-label="Премахни">×</button>
        </div>
      </li>
    `;
  }).join('');

  if (totalEl) totalEl.textContent = total + ' €';
}

function submitOrder(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const phone = form.phone.value.trim();
  const address = form.address.value.trim();
  if (!name || !email || !phone || !address) {
    showToast('⚠ Моля попълни всички задължителни полета');
    return;
  }
  const cart = getCart();
  if (cart.length === 0) {
    showToast('⚠ Количката е празна');
    return;
  }
  saveCart([]);
  showToast('★ Поръчката е изпратена! Ще се свържем с теб за потвърждение.');
  form.reset();
  renderCart();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

document.addEventListener('DOMContentLoaded', function() {
  renderCart();
});
