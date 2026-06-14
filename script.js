/* =============================================
   NOSTRA — script.js
   ============================================= */

/* ── Mobile Nav ── */
(function () {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('open');
      }
    });
  }
})();

/* ── Wishlist Toggle ── */
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('product-wish')) {
    const btn = e.target;
    btn.classList.toggle('wished');
    btn.textContent = btn.classList.contains('wished') ? '❤️' : '♡';
  }
});

/* ── Quick Add Feedback ── */
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('quick-add')) {
    const btn = e.target;
    const original = btn.textContent;
    btn.textContent = '✓ Added!';
    btn.style.background = 'var(--gold)';
    btn.style.color = 'var(--ink)';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      btn.style.color = '';
    }, 1500);
  }
});

/* ── Newsletter Subscribe ── */
function subscribeNewsletter() {
  const input = document.getElementById('newsletterEmail');
  const msg = document.getElementById('newsletterMsg');
  if (!input) return;
  const email = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!valid) {
    input.style.borderColor = 'var(--red)';
    setTimeout(() => (input.style.borderColor = ''), 2000);
    return;
  }
  if (msg) {
    msg.style.display = 'block';
    input.value = '';
    input.disabled = true;
  }
}

/* ── Countdown Timer (Offer Section) ── */
(function () {
  const hoursEl = document.getElementById('hours');
  const minsEl  = document.getElementById('mins');
  const secsEl  = document.getElementById('secs');
  if (!hoursEl) return;

  // Target: 8 hours from page load
  const end = Date.now() + 8 * 60 * 60 * 1000;

  function tick() {
    const diff = Math.max(0, end - Date.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent  = String(m).padStart(2, '0');
    secsEl.textContent  = String(s).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);
})();

/* =============================================
   COLLECTIONS PAGE — Search & Filter
   ============================================= */

let activeCategory = 'all';

function setCategory(el) {
  // Remove active from all pills
  document.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
  el.classList.add('active');
  activeCategory = el.dataset.category;
  applyFilters();
}

function applyFilters() {
  const grid = document.getElementById('collectionsGrid');
  if (!grid) return;

  const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  const sortVal    = document.getElementById('sortSelect')?.value || 'default';
  const cards      = Array.from(grid.querySelectorAll('.product-card'));

  // Filter
  let visible = cards.filter((card) => {
    const name     = (card.dataset.name || '').toLowerCase();
    const cats     = (card.dataset.category || '').toLowerCase();

    const matchesSearch   = !searchTerm || name.includes(searchTerm);
    const matchesCategory = activeCategory === 'all' || cats.includes(activeCategory);

    if (matchesSearch && matchesCategory) {
      card.style.display = '';
      return true;
    } else {
      card.style.display = 'none';
      return false;
    }
  });

  // Sort
  if (sortVal !== 'default') {
    visible.sort((a, b) => {
      const pa = parseInt(a.dataset.price || '0', 10);
      const pb = parseInt(b.dataset.price || '0', 10);
      const na = (a.dataset.name || '').toLowerCase();
      const nb = (b.dataset.name || '').toLowerCase();

      if (sortVal === 'price-low')  return pa - pb;
      if (sortVal === 'price-high') return pb - pa;
      if (sortVal === 'name-az')    return na.localeCompare(nb);
      if (sortVal === 'name-za')    return nb.localeCompare(na);
      return 0;
    });

    // Re-append in sorted order (keep noResults div at end)
    const noResults = document.getElementById('noResults');
    visible.forEach((c) => grid.appendChild(c));
    if (noResults) grid.appendChild(noResults);
  }

  // No Results state
  const noResults = document.getElementById('noResults');
  if (noResults) {
    noResults.style.display = visible.length === 0 ? 'block' : 'none';
  }

  // Results count
  const resultsInfo = document.getElementById('resultsInfo');
  if (resultsInfo) {
    const total = cards.length;
    const shown = visible.length;
    if (searchTerm || activeCategory !== 'all') {
      resultsInfo.textContent = `Showing ${shown} of ${total} products`;
    } else {
      resultsInfo.textContent = `Showing all ${total} products`;
    }
  }
}

/* =============================================
   CONTACT PAGE — Form Validation
   ============================================= */

function submitContact() {
  let valid = true;

  function validate(id, errId, condition) {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    if (!el || !err) return;
    if (!condition(el.value.trim())) {
      el.classList.add('error');
      err.classList.add('show');
      valid = false;
    } else {
      el.classList.remove('error');
      err.classList.remove('show');
    }
  }

  validate('firstName', 'firstNameErr', (v) => v.length >= 2);
  validate('lastName',  'lastNameErr',  (v) => v.length >= 2);
  validate('email',     'emailErr',     (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  validate('subject',   'subjectErr',   (v) => v !== '');
  validate('message',   'messageErr',   (v) => v.length >= 10);

  if (valid) {
    const success = document.getElementById('formSuccess');
    if (success) {
      success.classList.add('show');
      // Reset form fields
      ['firstName','lastName','email','phone','message'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      const sub = document.getElementById('subject');
      if (sub) sub.value = '';
      setTimeout(() => success.classList.remove('show'), 5000);
    }
  }
}

// Remove error style on input
document.addEventListener('input', (e) => {
  if (e.target.classList.contains('error')) {
    e.target.classList.remove('error');
    const errEl = document.getElementById(e.target.id + 'Err');
    if (errEl) errEl.classList.remove('show');
  }
});

/* ── FAQ Accordion ── */
function toggleFAQ(el) {
  const item = el.parentElement;
  const wasOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item').forEach((f) => f.classList.remove('open'));
  // Toggle current
  if (!wasOpen) item.classList.add('open');
}

/* =============================================
   CART COUNTER
   ============================================= */
let cartCount = parseInt(localStorage.getItem('nostra_cart') || '0', 10);

function updateCartUI() {
  document.querySelectorAll('#cartCount').forEach((el) => {
    el.textContent = cartCount;
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 300);
  });
}
updateCartUI();

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('quick-add') || e.target.closest('.quick-add')) {
    cartCount++;
    localStorage.setItem('nostra_cart', cartCount);
    updateCartUI();
  }
});

/* =============================================
   NAV SEARCH OVERLAY (Home Page)
   ============================================= */
const ALL_PRODUCTS = [
  { name: 'Oversized Street Tee', price: '₹1,299', category: 'T-Shirts' },
  { name: 'Cargo Joggers', price: '₹2,199', category: 'Pants' },
  { name: 'Graphic Hoodie', price: '₹2,799', category: 'Hoodies' },
  { name: 'Slim Fit Chinos', price: '₹1,799', category: 'Pants' },
  { name: 'Premium Bomber Jacket', price: '₹4,499', category: 'Jackets' },
  { name: 'Raw Denim Jacket', price: '₹3,999', category: 'Jackets' },
  { name: 'Air Cushion Sneakers', price: '₹5,299', category: 'Footwear' },
  { name: 'Retro Track Set', price: '₹3,499', category: 'T-Shirts' },
  { name: 'Classic White Tee', price: '₹899', category: 'T-Shirts' },
  { name: 'Zip-Up Fleece Hoodie', price: '₹3,199', category: 'Hoodies' },
  { name: 'Canvas Low-Top Shoes', price: '₹2,499', category: 'Footwear' },
  { name: 'Relaxed Linen Pants', price: '₹1,499', category: 'Pants' },
];

function toggleNavSearch() {
  const overlay = document.getElementById('navSearchOverlay');
  if (!overlay) return;
  overlay.classList.toggle('open');
  if (overlay.classList.contains('open')) {
    const input = document.getElementById('navSearchInput');
    if (input) { input.value = ''; input.focus(); }
    document.getElementById('navSearchResults').innerHTML = '';
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

function navSearchSuggest(query) {
  const container = document.getElementById('navSearchResults');
  if (!container) return;
  const q = query.trim().toLowerCase();
  if (!q) { container.innerHTML = ''; return; }

  const matches = ALL_PRODUCTS.filter((p) => p.name.toLowerCase().includes(q));
  if (matches.length === 0) {
    container.innerHTML = `<div class="nav-search-no-results">No products found for "<strong>${query}</strong>"</div>`;
    return;
  }
  container.innerHTML = matches
    .slice(0, 6)
    .map((p) => `
      <div class="nav-search-result-item" onclick="window.location.href='collections.html'">
        <div>${p.name} <small style="color:var(--grey);margin-left:8px;">${p.category}</small></div>
        <span>${p.price}</span>
      </div>`)
    .join('');
}

// Close nav search on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('navSearchOverlay');
    if (overlay && overlay.classList.contains('open')) toggleNavSearch();
  }
});

/* =============================================
   PRICE RANGE FILTER (Collections Page)
   ============================================= */
function updatePriceDisplay(value) {
  const el = document.getElementById('priceDisplay');
  if (el) el.textContent = `₹${parseInt(value).toLocaleString('en-IN')}`;
}

// Override applyFilters to also check price
const _origApplyFilters = applyFilters;
applyFilters = function () {
  const grid = document.getElementById('collectionsGrid');
  if (!grid) return;

  const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  const sortVal    = document.getElementById('sortSelect')?.value || 'default';
  const maxPrice   = parseInt(document.getElementById('priceRange')?.value || '7000', 10);
  const cards      = Array.from(grid.querySelectorAll('.product-card'));

  let visible = cards.filter((card) => {
    const name     = (card.dataset.name || '').toLowerCase();
    const cats     = (card.dataset.category || '').toLowerCase();
    const price    = parseInt(card.dataset.price || '0', 10);

    const matchesSearch   = !searchTerm || name.includes(searchTerm);
    const matchesCategory = activeCategory === 'all' || cats.includes(activeCategory);
    const matchesPrice    = price <= maxPrice;

    const show = matchesSearch && matchesCategory && matchesPrice;
    card.style.display = show ? '' : 'none';
    return show;
  });

  if (sortVal !== 'default') {
    visible.sort((a, b) => {
      const pa = parseInt(a.dataset.price || '0', 10);
      const pb = parseInt(b.dataset.price || '0', 10);
      const na = (a.dataset.name || '').toLowerCase();
      const nb = (b.dataset.name || '').toLowerCase();
      if (sortVal === 'price-low')  return pa - pb;
      if (sortVal === 'price-high') return pb - pa;
      if (sortVal === 'name-az')    return na.localeCompare(nb);
      if (sortVal === 'name-za')    return nb.localeCompare(na);
      return 0;
    });
    const noResults = document.getElementById('noResults');
    visible.forEach((c) => grid.appendChild(c));
    if (noResults) grid.appendChild(noResults);
  }

  const noResults = document.getElementById('noResults');
  if (noResults) {
    noResults.style.display = visible.length === 0 ? 'block' : 'none';
  }

  const resultsInfo = document.getElementById('resultsInfo');
  if (resultsInfo) {
    const total = cards.length;
    const shown = visible.length;
    if (searchTerm || activeCategory !== 'all' || maxPrice < 7000) {
      resultsInfo.textContent = `Showing ${shown} of ${total} products`;
    } else {
      resultsInfo.textContent = `Showing all ${total} products`;
    }
  }
};

/* =============================================
   SCROLL TO TOP BUTTON
   ============================================= */
(function () {
  const btn = document.createElement('button');
  btn.className = 'scroll-top';
  btn.innerHTML = '↑';
  btn.title = 'Back to top';
  btn.setAttribute('aria-label', 'Scroll to top');
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =============================================
   NAVBAR SCROLL SHADOW
   ============================================= */
(function () {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 20
      ? '0 2px 20px rgba(0,0,0,0.1)'
      : '';
  });
})();
