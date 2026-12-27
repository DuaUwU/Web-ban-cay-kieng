/* ==========================================================================
   Mộc Lâm — Tiện ích dùng chung
   ========================================================================== */
(function (global) {
  'use strict';

  var priceFormatter = new Intl.NumberFormat('vi-VN');

  function formatPrice(value) {
    return priceFormatter.format(Math.round(Number(value) || 0)) + '₫';
  }

  function formatNumber(value) {
    return priceFormatter.format(Number(value) || 0);
  }

  /** Chuẩn hóa chuỗi tiếng Việt để tìm kiếm không dấu, không phân biệt hoa thường. */
  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function icon(name, className) {
    return (
      '<svg class="icon ' + (className || '') + '" aria-hidden="true" focusable="false">' +
      '<use href="#i-' + name + '"></use></svg>'
    );
  }

  function discountPercent(product) {
    if (!product || !product.compareAtPrice || product.compareAtPrice <= product.price) return 0;
    return Math.round((1 - product.price / product.compareAtPrice) * 100);
  }

  function productImage(slug, size) {
    return 'assets/images/products/' + slug + '-' + (size || 800) + '.webp';
  }

  function categoryImage(slug, size) {
    return 'assets/images/categories/' + slug + '-' + (size || 960) + '.webp';
  }

  function starsMarkup(rating) {
    var rounded = Math.round(Number(rating) || 0);
    var out = '<span class="stars" role="img" aria-label="Đánh giá ' + rating + ' trên 5 sao">';
    for (var i = 1; i <= 5; i++) {
      out += icon(i <= rounded ? 'star-fill' : 'star', i <= rounded ? 'star star--on' : 'star');
    }
    return out + '</span>';
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  /** Cộng thêm số ngày làm việc (bỏ Chủ nhật) để dự kiến ngày giao. */
  function addBusinessDays(date, days) {
    var result = new Date(date.getTime());
    var added = 0;
    while (added < days) {
      result.setDate(result.getDate() + 1);
      if (result.getDay() !== 0) added += 1;
    }
    return result;
  }

  function formatDateVN(date) {
    return pad(date.getDate()) + '/' + pad(date.getMonth() + 1) + '/' + date.getFullYear();
  }

  function deliveryWindow(shippingMethod, fromDate) {
    var start = fromDate ? new Date(fromDate) : new Date();
    if (shippingMethod === 'express') {
      var expressDate = new Date(start.getTime());
      return 'trong vòng 2 giờ (08:00 – 20:00)';
    }
    var d1 = addBusinessDays(start, 2);
    var d2 = addBusinessDays(start, 4);
    return 'dự kiến ' + formatDateVN(d1) + ' – ' + formatDateVN(d2);
  }

  function toQuery(params) {
    var search = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      var value = params[key];
      if (value !== undefined && value !== null && value !== '') search.set(key, value);
    });
    var str = search.toString();
    return str ? '?' + str : '';
  }

  function prefersReducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  global.MocLamUtils = {
    formatPrice: formatPrice,
    formatNumber: formatNumber,
    normalizeText: normalizeText,
    escapeHtml: escapeHtml,
    icon: icon,
    discountPercent: discountPercent,
    productImage: productImage,
    categoryImage: categoryImage,
    starsMarkup: starsMarkup,
    debounce: debounce,
    addBusinessDays: addBusinessDays,
    formatDateVN: formatDateVN,
    deliveryWindow: deliveryWindow,
    toQuery: toQuery,
    prefersReducedMotion: prefersReducedMotion
  };
})(window);
