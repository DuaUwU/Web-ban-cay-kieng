/* ==========================================================================
   Mộc Lâm — Quản lý trạng thái (giỏ hàng, yêu thích, mã giảm giá, đơn hàng)
   Dữ liệu được lưu trong localStorage để giữ trải nghiệm khi tải lại trang.
   ========================================================================== */
(function (global) {
  'use strict';

  var D = global.MocLamData;
  var U = global.MocLamUtils;

  var KEYS = {
    cart: 'moclam_cart_v1',
    wishlist: 'moclam_wishlist_v1',
    promo: 'moclam_promo_v1',
    orders: 'moclam_orders_v1',
    messages: 'moclam_messages_v1',
    newsletter: 'moclam_newsletter_v1',
    recent: 'moclam_recent_v1'
  };

  function read(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Trình duyệt chặn localStorage (chế độ riêng tư) — vẫn hoạt động trong phiên. */
    }
  }

  function normalizeCart(items) {
    if (!Array.isArray(items)) return [];
    var merged = [];
    items.forEach(function (item) {
      if (!item || !D.PRODUCT_MAP[item.id]) return;
      var product = D.PRODUCT_MAP[item.id];
      var qty = Math.max(1, Math.min(parseInt(item.qty, 10) || 1, product.stock));
      var existing = merged.find(function (line) { return line.id === item.id; });
      if (existing) existing.qty = Math.min(existing.qty + qty, product.stock);
      else merged.push({ id: item.id, qty: qty });
    });
    return merged;
  }

  function normalizeWishlist(ids) {
    if (!Array.isArray(ids)) return [];
    return ids.filter(function (id) { return !!D.PRODUCT_MAP[id]; });
  }

  function normalizePromo(promo) {
    if (!promo || !promo.code) return null;
    var code = String(promo.code).toUpperCase();
    return D.SHOP.promoCodes[code] ? { code: code } : null;
  }

  var state = {
    cart: normalizeCart(read(KEYS.cart, [])),
    wishlist: normalizeWishlist(read(KEYS.wishlist, [])),
    promo: normalizePromo(read(KEYS.promo, null)),
    recent: normalizeWishlist(read(KEYS.recent, []))
  };

  var listeners = new Set();

  function emit() {
    listeners.forEach(function (listener) {
      try { listener(state); } catch (error) { /* không làm gián đoạn các listener khác */ }
    });
  }

  function persistCart() { write(KEYS.cart, state.cart); }
  function persistWishlist() { write(KEYS.wishlist, state.wishlist); }
  function persistPromo() { write(KEYS.promo, state.promo); }

  /* ------------------------------- Giỏ hàng ------------------------------- */

  function getCart() {
    return state.cart.map(function (line) {
      var product = D.PRODUCT_MAP[line.id];
      return {
        id: line.id,
        qty: line.qty,
        product: product,
        lineTotal: product.price * line.qty
      };
    });
  }

  function getCartCount() {
    return state.cart.reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function addToCart(id, qty) {
    var product = D.PRODUCT_MAP[id];
    if (!product) return { ok: false, message: 'Không tìm thấy sản phẩm.' };
    var amount = Math.max(1, parseInt(qty, 10) || 1);
    var line = state.cart.find(function (item) { return item.id === id; });
    var current = line ? line.qty : 0;
    if (current >= product.stock) {
      return { ok: false, message: 'Sản phẩm này hiện chỉ còn ' + product.stock + ' chậu trong kho.' };
    }
    var next = Math.min(current + amount, product.stock);
    if (line) line.qty = next;
    else state.cart.push({ id: id, qty: next });
    persistCart();
    emit();
    var capped = current + amount > product.stock;
    return {
      ok: true,
      capped: capped,
      qty: next,
      message: capped
        ? 'Đã thêm tối đa ' + product.stock + ' sản phẩm (số lượng hiện có).'
        : 'Đã thêm ' + product.name + ' vào giỏ hàng.'
    };
  }

  function setQty(id, qty) {
    var product = D.PRODUCT_MAP[id];
    if (!product) return { ok: false, message: 'Không tìm thấy sản phẩm.' };
    var line = state.cart.find(function (item) { return item.id === id; });
    if (!line) return { ok: false, message: 'Sản phẩm không có trong giỏ hàng.' };
    var amount = parseInt(qty, 10);
    if (isNaN(amount) || amount <= 0) return removeFromCart(id);
    if (amount > product.stock) {
      line.qty = product.stock;
      persistCart();
      emit();
      return { ok: false, message: 'Số lượng tối đa cho ' + product.name + ' là ' + product.stock + '.' };
    }
    line.qty = amount;
    persistCart();
    emit();
    return { ok: true };
  }

  function removeFromCart(id) {
    var product = D.PRODUCT_MAP[id];
    var before = state.cart.length;
    state.cart = state.cart.filter(function (item) { return item.id !== id; });
    if (state.cart.length === before) return { ok: false };
    persistCart();
    emit();
    return { ok: true, message: product ? 'Đã xoá ' + product.name + ' khỏi giỏ hàng.' : 'Đã xoá sản phẩm.' };
  }

  /* ---------------------------- Mã giảm giá ------------------------------- */

  function evaluatePromo(promo, subtotal) {
    if (!promo) return { valid: false, discount: 0, reason: '' };
    var rule = D.SHOP.promoCodes[promo.code];
    if (!rule) return { valid: false, discount: 0, reason: 'Mã giảm giá không hợp lệ.' };
    if (subtotal <= 0) return { valid: false, discount: 0, reason: 'Giỏ hàng đang trống.' };
    if (subtotal < rule.minSubtotal) {
      return {
        valid: false,
        discount: 0,
        reason: 'Đơn tối thiểu ' + U.formatPrice(rule.minSubtotal) + ' để dùng mã ' + rule.code + '.'
      };
    }
    var discount = rule.type === 'percent' ? (subtotal * rule.value) / 100 : rule.value;
    if (rule.maxDiscount) discount = Math.min(discount, rule.maxDiscount);
    discount = Math.min(discount, subtotal);
    return { valid: true, discount: Math.round(discount), reason: '', rule: rule };
  }

  function applyPromo(code) {
    var normalized = String(code || '').trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Vui lòng nhập mã giảm giá.' };
    var rule = D.SHOP.promoCodes[normalized];
    if (!rule) return { ok: false, message: 'Mã "' + normalized + '" không hợp lệ. Vui lòng kiểm tra lại.' };
    var subtotal = getTotals('standard').subtotal;
    if (subtotal < rule.minSubtotal) {
      return {
        ok: false,
        message: 'Mã ' + normalized + ' áp dụng cho đơn từ ' + U.formatPrice(rule.minSubtotal) + '.'
      };
    }
    state.promo = { code: normalized };
    persistPromo();
    emit();
    var result = getTotals('standard');
    return { ok: true, message: 'Đã áp dụng mã ' + normalized + ' — tiết kiệm ' + U.formatPrice(result.discount) + '.' };
  }

  function removePromo() {
    if (!state.promo) return;
    state.promo = null;
    persistPromo();
    emit();
  }

  /* ------------------------------ Tính tiền ------------------------------- */

  function getTotals(shippingMethod) {
    var method = shippingMethod === 'express' ? 'express' : 'standard';
    var details = getCart();
    var subtotal = details.reduce(function (sum, line) { return sum + line.lineTotal; }, 0);
    var itemCount = details.reduce(function (sum, line) { return sum + line.qty; }, 0);
    var promoResult = evaluatePromo(state.promo, subtotal);
    var discount = promoResult.valid ? promoResult.discount : 0;

    var shipping = 0;
    if (itemCount > 0) {
      if (method === 'express') shipping = D.SHOP.expressShippingFee;
      else shipping = subtotal >= D.SHOP.freeShippingThreshold ? 0 : D.SHOP.standardShippingFee;
    }
    var total = Math.max(0, subtotal - discount + shipping);
    var remainingForFreeShip = Math.max(0, D.SHOP.freeShippingThreshold - subtotal);

    return {
      items: details,
      itemCount: itemCount,
      subtotal: subtotal,
      discount: discount,
      shipping: shipping,
      total: total,
      shippingMethod: method,
      promo: state.promo,
      promoValid: !!(state.promo && promoResult.valid),
      promoReason: promoResult.reason,
      remainingForFreeShip: remainingForFreeShip,
      freeShipProgress: Math.min(100, Math.round((subtotal / D.SHOP.freeShippingThreshold) * 100)),
      freeStandardShipping: subtotal >= D.SHOP.freeShippingThreshold
    };
  }

  /* ----------------------------- Yêu thích -------------------------------- */

  function getWishlist() { return state.wishlist.slice(); }

  function isWishlisted(id) { return state.wishlist.indexOf(id) !== -1; }

  function toggleWishlist(id) {
    var product = D.PRODUCT_MAP[id];
    if (!product) return { ok: false };
    var index = state.wishlist.indexOf(id);
    var added;
    if (index === -1) {
      state.wishlist.push(id);
      added = true;
    } else {
      state.wishlist.splice(index, 1);
      added = false;
    }
    write(KEYS.wishlist, state.wishlist);
    emit();
    return {
      ok: true,
      added: added,
      message: added ? 'Đã lưu ' + product.name + ' vào yêu thích.' : 'Đã bỏ ' + product.name + ' khỏi yêu thích.'
    };
  }

  /* --------------------------- Đơn hàng & lưu trữ ------------------------- */

  function makeOrderCode() {
    var now = new Date();
    var datePart = String(now.getFullYear()).slice(-2) + ('0' + (now.getMonth() + 1)).slice(-2) + ('0' + now.getDate()).slice(-2);
    var randomPart = String(Math.floor(1000 + Math.random() * 9000));
    return 'ML' + datePart + '-' + randomPart;
  }

  function getOrders() { return read(KEYS.orders, []); }

  function createOrder(payload) {
    var totals = getTotals(payload.shippingMethod);
    if (!totals.items.length) return { ok: false, message: 'Giỏ hàng đang trống.' };

    var orders = getOrders();
    var code = makeOrderCode();
    var existingCodes = orders.map(function (order) { return order.code; });
    var guard = 0;
    while (existingCodes.indexOf(code) !== -1 && guard < 10) {
      code = makeOrderCode();
      guard += 1;
    }

    var now = new Date();
    var order = {
      code: code,
      createdAt: now.toISOString(),
      customer: payload.customer,
      note: payload.note || '',
      shippingMethod: totals.shippingMethod,
      paymentMethod: payload.paymentMethod,
      promoCode: totals.promoValid ? state.promo.code : null,
      items: totals.items.map(function (line) {
        return {
          id: line.product.id,
          name: line.product.name,
          price: line.product.price,
          qty: line.qty,
          lineTotal: line.lineTotal,
          image: line.product.slug
        };
      }),
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      status: 'Chờ xác nhận',
      paymentStatus: payload.paymentMethod === 'bank' ? 'Chờ chuyển khoản' : 'Thanh toán khi nhận hàng'
    };

    orders.unshift(order);
    write(KEYS.orders, orders.slice(0, 20));

    state.cart = [];
    state.promo = null;
    persistCart();
    persistPromo();
    emit();
    return { ok: true, order: order };
  }

  function getOrder(code) {
    return getOrders().find(function (order) { return order.code === code; }) || null;
  }

  function saveMessage(payload) {
    var messages = read(KEYS.messages, []);
    var now = new Date();
    var ref = 'LH' + String(now.getFullYear()).slice(-2) + ('0' + (now.getMonth() + 1)).slice(-2) + ('0' + now.getDate()).slice(-2) + '-' + Math.floor(100 + Math.random() * 900);
    messages.unshift(Object.assign({ ref: ref, createdAt: now.toISOString() }, payload));
    write(KEYS.messages, messages.slice(0, 30));
    return { ok: true, ref: ref };
  }

  function saveNewsletter(email) {
    var list = read(KEYS.newsletter, []);
    var normalized = String(email || '').trim().toLowerCase();
    if (list.indexOf(normalized) !== -1) return { ok: true, existed: true };
    list.push(normalized);
    write(KEYS.newsletter, list.slice(-100));
    return { ok: true, existed: false };
  }

  function addRecent(id) {
    if (!D.PRODUCT_MAP[id]) return;
    state.recent = [id].concat(state.recent.filter(function (item) { return item !== id; })).slice(0, 6);
    write(KEYS.recent, state.recent);
  }

  function getRecent(excludeId) {
    return state.recent
      .filter(function (id) { return id !== excludeId && D.PRODUCT_MAP[id]; })
      .map(function (id) { return D.PRODUCT_MAP[id]; });
  }

  global.MocLamStore = {
    subscribe: function (listener) {
      listeners.add(listener);
      return function () { listeners.delete(listener); };
    },
    getCart: getCart,
    getCartCount: getCartCount,
    addToCart: addToCart,
    setQty: setQty,
    removeFromCart: removeFromCart,
    getTotals: getTotals,
    applyPromo: applyPromo,
    removePromo: removePromo,
    getPromoCode: function () { return state.promo ? state.promo.code : null; },
    getWishlist: getWishlist,
    isWishlisted: isWishlisted,
    toggleWishlist: toggleWishlist,
    createOrder: createOrder,
    getOrders: getOrders,
    getOrder: getOrder,
    saveMessage: saveMessage,
    saveNewsletter: saveNewsletter,
    addRecent: addRecent,
    getRecent: getRecent
  };
})(window);
