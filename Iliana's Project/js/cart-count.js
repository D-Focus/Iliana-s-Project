(function() {
  try {
    var data = localStorage.getItem('artandlife_cart');
    var cart = data ? JSON.parse(data) : [];
    var total = cart.reduce(function(s, i) { return s + (i.quantity || 1); }, 0);
    var el = document.getElementById('cartCount');
    if (el) el.textContent = total;
  } catch (e) {}
})();
