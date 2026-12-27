/* ==========================================================================
   Mộc Lâm — Ứng dụng chính: router (hash), lớp phủ, giỏ hàng trượt, tìm kiếm,
   sự kiện dùng chung và các tương tác toàn trang.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var S = window.MocLamStore;
  var ML = window.ML;
  var SHOP = D.SHOP;

  var DEFAULT_TITLE = 'Mộc Lâm — Cây kiểng & bonsai cho không gian sống';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ------------------------------- DOM refs ------------------------------- */

  var app = document.getElementById('app');
  var mainEl = document.getElementById('main-content');
  var headerEl = document.getElementById('site-header');
  var footerEl = document.querySelector('.site-footer');
  var burger = document.querySelector('.header__burger');
  var menuEl = document.getElementById('mobile-menu');
  var menuScrim = document.getElementById('menu-scrim');
  var cartEl = document.getElementById('cart-drawer');
  var cartScrim = document.getElementById('cart-scrim');
  var cartBody = document.getElementById('cart-drawer-body');
  var cartFoot = document.getElementById('cart-drawer-foot');
  var searchModal = document.getElementById('search-modal');
  var searchForm = document.getElementById('search-form');
  var searchInput = document.getElementById('search-input');
  var searchSuggestions = document.getElementById('search-suggestions');
  var searchResults = document.getElementById('search-results');
  var toastEl = document.getElementById('toast');
  var toastIcon = document.getElementById('toast-icon');
  var toastMessage = document.getElementById('toast-message');

  var currentRoute = { name: 'home', params: {}, query: {} };
  var activeOverlay = null;
  var lastFocusedEl = null;
  var toastTimer = null;

  var POPULAR_SEARCHES = ['Monstera', 'Lưỡi hổ', 'Sen đá', 'Bonsai', 'Cây phong thủy', 'Chịu bóng', 'Dễ chăm', 'Cây để bàn'];
  var SUGGESTED_IDS = ['monstera-mini', 'kim-tien', 'sen-da-echeveria', 'bonsai-tung-nhat'];

  /* --------------------------------- Toast -------------------------------- */

  function toast(message, type) {
    if (!toastEl) return;
    var kind = type === 'error' ? 'error' : type === 'info' ? 'info' : 'success';
    toastEl.classList.remove('is-visible', 'toast--success', 'toast--error', 'toast--info');
    void toastEl.offsetWidth;
    toastEl.classList.add('toast--' + kind, 'is-visible');
    toastEl.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    if (toastIcon) toastIcon.innerHTML = U.icon(kind === 'error' ? 'info' : kind === 'info' ? 'info' : 'check-circle');
    if (toastMessage) toastMessage.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-visible'); }, 3600);
  }
  ML.toast = toast;

  /* ------------------------------ Lớp phủ (overlay) ----------------------- */

  function overlayFor(name) {
    if (name === 'menu') return menuEl;
    if (name === 'cart') return cartEl;
    if (name === 'search') return searchModal;
    return null;
  }

  function getFocusable(root) {
    if (!root) return [];
    var selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return ML.$$(selector, root).filter(function (el) {
      return el.getClientRects().length > 0 && !el.hasAttribute('hidden');
    });
  }

  function openOverlay(name) {
    if (activeOverlay === name) return;
    if (activeOverlay) closeOverlays(true);
    var el = overlayFor(name);
    if (!el) return;
    var scrim = name === 'menu' ? menuScrim : name === 'cart' ? cartScrim : null;

    lastFocusedEl = document.activeElement && document.activeElement.focus ? document.activeElement : null;
    activeOverlay = name;
    document.documentElement.classList.add('overlay-open');

    if (name === 'cart') renderCartDrawer();
    if (name === 'search') {
      searchInput.value = '';
      renderSearch('');
    }

    el.removeAttribute('inert');
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('is-open');
    if (scrim) {
      scrim.classList.add('is-visible');
      scrim.setAttribute('aria-hidden', 'false');
    }
    if (name === 'menu' && burger) burger.setAttribute('aria-expanded', 'true');

    window.setTimeout(function () {
      if (activeOverlay !== name) return;
      var focusables = getFocusable(el);
      var target = name === 'search' ? searchInput : (focusables[0] || el);
      if (target && target.focus) target.focus({ preventScroll: true });
    }, 70);
  }

  function closeOverlays(silent) {
    if (!activeOverlay) return;
    activeOverlay = null;
    document.documentElement.classList.remove('overlay-open');

    [[menuEl, menuScrim], [cartEl, cartScrim], [searchModal, null]].forEach(function (pair) {
      var el = pair[0];
      var scrim = pair[1];
      if (!el) return;
      el.classList.remove('is-open');
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
      if (scrim) {
        scrim.classList.remove('is-visible');
        scrim.setAttribute('aria-hidden', 'true');
      }
    });
    if (burger) burger.setAttribute('aria-expanded', 'false');

    if (!silent && lastFocusedEl && document.contains(lastFocusedEl) && lastFocusedEl.focus) {
      lastFocusedEl.focus({ preventScroll: true });
    }
    lastFocusedEl = null;
  }

  ML.closeOverlays = closeOverlays;
  ML.openCartDrawer = function () { openOverlay('cart'); };

  /* ------------------------- Menu thả xuống trên header ------------------- */

  function closeDropdown() {
    ML.$$('.has-dropdown.is-open').forEach(function (item) {
      item.classList.remove('is-open');
      var btn = item.querySelector('[data-action="toggle-dropdown"]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  /* ------------------------------ Giỏ hàng trượt -------------------------- */

  function drawerItemMarkup(line) {
    var p = line.product;
    var atMax = line.qty >= p.stock;
    return '' +
      '<li class="drawer-item" data-drawer-id="' + p.id + '">' +
        '<a class="drawer-item__media" href="#/san-pham/' + p.slug + '" data-drawer-close tabindex="-1" aria-hidden="true">' +
          '<img src="' + U.productImage(p.slug, 400) + '" width="400" height="500" alt="" loading="lazy" decoding="async">' +
        '</a>' +
        '<div class="drawer-item__info">' +
          '<a class="drawer-item__name" href="#/san-pham/' + p.slug + '" data-drawer-close>' + ML.esc(p.name) + '</a>' +
          '<span class="drawer-item__price">' + U.formatPrice(p.price) + ' <small>/ chậu</small></span>' +
          '<div class="drawer-item__actions">' +
            ML.qtyControl(p.id, line.qty, p.stock, 'sm') +
            '<button class="link-btn link-btn--danger drawer-item__remove" type="button" data-action="remove-item" data-id="' + p.id + '" aria-label="Xóa ' + ML.esc(p.name) + ' khỏi giỏ hàng">' + ML.icon('trash') + '</button>' +
          '</div>' +
          (atMax ? '<span class="drawer-item__stock">' + ML.icon('info') + ' Tối đa ' + p.stock + ' chậu</span>' : '') +
        '</div>' +
        '<strong class="drawer-item__total">' + U.formatPrice(line.lineTotal) + '</strong>' +
      '</li>';
  }

  function renderCartDrawer() {
    if (!cartBody || !cartFoot) return;
    var totals = S.getTotals('standard');
    var countEl = cartEl.querySelector('[data-drawer-count]');
    if (countEl) countEl.textContent = totals.itemCount ? '(' + totals.itemCount + ')' : '';

    if (!totals.items.length) {
      cartBody.innerHTML = '' +
        '<div class="empty-state empty-state--drawer">' +
          '<span class="empty-state__icon" aria-hidden="true">' + ML.icon('bag') + '</span>' +
          '<h3>Giỏ hàng đang trống</h3>' +
          '<p>Hãy chọn vài chậu cây xinh xắn — chúng sẽ được giữ ở đây để chờ bạn.</p>' +
          '<a class="btn btn--primary" href="#/san-pham" data-drawer-close>Khám phá cây kiểng ' + ML.icon('arrow-right') + '</a>' +
        '</div>';
      cartFoot.innerHTML = '';
      return;
    }

    var totalBeforeShipping = Math.max(0, totals.subtotal - totals.discount);
    cartBody.innerHTML = '' +
      '<ul class="drawer-list" aria-label="Sản phẩm trong giỏ hàng">' + totals.items.map(drawerItemMarkup).join('') + '</ul>' +
      '<div class="drawer-promo"><h3 class="summary-card__subtitle">' + ML.icon('gift') + ' Mã giảm giá</h3>' + ML.promoFormMarkup('drawer-promo-code') + '</div>';

    cartFoot.innerHTML = '' +
      ML.freeShipMeter(totals, true) +
      '<div class="drawer-totals">' +
        '<div class="drawer-totals__row"><span>Tạm tính</span><strong>' + U.formatPrice(totals.subtotal) + '</strong></div>' +
        (totals.discount > 0
          ? '<div class="drawer-totals__row drawer-totals__row--discount"><span>Giảm giá (' + ML.esc(totals.promo.code) + ')</span><strong>−' + U.formatPrice(totals.discount) + '</strong></div>'
          : '') +
        '<div class="drawer-totals__row drawer-totals__row--total"><span>Tổng cộng <small>(chưa gồm phí giao)</small></span><strong>' + U.formatPrice(totalBeforeShipping) + '</strong></div>' +
      '</div>' +
      '<p class="drawer-foot__note">' + ML.icon('truck') + ' ' +
        (totals.freeStandardShipping
          ? 'Đơn của bạn được miễn phí giao hàng tiêu chuẩn.'
          : 'Phí giao tiêu chuẩn ' + U.formatPrice(SHOP.standardShippingFee) + ' · Miễn phí từ ' + U.formatPrice(SHOP.freeShippingThreshold) + '.') +
      '</p>' +
      '<div class="drawer-foot__actions">' +
        '<a class="btn btn--primary btn--lg" href="#/thanh-toan" data-drawer-close>Thanh toán ' + ML.icon('arrow-right') + '</a>' +
        '<a class="btn btn--ghost btn--lg" href="#/gio-hang" data-drawer-close>Xem giỏ hàng</a>' +
      '</div>';
  }

  /* ------------------------------ Tìm kiếm -------------------------------- */

  function searchItemMarkup(product) {
    var category = D.CATEGORY_MAP[product.category];
    return '' +
      '<a class="search-result" href="#/san-pham/' + product.slug + '" data-mobile-close>' +
        '<span class="search-result__media"><img src="' + U.productImage(product.slug, 400) + '" width="400" height="500" alt="" loading="lazy" decoding="async"></span>' +
        '<span class="search-result__info"><strong>' + ML.esc(product.name) + '</strong><small>' + ML.esc(category.name) + ' · ' + U.formatPrice(product.price) + '</small></span>' +
        ML.icon('arrow-up-right') +
      '</a>';
  }

  function renderSearch(rawQuery) {
    if (!searchSuggestions || !searchResults) return;
    var q = String(rawQuery || '').trim();

    searchSuggestions.innerHTML = '<span class="search-suggest__label">' + ML.icon('search') + ' Gợi ý phổ biến</span>' +
      POPULAR_SEARCHES.map(function (term) {
        return '<button class="search-chip" type="button" data-action="search-term" data-q="' + ML.esc(term) + '">' + ML.esc(term) + '</button>';
      }).join('');

    if (!q) {
      searchResults.innerHTML = '<p class="search-results__title">' + ML.icon('sprout') + ' Có thể bạn đang tìm</p>' +
        '<div class="search-results__grid">' + SUGGESTED_IDS.map(function (id) { return D.PRODUCT_MAP[id]; }).filter(Boolean).map(searchItemMarkup).join('') + '</div>';
      return;
    }

    var found = ML.searchProducts(q, 6);
    if (!found.length) {
      searchResults.innerHTML = '<div class="search-empty">' +
        '<p>Không tìm thấy chậu cây nào khớp với <strong>“' + ML.esc(q) + '”</strong>. Thử từ khóa ngắn hơn hoặc <button class="link-btn" type="button" data-action="search-term" data-q="">xóa từ khóa</button> nhé.</p>' +
      '</div>';
      return;
    }

    searchResults.innerHTML = '<p class="search-results__title">' + ML.icon('sprout') + ' Kết quả cho “' + ML.esc(q) + '” <small>(' + found.length + ')</small></p>' +
      '<div class="search-results__grid">' + found.map(searchItemMarkup).join('') + '</div>' +
      '<a class="btn btn--ghost btn--block search-results__all" href="#/san-pham' + U.toQuery({ q: q }) + '" data-mobile-close>Xem tất cả kết quả trong bộ sưu tập ' + ML.icon('arrow-right') + '</a>';
  }

  var debouncedSearch = U.debounce(function () { renderSearch(searchInput.value); }, 140);

  /* ------------------------- Wishlist & badges đồng bộ -------------------- */

  function syncBadges() {
    var count = S.getCartCount();
    ML.$$('[data-cart-count]').forEach(function (el) {
      el.textContent = count > 99 ? '99+' : String(count);
      el.hidden = count === 0;
    });
    var wishCount = S.getWishlist().length;
    ML.$$('[data-wishlist-count]').forEach(function (el) {
      el.textContent = wishCount > 99 ? '99+' : String(wishCount);
      el.hidden = wishCount === 0;
    });
  }

  function bumpCartBadge() {
    ML.$$('[data-cart-count]').forEach(function (el) {
      el.classList.remove('is-bump');
      void el.offsetWidth;
      el.classList.add('is-bump');
    });
  }
  ML.bumpCartBadge = bumpCartBadge;

  function syncWishlistUI() {
    ML.$$('[data-action="toggle-wish"]').forEach(function (btn) {
      var id = btn.getAttribute('data-id');
      var product = D.PRODUCT_MAP[id];
      if (!product) return;
      var on = S.isWishlisted(id);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      var use = btn.querySelector('use');
      if (use) use.setAttribute('href', on ? '#i-heart-fill' : '#i-heart');
      if (btn.hasAttribute('data-wish-large')) {
        var label = btn.querySelector('[data-wish-label]');
        if (label) label.textContent = on ? 'Đã lưu yêu thích' : 'Thêm vào yêu thích';
      } else {
        btn.setAttribute('aria-label', (on ? 'Bỏ yêu thích: ' : 'Thêm vào yêu thích: ') + product.name);
      }
    });
  }

  function removeWishlistCard(id) {
    var holder = document.getElementById('wishlist-content');
    var grid = document.getElementById('wishlist-grid');
    if (!holder || !grid) return;
    var card = grid.querySelector('[data-product-id="' + id + '"]');
    if (card) card.remove();
    if (!grid.querySelector('.product-card')) {
      holder.innerHTML = ML.wishlistEmptyMarkup();
      ML.initReveal(holder);
    }
  }

  /* ------------------------- Hành động (click) ---------------------------- */

  function quickAdd(id) {
    var res = S.addToCart(id, 1);
    toast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) bumpCartBadge();
  }

  function handleToggleWish(btn) {
    var id = btn.getAttribute('data-id');
    var name = btn.getAttribute('data-name') || (D.PRODUCT_MAP[id] ? D.PRODUCT_MAP[id].name : 'sản phẩm');
    var res = S.toggleWishlist(id);
    if (!res.ok) return;
    toast(res.added ? 'Đã lưu ' + name + ' vào yêu thích.' : 'Đã bỏ ' + name + ' khỏi yêu thích.', 'success');
    if (!res.added && currentRoute.name === 'wishlist') removeWishlistCard(id);
  }

  function copyText(text) {
    if (!text) return;
    function done(ok) {
      toast(ok ? 'Đã sao chép: ' + text : 'Không thể sao chép tự động. Bạn vui lòng chọn và sao chép: ' + text, ok ? 'success' : 'info');
    }
    function fallback() {
      var ok = false;
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        area.remove();
      } catch (error) { ok = false; }
      done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function focusContactForm() {
    var card = document.getElementById('contact-form-card');
    if (!card) return;
    card.scrollIntoView({ behavior: U.prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    var field = card.querySelector('input:not([type="hidden"]), textarea');
    if (field) field.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    if (!target.closest('.has-dropdown')) closeDropdown();
    if (target.closest('[data-mobile-close], [data-drawer-close]')) closeOverlays(true);

    var actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    var action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'open-cart':
        event.preventDefault();
        openOverlay('cart');
        break;
      case 'open-menu':
        event.preventDefault();
        openOverlay('menu');
        break;
      case 'open-search':
        event.preventDefault();
        openOverlay('search');
        break;
      case 'close-overlays':
        event.preventDefault();
        closeOverlays();
        break;
      case 'skip-main':
        event.preventDefault();
        if (mainEl) mainEl.focus();
        break;
      case 'toggle-dropdown': {
        var item = actionEl.closest('.has-dropdown');
        if (!item) break;
        var willOpen = !item.classList.contains('is-open');
        closeDropdown();
        if (willOpen) {
          item.classList.add('is-open');
          actionEl.setAttribute('aria-expanded', 'true');
        }
        break;
      }
      case 'quick-add':
        quickAdd(actionEl.getAttribute('data-id'));
        break;
      case 'toggle-wish':
        handleToggleWish(actionEl);
        break;
      case 'cart-qty-minus':
      case 'cart-qty-plus': {
        event.preventDefault();
        var id = actionEl.getAttribute('data-id');
        var line = S.getCart().filter(function (l) { return l.id === id; })[0];
        if (!line) break;
        var next = line.qty + (action === 'cart-qty-plus' ? 1 : -1);
        if (next < 1) break;
        var root = actionEl.closest('.cart-drawer') || actionEl.closest('#cart-page');
        var res = S.setQty(id, next);
        if (res && !res.ok && res.message) toast(res.message, 'info');
        if (root) {
          var fresh = root.querySelector('[data-action="' + action + '"][data-id="' + id + '"]:not([disabled])') ||
            root.querySelector('[data-qty-input][data-id="' + id + '"]');
          if (fresh) fresh.focus({ preventScroll: true });
        }
        break;
      }
      case 'remove-item': {
        var removeId = actionEl.getAttribute('data-id');
        var removed = S.removeFromCart(removeId);
        if (removed.ok) {
          toast(removed.message || 'Đã xóa sản phẩm khỏi giỏ hàng.', 'success');
          if (activeOverlay === 'cart') {
            var firstFocus = getFocusable(cartEl)[0];
            if (firstFocus) firstFocus.focus({ preventScroll: true });
          } else {
            var cartHead = document.querySelector('#cart-content .cart-items__head a, #cart-content .empty-state a, #checkout-page .empty-state a');
            if (cartHead) cartHead.focus({ preventScroll: true });
          }
        }
        break;
      }
      case 'remove-promo':
        S.removePromo();
        toast('Đã bỏ mã giảm giá.', 'info');
        break;
      case 'apply-promo': {
        var codeRes = S.applyPromo(actionEl.getAttribute('data-code') || '');
        toast(codeRes.message, codeRes.ok ? 'success' : 'error');
        break;
      }
      case 'search-term': {
        var term = actionEl.getAttribute('data-q') || '';
        searchInput.value = term;
        renderSearch(term);
        searchInput.focus({ preventScroll: true });
        break;
      }
      case 'copy-text':
        copyText(actionEl.getAttribute('data-copy') || '');
        break;
      case 'focus-contact-form':
        focusContactForm();
        break;
      default:
        break;
    }
  });

  /* --------------------------- Biểu mẫu (submit) -------------------------- */

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.getAttribute) return;
    var kind = form.getAttribute('data-form');

    if (kind === 'promo') {
      event.preventDefault();
      var input = form.querySelector('input[name="code"]');
      var res = S.applyPromo(input ? input.value : '');
      if (res.ok) {
        toast(res.message, 'success');
        if (activeOverlay === 'cart') {
          var focusable = getFocusable(cartEl)[0];
          if (focusable) focusable.focus({ preventScroll: true });
        }
      } else {
        toast(res.message, 'error');
        if (input) {
          input.setAttribute('aria-invalid', 'true');
          input.focus({ preventScroll: true });
        }
      }
    } else if (kind === 'contact') {
      /* Trang liên hệ tự xử lý và hiển thị lỗi tại từng trường. */
      event.preventDefault();
    }
  });

  /* ------------------------ Thay đổi giá trị ô nhập ----------------------- */

  function clearFieldError(el) {
    if (!el || !el.getAttribute || el.getAttribute('aria-invalid') !== 'true') return;
    el.removeAttribute('aria-invalid');
    var holder = el.closest ? (el.closest('.field') || el.closest('.check-line')) : null;
    var slot = holder ? holder.querySelector('[data-error-for]') : null;
    if (slot) slot.textContent = '';
  }

  document.addEventListener('input', function (event) {
    clearFieldError(event.target);
  });

  document.addEventListener('change', function (event) {
    var t = event.target;
    if (!t || !t.hasAttribute) return;
    clearFieldError(t);
    if (t.hasAttribute('data-qty-input')) {
      var id = t.getAttribute('data-id');
      var root = t.closest('.cart-drawer') || t.closest('#cart-page');
      var res = S.setQty(id, t.value);
      if (res && !res.ok && res.message) toast(res.message, 'info');
      if (root) {
        var fresh = root.querySelector('[data-qty-input][data-id="' + id + '"]');
        if (fresh) {
          fresh.focus({ preventScroll: true });
          if (fresh.select) fresh.select();
        }
      }
    }
  });

  /* ----------------------------- Bàn phím toàn cục ------------------------ */

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (activeOverlay) {
        event.preventDefault();
        closeOverlays();
        return;
      }
      closeDropdown();
      return;
    }

    if (activeOverlay) {
      if (event.key === 'Tab') {
        var overlay = overlayFor(activeOverlay);
        var focusables = getFocusable(overlay);
        if (!focusables.length) {
          event.preventDefault();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        var inside = overlay.contains(document.activeElement);
        if (event.shiftKey && (document.activeElement === first || !inside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }

    var key = event.key.toLowerCase();
    var tag = (event.target && event.target.tagName ? event.target.tagName : '').toLowerCase();
    var editable = tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable);
    if ((event.ctrlKey || event.metaKey) && key === 'k') {
      event.preventDefault();
      openOverlay('search');
    } else if (key === '/' && !editable && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      openOverlay('search');
    }
  });

  document.addEventListener('focusin', function (event) {
    if (event.target && event.target.closest && !event.target.closest('.has-dropdown')) closeDropdown();
  });

  if (searchInput) {
    searchInput.addEventListener('input', debouncedSearch);
  }
  if (searchForm) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var q = searchInput.value.trim();
      closeOverlays(true);
      var hash = '#/san-pham' + U.toQuery({ q: q });
      if (window.location.hash === hash) {
        if (typeof ML.rerender === 'function') ML.rerender(false);
      } else {
        window.location.hash = hash;
      }
    });
  }

  /* ------------------------------ Newsletter ------------------------------ */

  var newsletterForm = document.getElementById('newsletter-form');
  var newsletterHint = document.getElementById('newsletter-hint');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = newsletterForm.querySelector('input[name="email"]');
      var email = input ? input.value.trim() : '';
      if (!EMAIL_RE.test(email)) {
        if (input) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
        }
        if (newsletterHint) {
          newsletterHint.className = 'newsletter-form__hint is-error';
          newsletterHint.textContent = 'Email chưa đúng định dạng. Bạn kiểm tra lại giúp nhé.';
        }
        return;
      }
      if (input) input.removeAttribute('aria-invalid');
      var res = S.saveNewsletter(email);
      newsletterForm.reset();
      if (newsletterHint) {
        newsletterHint.className = 'newsletter-form__hint is-success';
        newsletterHint.textContent = res.existed
          ? 'Email này đã đăng ký trước đó rồi — cảm ơn bạn vẫn nhớ Mộc Lâm!'
          : 'Đã ghi nhận email của bạn (lưu trên trình duyệt này). Hẹn gặp bạn trong lá thư xanh tới!';
      }
    });
  }

  /* -------------------------------- Router -------------------------------- */

  function parseRoute() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    var qIndex = raw.indexOf('?');
    var pathPart = qIndex === -1 ? raw : raw.slice(0, qIndex);
    var queryPart = qIndex === -1 ? '' : raw.slice(qIndex + 1);
    var query = {};
    try {
      new URLSearchParams(queryPart).forEach(function (value, key) { query[key] = value; });
    } catch (error) { /* trình duyệt cũ: bỏ qua query */ }

    var segs = pathPart.split('/').filter(Boolean).map(function (seg) {
      try { return decodeURIComponent(seg); } catch (error) { return seg; }
    });

    var route = { name: 'notFound', params: {}, query: query };
    if (segs.length === 0) {
      route.name = 'home';
    } else if (segs[0] === 'san-pham') {
      if (segs.length === 1) route.name = 'catalog';
      else if (segs.length === 2) { route.name = 'product'; route.params.slug = segs[1]; }
    } else if (segs.length === 1 && segs[0] === 'gio-hang') {
      route.name = 'cart';
    } else if (segs.length === 1 && segs[0] === 'thanh-toan') {
      route.name = 'checkout';
    } else if (segs.length === 1 && segs[0] === 'dat-hang-thanh-cong') {
      route.name = 'orderSuccess';
    } else if (segs.length === 1 && segs[0] === 'gioi-thieu') {
      route.name = 'about';
    } else if (segs.length === 1 && segs[0] === 'lien-he') {
      route.name = 'contact';
    } else if (segs.length === 1 && segs[0] === 'yeu-thich') {
      route.name = 'wishlist';
    } else if (segs.length === 1 && segs[0] === 'cam-nang-cham-cay') {
      route.name = 'care';
    } else if (segs.length === 2 && segs[0] === 'chinh-sach') {
      route.name = 'policy';
      route.params.slug = segs[1];
    }
    return route;
  }

  function navKeyFor(route) {
    if (route.name === 'home') return 'home';
    if (route.name === 'catalog') {
      var dm = route.query['danh-muc'];
      return dm === 'bonsai' ? 'bonsai' : dm === 'sen-da' ? 'sen-da' : 'catalog';
    }
    if (route.name === 'product') return 'catalog';
    if (route.name === 'care') return 'care';
    if (route.name === 'about') return 'about';
    if (route.name === 'contact') return 'contact';
    return null;
  }

  function updateNav(route) {
    var key = navKeyFor(route);
    ML.$$('.main-nav .nav-link').forEach(function (link) {
      var active = !!key && link.getAttribute('data-nav') === key;
      link.classList.toggle('is-active', active);
      if (link.tagName === 'A') {
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    });
  }

  function renderRoute(route, options) {
    options = options || {};
    var renderer = ML.pages[route.name] || ML.pages.notFound;
    var page = renderer(route) || ML.pages.notFound(route);

    currentRoute = route;
    closeOverlays(true);
    closeDropdown();
    if (ML.disconnectReveal) ML.disconnectReveal();

    app.innerHTML = page.html;
    document.title = page.docTitle || (page.title ? page.title + ' — Mộc Lâm' : DEFAULT_TITLE);
    updateNav(route);

    if (options.scroll !== false) window.scrollTo(0, 0);
    ML.initReveal(app);
    if (typeof page.mount === 'function') page.mount(route);
    if (options.focusMain && mainEl && mainEl.focus) mainEl.focus({ preventScroll: true });
  }

  ML.rerender = function (scroll) {
    renderRoute(parseRoute(), { scroll: scroll !== false, focusMain: false });
  };

  window.addEventListener('hashchange', function () {
    renderRoute(parseRoute(), { focusMain: true });
  });

  /* ------------------------------ Đồng bộ store --------------------------- */

  S.subscribe(function () {
    syncBadges();
    syncWishlistUI();
    renderCartDrawer();
    if (ML.cartPage) ML.cartPage.refresh();
    if (ML.checkoutPage) ML.checkoutPage.refresh();
  });

  /* ------------------------- Header khi cuộn trang ------------------------ */

  function onScroll() {
    if (headerEl) headerEl.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* --------------------------------- Khởi động ---------------------------- */

  function init() {
    var yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    if (footerEl) footerEl.setAttribute('aria-label', 'Chân trang');

    if (!window.location.hash) {
      try { window.history.replaceState(null, '', '#/'); } catch (error) { /* bỏ qua */ }
    }

    syncBadges();
    syncWishlistUI();
    renderCartDrawer();
    renderRoute(parseRoute());
    onScroll();
  }

  init();
})();
