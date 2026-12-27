/* ==========================================================================
   Mộc Lâm — Trang chi tiết sản phẩm & Danh sách yêu thích
   ========================================================================== */
(function (ML) {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var S = window.MocLamStore;
  var pages = ML.pages = ML.pages || {};
  var esc = ML.esc;
  var icon = ML.icon;

  /* ------------------------------ Sản phẩm liên quan ---------------------- */

  function relatedFor(product) {
    var same = D.PRODUCTS.filter(function (p) { return p.category === product.category && p.id !== product.id; });
    same.sort(function (a, b) { return (Number(b.featured) - Number(a.featured)) || (b.sold - a.sold); });
    var out = same.slice(0, 4);
    if (out.length < 4) {
      D.PRODUCTS.filter(function (p) { return p.id !== product.id && p.featured && out.indexOf(p) === -1; })
        .sort(function (a, b) { return b.sold - a.sold; })
        .forEach(function (p) { if (out.length < 4) out.push(p); });
    }
    return out;
  }

  /* ============================ CHI TIẾT SẢN PHẨM ======================== */

  pages.product = function (route) {
    var product = D.PRODUCTS.filter(function (p) { return p.slug === route.params.slug; })[0];
    if (!product) return pages.notFound(route);

    var category = D.CATEGORY_MAP[product.category];
    var discount = U.discountPercent(product);
    var savings = product.compareAtPrice ? product.compareAtPrice - product.price : 0;
    var wished = S.isWishlisted(product.id);
    var isLowStock = product.stock <= 5;
    var categoryHref = '#/san-pham?danh-muc=' + category.slug;

    var galleryBadges = ML.badgeMarkup(product) + (discount ? '<span class="badge badge--sale">-' + discount + '%</span>' : '');

    var careItems = [
      { icon: 'sun', label: 'Ánh sáng', value: product.care.light },
      { icon: 'droplet', label: 'Nước tưới', value: product.care.water },
      { icon: 'sprout', label: 'Độ khó chăm', value: product.care.difficulty },
      { icon: 'ruler', label: 'Kích thước', value: product.care.size },
      { icon: 'pin', label: 'Vị trí đặt', value: product.care.position, wide: true }
    ];
    var careHtml = careItems.map(function (item) {
      return '' +
        '<div class="care-item' + (item.wide ? ' care-item--wide' : '') + '">' +
          '<span class="care-item__icon" aria-hidden="true">' + icon(item.icon) + '</span>' +
          '<div><small>' + esc(item.label) + '</small><strong>' + esc(item.value) + '</strong></div>' +
        '</div>';
    }).join('');

    var related = relatedFor(product);
    var recent = S.getRecent(product.id).slice(0, 4);

    var html = '' +
      '<div id="product-page" data-product-id="' + product.id + '">' +
        '<div class="product-top">' +
          '<div class="container">' +
            ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: category.name, href: categoryHref }, { label: product.name }]) +
            '<div class="product-detail">' +
              '<div class="product-gallery reveal">' +
                '<div class="product-gallery__main">' +
                  '<img src="' + U.productImage(product.slug, 800) + '" srcset="' + U.productImage(product.slug, 400) + ' 400w, ' + U.productImage(product.slug, 800) + ' 800w" sizes="(min-width: 1024px) 540px, 92vw" width="800" height="1000" alt="' + esc(product.name) + ' — ' + esc(category.name.toLowerCase()) + ' trong chậu gốm" fetchpriority="high" decoding="async">' +
                  '<div class="product-gallery__badges">' + galleryBadges + '</div>' +
                '</div>' +
                '<ul class="product-gallery__perks">' +
                  '<li><span aria-hidden="true">' + icon('truck') + '</span><div><strong>Giao cẩn thận toàn quốc</strong><small>Miễn phí tiêu chuẩn từ 499.000₫</small></div></li>' +
                  '<li><span aria-hidden="true">' + icon('shield') + '</span><div><strong>Bảo hành cây khỏe 30 ngày</strong><small>Đổi cây mới nếu suy yếu do vườn ươm</small></div></li>' +
                  '<li><span aria-hidden="true">' + icon('refresh') + '</span><div><strong>Đổi mới trong 24 giờ</strong><small>Nếu cây hư hỏng do vận chuyển</small></div></li>' +
                '</ul>' +
              '</div>' +

              '<div class="product-info reveal" style="--reveal-delay:90ms">' +
                '<div class="product-info__top">' +
                  '<a class="chip chip--soft" href="' + categoryHref + '">' + icon('leaf') + ' ' + esc(category.name) + '</a>' +
                  '<span class="product-info__stats">' +
                    '<span class="product-card__rating">' + icon('star-fill') + ' <strong>' + product.rating.toFixed(1) + '</strong></span>' +
                    '<span aria-hidden="true">·</span><span>Đã bán ' + product.sold + '</span>' +
                  '</span>' +
                '</div>' +
                '<h1 class="product-info__name">' + esc(product.name) + '</h1>' +
                '<p class="product-info__latin"><em>' + esc(product.latin) + '</em></p>' +
                '<p class="product-info__short">' + esc(product.shortDesc) + '</p>' +

                '<div class="product-info__price">' +
                  '<span class="price price--xl">' + U.formatPrice(product.price) + '</span>' +
                  (product.compareAtPrice
                    ? '<span class="price-old">' + U.formatPrice(product.compareAtPrice) + '</span><span class="discount">-' + discount + '%</span>'
                    : '') +
                '</div>' +
                (savings ? '<p class="product-info__save">' + icon('gift') + ' Tiết kiệm ' + U.formatPrice(savings) + ' so với giá gốc</p>' : '') +

                '<p class="product-info__highlight">' + icon('sprout') + '<span>' + esc(product.highlight) + '</span></p>' +

                '<div class="product-buy">' +
                  '<div class="product-buy__row">' +
                    '<div class="product-buy__qty">' +
                      '<span class="field__label" id="pdp-qty-label">Số lượng</span>' +
                      '<div class="qty" role="group" aria-labelledby="pdp-qty-label">' +
                        '<button class="qty__btn" type="button" data-action="pdp-minus" aria-label="Giảm số lượng"' + (product.stock <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
                        '<input class="qty__input" id="pdp-qty" type="number" inputmode="numeric" min="1" max="' + product.stock + '" value="1" aria-label="Số lượng sản phẩm">' +
                        '<button class="qty__btn" type="button" data-action="pdp-plus" aria-label="Tăng số lượng">' + icon('plus') + '</button>' +
                      '</div>' +
                    '</div>' +
                    '<p class="stock-note ' + (isLowStock ? 'stock-note--low' : 'stock-note--ok') + '"><span class="stock-note__dot" aria-hidden="true"></span>' +
                      (isLowStock ? 'Sắp hết — chỉ còn ' + product.stock + ' chậu' : 'Còn ' + product.stock + ' chậu sẵn có') +
                    '</p>' +
                  '</div>' +
                  '<div class="product-buy__actions">' +
                    '<button class="btn btn--primary btn--lg product-buy__add" type="button" data-action="pdp-add" data-id="' + product.id + '">' + icon('bag') + ' Thêm vào giỏ hàng</button>' +
                    '<button class="btn btn--ghost btn--lg product-wish' + (wished ? ' is-active' : '') + '" type="button" data-action="toggle-wish" data-id="' + product.id + '" data-wish-large aria-pressed="' + wished + '">' +
                      icon(wished ? 'heart-fill' : 'heart') + ' <span data-wish-label>' + (wished ? 'Đã lưu yêu thích' : 'Thêm vào yêu thích') + '</span>' +
                    '</button>' +
                  '</div>' +
                  '<div class="product-buy__perks">' +
                    '<span>' + icon('truck') + ' Miễn phí giao tiêu chuẩn từ 499.000₫</span>' +
                    '<span>' + icon('shield') + ' Cam kết 30 ngày cây khỏe</span>' +
                  '</div>' +
                '</div>' +

                '<dl class="product-meta">' +
                  '<div><dt>Danh mục</dt><dd><a href="' + categoryHref + '">' + esc(category.name) + '</a></dd></div>' +
                  '<div><dt>Kích thước</dt><dd>' + esc(product.care.size) + '</dd></div>' +
                  '<div><dt>Vị trí đặt</dt><dd>' + esc(product.care.position) + '</dd></div>' +
                  '<div><dt>Độ khó chăm</dt><dd>' + esc(product.care.difficulty) + '</dd></div>' +
                '</dl>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<section class="product-extra" aria-label="Thông tin chi tiết sản phẩm">' +
          '<div class="container">' +
            '<div class="pdp-tabs" role="tablist" aria-label="Thông tin sản phẩm" id="pdp-tabs">' +
              '<button class="tab is-active" type="button" role="tab" id="pdp-tab-desc" aria-selected="true" aria-controls="pdp-panel-desc" tabindex="0" data-pdp-tab="desc">Mô tả</button>' +
              '<button class="tab" type="button" role="tab" id="pdp-tab-care" aria-selected="false" aria-controls="pdp-panel-care" tabindex="-1" data-pdp-tab="care">Cách chăm sóc</button>' +
              '<button class="tab" type="button" role="tab" id="pdp-tab-policy" aria-selected="false" aria-controls="pdp-panel-policy" tabindex="-1" data-pdp-tab="policy">Giao hàng &amp; bảo hành</button>' +
            '</div>' +
            '<div class="pdp-panels">' +
              '<section class="pdp-panel" id="pdp-panel-desc" role="tabpanel" aria-labelledby="pdp-tab-desc" data-pdp-panel="desc">' +
                '<h2>Về chậu <em>' + esc(product.name) + '</em></h2>' +
                '<p>' + esc(product.description) + '</p>' +
                '<ul class="pdp-list">' +
                  '<li>' + icon('check') + '<span>' + esc(product.highlight) + '</span></li>' +
                  '<li>' + icon('check') + '<span>Vị trí lý tưởng: ' + esc(product.care.position) + '</span></li>' +
                  '<li>' + icon('check') + '<span>Kích thước: ' + esc(product.care.size) + '</span></li>' +
                '</ul>' +
              '</section>' +
              '<section class="pdp-panel" id="pdp-panel-care" role="tabpanel" aria-labelledby="pdp-tab-care" data-pdp-panel="care" hidden>' +
                '<h2>Chăm sóc <em>' + esc(product.name) + '</em> thế nào?</h2>' +
                '<div class="care-grid">' + careHtml + '</div>' +
                '<p class="pdp-panel__note">' + icon('info') + '<span>Mỗi chậu cây đều được gửi kèm cẩm nang chăm sóc riêng. Bạn cũng có thể đọc thêm các bài viết trong <a href="#/cam-nang-cham-cay">Cẩm nang chăm cây</a> của Mộc Lâm.</span></p>' +
              '</section>' +
              '<section class="pdp-panel" id="pdp-panel-policy" role="tabpanel" aria-labelledby="pdp-tab-policy" data-pdp-panel="policy" hidden>' +
                '<h2>Giao hàng &amp; bảo hành</h2>' +
                '<ul class="pdp-list pdp-list--policy">' +
                  '<li>' + icon('truck') + '<span><strong>Giao hàng tiêu chuẩn:</strong> phí 35.000₫, miễn phí cho đơn từ 499.000₫; thời gian 2–4 ngày làm việc.</span></li>' +
                  '<li>' + icon('clock') + '<span><strong>Giao hỏa tốc nội thành TP. Hồ Chí Minh:</strong> phí 65.000₫, nhận hàng trong 2 giờ (08:00 – 20:00).</span></li>' +
                  '<li>' + icon('shield') + '<span><strong>Bảo hành cây khỏe 30 ngày:</strong> đổi cây mới hoặc hoàn tiền nếu cây suy yếu do vườn ươm.</span></li>' +
                  '<li>' + icon('refresh') + '<span><strong>Đổi mới trong 24 giờ:</strong> nếu cây gãy cành nặng hoặc hư hỏng do vận chuyển, hãy chụp ảnh gửi Mộc Lâm ngay khi nhận hàng.</span></li>' +
                  '<li>' + icon('gift') + '<span><strong>Đóng gói cẩn thận:</strong> cố định bầu đất, bọc giữ ẩm cho rễ, chèn chống sốc và kèm cẩm nang chăm sóc riêng.</span></li>' +
                '</ul>' +
                '<p class="pdp-panel__note">' + icon('info') + '<span>Xem đầy đủ tại <a href="#/chinh-sach/giao-hang">Chính sách giao hàng</a> và <a href="#/chinh-sach/doi-tra">Chính sách đổi trả &amp; bảo hành 30 ngày</a>.</span></p>' +
              '</section>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="section related" aria-labelledby="related-title">' +
          '<div class="container">' +
            '<div class="section__head"><div><span class="eyebrow">Cùng khu vườn</span><h2 id="related-title">Sản phẩm <em>liên quan</em></h2></div>' +
              '<p class="section__lead">Những chậu cây cùng phong cách hoặc cùng hợp với không gian đặt ' + esc(product.name) + '.</p></div>' +
            '<div class="product-grid">' + ML.productGrid(related) + '</div>' +
          '</div>' +
        '</section>' +

        (recent.length
          ? '<section class="section section--cream recent" aria-labelledby="recent-title">' +
              '<div class="container">' +
                '<div class="section__head"><div><span class="eyebrow">Bạn vừa xem</span><h2 id="recent-title">Có thể bạn <em>còn nhớ</em></h2></div></div>' +
                '<div class="product-grid">' + ML.productGrid(recent) + '</div>' +
              '</div>' +
            '</section>'
          : '') +
      '</div>';

    return {
      title: product.name + ' — ' + category.name,
      html: html,
      mount: function () {
        var page = document.getElementById('product-page');
        if (!page) return;
        S.addRecent(product.id);

        var qtyInput = document.getElementById('pdp-qty');
        var minusBtn = page.querySelector('[data-action="pdp-minus"]');
        var plusBtn = page.querySelector('[data-action="pdp-plus"]');

        function syncQtyButtons() {
          var value = parseInt(qtyInput.value, 10) || 1;
          if (minusBtn) minusBtn.disabled = value <= 1;
          if (plusBtn) plusBtn.disabled = value >= product.stock;
        }

        function readQty(showToast) {
          var value = parseInt(qtyInput.value, 10);
          if (isNaN(value) || value < 1) value = 1;
          if (value > product.stock) {
            value = product.stock;
            if (showToast) ML.toast('Sản phẩm này hiện chỉ còn ' + product.stock + ' chậu trong kho.', 'info');
          }
          qtyInput.value = value;
          syncQtyButtons();
          return value;
        }

        page.addEventListener('click', function (event) {
          var btn = event.target.closest('[data-action]');
          if (!btn || !page.contains(btn)) return;
          var action = btn.getAttribute('data-action');
          if (action === 'pdp-minus' || action === 'pdp-plus') {
            var next = (parseInt(qtyInput.value, 10) || 1) + (action === 'pdp-plus' ? 1 : -1);
            if (next > product.stock) {
              next = product.stock;
              ML.toast('Sản phẩm này hiện chỉ còn ' + product.stock + ' chậu trong kho.', 'info');
            }
            qtyInput.value = Math.max(1, next);
            syncQtyButtons();
          } else if (action === 'pdp-add') {
            var qty = readQty(true);
            var res = S.addToCart(product.id, qty);
            ML.toast(res.message, res.ok ? 'success' : 'error');
            if (res.ok) {
              qtyInput.value = 1;
              syncQtyButtons();
              if (ML.openCartDrawer) ML.openCartDrawer();
            }
          }
        });

        qtyInput.addEventListener('change', function () { readQty(true); });
        qtyInput.addEventListener('focus', function () { qtyInput.select(); });
        syncQtyButtons();

        var tabsEl = document.getElementById('pdp-tabs');
        if (tabsEl) {
          ML.bindTabs(tabsEl, '[data-pdp-tab]', 'data-pdp-tab', function (name) {
            ML.$$('[data-pdp-panel]', page).forEach(function (panel) {
              panel.hidden = panel.getAttribute('data-pdp-panel') !== name;
            });
          });
        }
      }
    };
  };

  /* ============================ DANH SÁCH YÊU THÍCH ====================== */

  ML.wishlistEmptyMarkup = function () {
    return '' +
      '<div class="empty-state empty-state--wishlist reveal">' +
        '<span class="empty-state__icon" aria-hidden="true">' + icon('heart') + '</span>' +
        '<h2>Chưa có chậu cây nào trong danh sách yêu thích</h2>' +
        '<p>Hãy bấm vào trái tim trên những chậu cây bạn thích — chúng sẽ được giữ lại đây để bạn quay lại ngắm bất cứ lúc nào.</p>' +
        '<div class="empty-state__actions">' +
          '<a class="btn btn--primary btn--lg" href="#/san-pham">Khám phá cây kiểng ' + icon('arrow-right') + '</a>' +
          '<a class="btn btn--ghost btn--lg" href="#/san-pham?danh-muc=bonsai">Xem bonsai</a>' +
        '</div>' +
      '</div>';
  };

  pages.wishlist = function () {
    var items = S.getWishlist().map(function (id) { return D.PRODUCT_MAP[id]; }).filter(Boolean);
    var content = items.length
      ? '<div class="product-grid" id="wishlist-grid">' + ML.productGrid(items) + '</div>'
      : ML.wishlistEmptyMarkup();

    return {
      title: 'Danh sách yêu thích',
      html: '' +
        '<section class="page-head">' +
          '<div class="container">' +
            ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Yêu thích' }]) +
            '<span class="eyebrow reveal">' + icon('heart') + ' Đã lưu</span>' +
            '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Danh sách <em>yêu thích</em> của bạn</h1>' +
            '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Những chậu cây bạn đã thả tim sẽ được giữ lại đây. Khi sẵn sàng, chỉ cần thêm vào giỏ hàng là chúng về nhà cùng bạn.</p>' +
          '</div>' +
        '</section>' +
        '<section class="section section--flush-top">' +
          '<div class="container" id="wishlist-content">' + content + '</div>' +
        '</section>'
    };
  };
})(window.ML);
