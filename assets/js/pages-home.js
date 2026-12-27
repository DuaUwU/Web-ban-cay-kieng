/* ==========================================================================
   Mộc Lâm — Các trang nội dung: Trang chủ, Giới thiệu, Liên hệ, Cẩm nang,
   Chính sách, 404 + vài helper dùng chung cho các trang khác.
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

  /* ------------------------------ Helper chung ---------------------------- */

  /** Gắn hành vi cho nhóm tab (role="tab") có hỗ trợ bàn phím ← → Home End. */
  ML.bindTabs = function (root, selector, attr, onSelect) {
    if (!root) return;
    var tabs = ML.$$(selector, root);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab.getAttribute(attr));
    }
    root.addEventListener('click', function (event) {
      var tab = event.target.closest(selector);
      if (tab && root.contains(tab)) select(tab, false);
    });
    root.addEventListener('keydown', function (event) {
      if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].indexOf(event.key) === -1) return;
      var current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      var next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else next = (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[next], true);
    });
  };

  /** Hiển thị lỗi cho các trường trong form (errors: { tênTrường: thôngĐiệp }). */
  ML.clearFormErrors = function (form) {
    ML.$$('[aria-invalid="true"]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    ML.$$('[data-error-for]', form).forEach(function (el) { el.textContent = ''; });
  };

  ML.setFormErrors = function (form, errors) {
    ML.clearFormErrors(form);
    var first = null;
    Object.keys(errors).forEach(function (name) {
      var field = form.elements[name];
      var el = field ? (field.tagName ? field : field[0]) : null;
      var slot = form.querySelector('[data-error-for="' + name + '"]');
      if (slot) slot.textContent = errors[name];
      if (el) {
        el.setAttribute('aria-invalid', 'true');
        if (!first) first = el;
      }
    });
    if (first && first.focus) first.focus();
    return first;
  };

  /** Dải kêu gọi hành động (CTA) ở cuối trang. */
  function ctaBand(options) {
    options = options || {};
    return '' +
      '<section class="cta-band" aria-labelledby="cta-band-title">' +
        '<div class="container">' +
          '<div class="cta-band__inner reveal">' +
            '<div class="cta-band__text">' +
              '<span class="eyebrow eyebrow--light">' + esc(options.eyebrow || 'Bắt đầu khu vườn của bạn') + '</span>' +
              '<h2 id="cta-band-title">' + (options.title || 'Bạn đang tìm một chậu cây <em>hợp với mình?</em>') + '</h2>' +
              '<p>' + esc(options.text || 'Nhắn Mộc Lâm vài dòng về ánh sáng, không gian và thói quen chăm cây — chúng tôi sẽ chọn giúp bạn “người bạn xanh” phù hợp nhất.') + '</p>' +
            '</div>' +
            '<div class="cta-band__actions">' +
              '<a class="btn btn--gold btn--lg" href="#/lien-he">' + esc(options.primaryLabel || 'Nhận tư vấn chọn cây') + ' ' + icon('arrow-right') + '</a>' +
              '<a class="btn btn--light-outline btn--lg" href="tel:02873006868">' + icon('phone') + ' 028 7300 6868</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }
  ML.ctaBand = ctaBand;

  /* ================================ TRANG CHỦ ============================= */

  var HOME_FEATURED = D.PRODUCTS.filter(function (p) { return p.featured; });

  var TRUST_ITEMS = [
    { icon: 'truck', title: 'Giao cây cẩn thận toàn quốc', text: 'Miễn phí tiêu chuẩn từ 499.000₫ · Hỏa tốc 2 giờ nội thành TP.HCM.' },
    { icon: 'shield', title: 'Cam kết 30 ngày cây khỏe', text: 'Cây suy yếu do vườn ươm, Mộc Lâm đổi cây mới hoặc hoàn tiền.' },
    { icon: 'sprout', title: 'Ươm trồng thủ công', text: 'Mỗi chậu được tuyển chọn và thuần dưỡng kỹ trước khi giao đi.' },
    { icon: 'gift', title: 'Tư vấn tận tâm', text: 'Hỗ trợ 08:00–20:00 mỗi ngày, kèm cẩm nang chăm sóc riêng.' }
  ];

  function featuredForTab(tab) {
    if (tab === 'all') return HOME_FEATURED;
    /* Mỗi danh mục hiển thị tối đa 4 chậu (ưu tiên nổi bật, sau đó bán chạy) để lưới luôn đầy hàng. */
    return D.PRODUCTS
      .filter(function (p) { return p.category === tab; })
      .sort(function (a, b) { return (Number(b.featured) - Number(a.featured)) || (b.sold - a.sold); })
      .slice(0, 4);
  }

  pages.home = function () {
    var heroProduct = D.PRODUCT_MAP['monstera-thai'];

    var trustHtml = TRUST_ITEMS.map(function (item, i) {
      return '' +
        '<div class="trust__item reveal" style="--reveal-delay:' + (i * 70) + 'ms">' +
          '<span class="trust__icon" aria-hidden="true">' + icon(item.icon) + '</span>' +
          '<div><strong>' + esc(item.title) + '</strong><span>' + esc(item.text) + '</span></div>' +
        '</div>';
    }).join('');

    var tabsHtml = ['all'].concat(D.CATEGORIES.map(function (c) { return c.slug; })).map(function (slug, i) {
      var label = slug === 'all' ? 'Tất cả' : D.CATEGORY_MAP[slug].name;
      var on = slug === 'all';
      return '<button class="tab' + (on ? ' is-active' : '') + '" type="button" role="tab" id="home-tab-' + slug + '" aria-selected="' + on + '" aria-controls="home-featured-grid" tabindex="' + (on ? '0' : '-1') + '" data-home-tab="' + slug + '">' + esc(label) + '</button>';
    }).join('');

    var voicesHtml = D.TESTIMONIALS.map(function (t, i) {
      return '' +
        '<article class="voice-card reveal" style="--reveal-delay:' + (i * 90) + 'ms">' +
          '<span class="voice-card__quote" aria-hidden="true">' + icon('quote') + '</span>' +
          U.starsMarkup(5) +
          '<blockquote><p>' + esc(t.quote) + '</p></blockquote>' +
          '<footer class="voice-card__author">' +
            '<span class="avatar avatar--' + t.tone + '" aria-hidden="true">' + esc(t.initials) + '</span>' +
            '<span><strong>' + esc(t.name) + '</strong><small>' + esc(t.role) + '</small></span>' +
          '</footer>' +
        '</article>';
    }).join('');

    var guidesHtml = D.CARE_GUIDES.slice(0, 3).map(function (g, i) { return ML.journalCard(g, i); }).join('');

    var html = '' +
      /* ------------------------------- HERO ------------------------------ */
      '<section class="hero" aria-labelledby="hero-title">' +
        '<div class="hero__glow hero__glow--a" aria-hidden="true"></div>' +
        '<div class="hero__glow hero__glow--b" aria-hidden="true"></div>' +
        '<div class="container hero__inner">' +
          '<div class="hero__content">' +
            '<span class="eyebrow reveal">' + icon('leaf') + ' Vườn cây kiểng &amp; bonsai thủ công</span>' +
            '<h1 class="hero__title reveal" id="hero-title" style="--reveal-delay:60ms">Một chút xanh, <em>cả ngày an yên.</em></h1>' +
            '<p class="hero__lead reveal" style="--reveal-delay:120ms">Từng chậu cây tại Mộc Lâm được chọn lọc và chăm dưỡng thủ công, giao đến tận cửa nhà bạn cùng cẩm nang chăm sóc riêng — để ai cũng có thể giữ một khu vườn nhỏ luôn xanh.</p>' +
            '<div class="hero__cta reveal" style="--reveal-delay:180ms">' +
              '<a class="btn btn--primary btn--lg" href="#/san-pham">Khám phá bộ sưu tập ' + icon('arrow-right') + '</a>' +
              '<a class="btn btn--ghost btn--lg" href="#/gioi-thieu">Câu chuyện Mộc Lâm</a>' +
            '</div>' +
            '<div class="hero__proof reveal" style="--reveal-delay:240ms">' +
              '<div class="hero__avatars" aria-hidden="true"><span>MA</span><span>QB</span><span>TH</span><span>+</span></div>' +
              '<div class="hero__proof-text">' +
                '<span class="hero__rating">' + U.starsMarkup(4.9) + '<strong>4.9/5</strong></span>' +
                '<p>1.200+ khách hàng đã đưa vườn xanh về nhà</p>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hero__visual reveal" style="--reveal-delay:140ms">' +
            '<div class="hero__frame">' +
              '<img class="hero__img" src="assets/images/hero/hero-main-800.webp" srcset="assets/images/hero/hero-main-800.webp 800w, assets/images/hero/hero-main-1600.webp 1600w" sizes="(min-width: 1024px) 500px, (min-width: 640px) 70vw, 100vw" width="1600" height="2134" alt="Monstera Thái Cổ Điển trong chậu gốm trắng đặt cạnh ghế sofa phòng khách" fetchpriority="high" decoding="async">' +
            '</div>' +
            '<div class="hero__ring" aria-hidden="true"></div>' +
            '<a class="hero-card hero-card--product" href="#/san-pham/' + heroProduct.slug + '">' +
              '<span class="hero-card__thumb"><img src="' + U.productImage(heroProduct.slug, 400) + '" width="400" height="500" alt="" loading="lazy" decoding="async"></span>' +
              '<span class="hero-card__text"><small>Đang được yêu thích</small><strong>' + esc(heroProduct.name) + '</strong>' +
                '<span class="hero-card__price">' + U.formatPrice(heroProduct.price) + ' <s>' + U.formatPrice(heroProduct.compareAtPrice) + '</s></span>' +
              '</span>' +
            '</a>' +
            '<div class="hero-card hero-card--promise">' +
              '<span class="hero-card__icon" aria-hidden="true">' + icon('shield') + '</span>' +
              '<span class="hero-card__text"><strong>Cây khỏe mỗi ngày</strong><small>Cam kết bảo hành 30 ngày</small></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ------------------------------ TRUST ------------------------------ */
      '<section class="trust" aria-label="Cam kết của Mộc Lâm">' +
        '<div class="container trust__grid">' + trustHtml + '</div>' +
      '</section>' +

      /* --------------------------- DANH MỤC ------------------------------ */
      '<section class="section categories" aria-labelledby="cat-title">' +
        '<div class="container">' +
          '<div class="section__head">' +
            '<div><span class="eyebrow">Danh mục</span><h2 id="cat-title">Chọn một góc xanh <em>cho riêng bạn</em></h2></div>' +
            '<p class="section__lead">Từ chậu cây nhỏ xinh trên bàn làm việc đến dáng bonsai trầm tĩnh — mỗi danh mục đều có những “người bạn xanh” hợp với nhịp sống của bạn.</p>' +
          '</div>' +
          '<div class="category-grid">' + D.CATEGORIES.map(function (c, i) { return ML.categoryCard(c, i); }).join('') + '</div>' +
        '</div>' +
      '</section>' +

      /* ------------------------- SẢN PHẨM NỔI BẬT ------------------------- */
      '<section class="section featured" aria-labelledby="featured-title">' +
        '<div class="container">' +
          '<div class="section__head">' +
            '<div><span class="eyebrow">Tuyển chọn bán chạy</span><h2 id="featured-title">Sản phẩm <em>nổi bật</em></h2></div>' +
            '<p class="section__lead">Những chậu cây được khách hàng yêu thích nhất — khỏe mạnh, dáng đẹp và đã sẵn sàng về nhà mới.</p>' +
          '</div>' +
          '<div class="tabs" role="tablist" aria-label="Lọc sản phẩm nổi bật theo danh mục" id="home-tabs">' + tabsHtml + '</div>' +
          '<div class="product-grid" id="home-featured-grid" role="tabpanel" aria-live="polite">' + ML.productGrid(HOME_FEATURED) + '</div>' +
          '<div class="section__foot"><a class="btn btn--ghost" href="#/san-pham">Xem tất cả ' + D.PRODUCTS.length + ' sản phẩm ' + icon('arrow-right') + '</a></div>' +
        '</div>' +
      '</section>' +

      /* --------------------------- PROMO BONSAI -------------------------- */
      '<section class="promo" aria-labelledby="promo-title">' +
        '<div class="container">' +
          '<div class="promo__panel reveal">' +
            '<div class="promo__content">' +
              '<span class="eyebrow eyebrow--light">' + icon('leaf') + ' Bộ sưu tập đặc biệt</span>' +
              '<h2 id="promo-title">Bonsai — <em>cả một mùa xuân</em> gói trong dáng thế.</h2>' +
              '<p>Mỗi tác phẩm bonsai tại Mộc Lâm được uốn tỉa qua nhiều năm bởi những nghệ nhân kiên nhẫn. Đặt một chậu bonsai trên bàn trà hay hiên nhà, bạn đang mang vào không gian sống sự tĩnh tại và chiều sâu của thời gian.</p>' +
              '<ul class="promo__list">' +
                '<li>' + icon('check') + ' Tác phẩm thủ công, mỗi chậu một dáng thế riêng</li>' +
                '<li>' + icon('check') + ' Kèm hướng dẫn tưới, tỉa tán và phun sương chi tiết</li>' +
                '<li>' + icon('check') + ' Đóng khung bảo vệ tán lá khi vận chuyển đường dài</li>' +
              '</ul>' +
              '<div class="promo__cta">' +
                '<a class="btn btn--gold btn--lg" href="#/san-pham?danh-muc=bonsai">Khám phá bonsai ' + icon('arrow-right') + '</a>' +
                '<a class="link-arrow link-arrow--light" href="#/cam-nang-cham-cay?bai=anh-sang">Cẩm nang chăm bonsai ' + icon('arrow-right') + '</a>' +
              '</div>' +
            '</div>' +
            '<div class="promo__media">' +
              '<img src="assets/images/promo/promo-bonsai-1200.webp" width="1200" height="800" alt="Bonsai tùng dáng thế được uốn tỉa thủ công trong chậu gốm" loading="lazy" decoding="async">' +
              '<div class="promo__price-card">' +
                '<small>Bonsai Tùng Nhật</small>' +
                '<strong>890.000₫</strong>' +
                '<span><s>1.150.000₫</s> · Tiết kiệm 22%</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ---------------------------- CÂU CHUYỆN --------------------------- */
      '<section class="section craft" aria-labelledby="craft-title">' +
        '<div class="container craft__inner">' +
          '<div class="craft__gallery">' +
            '<div class="craft__img craft__img--main reveal"><img src="assets/images/about/about-greenhouse-1200.webp" srcset="assets/images/about/about-greenhouse-600.webp 600w, assets/images/about/about-greenhouse-1200.webp 1200w" sizes="(min-width: 1024px) 540px, 90vw" width="1200" height="800" alt="Nhà kính ươm cây xanh tại vườn Mộc Lâm" loading="lazy" decoding="async"></div>' +
            '<div class="craft__img craft__img--sub reveal" style="--reveal-delay:120ms"><img src="assets/images/about/about-sunroom-600.webp" width="600" height="338" alt="Góc vườn kính tràn nắng với những chậu cây xanh mướt" loading="lazy" decoding="async"></div>' +
            '<div class="craft__img craft__img--small reveal" style="--reveal-delay:200ms"><img src="assets/images/about/about-living-600.webp" width="600" height="399" alt="Cây xanh trong không gian sống ấm cúng" loading="lazy" decoding="async"></div>' +
            '<div class="craft__badge reveal" style="--reveal-delay:260ms"><strong>12+</strong><span>năm ươm trồng<br>&amp; chăm cây</span></div>' +
          '</div>' +
          '<div class="craft__content">' +
            '<span class="eyebrow">Câu chuyện Mộc Lâm</span>' +
            '<h2 id="craft-title">Chúng tôi không chỉ bán cây. <em>Chúng tôi trao gửi một người bạn xanh.</em></h2>' +
            '<p>Bắt đầu từ một khu vườn nhỏ ở Thảo Điền, Mộc Lâm tin rằng cây xanh không phải món đồ trang trí, mà là người bạn đồng hành cùng nhịp thở của mỗi gia đình. Vì vậy, mỗi chậu cây rời vườn đều đi qua ba bước cẩn trọng:</p>' +
            '<ol class="craft__steps">' +
              '<li><span class="craft__num">01</span><div><strong>Chọn lọc tận vườn</strong><p>Nghệ nhân trực tiếp kiểm tra bộ rễ, tán lá và dáng thế, chỉ giữ lại những chậu khỏe mạnh, cân đối nhất.</p></div></li>' +
              '<li><span class="craft__num">02</span><div><strong>Thuần dưỡng trước khi đi</strong><p>Cây được làm quen dần với ánh sáng và nhiệt độ phòng ở 2–4 tuần để không bị “sốc” khi về nhà mới.</p></div></li>' +
              '<li><span class="craft__num">03</span><div><strong>Gửi trao cẩn thận</strong><p>Đóng gói cố định bầu đất, kèm cẩm nang chăm sóc riêng và luôn đồng hành cùng bạn trong 30 ngày đầu.</p></div></li>' +
            '</ol>' +
            '<a class="btn btn--primary" href="#/gioi-thieu">Đọc câu chuyện của chúng tôi ' + icon('arrow-right') + '</a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ----------------------------- CẢM NHẬN ---------------------------- */
      '<section class="section voices" aria-labelledby="voices-title">' +
        '<div class="container">' +
          '<div class="section__head section__head--center">' +
            '<div><span class="eyebrow">Khách hàng nói gì</span><h2 id="voices-title">Niềm vui <em>được xanh</em> mỗi ngày</h2></div>' +
          '</div>' +
          '<div class="voices__grid">' + voicesHtml + '</div>' +
        '</div>' +
      '</section>' +

      /* ---------------------------- CẨM NANG ----------------------------- */
      '<section class="section journal" aria-labelledby="journal-title">' +
        '<div class="container">' +
          '<div class="section__head">' +
            '<div><span class="eyebrow">Cẩm nang chăm cây</span><h2 id="journal-title">Bí quyết giữ <em>sắc xanh</em> bền lâu</h2></div>' +
            '<p class="section__lead">Vài kiến thức nền tảng về ánh sáng, nước tưới và đất trồng sẽ giúp bạn tự tin chăm cây, kể cả khi mới bắt đầu.</p>' +
          '</div>' +
          '<div class="journal-grid">' + guidesHtml + '</div>' +
          '<div class="section__foot"><a class="btn btn--ghost" href="#/cam-nang-cham-cay">Xem tất cả cẩm nang ' + icon('arrow-right') + '</a></div>' +
        '</div>' +
      '</section>' +

      ctaBand();

    return {
      title: '',
      docTitle: 'Mộc Lâm — Cây kiểng & bonsai cho không gian sống',
      html: html,
      mount: function () {
        var tabsEl = ML.$('#home-tabs');
        var grid = ML.$('#home-featured-grid');
        if (!tabsEl || !grid) return;
        ML.bindTabs(tabsEl, '[data-home-tab]', 'data-home-tab', function (tab) {
          grid.innerHTML = ML.productGrid(featuredForTab(tab));
          var active = ML.$('[data-home-tab].is-active', tabsEl);
          if (active) grid.setAttribute('aria-labelledby', active.id);
          ML.initReveal(grid);
        });
      }
    };
  };

  /* ================================ GIỚI THIỆU =========================== */

  var VALUES = [
    { icon: 'sprout', title: 'Chọn lọc thủ công', text: 'Không chạy theo số lượng. Mỗi chậu cây đều được nghệ nhân quan sát bộ rễ, dáng thân và màu lá trước khi chọn.' },
    { icon: 'sun', title: 'Thuần dưỡng trước khi giao', text: 'Cây được làm quen với môi trường trong nhà 2–4 tuần, giảm tối đa tình trạng sốc môi trường khi về nhà mới.' },
    { icon: 'gift', title: 'Đóng gói như gửi người thân', text: 'Bầu đất được cố định, chậu chèn kỹ và tán lá được bảo vệ để cây đến tay bạn vẹn nguyên, tươi khỏe.' },
    { icon: 'shield', title: 'Đồng hành sau khi cây về nhà', text: 'Cam kết 30 ngày cây khỏe, đội ngũ tư vấn luôn sẵn sàng lắng nghe và hướng dẫn bạn chăm cây mỗi ngày.' }
  ];

  var PROCESS = [
    { num: '01', icon: 'leaf', title: 'Tuyển chọn tận vườn', text: 'Nghệ nhân chọn những chậu khỏe mạnh, dáng đẹp và phù hợp với nhu cầu ánh sáng của từng không gian sống.' },
    { num: '02', icon: 'sun', title: 'Thuần dưỡng 2–4 tuần', text: 'Cây được làm quen dần với ánh sáng tán xạ, độ ẩm và nhiệt độ phòng để sẵn sàng cho cuộc sống trong nhà.' },
    { num: '03', icon: 'truck', title: 'Đóng gói & giao cẩn thận', text: 'Cố định bầu đất, bọc giữ ẩm và chèn chống sốc. Cây đi đường dài được đóng khung bảo vệ tán lá.' },
    { num: '04', icon: 'shield', title: 'Bạn chăm cây, Mộc Lâm đồng hành', text: 'Kèm cẩm nang chăm sóc riêng, bảo hành 30 ngày và hỗ trợ tư vấn qua hotline mỗi ngày từ 08:00 đến 20:00.' }
  ];

  pages.about = function () {
    var valuesHtml = VALUES.map(function (v, i) {
      return '' +
        '<article class="value-card reveal" style="--reveal-delay:' + (i * 80) + 'ms">' +
          '<span class="value-card__icon" aria-hidden="true">' + icon(v.icon) + '</span>' +
          '<h3>' + esc(v.title) + '</h3><p>' + esc(v.text) + '</p>' +
        '</article>';
    }).join('');

    var processHtml = PROCESS.map(function (step, i) {
      return '' +
        '<li class="process-step reveal" style="--reveal-delay:' + (i * 80) + 'ms">' +
          '<div class="process-step__top"><span class="process-step__num">' + step.num + '</span><span class="process-step__icon" aria-hidden="true">' + icon(step.icon) + '</span></div>' +
          '<h3>' + esc(step.title) + '</h3><p>' + esc(step.text) + '</p>' +
        '</li>';
    }).join('');

    var html = '' +
      '<section class="page-head">' +
        '<div class="container">' +
          ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Giới thiệu' }]) +
          '<span class="eyebrow reveal">Câu chuyện Mộc Lâm</span>' +
          '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Một khu vườn nhỏ, <em>ươm từ sự tử tế.</em></h1>' +
          '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Chúng tôi bắt đầu từ niềm tin giản dị: ai cũng có thể nuôi một chậu cây xanh tốt, nếu được trao đúng cây, đúng kiến thức và đủ sự đồng hành.</p>' +
        '</div>' +
      '</section>' +

      '<section class="section section--flush-top about-story">' +
        '<div class="container about-story__grid">' +
          '<div class="about-story__media reveal">' +
            '<div class="about-story__img about-story__img--wide"><img src="assets/images/about/about-sunroom-1200.webp" srcset="assets/images/about/about-sunroom-600.webp 600w, assets/images/about/about-sunroom-1200.webp 1200w" sizes="(min-width: 1024px) 560px, 92vw" width="1200" height="676" alt="Vườn kính tràn nắng với các chậu cây xanh mướt tại Mộc Lâm" loading="lazy" decoding="async"></div>' +
            '<div class="about-story__img about-story__img--small"><img src="assets/images/about/about-greenhouse-600.webp" width="600" height="400" alt="Nhà kính ươm cây xanh tại vườn Mộc Lâm" loading="lazy" decoding="async"></div>' +
            '<div class="about-story__stamp"><strong>Thảo Điền</strong><span>TP. Hồ Chí Minh</span></div>' +
          '</div>' +
          '<div class="about-story__content">' +
            '<span class="eyebrow">Khởi nguồn</span>' +
            '<h2>Từ một góc vườn nhỏ <em>ở Thảo Điền…</em></h2>' +
            '<p>Năm 2014, Mộc Lâm chỉ là một khu vườn rộng vài chục mét vuông sau nhà, nơi vài người bạn cùng niềm đam mê cây kiểng tự tay ươm những chồi sen đá đầu tiên và chăm từng chậu bonsai nhỏ.</p>' +
            '<p>Chúng tôi nhận ra nhiều người rất muốn có cây xanh trong nhà, nhưng thường e ngại vì “sợ cây chết”. Phần lớn không phải do họ thiếu yêu thương, mà vì cây được bán ra chưa thực sự phù hợp với nơi ở, hoặc thiếu hướng dẫn chăm sóc đủ gần gũi.</p>' +
            '<p>Vì vậy Mộc Lâm chọn đi chậm hơn: lắng nghe ánh sáng và thói quen của bạn trước, rồi mới chọn cây. Mỗi chậu cây giao đi đều kèm cẩm nang riêng, và đội ngũ của chúng tôi vẫn ở đây để đồng hành cùng bạn trong suốt 30 ngày đầu tiên.</p>' +
            '<div class="about-stats">' +
              '<div><strong>12+</strong><span>năm ươm trồng</span></div>' +
              '<div><strong>22+</strong><span>giống cây tuyển chọn</span></div>' +
              '<div><strong>1.200+</strong><span>khách hàng tin yêu</span></div>' +
              '<div><strong>30</strong><span>ngày bảo hành cây khỏe</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section section--cream about-values" aria-labelledby="values-title">' +
        '<div class="container">' +
          '<div class="section__head section__head--center">' +
            '<div><span class="eyebrow">Điều chúng tôi tin</span><h2 id="values-title">Bốn điều <em>không thương lượng</em></h2></div>' +
          '</div>' +
          '<div class="values-grid">' + valuesHtml + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section about-process" aria-labelledby="process-title">' +
        '<div class="container">' +
          '<div class="section__head">' +
            '<div><span class="eyebrow">Hành trình của một chậu cây</span><h2 id="process-title">Từ vườn ươm <em>đến tổ ấm của bạn</em></h2></div>' +
            '<p class="section__lead">Mỗi chậu cây rời vườn đều đi qua bốn bước cẩn trọng, để bạn nhận được một người bạn xanh khỏe mạnh và an tâm chăm sóc.</p>' +
          '</div>' +
          '<ol class="process-grid">' + processHtml + '</ol>' +
        '</div>' +
      '</section>' +

      '<section class="section section--cream about-gallery" aria-labelledby="gallery-title">' +
        '<div class="container">' +
          '<div class="section__head section__head--center">' +
            '<div><span class="eyebrow">Không gian Mộc Lâm</span><h2 id="gallery-title">Nơi mỗi mầm xanh <em>được lắng nghe</em></h2></div>' +
          '</div>' +
          '<div class="about-gallery__grid">' +
            '<figure class="about-gallery__item about-gallery__item--wide reveal"><img src="assets/images/about/about-greenhouse-1200.webp" srcset="assets/images/about/about-greenhouse-600.webp 600w, assets/images/about/about-greenhouse-1200.webp 1200w" sizes="(min-width: 900px) 760px, 92vw" width="1200" height="800" alt="Nhà kính ươm cây xanh tại vườn Mộc Lâm" loading="lazy" decoding="async"><figcaption>Nhà kính ươm cây — nơi những chồi non được chăm từng ngày.</figcaption></figure>' +
            '<figure class="about-gallery__item reveal" style="--reveal-delay:100ms"><img src="assets/images/about/about-living-600.webp" width="600" height="399" alt="Cây xanh trong không gian sống ấm cúng" loading="lazy" decoding="async"><figcaption>Góc sống xanh mộc mạc, gần gũi.</figcaption></figure>' +
            '<figure class="about-gallery__item reveal" style="--reveal-delay:180ms"><img src="assets/images/about/about-sunroom-600.webp" width="600" height="338" alt="Vườn kính tràn nắng với các chậu cây" loading="lazy" decoding="async"><figcaption>Vườn kính đón nắng sớm mỗi ngày.</figcaption></figure>' +
          '</div>' +
        '</div>' +
      '</section>' +

      ctaBand({
        eyebrow: 'Ghé thăm Mộc Lâm',
        title: 'Muốn tận tay chọn <em>một chậu cây?</em>',
        text: 'Bạn có thể ghé vườn ươm ở Thảo Điền (vui lòng hẹn trước 1 ngày) hoặc nhắn chúng tôi vài dòng — đội ngũ Mộc Lâm sẽ tư vấn miễn phí chậu cây phù hợp nhất với không gian của bạn.',
        primaryLabel: 'Đặt lịch ghé vườn'
      });

    return {
      title: 'Giới thiệu',
      html: html
    };
  };

  /* ================================= LIÊN HỆ ============================= */

  var CONTACT_CARDS = [
    { icon: 'pin', label: 'Ghé vườn ươm', value: SHOP.address, note: 'Tham quan vườn: vui lòng hẹn trước 1 ngày.', href: null },
    { icon: 'phone', label: 'Gọi tư vấn', value: SHOP.hotline, note: SHOP.hours, href: SHOP.hotlineHref },
    { icon: 'mail', label: 'Gửi email', value: SHOP.email, note: 'Phản hồi trong vòng 24 giờ làm việc.', href: 'mailto:' + SHOP.email },
    { icon: 'clock', label: 'Giờ mở cửa', value: '08:00 – 20:00', note: 'Thứ Hai – Chủ Nhật, kể cả ngày lễ.', href: null }
  ];

  var CONTACT_TOPICS = ['Tư vấn chọn cây', 'Hỏi về đơn hàng', 'Bảo hành & đổi trả', 'Hợp tác & mua sỉ', 'Khác'];

  function contactFormMarkup() {
    return '' +
      '<form id="contact-form" data-form="contact" novalidate>' +
        '<div class="form-grid">' +
          '<label class="field" for="contact-name"><span class="field__label">Họ và tên <em>*</em></span>' +
            '<input id="contact-name" name="name" type="text" autocomplete="name" placeholder="VD: Nguyễn Minh Anh" maxlength="80" required>' +
            '<span class="field__error" data-error-for="name"></span></label>' +
          '<label class="field" for="contact-phone"><span class="field__label">Số điện thoại <em>*</em></span>' +
            '<input id="contact-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0912 345 678" maxlength="20" required>' +
            '<span class="field__error" data-error-for="phone"></span></label>' +
          '<label class="field" for="contact-email"><span class="field__label">Email <small>(không bắt buộc)</small></span>' +
            '<input id="contact-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="ban@email.com" maxlength="120">' +
            '<span class="field__error" data-error-for="email"></span></label>' +
          '<label class="field" for="contact-topic"><span class="field__label">Chủ đề</span>' +
            '<select id="contact-topic" name="topic">' + CONTACT_TOPICS.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') + '</select>' +
            '<span class="field__error" data-error-for="topic"></span></label>' +
          '<label class="field field--full" for="contact-message"><span class="field__label">Nội dung lời nhắn <em>*</em></span>' +
            '<textarea id="contact-message" name="message" rows="5" maxlength="1000" placeholder="VD: Phòng khách nhà mình có cửa sổ hướng đông, nắng sớm khoảng 2 giờ. Mình muốn đặt một cây cao khoảng 1 mét, ít phải tưới…" required></textarea>' +
            '<span class="field__error" data-error-for="message"></span></label>' +
        '</div>' +
        '<div class="contact-form__foot">' +
          '<button class="btn btn--primary btn--lg" type="submit">Gửi lời nhắn ' + icon('send') + '</button>' +
          '<p class="form-hint">' + icon('lock') + ' Bản demo: lời nhắn được lưu trên trình duyệt của bạn, không gửi dữ liệu thật đi đâu.</p>' +
        '</div>' +
      '</form>';
  }

  function contactSuccessMarkup(ref, name) {
    return '' +
      '<div class="form-success" role="status">' +
        '<span class="form-success__icon" aria-hidden="true">' + icon('check-circle') + '</span>' +
        '<h3>Đã nhận lời nhắn của bạn, ' + esc(name) + '!</h3>' +
        '<p>Mã tham chiếu: <strong>' + esc(ref) + '</strong>. Đội ngũ Mộc Lâm sẽ phản hồi trong vòng 24 giờ làm việc' + (SHOP ? ' qua số điện thoại hoặc email bạn để lại' : '') + '.</p>' +
        '<p class="form-hint">' + icon('info') + ' Đây là website demo nên lời nhắn chỉ được lưu trên trình duyệt này. Nếu cần hỗ trợ gấp, vui lòng gọi <a href="tel:02873006868">028 7300 6868</a>.</p>' +
        '<button class="btn btn--ghost" type="button" data-action="contact-reset">Gửi lời nhắn khác</button>' +
      '</div>';
  }

  pages.contact = function (route) {
    var cardsHtml = CONTACT_CARDS.map(function (c, i) {
      var inner = '' +
        '<span class="contact-card__icon" aria-hidden="true">' + icon(c.icon) + '</span>' +
        '<small>' + esc(c.label) + '</small>' +
        '<strong>' + esc(c.value) + '</strong>' +
        '<span>' + esc(c.note) + '</span>';
      return c.href
        ? '<a class="contact-card reveal" style="--reveal-delay:' + (i * 70) + 'ms" href="' + esc(c.href) + '">' + inner + '</a>'
        : '<div class="contact-card reveal" style="--reveal-delay:' + (i * 70) + 'ms">' + inner + '</div>';
    }).join('');

    var faqHtml = D.FAQS.map(function (item, i) {
      return '' +
        '<details class="faq__item reveal"' + (i === 0 ? ' open' : '') + '>' +
          '<summary><span>' + esc(item.q) + '</span>' + icon('plus', 'faq__plus') + '</summary>' +
          '<div class="faq__answer"><p>' + esc(item.a) + '</p></div>' +
        '</details>';
    }).join('');

    var html = '' +
      '<section class="page-head">' +
        '<div class="container">' +
          ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Liên hệ' }]) +
          '<span class="eyebrow reveal">Liên hệ Mộc Lâm</span>' +
          '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Ghé vườn, gọi điện <em>hay nhắn một lời.</em></h1>' +
          '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Dù bạn cần tư vấn chọn cây, hỏi về đơn hàng hay chỉ muốn kể về góc ban công mới — đội ngũ Mộc Lâm luôn sẵn lòng lắng nghe.</p>' +
        '</div>' +
      '</section>' +

      '<section class="section section--flush-top contact">' +
        '<div class="container contact__layout">' +
          '<div class="contact__info">' +
            '<div class="contact-cards">' + cardsHtml + '</div>' +
            '<div class="contact-tips reveal">' +
              '<h2>' + icon('sprout') + ' Nhắn gì để được tư vấn nhanh nhất?</h2>' +
              '<ul>' +
                '<li><strong>Ánh sáng nơi đặt cây:</strong> nắng sớm, sáng tán xạ hay bóng râm?</li>' +
                '<li><strong>Vị trí &amp; diện tích:</strong> bàn làm việc, ban công, phòng khách hay quầy lễ tân?</li>' +
                '<li><strong>Bạn muốn cây để bàn nhỏ xinh hay cây lớn điểm nhấn?</strong></li>' +
                '<li><strong>Ngân sách dự kiến</strong> và bạn thường tưới cây vào lúc nào trong ngày?</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="contact__form-wrap reveal" style="--reveal-delay:120ms">' +
            '<div class="form-card contact-form-card" id="contact-form-card">' +
              '<div class="form-card__head"><span class="form-step">' + icon('edit') + '</span><div><h2>Gửi lời nhắn cho Mộc Lâm</h2><p>Điền vài thông tin bên dưới, chúng tôi sẽ phản hồi trong 24 giờ làm việc.</p></div></div>' +
              contactFormMarkup() +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section section--cream faq" id="faq" aria-labelledby="faq-title">' +
        '<div class="container container--narrow">' +
          '<div class="section__head section__head--center"><div><span class="eyebrow">Hỏi đáp</span><h2 id="faq-title">Câu hỏi <em>thường gặp</em></h2></div></div>' +
          '<div class="faq-list">' + faqHtml + '</div>' +
          '<p class="faq__more">Chưa tìm thấy câu trả lời bạn cần? <button class="link-btn" type="button" data-action="focus-contact-form">Gửi lời nhắn cho chúng tôi</button> hoặc gọi <a href="tel:02873006868">028 7300 6868</a>.</p>' +
        '</div>' +
      '</section>';

    return {
      title: 'Liên hệ',
      html: html,
      mount: function (route) {
        var card = document.getElementById('contact-form-card');
        if (card) {
          card.addEventListener('submit', function (event) {
            event.preventDefault();
            var form = event.target;
            if (!form || form.id !== 'contact-form') return;
            var values = {
              name: form.elements.name.value.trim(),
              phone: form.elements.phone.value.trim(),
              email: form.elements.email.value.trim(),
              topic: form.elements.topic.value,
              message: form.elements.message.value.trim()
            };
            var errors = {};
            if (values.name.length < 2) errors.name = 'Vui lòng nhập họ tên (ít nhất 2 ký tự).';
            if (!/^(0|\+84)\d{9}$/.test(values.phone.replace(/[\s.\-()]/g, ''))) errors.phone = 'Số điện thoại chưa đúng định dạng (VD: 0912 345 678).';
            if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'Email chưa đúng định dạng.';
            if (values.message.length < 10) errors.message = 'Vui lòng nhập nội dung ít nhất 10 ký tự để chúng tôi tư vấn chính xác.';
            if (Object.keys(errors).length) {
              ML.setFormErrors(form, errors);
              return;
            }
            var res = S.saveMessage(values);
            form.hidden = true;
            card.insertAdjacentHTML('beforeend', contactSuccessMarkup(res.ref, values.name));
          });
          card.addEventListener('click', function (event) {
            var btn = event.target.closest('[data-action="contact-reset"]');
            if (!btn) return;
            var success = ML.$('.form-success', card);
            var form = ML.$('#contact-form', card);
            if (success) success.remove();
            if (form) {
              form.reset();
              ML.clearFormErrors(form);
              form.hidden = false;
              var first = form.querySelector('input');
              if (first) first.focus();
            }
          });
        }
        if (route && route.query && route.query.faq) {
          var faqEl = document.getElementById('faq');
          if (faqEl) faqEl.scrollIntoView({ behavior: U.prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }
      }
    };
  };

  /* ============================= CẨM NANG CHĂM CÂY ======================= */

  pages.care = function (route) {
    var slug = route.query.bai;
    var guide = slug ? D.GUIDE_MAP[slug] : null;

    if (guide) {
      var sectionsHtml = guide.sections.map(function (section) {
        return '<section class="article__section"><h2>' + esc(section.heading) + '</h2><p>' + esc(section.body) + '</p></section>';
      }).join('');
      var tipsHtml = guide.tips.map(function (tip) { return '<li>' + icon('check') + '<span>' + esc(tip) + '</span></li>'; }).join('');
      var relatedGuides = D.CARE_GUIDES.filter(function (g) { return g.slug !== guide.slug; })
        .map(function (g, i) { return ML.journalCard(g, i); }).join('');

      var detailHtml = '' +
        '<article class="article">' +
          '<div class="container container--narrow">' +
            ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Cẩm nang chăm cây', href: '#/cam-nang-cham-cay' }, { label: guide.title }]) +
            '<header class="article__head">' +
              '<div class="article__meta"><span class="chip chip--soft">' + esc(guide.tag) + '</span><span>' + icon('clock') + ' ' + esc(guide.readTime) + '</span></div>' +
              '<h1 class="article__title">' + esc(guide.title) + '</h1>' +
              '<p class="article__excerpt">' + esc(guide.excerpt) + '</p>' +
            '</header>' +
          '</div>' +
          '<div class="container container--wide">' +
            '<figure class="article__cover reveal"><img src="' + guide.image + '-800.webp" srcset="' + guide.image + '-480.webp 480w, ' + guide.image + '-800.webp 800w" sizes="(min-width: 1000px) 880px, 92vw" width="800" height="533" alt="' + esc(guide.imageAlt) + '" fetchpriority="high" decoding="async"></figure>' +
          '</div>' +
          '<div class="container container--narrow">' +
            '<div class="article__body">' +
              '<p class="article__intro">' + esc(guide.intro) + '</p>' +
              sectionsHtml +
              '<aside class="tips-box"><h2>' + icon('sprout') + ' Mẹo nhỏ từ Mộc Lâm</h2><ul class="tips-box__list">' + tipsHtml + '</ul></aside>' +
            '</div>' +
            '<footer class="article__foot">' +
              '<a class="btn btn--ghost" href="#/cam-nang-cham-cay">' + icon('chevron-left') + ' Tất cả bài viết</a>' +
              '<a class="btn btn--primary" href="#/san-pham">Chọn cây cho góc xanh mới ' + icon('arrow-right') + '</a>' +
            '</footer>' +
          '</div>' +
        '</article>' +
        '<section class="section section--cream" aria-labelledby="related-guides-title">' +
          '<div class="container">' +
            '<div class="section__head"><div><span class="eyebrow">Đọc tiếp</span><h2 id="related-guides-title">Bài viết <em>liên quan</em></h2></div></div>' +
            '<div class="journal-grid">' + relatedGuides + '</div>' +
          '</div>' +
        '</section>' +
        ctaBand({ eyebrow: 'Cần thêm lời khuyên?', title: 'Mỗi chậu cây có một <em>nhịp chăm riêng.</em>', text: 'Nếu bạn vẫn phân vân về ánh sáng, nước tưới hay loại đất cho chậu cây của mình, hãy nhắn Mộc Lâm — chúng tôi tư vấn miễn phí và rất vui được đồng hành.' });

      return {
        title: guide.title,
        html: detailHtml
      };
    }

    var listHtml = D.CARE_GUIDES.map(function (g, i) { return ML.journalCard(g, i); }).join('');
    return {
      title: 'Cẩm nang chăm cây',
      html: '' +
        '<section class="page-head">' +
          '<div class="container">' +
            ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Cẩm nang chăm cây' }]) +
            '<span class="eyebrow reveal">Cẩm nang chăm cây</span>' +
            '<h1 class="page-head__title reveal" style="--reveal-delay:60ms">Bí quyết giữ <em>sắc xanh</em> bền lâu</h1>' +
            '<p class="page-head__lead reveal" style="--reveal-delay:120ms">Bốn bài viết ngắn gọn, dễ hiểu về ánh sáng, nước tưới, đất trồng và dinh dưỡng — đủ để bạn tự tin chăm một khu vườn nhỏ trong nhà.</p>' +
          '</div>' +
        '</section>' +
        '<section class="section section--flush-top">' +
          '<div class="container">' +
            '<div class="journal-grid journal-grid--two">' + listHtml + '</div>' +
          '</div>' +
        '</section>' +
        ctaBand({ eyebrow: 'Vẫn còn băn khoăn?', title: 'Mỗi chậu cây có một <em>nhịp chăm riêng.</em>', text: 'Gửi cho Mộc Lâm vài dòng về ánh sáng và thói quen của bạn — chúng tôi sẽ gợi ý loại cây và cách chăm phù hợp nhất.' })
    };
  };

  /* ============================== CHÍNH SÁCH ============================= */

  var POLICY_ORDER = ['giao-hang', 'doi-tra', 'bao-mat'];

  pages.policy = function (route) {
    var slug = route.params.slug;
    var policy = D.POLICIES[slug];
    if (!policy) return pages.notFound(route);

    var navHtml = POLICY_ORDER.map(function (key) {
      var p = D.POLICIES[key];
      var on = key === slug;
      return '<a class="policy-nav__link' + (on ? ' is-active' : '') + '" href="#/chinh-sach/' + key + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(p.title) + '</a>';
    }).join('');

    var sectionsHtml = policy.sections.map(function (section) {
      return '<section class="policy-section"><h2>' + esc(section.heading) + '</h2><p>' + esc(section.body) + '</p></section>';
    }).join('');

    var html = '' +
      '<section class="page-head page-head--compact">' +
        '<div class="container">' +
          ML.breadcrumb([{ label: 'Trang chủ', href: '#/' }, { label: 'Chính sách' }, { label: policy.title }]) +
          '<span class="eyebrow reveal">Chính sách</span>' +
          '<h1 class="page-head__title page-head__title--sm reveal" style="--reveal-delay:60ms">' + esc(policy.title) + '</h1>' +
          '<p class="page-head__lead reveal" style="--reveal-delay:120ms">' + esc(policy.intro) + '</p>' +
          '<span class="page-head__meta reveal" style="--reveal-delay:160ms">' + icon('clock') + ' ' + esc(policy.updated) + '</span>' +
        '</div>' +
      '</section>' +
      '<section class="section section--flush-top">' +
        '<div class="container policy-layout">' +
          '<aside class="policy-nav">' +
            '<h2>Danh mục chính sách</h2>' +
            '<nav aria-label="Danh mục chính sách">' + navHtml + '</nav>' +
            '<div class="policy-help"><strong>Cần hỗ trợ thêm?</strong><p>Gọi <a href="tel:02873006868">028 7300 6868</a> hoặc gửi email <a href="mailto:hello@moclam.vn">hello@moclam.vn</a>.</p></div>' +
          '</aside>' +
          '<div class="policy-content">' + sectionsHtml +
            '<div class="policy-more">' + icon('sprout') + '<div><strong>Bạn cần được tư vấn trực tiếp?</strong><span>Đội ngũ Mộc Lâm luôn sẵn lòng lắng nghe và hỗ trợ bạn.</span></div><a class="btn btn--primary btn--sm" href="#/lien-he">Liên hệ</a></div>' +
          '</div>' +
        '</div>' +
      '</section>';

    return {
      title: policy.title,
      html: html
    };
  };

  /* ================================== 404 ================================ */

  pages.notFound = function () {
    var featured = HOME_FEATURED.slice(0, 4);
    return {
      title: 'Không tìm thấy trang',
      html: '' +
        '<section class="not-found">' +
          '<div class="container not-found__inner">' +
            '<span class="not-found__code" aria-hidden="true">404</span>' +
            '<span class="chip chip--soft reveal">' + icon('leaf') + ' Lạc giữa khu vườn</span>' +
            '<h1 class="reveal" style="--reveal-delay:60ms">Ôi, chậu cây này <em>không có ở đây.</em></h1>' +
            '<p class="reveal" style="--reveal-delay:120ms">Đường dẫn bạn vừa mở có thể đã thay đổi hoặc không còn tồn tại. Hãy trở về khu vườn của Mộc Lâm để tìm một người bạn xanh nhé.</p>' +
            '<div class="not-found__actions reveal" style="--reveal-delay:180ms">' +
              '<a class="btn btn--primary btn--lg" href="#/">Về trang chủ ' + icon('arrow-right') + '</a>' +
              '<a class="btn btn--ghost btn--lg" href="#/san-pham">Xem tất cả cây kiểng</a>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="section section--cream">' +
          '<div class="container">' +
            '<div class="section__head"><div><span class="eyebrow">Gợi ý cho bạn</span><h2>Có thể bạn sẽ <em>thích</em></h2></div></div>' +
            '<div class="product-grid">' + ML.productGrid(featured) + '</div>' +
          '</div>' +
        '</section>'
    };
  };
})(window.ML);
