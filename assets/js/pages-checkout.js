/* ==========================================================================
   Mộc Lâm — Trang thanh toán & Trang xác nhận đặt hàng thành công
   ========================================================================== */
(function (ML) {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var S = window.MocLamStore;
  var SHOP = D.SHOP;
  var pages = ML.pages = ML.pages || {};
  var esc = ML.esc;
  var icon = ML.icon;

  var EXPRESS_CITY = 'TP. Hồ Chí Minh';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^(0|\+84)\d{9}$/;

  function cleanPhone(value) { return String(value || '').replace(/[\s.\-()]/g, ''); }

  /* ================================ THANH TOÁN =========================== */

  var checkoutState = { shippingMethod: 'standard', paymentMethod: 'cod' };
  var orderSubmitting = false;

  function shippingOption(value, iconName, title, desc, priceAttr) {
    var checked = checkoutState.shippingMethod === value;
    return '' +
      '<label class="option-card' + (checked ? ' is-checked' : '') + '">' +
        '<input type="radio" name="shippingMethod" value="' + value + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="option-card__radio" aria-hidden="true"></span>' +
        '<span class="option-card__icon" aria-hidden="true">' + icon(iconName) + '</span>' +
        '<span class="option-card__body"><strong>' + esc(title) + '</strong><small>' + esc(desc) + '</small></span>' +
        '<span class="option-card__price"' + priceAttr + '></span>' +
      '</label>';
  }

  function paymentOption(value, iconName, title, desc) {
    var checked = checkoutState.paymentMethod === value;
    return '' +
      '<label class="option-card' + (checked ? ' is-checked' : '') + '">' +
        '<input type="radio" name="paymentMethod" value="' + value + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="option-card__radio" aria-hidden="true"></span>' +
        '<span class="option-card__icon" aria-hidden="true">' + icon(iconName) + '</span>' +
        '<span class="option-card__body"><strong>' + esc(title) + '</strong><small>' + esc(desc) + '</small></span>' +
      '</label>';
  }

  function checkoutSummaryMarkup() {
    var totals = S.getTotals(checkoutState.shippingMethod);
    var itemsHtml = totals.items.map(function (line) {
      var p = line.product;
      return '' +
        '<li class="summary-item">' +
          '<span class="summary-item__media">' +
            '<img src="' + U.productImage(p.slug, 400) + '" width="400" height="500" alt="" loading="lazy" decoding="async">' +
            '<span class="summary-item__qty" aria-hidden="true">' + line.qty + '</span>' +
          '</span>' +
          '<span class="summary-item__info"><strong>' + esc(p.name) + '</strong><small>' + line.qty + ' × ' + U.formatPrice(p.price) + '</small></span>' +
          '<span class="summary-item__total">' + U.formatPrice(line.lineTotal) + '</span>' +
        '</li>';
    }).join('');

    return '' +
      '<div class="summary-card__head"><h2>Đơn hàng của bạn</h2><a class="link-btn" href="#/gio-hang">' + icon('edit') + ' Sửa giỏ hàng</a></div>' +
      '<ul class="summary-items" aria-label="Sản phẩm trong đơn hàng">' + itemsHtml + '</ul>' +
      ML.freeShipMeter(totals, true) +
      '<div class="summary-card__promo"><h3 class="summary-card__subtitle">' + icon('gift') + ' Mã giảm giá</h3>' + ML.promoFormMarkup('checkout-promo-code') + '</div>' +
      ML.totalsRowsMarkup(totals) +
      '<button class="btn btn--primary btn--lg btn--block summary-card__submit" type="submit" form="checkout-form">' + icon('check-circle') + ' Đặt hàng · ' + U.formatPrice(totals.total) + '</button>' +
      '<p class="summary-card__note">' + icon('lock') + ' Bản demo: đơn hàng được lưu trên trình duyệt của bạn, không gửi dữ liệu thật đi đâu.</p>';
  }

  function updateShipPriceLabels() {
    var standard = S.getTotals('standard');
    var standardLabel = standard.shipping === 0 ? 'Miễn phí' : U.formatPrice(standard.shipping);
    var expressLabel = U.formatPrice(S.getTotals('express').shipping);
    ML.$$('[data-ship-price="standard"]').forEach(function (el) { el.textContent = standardLabel; });
    ML.$$('[data-ship-price="express"]').forEach(function (el) { el.textContent = expressLabel; });
  }

  function updateShippingHint() {
    var hint = document.getElementById('shipping-hint');
    if (!hint) return;
    var totals = S.getTotals(checkoutState.shippingMethod);
    if (checkoutState.shippingMethod === 'express') {
      hint.innerHTML = icon('clock') + ' <span>Giao hỏa tốc trong 2 giờ (08:00 – 20:00), chỉ áp dụng nội thành TP. Hồ Chí Minh.</span>';
    } else if (totals.freeStandardShipping) {
      hint.innerHTML = icon('check-circle') + ' <span>Đơn của bạn được <strong>miễn phí giao hàng tiêu chuẩn</strong>.</span>';
    } else {
      hint.innerHTML = icon('truck') + ' <span>Thêm <strong>' + U.formatPrice(totals.remainingForFreeShip) + '</strong> để được miễn phí giao hàng tiêu chuẩn.</span>';
    }
  }

  function syncOptionCards() {
    ML.$$('#checkout-page .option-card').forEach(function (card) {
      var input = card.querySelector('input');
      card.classList.toggle('is-checked', !!(input && input.checked));
    });
  }

  function toggleBankPreview() {
    var preview = document.getElementById('bank-preview');
    if (preview) preview.hidden = checkoutState.paymentMethod !== 'bank';
  }

  /** Cập nhật phần tóm tắt khi giỏ hàng / mã giảm giá thay đổi (không xóa dữ liệu đã nhập). */
  function refreshCheckout() {
    if (orderSubmitting) return;
    var pageEl = document.getElementById('checkout-page');
    if (!pageEl) return;
    var totals = S.getTotals(checkoutState.shippingMethod);
    if (!totals.items.length) {
      if (ML.rerender) ML.rerender(false);
      return;
    }
    var summary = document.getElementById('checkout-summary');
    if (summary) summary.innerHTML = checkoutSummaryMarkup();
    updateShipPriceLabels();
    updateShippingHint();
  }

  ML.checkoutPage = { refresh: refreshCheckout };

  function checkoutEmptyPage(title, text) {
    return '' +
      '<div id="checkout-page">' +
        '<section class="page-head page-head--compact"><div class="container">' +
          ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Thanh toán' }]) +
          '<span class="eyebrow reveal">' + icon('credit-card') + ' Thanh toán</span>' +
          '<h1 class="page-head__title reveal">Hoàn tất <em>đặt hàng</em></h1>' +
        '</div></section>' +
        '<section class="section section--flush-top"><div class="container">' + ML.emptyCartMarkup(title, text) + '</div></section>' +
      '</div>';
  }

  function validateCheckout(form) {
    var errors = {};
    var values = {
      fullName: form.elements.fullName.value.trim(),
      phone: cleanPhone(form.elements.phone.value),
      email: form.elements.email.value.trim(),
      city: form.elements.city.value,
      ward: form.elements.ward.value.trim(),
      address: form.elements.address.value.trim()
    };
    if (values.fullName.length < 2) errors.fullName = 'Vui lòng nhập họ và tên người nhận.';
    if (!PHONE_RE.test(values.phone)) errors.phone = 'Số điện thoại chưa đúng định dạng (VD: 0912 345 678).';
    if (values.email && !EMAIL_RE.test(values.email)) errors.email = 'Email chưa đúng định dạng.';
    if (!values.city) errors.city = 'Vui lòng chọn tỉnh / thành phố.';
    if (values.ward.length < 2) errors.ward = 'Vui lòng nhập phường / xã nơi nhận hàng.';
    if (values.address.length < 5) errors.address = 'Vui lòng nhập địa chỉ cụ thể (số nhà, tên đường…).';
    if (!form.elements.terms.checked) errors.terms = 'Vui lòng đồng ý với chính sách giao hàng & bảo mật để tiếp tục.';
    return { errors: errors, values: values };
  }

  pages.checkout = function () {
    checkoutState = { shippingMethod: 'standard', paymentMethod: 'cod' };
    var totals = S.getTotals('standard');
    if (!totals.items.length) {
      return {
        title: 'Thanh toán',
        html: checkoutEmptyPage('Chưa có gì để thanh toán', 'Giỏ hàng của bạn đang trống. Hãy chọn vài chậu cây ưng ý trước khi tiến hành đặt hàng nhé.')
      };
    }

    var cityOptions = '<option value="">Chọn tỉnh / thành phố</option>' + D.CITIES.map(function (city) {
      return '<option value="' + esc(city) + '">' + esc(city) + '</option>';
    }).join('');

    var html = '' +
      '<div id="checkout-page">' +
        '<section class="page-head page-head--compact">' +
          '<div class="container">' +
            ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Giỏ hàng', href: '#/gio-hang' }, { label: 'Thanh toán' }]) +
            '<span class="eyebrow reveal">' + icon('credit-card') + ' Thanh toán</span>' +
            '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Hoàn tất <em>đặt hàng</em></h1>' +
            '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Chỉ còn một bước nữa thôi. Điền thông tin nhận hàng để Mộc Lâm chuẩn bị gói ghém những chậu cây của bạn thật cẩn thận.</p>' +
          '</div>' +
        '</section>' +

        '<section class="section section--flush-top">' +
          '<div class="container checkout-layout">' +
            '<form class="checkout-main" id="checkout-form" novalidate autocomplete="on">' +

              '<section class="form-card">' +
                '<div class="form-card__head"><span class="form-step">1</span><div><h2>Thông tin người nhận</h2><p>Mộc Lâm sẽ liên hệ trước khi giao để bạn sắp xếp thời gian nhận cây.</p></div></div>' +
                '<div class="form-grid">' +
                  '<label class="field" for="co-fullName"><span class="field__label">Họ và tên <em>*</em></span>' +
                    '<input id="co-fullName" name="fullName" type="text" autocomplete="name" placeholder="VD: Nguyễn Minh Anh" maxlength="80" required>' +
                    '<span class="field__error" data-error-for="fullName"></span></label>' +
                  '<label class="field" for="co-phone"><span class="field__label">Số điện thoại <em>*</em></span>' +
                    '<input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0912 345 678" maxlength="20" required>' +
                    '<span class="field__error" data-error-for="phone"></span></label>' +
                  '<label class="field" for="co-city"><span class="field__label">Tỉnh / Thành phố <em>*</em></span>' +
                    '<select id="co-city" name="city" autocomplete="address-level1" required>' + cityOptions + '</select>' +
                    '<span class="field__error" data-error-for="city"></span></label>' +
                  '<label class="field" for="co-ward"><span class="field__label">Phường / Xã <em>*</em></span>' +
                    '<input id="co-ward" name="ward" type="text" autocomplete="address-level3" placeholder="VD: Phường Thảo Điền" maxlength="80" required>' +
                    '<span class="field__error" data-error-for="ward"></span></label>' +
                  '<label class="field field--full" for="co-address"><span class="field__label">Địa chỉ cụ thể <em>*</em></span>' +
                    '<input id="co-address" name="address" type="text" autocomplete="address-line1" placeholder="Số nhà, tên đường, tòa nhà, căn hộ…" maxlength="160" required>' +
                    '<span class="field__error" data-error-for="address"></span></label>' +
                  '<label class="field field--full" for="co-email"><span class="field__label">Email <small>(không bắt buộc — để nhận mã đơn &amp; cẩm nang chăm cây)</small></span>' +
                    '<input id="co-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="ban@email.com" maxlength="120">' +
                    '<span class="field__error" data-error-for="email"></span></label>' +
                '</div>' +
              '</section>' +

              '<section class="form-card">' +
                '<div class="form-card__head"><span class="form-step">2</span><div><h2>Phương thức giao hàng</h2><p>Chọn cách nhận cây phù hợp với bạn. Miễn phí tiêu chuẩn cho đơn từ ' + U.formatPrice(SHOP.freeShippingThreshold) + '.</p></div></div>' +
                '<div class="option-list" role="radiogroup" aria-label="Phương thức giao hàng">' +
                  shippingOption('standard', 'truck', 'Giao hàng tiêu chuẩn', 'Toàn quốc · 2–4 ngày làm việc · Miễn phí cho đơn từ ' + U.formatPrice(SHOP.freeShippingThreshold), ' data-ship-price="standard"') +
                  shippingOption('express', 'clock', 'Giao hỏa tốc nội thành TP. Hồ Chí Minh', 'Nhận hàng trong 2 giờ (08:00 – 20:00) · Chỉ áp dụng TP. Hồ Chí Minh', ' data-ship-price="express"') +
                '</div>' +
                '<p class="form-hint" id="shipping-hint" role="status" aria-live="polite"></p>' +
              '</section>' +

              '<section class="form-card">' +
                '<div class="form-card__head"><span class="form-step">3</span><div><h2>Phương thức thanh toán</h2><p>Bạn có thể thanh toán khi nhận hàng hoặc chuyển khoản ngân hàng.</p></div></div>' +
                '<div class="option-list" role="radiogroup" aria-label="Phương thức thanh toán">' +
                  paymentOption('cod', 'cash', 'Thanh toán khi nhận hàng (COD)', 'Được mở kiểm tra cây trước khi thanh toán cho nhân viên giao hàng.') +
                  paymentOption('bank', 'bank', 'Chuyển khoản ngân hàng', 'Thông tin tài khoản và nội dung chuyển khoản hiện ngay sau khi đặt hàng.') +
                '</div>' +
                '<div class="bank-preview" id="bank-preview" hidden>' +
                  '<h3>' + icon('bank') + ' Thông tin chuyển khoản</h3>' +
                  '<ul>' +
                    '<li><span>Ngân hàng</span><strong>' + esc(SHOP.bank.name) + '</strong></li>' +
                    '<li><span>Chủ tài khoản</span><strong>' + esc(SHOP.bank.accountName) + '</strong></li>' +
                    '<li><span>Số tài khoản</span><strong>' + esc(SHOP.bank.accountNumber) + '</strong></li>' +
                    '<li><span>Nội dung chuyển khoản</span><strong>Mã đơn hàng (hiện sau khi đặt)</strong></li>' +
                  '</ul>' +
                  '<p>' + icon('info') + ' Đơn hàng được xác nhận sau khi Mộc Lâm nhận được thanh toán. Bản demo chỉ mô phỏng quy trình, không phát sinh giao dịch thật.</p>' +
                '</div>' +
              '</section>' +

              '<section class="form-card">' +
                '<div class="form-card__head"><span class="form-step">4</span><div><h2>Ghi chú &amp; quà tặng</h2><p>Để lại lời nhắn nếu bạn muốn gói quà, chọn chậu khác hoặc hẹn giờ giao.</p></div></div>' +
                '<label class="field field--full" for="co-note"><span class="field__label">Ghi chú cho Mộc Lâm <small>(không bắt buộc)</small></span>' +
                  '<textarea id="co-note" name="note" rows="3" maxlength="300" placeholder="VD: Giao trong giờ hành chính, gói kèm thiệp chúc mừng, ưu tiên chậu màu trắng…"></textarea>' +
                  '<span class="field__error" data-error-for="note"></span></label>' +
                '<div class="check-line">' +
                  '<label class="check-line__label" for="co-terms">' +
                    '<input id="co-terms" name="terms" type="checkbox" required>' +
                    '<span>Tôi đồng ý với <a href="#/chinh-sach/giao-hang">Chính sách giao hàng</a> và <a href="#/chinh-sach/bao-mat">Chính sách bảo mật</a> của Mộc Lâm.</span>' +
                  '</label>' +
                  '<p class="field__error" data-error-for="terms"></p>' +
                '</div>' +
                '<p class="form-error" id="checkout-error" role="alert" hidden></p>' +
              '</section>' +
            '</form>' +

            '<aside class="checkout-aside" aria-label="Tóm tắt đơn hàng">' +
              '<div class="summary-card summary-card--sticky" id="checkout-summary">' + checkoutSummaryMarkup() + '</div>' +
            '</aside>' +
          '</div>' +
        '</section>' +
      '</div>';

    return {
      title: 'Thanh toán',
      html: html,
      mount: function () {
        var pageEl = document.getElementById('checkout-page');
        var form = document.getElementById('checkout-form');
        if (!pageEl || !form) return;

        updateShipPriceLabels();
        updateShippingHint();
        syncOptionCards();

        pageEl.addEventListener('change', function (event) {
          var t = event.target;
          if (t.name === 'shippingMethod') {
            checkoutState.shippingMethod = t.value === 'express' ? 'express' : 'standard';
            if (checkoutState.shippingMethod === 'express' && form.elements.city.value && form.elements.city.value !== EXPRESS_CITY) {
              checkoutState.shippingMethod = 'standard';
              var std = form.querySelector('input[name="shippingMethod"][value="standard"]');
              if (std) std.checked = true;
              ML.toast('Giao hỏa tốc chỉ áp dụng nội thành TP. Hồ Chí Minh. Đã chọn giao hàng tiêu chuẩn.', 'info');
            }
            syncOptionCards();
            refreshCheckout();
          } else if (t.name === 'paymentMethod') {
            checkoutState.paymentMethod = t.value === 'bank' ? 'bank' : 'cod';
            syncOptionCards();
            toggleBankPreview();
          } else if (t.name === 'city') {
            if (checkoutState.shippingMethod === 'express' && t.value && t.value !== EXPRESS_CITY) {
              checkoutState.shippingMethod = 'standard';
              var stdRadio = form.querySelector('input[name="shippingMethod"][value="standard"]');
              if (stdRadio) stdRadio.checked = true;
              syncOptionCards();
              refreshCheckout();
              ML.toast('Đã chuyển sang giao hàng tiêu chuẩn vì hỏa tốc chỉ áp dụng nội thành TP. Hồ Chí Minh.', 'info');
            }
          }
        });

        form.addEventListener('submit', function (event) {
          event.preventDefault();
          var errorBox = document.getElementById('checkout-error');
          var result = validateCheckout(form);

          if (checkoutState.shippingMethod === 'express' && result.values.city && result.values.city !== EXPRESS_CITY) {
            result.errors.city = 'Giao hỏa tốc chỉ áp dụng nội thành TP. Hồ Chí Minh. Vui lòng chọn giao tiêu chuẩn hoặc đổi tỉnh / thành phố.';
          }

          var errorKeys = Object.keys(result.errors);
          if (errorKeys.length) {
            if (errorBox) {
              errorBox.hidden = false;
              errorBox.textContent = 'Vui lòng kiểm tra lại ' + errorKeys.length + ' thông tin được đánh dấu bên dưới.';
            }
            ML.setFormErrors(form, result.errors);
            return;
          }
          if (errorBox) errorBox.hidden = true;
          ML.clearFormErrors(form);

          orderSubmitting = true;
          var res = S.createOrder({
            customer: result.values,
            note: form.elements.note.value.trim(),
            shippingMethod: checkoutState.shippingMethod,
            paymentMethod: checkoutState.paymentMethod
          });
          orderSubmitting = false;

          if (!res.ok) {
            ML.toast(res.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.', 'error');
            refreshCheckout();
            return;
          }
          window.location.hash = '#/dat-hang-thanh-cong?ma=' + encodeURIComponent(res.order.code);
        });
      }
    };
  };

  /* ========================== ĐẶT HÀNG THÀNH CÔNG ======================== */

  function orderNotFoundPage() {
    return '' +
      '<section class="page-head page-head--compact"><div class="container">' +
        ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Xác nhận đơn hàng' }]) +
        '<span class="eyebrow reveal">' + icon('info') + ' Xác nhận đơn hàng</span>' +
        '<h1 class="page-head__title reveal">Không tìm thấy <em>đơn hàng này</em></h1>' +
        '<p class="page-head__lead reveal">Có thể bạn đã mở liên kết từ thiết bị hoặc trình duyệt khác. Ở bản demo, đơn hàng được lưu trong bộ nhớ cục bộ của chính trình duyệt đã đặt hàng.</p>' +
      '</div></section>' +
      '<section class="section section--flush-top"><div class="container">' +
        '<div class="empty-state empty-state--order reveal">' +
          '<span class="empty-state__icon" aria-hidden="true">' + icon('search') + '</span>' +
          '<h2>Đơn hàng không tồn tại trên thiết bị này</h2>' +
          '<p>Nếu bạn vừa đặt hàng thành công, hãy kiểm tra lại đường dẫn có đầy đủ mã đơn (ví dụ: #/dat-hang-thanh-cong?ma=ML261227-1234).</p>' +
          '<div class="empty-state__actions">' +
            '<a class="btn btn--primary btn--lg" href="#/san-pham">Tiếp tục mua sắm ' + icon('arrow-right') + '</a>' +
            '<a class="btn btn--ghost btn--lg" href="#/lien-he">Liên hệ Mộc Lâm</a>' +
          '</div>' +
        '</div>' +
      '</div></section>';
  }

  function formatDateTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var hours = String(d.getHours()).padStart(2, '0');
    var minutes = String(d.getMinutes()).padStart(2, '0');
    return hours + ':' + minutes + ' · ' + U.formatDateVN(d);
  }

  pages.orderSuccess = function (route) {
    var code = route.query.ma ? String(route.query.ma).toUpperCase() : '';
    var order = code ? S.getOrder(code) : null;
    if (!order) {
      return {
        title: 'Không tìm thấy đơn hàng',
        html: orderNotFoundPage()
      };
    }

    var customer = order.customer || {};
    var isExpress = order.shippingMethod === 'express';
    var isBank = order.paymentMethod === 'bank';
    var shippingLabel = isExpress ? 'Giao hỏa tốc nội thành TP. Hồ Chí Minh' : 'Giao hàng tiêu chuẩn';
    var eta = U.deliveryWindow(order.shippingMethod, order.createdAt);
    var fullAddress = [customer.address, customer.ward, customer.city].filter(Boolean).join(', ');
    var paymentLabel = isBank ? 'Chuyển khoản ngân hàng' : 'Thanh toán khi nhận hàng (COD)';

    var itemsHtml = order.items.map(function (item) {
      var p = D.PRODUCT_MAP[item.id];
      var slug = item.image || (p ? p.slug : '');
      return '' +
        '<li class="summary-item">' +
          '<span class="summary-item__media">' +
            (slug ? '<img src="' + U.productImage(slug, 400) + '" width="400" height="500" alt="" loading="lazy" decoding="async">' : '') +
            '<span class="summary-item__qty" aria-hidden="true">' + item.qty + '</span>' +
          '</span>' +
          '<span class="summary-item__info">' +
            (p ? '<a href="#/san-pham/' + p.slug + '"><strong>' + esc(item.name) + '</strong></a>' : '<strong>' + esc(item.name) + '</strong>') +
            '<small>' + item.qty + ' × ' + U.formatPrice(item.price) + '</small>' +
          '</span>' +
          '<span class="summary-item__total">' + U.formatPrice(item.lineTotal) + '</span>' +
        '</li>';
    }).join('');

    var summaryRows = '' +
      '<div class="summary-rows__row"><dt>Tạm tính <small>(' + order.items.reduce(function (sum, i) { return sum + i.qty; }, 0) + ' sản phẩm)</small></dt><dd>' + U.formatPrice(order.subtotal) + '</dd></div>' +
      (order.discount > 0 ? '<div class="summary-rows__row summary-rows__row--discount"><dt>Giảm giá' + (order.promoCode ? ' <span class="promo-inline">' + esc(order.promoCode) + '</span>' : '') + '</dt><dd>−' + U.formatPrice(order.discount) + '</dd></div>' : '') +
      '<div class="summary-rows__row"><dt>Phí giao hàng <small>' + (isExpress ? 'Hỏa tốc · 2 giờ' : 'Giao tiêu chuẩn') + '</small></dt><dd>' + (order.shipping === 0 ? 'Miễn phí' : U.formatPrice(order.shipping)) + '</dd></div>' +
      '<div class="summary-rows__row summary-rows__row--total"><dt>Tổng cộng</dt><dd>' + U.formatPrice(order.total) + '</dd></div>';

    var paymentBlock = isBank
      ? '<div class="bank-card reveal">' +
          '<div class="bank-card__head"><span class="bank-card__icon" aria-hidden="true">' + icon('bank') + '</span><div><h2>Thông tin chuyển khoản</h2><p>Vui lòng chuyển <strong>' + U.formatPrice(order.total) + '</strong> đến tài khoản dưới đây. Nội dung chuyển khoản ghi rõ mã đơn <strong>' + esc(order.code) + '</strong>.</p></div></div>' +
          '<dl class="bank-card__rows">' +
            '<div><dt>Ngân hàng</dt><dd>' + esc(SHOP.bank.name) + '</dd></div>' +
            '<div><dt>Chủ tài khoản</dt><dd>' + esc(SHOP.bank.accountName) + '</dd></div>' +
            '<div><dt>Số tài khoản</dt><dd><strong>' + esc(SHOP.bank.accountNumber) + '</strong><button class="copy-btn" type="button" data-action="copy-text" data-copy="' + esc(SHOP.bank.accountNumber) + '" aria-label="Sao chép số tài khoản">' + icon('copy') + '</button></dd></div>' +
            '<div><dt>Nội dung chuyển khoản</dt><dd><strong>' + esc(order.code) + '</strong><button class="copy-btn" type="button" data-action="copy-text" data-copy="' + esc(order.code) + '" aria-label="Sao chép nội dung chuyển khoản">' + icon('copy') + '</button></dd></div>' +
          '</dl>' +
          '<p class="bank-card__note">' + icon('info') + ' Bản demo không kết nối ngân hàng — đây chỉ là thông tin minh hoạ quy trình chuyển khoản.</p>' +
        '</div>'
      : '<div class="cod-note reveal">' +
          '<span class="cod-note__icon" aria-hidden="true">' + icon('cash') + '</span>' +
          '<div><strong>Thanh toán khi nhận hàng: ' + U.formatPrice(order.total) + '</strong>' +
          '<p>Bạn được mở kiểm tra tình trạng cây trước khi thanh toán cho nhân viên giao hàng. Nếu cây gãy cành nặng hoặc không đúng sản phẩm, hãy chụp ảnh và gửi Mộc Lâm trong vòng 24 giờ để được đổi mới.</p></div>' +
        '</div>';

    var html = '' +
      '<section class="order-success">' +
        '<div class="container order-success__layout">' +
          '<div class="order-success__main">' +
            '<div class="success-banner reveal">' +
              '<span class="success-banner__icon" aria-hidden="true">' + icon('check-circle') + '</span>' +
              '<div>' +
                '<span class="eyebrow">' + icon('sprout') + ' Đơn hàng đã được ghi nhận</span>' +
                '<h1>Cảm ơn ' + esc(customer.fullName || 'bạn') + '! <em>Chậu cây của bạn sắp lên đường.</em></h1>' +
                '<p>Mã đơn hàng <strong>' + esc(order.code) + '</strong> · Đặt lúc ' + esc(formatDateTime(order.createdAt)) + '</p>' +
              '</div>' +
            '</div>' +

            '<div class="info-card reveal">' +
              '<h2>Thông tin giao hàng</h2>' +
              '<dl class="info-list">' +
                '<div><dt>Người nhận</dt><dd>' + esc(customer.fullName || '') + ' · ' + esc(customer.phone || '') + (customer.email ? ' · ' + esc(customer.email) : '') + '</dd></div>' +
                '<div><dt>Địa chỉ</dt><dd>' + esc(fullAddress) + '</dd></div>' +
                '<div><dt>Phương thức giao</dt><dd>' + esc(shippingLabel) + ' <small>(' + esc(eta) + ')</small></dd></div>' +
                '<div><dt>Thanh toán</dt><dd>' + esc(paymentLabel) + ' <span class="status-pill status-pill--soft">' + esc(order.paymentStatus) + '</span></dd></div>' +
                (order.note ? '<div><dt>Ghi chú</dt><dd>' + esc(order.note) + '</dd></div>' : '') +
              '</dl>' +
            '</div>' +

            paymentBlock +

            '<div class="order-success__actions reveal">' +
              '<a class="btn btn--primary btn--lg" href="#/san-pham">Tiếp tục mua sắm ' + icon('arrow-right') + '</a>' +
              '<a class="btn btn--ghost btn--lg" href="#/cam-nang-cham-cay">Đọc cẩm nang chăm cây</a>' +
              '<a class="btn btn--ghost btn--lg" href="#/">Về trang chủ</a>' +
            '</div>' +
          '</div>' +

          '<aside class="order-success__aside" aria-label="Chi tiết đơn hàng">' +
            '<div class="summary-card">' +
              '<div class="summary-card__head"><h2>Đơn hàng của bạn</h2><span class="status-pill">' + esc(order.status) + '</span></div>' +
              '<ul class="summary-items" aria-label="Sản phẩm đã đặt">' + itemsHtml + '</ul>' +
              '<dl class="summary-rows">' + summaryRows + '</dl>' +
              '<p class="summary-card__note">' + icon('info') + ' Bản demo: đơn hàng chỉ được lưu trong trình duyệt này, không gửi đến Mộc Lâm và không phát sinh giao dịch thật.</p>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</section>';

    return {
      title: 'Đặt hàng thành công',
      html: html
    };
  };
})(window.ML);
