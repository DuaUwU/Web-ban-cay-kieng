/* ==========================================================================
   Mộc Lâm — UI dùng chung: helper, thẻ sản phẩm, danh mục, hiệu ứng reveal
   ========================================================================== */
(function (ML) {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var S = window.MocLamStore;

  var BADGE_TONES = {
    'Bán chạy': 'hot',
    'Ưu đãi': 'sale',
    'Mới': 'new',
    'Cao cấp': 'premium',
    'Combo tiết kiệm': 'combo'
  };

  function esc(value) { return U.escapeHtml(value); }
  function icon(name, cls) { return U.icon(name, cls); }
  function catOf(product) { return D.CATEGORY_MAP[product.category]; }
  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function badgeMarkup(product) {
    if (!product.badge) return '';
    var tone = BADGE_TONES[product.badge] || 'new';
    return '<span class="badge badge--' + tone + '">' + esc(product.badge) + '</span>';
  }

  /* ------------------------- Hiệu ứng xuất hiện ------------------------- */

  var revealObserver = null;

  function initReveal(root) {
    var scope = root || document;
    var elements = $$('.reveal:not(.is-visible)', scope);
    if (!elements.length) return;
    if (!('IntersectionObserver' in window) || U.prefersReducedMotion()) {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -36px 0px' });
    }
    elements.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------ Breadcrumb ---------------------------- */

  function breadcrumb(items) {
    return '<nav class="breadcrumb" aria-label="Đường dẫn">' + items.map(function (item, index) {
      var sep = index > 0 ? '<span class="breadcrumb__sep" aria-hidden="true">' + icon('chevron-right') + '</span>' : '';
      var node = item.href
        ? '<a href="' + item.href + '">' + esc(item.label) + '</a>'
        : '<span aria-current="page">' + esc(item.label) + '</span>';
      return sep + node;
    }).join('') + '</nav>';
  }

  /* ------------------------------ Sản phẩm ------------------------------ */

  function productCard(product, index, opts) {
    opts = opts || {};
    var category = catOf(product);
    var wished = S.isWishlisted(product.id);
    var discount = U.discountPercent(product);
    var delay = Math.min(index || 0, 7) * 55;
    var sizes = opts.sizes || '(min-width: 1100px) 280px, (min-width: 700px) 33vw, 50vw';

    return '' +
      '<article class="product-card reveal" style="--reveal-delay:' + delay + 'ms" data-product-id="' + product.id + '">' +
        '<div class="product-card__media">' +
          '<a class="product-card__link" href="#/san-pham/' + product.slug + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + U.productImage(product.slug, 400) + '" srcset="' + U.productImage(product.slug, 400) + ' 400w, ' + U.productImage(product.slug, 800) + ' 800w" sizes="' + sizes + '" width="400" height="500" alt="' + esc(product.name) + ' — ' + esc(category.name.toLowerCase()) + '" loading="lazy" decoding="async">' +
          '</a>' +
          badgeMarkup(product) +
          '<button class="icon-btn product-card__wish' + (wished ? ' is-active' : '') + '" type="button" data-action="toggle-wish" data-id="' + product.id + '" data-name="' + esc(product.name) + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Bỏ yêu thích: ' : 'Thêm vào yêu thích: ') + esc(product.name) + '">' +
            icon(wished ? 'heart-fill' : 'heart') +
          '</button>' +
          '<button class="product-card__quick" type="button" data-action="quick-add" data-id="' + product.id + '" aria-label="Thêm nhanh ' + esc(product.name) + ' vào giỏ hàng" title="Thêm nhanh vào giỏ">' +
            icon('plus') +
          '</button>' +
        '</div>' +
        '<div class="product-card__body">' +
          '<div class="product-card__meta">' +
            '<span class="product-card__cat">' + esc(category.name) + '</span>' +
            '<span class="product-card__rating">' + icon('star-fill') + '<span>' + product.rating.toFixed(1) + '</span></span>' +
          '</div>' +
          '<h3 class="product-card__title"><a href="#/san-pham/' + product.slug + '">' + esc(product.name) + '</a></h3>' +
          '<p class="product-card__desc">' + esc(product.shortDesc) + '</p>' +
          '<div class="product-card__price">' +
            '<span class="price">' + U.formatPrice(product.price) + '</span>' +
            (product.compareAtPrice ? '<span class="price-old">' + U.formatPrice(product.compareAtPrice) + '</span><span class="discount">-' + discount + '%</span>' : '') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function productGrid(products, opts) {
    return products.map(function (product, index) { return productCard(product, index, opts); }).join('');
  }

  function categoryCard(category, index) {
    var count = D.PRODUCTS.filter(function (p) { return p.category === category.slug; }).length;
    return '' +
      '<a class="category-card reveal" style="--reveal-delay:' + (index * 70) + 'ms" href="#/san-pham?danh-muc=' + category.slug + '">' +
        '<img src="' + U.categoryImage(category.slug, 480) + '" srcset="' + U.categoryImage(category.slug, 480) + ' 480w, ' + U.categoryImage(category.slug, 960) + ' 960w" sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 72vw" width="480" height="600" alt="' + esc(category.name) + ' — ' + esc(category.tagline) + '" loading="lazy" decoding="async">' +
        '<span class="category-card__shade" aria-hidden="true"></span>' +
        '<span class="category-card__body">' +
          '<span class="category-card__count">' + count + ' sản phẩm</span>' +
          '<span class="category-card__name">' + esc(category.name) + '</span>' +
          '<span class="category-card__tagline">' + esc(category.tagline) + '</span>' +
          '<span class="category-card__arrow" aria-hidden="true">' + icon('arrow-up-right') + '</span>' +
        '</span>' +
      '</a>';
  }

  function journalCard(guide, index) {
    return '' +
      '<article class="journal-card reveal" style="--reveal-delay:' + (index * 80) + 'ms">' +
        '<a class="journal-card__media" href="#/cam-nang-cham-cay?bai=' + guide.slug + '" tabindex="-1" aria-hidden="true">' +
          '<img src="' + guide.image + '-480.webp" srcset="' + guide.image + '-480.webp 480w, ' + guide.image + '-800.webp 800w" sizes="(min-width: 960px) 380px, 100vw" width="480" height="320" alt="' + esc(guide.imageAlt) + '" loading="lazy" decoding="async">' +
        '</a>' +
        '<div class="journal-card__body">' +
          '<div class="journal-card__meta"><span class="chip chip--soft">' + esc(guide.tag) + '</span><span>' + esc(guide.readTime) + '</span></div>' +
          '<h3><a href="#/cam-nang-cham-cay?bai=' + guide.slug + '">' + esc(guide.title) + '</a></h3>' +
          '<p>' + esc(guide.excerpt) + '</p>' +
          '<a class="link-arrow" href="#/cam-nang-cham-cay?bai=' + guide.slug + '">Đọc bài viết ' + icon('arrow-right') + '</a>' +
        '</div>' +
      '</article>';
  }

  /* --------------------------- Giỏ hàng dùng chung ---------------------- */

  function freeShipMeter(totals, compact) {
    var remaining = totals.remainingForFreeShip;
    var text = remaining > 0
      ? 'Thêm <strong>' + U.formatPrice(remaining) + '</strong> để được <strong>miễn phí giao hàng tiêu chuẩn</strong>'
      : icon('check-circle') + ' Đơn hàng đã được <strong>miễn phí giao hàng tiêu chuẩn</strong>';
    return '' +
      '<div class="ship-meter' + (compact ? ' ship-meter--compact' : '') + '">' +
        '<p class="ship-meter__text">' + text + '</p>' +
        '<div class="ship-meter__bar" role="progressbar" aria-label="Tiến trình miễn phí giao hàng" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + totals.freeShipProgress + '">' +
          '<span style="width:' + totals.freeShipProgress + '%"></span>' +
        '</div>' +
      '</div>';
  }

  function qtyControl(id, qty, stock, size) {
    var name = esc(D.PRODUCT_MAP[id].name);
    return '' +
      '<div class="qty ' + (size === 'sm' ? 'qty--sm' : '') + '" role="group" aria-label="Số lượng ' + name + '">' +
        '<button class="qty__btn" type="button" data-action="cart-qty-minus" data-id="' + id + '" aria-label="Giảm số lượng ' + name + '"' + (qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
        '<input class="qty__input" type="number" inputmode="numeric" min="1" max="' + stock + '" value="' + qty + '" data-qty-input data-id="' + id + '" aria-label="Số lượng ' + name + '">' +
        '<button class="qty__btn" type="button" data-action="cart-qty-plus" data-id="' + id + '" aria-label="Tăng số lượng ' + name + '"' + (qty >= stock ? ' disabled' : '') + '>' + icon('plus') + '</button>' +
      '</div>';
  }

  function promoFormMarkup(inputId) {
    var applied = S.getPromoCode();
    if (applied) {
      return '' +
        '<div class="promo-applied">' +
          '<span class="promo-tag">' + icon('gift') + ' ' + esc(applied) + '</span>' +
          '<button class="link-btn link-btn--danger" type="button" data-action="remove-promo">Bỏ mã</button>' +
        '</div>';
    }
    return '' +
      '<form class="promo-form" data-form="promo" novalidate>' +
        '<label class="sr-only" for="' + inputId + '">Mã giảm giá</label>' +
        '<div class="promo-form__row">' +
          '<input id="' + inputId + '" name="code" type="text" placeholder="Nhập mã giảm giá" autocomplete="off" maxlength="24">' +
          '<button class="btn btn--dark btn--sm" type="submit">Áp dụng</button>' +
        '</div>' +
      '</form>' +
      '<div class="promo-chips"><span>Thử mã:</span>' +
        '<button type="button" class="promo-chip" data-action="apply-promo" data-code="MOCLAM10">MOCLAM10</button>' +
        '<button type="button" class="promo-chip" data-action="apply-promo" data-code="LAXANH50">LAXANH50</button>' +
      '</div>';
  }

  function emptyCartMarkup(title, text) {
    return '' +
      '<div class="empty-state empty-state--cart reveal">' +
        '<span class="empty-state__icon" aria-hidden="true">' + icon('bag') + '</span>' +
        '<h2>' + esc(title) + '</h2>' +
        '<p>' + esc(text) + '</p>' +
        '<div class="empty-state__actions">' +
          '<a class="btn btn--primary btn--lg" href="#/san-pham">Khám phá cây kiểng ' + icon('arrow-right') + '</a>' +
          '<a class="btn btn--ghost btn--lg" href="#/san-pham?danh-muc=sen-da">Xem sen đá</a>' +
        '</div>' +
      '</div>';
  }

  ML.esc = esc;
  ML.icon = icon;
  ML.catOf = catOf;
  ML.$ = $;
  ML.$$ = $$;
  ML.badgeMarkup = badgeMarkup;
  ML.initReveal = initReveal;
  ML.breadcrumb = breadcrumb;
  ML.productCard = productCard;
  ML.productGrid = productGrid;
  ML.categoryCard = categoryCard;
  ML.journalCard = journalCard;
  ML.freeShipMeter = freeShipMeter;
  ML.qtyControl = qtyControl;
  ML.promoFormMarkup = promoFormMarkup;
  ML.emptyCartMarkup = emptyCartMarkup;
})(window.ML = window.ML || {});
