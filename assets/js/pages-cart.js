/* ==========================================================================
   Mộc Lâm — Trang giỏ hàng & các khối tính tiền dùng chung
   ========================================================================== */
(function (ML) {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var S = window.MocLamStore;
  var pages = ML.pages = ML.pages || {};
  var esc = ML.esc;
  var icon = ML.icon;

  /** Bảng tổng tiền: tạm tính, giảm giá, phí giao hàng, tổng cộng. */
  function totalsRowsMarkup(totals) {
    var rows = '';
    rows += '<div class="summary-rows__row"><dt>Tạm tính <small>(' + totals.itemCount + ' sản phẩm)</small></dt><dd>' + U.formatPrice(totals.subtotal) + '</dd></div>';
    if (totals.discount > 0) {
      rows += '<div class="summary-rows__row summary-rows__row--discount"><dt>Giảm giá' +
        (totals.promo ? ' <span class="promo-inline">' + esc(totals.promo.code) + '</span>' : '') +
        '</dt><dd>−' + U.formatPrice(totals.discount) + '</dd></div>';
    }
    var shipLabel;
    var shipNote;
    if (totals.shippingMethod === 'express') {
      shipLabel = U.formatPrice(totals.shipping);
      shipNote = 'Hỏa tốc nội thành TP.HCM · 2 giờ';
    } else if (totals.shipping === 0) {
      shipLabel = 'Miễn phí';
      shipNote = 'Giao tiêu chuẩn 2–4 ngày làm việc';
    } else {
      shipLabel = U.formatPrice(totals.shipping);
      shipNote = 'Giao tiêu chuẩn 2–4 ngày làm việc';
    }
    rows += '<div class="summary-rows__row"><dt>Phí giao hàng <small>' + shipNote + '</small></dt><dd>' + shipLabel + '</dd></div>';
    rows += '<div class="summary-rows__row summary-rows__row--total"><dt>Tổng cộng</dt><dd>' + U.formatPrice(totals.total) + '</dd></div>';

    var warning = '';
    if (totals.promo && !totals.promoValid) {
      warning = '<p class="promo-warning" role="status">' + icon('info') + '<span>' + esc(totals.promoReason) + '</span></p>';
    }
    return '<dl class="summary-rows">' + rows + '</dl>' + warning;
  }
  ML.totalsRowsMarkup = totalsRowsMarkup;

  /* ------------------------------ Giỏ hàng -------------------------------- */

  function cartItemMarkup(line) {
    var p = line.product;
    var category = D.CATEGORY_MAP[p.category];
    var atMax = line.qty >= p.stock;
    return '' +
      '<li class="cart-item" data-cart-id="' + p.id + '">' +
        '<a class="cart-item__media" href="#/san-pham/' + p.slug + '" aria-label="Xem ' + esc(p.name) + '">' +
          '<img src="' + U.productImage(p.slug, 400) + '" width="400" height="500" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' +
        '</a>' +
        '<div class="cart-item__info">' +
          '<span class="cart-item__cat">' + esc(category.name) + '</span>' +
          '<h3 class="cart-item__name"><a href="#/san-pham/' + p.slug + '">' + esc(p.name) + '</a></h3>' +
          '<p class="cart-item__unit">' + U.formatPrice(p.price) +
            (p.compareAtPrice ? ' <s>' + U.formatPrice(p.compareAtPrice) + '</s>' : '') + ' <span>/ chậu</span></p>' +
          (atMax ? '<p class="cart-item__stock">' + icon('info') + ' Đã chọn tối đa ' + p.stock + ' chậu hiện có</p>' : '') +
          '<div class="cart-item__actions">' +
            ML.qtyControl(p.id, line.qty, p.stock, 'sm') +
            '<button class="link-btn link-btn--danger cart-item__remove" type="button" data-action="remove-item" data-id="' + p.id + '">' + icon('trash') + ' Xóa</button>' +
          '</div>' +
        '</div>' +
        '<div class="cart-item__total"><small>Thành tiền</small><strong>' + U.formatPrice(line.lineTotal) + '</strong></div>' +
      '</li>';
  }

  function cartContentMarkup() {
    var totals = S.getTotals('standard');
    if (!totals.items.length) {
      return ML.emptyCartMarkup('Giỏ hàng đang trống', 'Có vẻ bạn chưa chọn chậu cây nào. Hãy dạo một vòng khu vườn Mộc Lâm để tìm “người bạn xanh” hợp ý nhé.');
    }

    var listHtml = totals.items.map(cartItemMarkup).join('');
    var ctaLabel = totals.freeStandardShipping
      ? 'Tiến hành thanh toán ' + icon('arrow-right')
      : 'Tiến hành thanh toán ' + icon('arrow-right');

    return '' +
      '<div class="cart-layout">' +
        '<div class="cart-items">' +
          '<div class="cart-items__head">' +
            '<h2>' + totals.itemCount + ' sản phẩm trong giỏ</h2>' +
            '<a class="link-btn" href="#/san-pham">' + icon('chevron-left') + ' Tiếp tục chọn cây</a>' +
          '</div>' +
          '<ul class="cart-list" aria-label="Sản phẩm trong giỏ hàng">' + listHtml + '</ul>' +
          '<div class="cart-assurance">' +
            '<span>' + icon('shield') + ' Bảo hành cây khỏe 30 ngày</span>' +
            '<span>' + icon('truck') + ' Giao cẩn thận toàn quốc</span>' +
            '<span>' + icon('refresh') + ' Đổi mới trong 24 giờ nếu hư hỏng vận chuyển</span>' +
          '</div>' +
        '</div>' +
        '<aside class="summary-card summary-card--cart" aria-labelledby="cart-summary-title">' +
          '<div class="summary-card__head"><h2 id="cart-summary-title">Tóm tắt đơn hàng</h2></div>' +
          ML.freeShipMeter(totals) +
          '<div class="summary-card__promo"><h3 class="summary-card__subtitle">' + icon('gift') + ' Mã giảm giá</h3>' + ML.promoFormMarkup('cart-promo-code') + '</div>' +
          totalsRowsMarkup(totals) +
          '<a class="btn btn--primary btn--lg btn--block summary-card__submit" href="#/thanh-toan">' + ctaLabel + '</a>' +
          '<p class="summary-card__note">' + icon('lock') + ' Bản demo: giỏ hàng được lưu trong trình duyệt của bạn, không gửi dữ liệu thật đi đâu.</p>' +
        '</aside>' +
      '</div>';
  }

  ML.cartPage = {
    refresh: function () {
      var holder = document.getElementById('cart-content');
      if (!holder) return;
      holder.innerHTML = cartContentMarkup();
      ML.initReveal(holder);
    }
  };

  /* ------------------------------- Trang ---------------------------------- */

  pages.cart = function () {
    return {
      title: 'Giỏ hàng',
      html: '' +
        '<div id="cart-page">' +
          '<section class="page-head page-head--compact">' +
            '<div class="container">' +
              ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Giỏ hàng' }]) +
              '<span class="eyebrow reveal">' + icon('bag') + ' Giỏ hàng</span>' +
              '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Giỏ hàng <em>của bạn</em></h1>' +
              '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Xem lại những chậu cây bạn đã chọn, điều chỉnh số lượng và áp dụng mã giảm giá trước khi thanh toán.</p>' +
            '</div>' +
          '</section>' +
          '<section class="section section--flush-top">' +
            '<div class="container">' +
              '<div id="cart-content"></div>' +
              '<div class="cart-suggest" id="cart-suggest"></div>' +
            '</div>' +
          '</section>' +
        '</div>',
      mount: function () {
        ML.cartPage.refresh();

        var suggestEl = document.getElementById('cart-suggest');
        if (suggestEl) {
          var inCart = S.getCart().map(function (line) { return line.id; });
          var picks = D.PRODUCTS.filter(function (p) { return p.featured && inCart.indexOf(p.id) === -1; });
          if (picks.length < 4) {
            D.PRODUCTS.forEach(function (p) {
              if (picks.length < 4 && inCart.indexOf(p.id) === -1 && picks.indexOf(p) === -1) picks.push(p);
            });
          }
          picks = picks.slice(0, 4);
          if (picks.length) {
            suggestEl.innerHTML = '' +
              '<div class="section__head"><div><span class="eyebrow">Gợi ý thêm</span><h2>Có thể bạn cũng <em>thích</em></h2></div>' +
              '<p class="section__lead">Những chậu cây khác đang được yêu thích tại Mộc Lâm.</p></div>' +
              '<div class="product-grid">' + ML.productGrid(picks) + '</div>';
            ML.initReveal(suggestEl);
          }
        }
      }
    };
  };
})(window.ML);
