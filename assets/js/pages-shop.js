/* ==========================================================================
   Mộc Lâm — Trang danh sách sản phẩm (bộ lọc, tìm kiếm, sắp xếp) + tìm kiếm
   ========================================================================== */
(function (ML) {
  'use strict';

  var D = window.MocLamData;
  var U = window.MocLamUtils;
  var pages = ML.pages = ML.pages || {};
  var esc = ML.esc;
  var icon = ML.icon;

  var PRICE_OPTIONS = [
    { value: 'all', label: 'Tất cả mức giá' },
    { value: 'duoi-200', label: 'Dưới 200.000₫' },
    { value: '200-500', label: '200.000₫ – 500.000₫' },
    { value: 'tren-500', label: 'Trên 500.000₫' }
  ];

  var SORT_OPTIONS = [
    { value: 'featured', label: 'Nổi bật' },
    { value: 'ban-chay', label: 'Bán chạy nhất' },
    { value: 'moi', label: 'Mới ra mắt' },
    { value: 'gia-tang', label: 'Giá thấp đến cao' },
    { value: 'gia-giam', label: 'Giá cao đến thấp' },
    { value: 'danh-gia', label: 'Đánh giá cao' }
  ];

  var PAGE_SIZE = 9;

  var catalogState = { category: 'all', q: '', price: 'all', sort: 'featured', visible: PAGE_SIZE };
  var els = {};

  /* --------------------------- Tìm kiếm sản phẩm -------------------------- */

  var haystackCache = {};

  function haystackOf(product) {
    if (haystackCache[product.id]) return haystackCache[product.id];
    var category = D.CATEGORY_MAP[product.category];
    var text = [
      product.name,
      product.latin,
      product.shortDesc,
      product.description,
      product.highlight,
      (product.tags || []).join(' '),
      category ? category.name + ' ' + category.tagline + ' ' + category.description : ''
    ].join(' ');
    haystackCache[product.id] = U.normalizeText(text);
    return haystackCache[product.id];
  }

  /** Mọi từ khóa (không dấu) đều phải xuất hiện trong thông tin sản phẩm. */
  function matchesQuery(product, query) {
    var tokens = U.normalizeText(query).split(' ').filter(Boolean);
    if (!tokens.length) return true;
    var haystack = haystackOf(product);
    return tokens.every(function (token) { return haystack.indexOf(token) !== -1; });
  }
  ML.matchesQuery = matchesQuery;

  /** Tìm kiếm toàn bộ sản phẩm, trả về mảng đã sắp xếp theo độ liên quan. */
  ML.searchProducts = function (query, limit) {
    var text = String(query || '').trim();
    if (!text) return [];
    var results = D.PRODUCTS.filter(function (p) { return matchesQuery(p, text); });
    var normalized = U.normalizeText(text);
    results.sort(function (a, b) {
      var aName = U.normalizeText(a.name).indexOf(normalized) !== -1 ? 0 : 1;
      var bName = U.normalizeText(b.name).indexOf(normalized) !== -1 ? 0 : 1;
      return (aName - bName) || (Number(b.featured) - Number(a.featured)) || (b.sold - a.sold);
    });
    return limit ? results.slice(0, limit) : results;
  };

  /* ------------------------------ Lọc & sắp xếp --------------------------- */

  function priceMatch(product, key) {
    if (key === 'duoi-200') return product.price < 200000;
    if (key === '200-500') return product.price >= 200000 && product.price <= 500000;
    if (key === 'tren-500') return product.price > 500000;
    return true;
  }

  function sortProducts(list, key) {
    var arr = list.slice();
    if (key === 'ban-chay') arr.sort(function (a, b) { return b.sold - a.sold; });
    else if (key === 'gia-tang') arr.sort(function (a, b) { return a.price - b.price; });
    else if (key === 'gia-giam') arr.sort(function (a, b) { return b.price - a.price; });
    else if (key === 'danh-gia') arr.sort(function (a, b) { return (b.rating - a.rating) || (b.sold - a.sold); });
    else if (key === 'moi') arr.sort(function (a, b) { return (Number(b.badge === 'Mới') - Number(a.badge === 'Mới')) || (b.sold - a.sold); });
    else arr.sort(function (a, b) { return (Number(b.featured) - Number(a.featured)) || (b.sold - a.sold); });
    return arr;
  }

  function getFiltered() {
    var list = D.PRODUCTS.filter(function (p) {
      return (catalogState.category === 'all' || p.category === catalogState.category)
        && priceMatch(p, catalogState.price)
        && (!catalogState.q.trim() || matchesQuery(p, catalogState.q));
    });
    return sortProducts(list, catalogState.sort);
  }

  function activeFilterCount() {
    return (catalogState.category !== 'all' ? 1 : 0) + (catalogState.price !== 'all' ? 1 : 0) + (catalogState.q.trim() ? 1 : 0);
  }

  /* -------------------------------- URL ----------------------------------- */

  function syncUrl() {
    var query = {};
    if (catalogState.category !== 'all') query['danh-muc'] = catalogState.category;
    if (catalogState.q.trim()) query.q = catalogState.q.trim();
    if (catalogState.price !== 'all') query.gia = catalogState.price;
    if (catalogState.sort !== 'featured') query['sap-xep'] = catalogState.sort;
    var hash = '#/san-pham' + U.toQuery(query);
    if (window.location.hash !== hash) {
      try { window.history.replaceState(null, '', hash); } catch (error) { /* bỏ qua nếu trình duyệt chặn */ }
    }
  }

  /* ------------------------------ Render ---------------------------------- */

  function updateUrlStateFromQuery(query) {
    catalogState.category = D.CATEGORY_MAP[query['danh-muc']] ? query['danh-muc'] : 'all';
    catalogState.q = String(query.q || '').slice(0, 80);
    catalogState.price = PRICE_OPTIONS.some(function (o) { return o.value === query.gia; }) ? query.gia : 'all';
    catalogState.sort = SORT_OPTIONS.some(function (o) { return o.value === query['sap-xep']; }) ? query['sap-xep'] : 'featured';
    catalogState.visible = PAGE_SIZE;
  }

  function currentCategory() {
    return catalogState.category === 'all' ? null : D.CATEGORY_MAP[catalogState.category];
  }

  function renderHeader() {
    var category = currentCategory();
    if (els.crumb) {
      els.crumb.innerHTML = ML.breadcrumb([
        { label: 'Trang chủ', href: '#/' },
        { label: 'Sản phẩm', href: category ? '#/san-pham' : null },
        category ? { label: category.name } : { label: 'Tất cả sản phẩm' }
      ].filter(function (item) { return item; }));
    }
    if (els.title) els.title.innerHTML = category ? esc(category.name) + ' <em>— ' + esc(category.tagline.toLowerCase()) + '</em>' : 'Tất cả <em>cây kiểng</em>';
    if (els.desc) {
      els.desc.textContent = category
        ? category.description
        : 'Từng chậu cây tại Mộc Lâm đều được tuyển chọn và thuần dưỡng trước khi giao. Hãy lọc theo danh mục, mức giá hoặc tìm theo nhu cầu để tìm “người bạn xanh” hợp với bạn nhất.';
    }
    document.title = (category ? category.name + ' — ' : '') + 'Sản phẩm — Mộc Lâm';
  }

  function renderChips() {
    if (!els.chips) return;
    var chips = [];
    var category = currentCategory();
    if (category) chips.push({ filter: 'category', label: category.name });
    if (catalogState.price !== 'all') {
      var priceOpt = PRICE_OPTIONS.filter(function (o) { return o.value === catalogState.price; })[0];
      if (priceOpt) chips.push({ filter: 'price', label: priceOpt.label });
    }
    if (catalogState.q.trim()) chips.push({ filter: 'q', label: '“' + catalogState.q.trim() + '”' });
    if (!chips.length) {
      els.chips.innerHTML = '';
      els.chips.hidden = true;
      return;
    }
    els.chips.hidden = false;
    els.chips.innerHTML = '<span class="filter-chips__label">Đang lọc:</span>' +
      chips.map(function (chip) {
        return '<button class="filter-chip" type="button" data-action="cat-remove-filter" data-filter="' + chip.filter + '" aria-label="Bỏ lọc ' + esc(chip.label) + '">' + esc(chip.label) + ' ' + icon('close') + '</button>';
      }).join('') +
      '<button class="link-btn filter-chips__clear" type="button" data-action="cat-clear-all">Xóa tất cả</button>';
  }

  function renderResults(resetVisible) {
    if (resetVisible) catalogState.visible = PAGE_SIZE;
    var list = getFiltered();
    var shown = list.slice(0, catalogState.visible);
    var grid = els.grid;

    if (!shown.length) {
      grid.innerHTML = '' +
        '<div class="empty-state empty-state--search reveal">' +
          '<span class="empty-state__icon" aria-hidden="true">' + icon('search') + '</span>' +
          '<h2>Chưa tìm thấy chậu cây phù hợp</h2>' +
          '<p>Thử bỏ bớt một vài bộ lọc, hoặc nhắn Mộc Lâm vài dòng — chúng tôi sẽ tìm giúp bạn chậu cây đúng ý.</p>' +
          '<div class="empty-state__actions">' +
            '<button class="btn btn--primary" type="button" data-action="cat-clear-all">Xóa tất cả bộ lọc</button>' +
            '<a class="btn btn--ghost" href="#/lien-he">Nhờ Mộc Lâm tư vấn</a>' +
          '</div>' +
        '</div>';
    } else {
      grid.innerHTML = ML.productGrid(shown);
    }

    if (els.count) {
      els.count.textContent = list.length
        ? 'Hiển thị ' + shown.length + ' / ' + list.length + ' sản phẩm'
        : 'Không có sản phẩm nào khớp bộ lọc';
    }
    if (els.more) {
      if (list.length > shown.length) {
        var nextCount = Math.min(PAGE_SIZE, list.length - shown.length);
        els.more.innerHTML = '<button class="btn btn--ghost btn--lg" type="button" data-action="cat-load-more">Xem thêm ' + nextCount + ' sản phẩm ' + icon('chevron-down') + '</button>' +
          '<span class="catalog-more__note">Còn ' + (list.length - shown.length) + ' sản phẩm phù hợp</span>';
      } else if (list.length > 0) {
        els.more.innerHTML = '<span class="catalog-more__note">Bạn đã xem hết ' + list.length + ' sản phẩm phù hợp.</span>';
      } else {
        els.more.innerHTML = '';
      }
    }
    if (els.grid) ML.initReveal(grid);
    syncToggle();
  }

  function syncToggle() {
    var count = activeFilterCount();
    if (els.toggleCount) {
      els.toggleCount.textContent = count ? String(count) : '';
      els.toggleCount.hidden = count === 0;
    }
    if (els.toggle && els.sidebar) els.toggle.setAttribute('aria-expanded', String(els.sidebar.classList.contains('is-open')));
  }

  function updateControls() {
    if (!els.page) return;
    ML.$$('input[name="cat"]', els.page).forEach(function (input) { input.checked = input.value === catalogState.category; });
    ML.$$('input[name="price"]', els.page).forEach(function (input) { input.checked = input.value === catalogState.price; });
    if (els.search && els.search.value !== catalogState.q) els.search.value = catalogState.q;
    if (els.sort && els.sort.value !== catalogState.sort) els.sort.value = catalogState.sort;
  }

  function applyChange(resetVisible) {
    renderHeader();
    renderChips();
    renderResults(resetVisible);
    syncUrl();
  }

  function clearFilters() {
    catalogState.category = 'all';
    catalogState.price = 'all';
    catalogState.q = '';
  }

  function setFiltersOpen(open) {
    if (!els.sidebar) return;
    els.sidebar.classList.toggle('is-open', open);
    syncToggle();
    if (open) {
      var first = els.sidebar.querySelector('input, button');
      if (first) first.focus({ preventScroll: true });
    }
  }

  /* ------------------------------- Trang ---------------------------------- */

  function filterOption(name, option, count) {
    var checked = option.value === (name === 'cat' ? catalogState.category : catalogState.price);
    return '' +
      '<label class="filter-option">' +
        '<input type="radio" name="' + name + '" value="' + option.value + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="filter-option__dot" aria-hidden="true"></span>' +
        '<span class="filter-option__label">' + esc(option.label) + '</span>' +
        (typeof count === 'number' ? '<span class="filter-option__count">' + count + '</span>' : '') +
      '</label>';
  }

  pages.catalog = function (route) {
    updateUrlStateFromQuery(route.query || {});
    els = {};

    var catOptions = [{ value: 'all', label: 'Tất cả sản phẩm', count: D.PRODUCTS.length }].concat(D.CATEGORIES.map(function (c) {
      return { value: c.slug, label: c.name, count: D.PRODUCTS.filter(function (p) { return p.category === c.slug; }).length };
    }));
    var priceOptions = PRICE_OPTIONS.map(function (o) {
      return { value: o.value, label: o.label, count: o.value === 'all' ? null : D.PRODUCTS.filter(function (p) { return priceMatch(p, o.value); }).length };
    });

    var catHtml = catOptions.map(function (o) { return filterOption('cat', o, o.count); }).join('');
    var priceHtml = priceOptions.map(function (o) { return filterOption('price', o, o.count); }).join('');
    var sortHtml = SORT_OPTIONS.map(function (o) {
      return '<option value="' + o.value + '"' + (o.value === catalogState.sort ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('');

    var html = '' +
      '<div id="catalog-page">' +
        '<section class="page-head page-head--compact">' +
          '<div class="container">' +
            '<div id="catalog-crumb"></div>' +
            '<span class="eyebrow reveal">Bộ sưu tập Mộc Lâm</span>' +
            '<h1 class="page-head__title reveal" id="catalog-heading" style="--reveal-delay:60ms"></h1>' +
            '<p class="page-head__lead reveal" id="catalog-desc" style="--reveal-delay:120ms"></p>' +
          '</div>' +
        '</section>' +
        '<section class="section section--flush-top">' +
          '<div class="container catalog-layout">' +
            '<aside class="catalog-sidebar" id="catalog-filters" aria-label="Bộ lọc sản phẩm">' +
              '<form class="filters" novalidate>' +
                '<div class="filters__head"><h2>' + icon('sliders') + ' Bộ lọc</h2>' +
                  '<button class="icon-btn filters__close" type="button" data-action="cat-close-filters" aria-label="Đóng bộ lọc">' + icon('close') + '</button></div>' +
                '<div class="filters__group">' +
                  '<h3>Danh mục</h3>' +
                  '<div class="filter-list" role="radiogroup" aria-label="Lọc theo danh mục">' + catHtml + '</div>' +
                '</div>' +
                '<div class="filters__group">' +
                  '<h3>Mức giá</h3>' +
                  '<div class="filter-list" role="radiogroup" aria-label="Lọc theo mức giá">' + priceHtml + '</div>' +
                '</div>' +
                '<div class="filters__group">' +
                  '<h3>Tìm trong bộ sưu tập</h3>' +
                  '<label class="sr-only" for="catalog-search">Tìm theo tên cây hoặc nhu cầu</label>' +
                  '<div class="filters__search">' + icon('search') +
                    '<input id="catalog-search" name="q" type="search" placeholder="Tên cây, nhu cầu…" maxlength="80" autocomplete="off">' +
                  '</div>' +
                  '<p class="filters__hint">Ví dụ: “chịu bóng”, “để bàn”, “monstera”, “dễ chăm”.</p>' +
                '</div>' +
                '<button class="btn btn--primary btn--block filters__apply" type="button" data-action="cat-apply-filters">Xem kết quả</button>' +
              '</form>' +
            '</aside>' +
            '<div class="catalog-main">' +
              '<div class="catalog-toolbar">' +
                '<div class="catalog-toolbar__info">' +
                  '<button class="btn btn--ghost btn--sm catalog-toolbar__filter" type="button" id="catalog-filter-toggle" data-action="cat-open-filters" aria-controls="catalog-filters">' +
                    icon('sliders') + ' Bộ lọc <span class="count-badge count-badge--inline" id="catalog-filter-count" hidden></span>' +
                  '</button>' +
                  '<p class="catalog-count" id="catalog-count" role="status" aria-live="polite"></p>' +
                '</div>' +
                '<label class="sort-select" for="catalog-sort"><span>Sắp xếp</span>' +
                  '<select id="catalog-sort" data-catalog-sort>' + sortHtml + '</select>' +
                '</label>' +
              '</div>' +
              '<div class="filter-chips" id="catalog-chips" hidden></div>' +
              '<div class="product-grid" id="catalog-grid"></div>' +
              '<div class="catalog-more" id="catalog-more"></div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>';

    return {
      title: 'Sản phẩm',
      html: html,
      mount: function () {
        var page = document.getElementById('catalog-page');
        if (!page) return;
        els = {
          page: page,
          grid: page.querySelector('#catalog-grid'),
          chips: page.querySelector('#catalog-chips'),
          count: page.querySelector('#catalog-count'),
          more: page.querySelector('#catalog-more'),
          search: page.querySelector('#catalog-search'),
          sort: page.querySelector('#catalog-sort'),
          sidebar: page.querySelector('#catalog-filters'),
          title: page.querySelector('#catalog-heading'),
          desc: page.querySelector('#catalog-desc'),
          crumb: page.querySelector('#catalog-crumb'),
          toggle: page.querySelector('#catalog-filter-toggle'),
          toggleCount: page.querySelector('#catalog-filter-count')
        };

        var debouncedSearch = U.debounce(function () {
          if (!els.page) return;
          applyChange(true);
        }, 240);

        page.addEventListener('change', function (event) {
          var t = event.target;
          if (t.name === 'cat') {
            catalogState.category = t.value;
            applyChange(true);
          } else if (t.name === 'price') {
            catalogState.price = t.value;
            applyChange(true);
          } else if (t === els.sort) {
            catalogState.sort = t.value;
            applyChange(true);
          }
        });

        page.addEventListener('input', function (event) {
          if (event.target === els.search) {
            catalogState.q = event.target.value.slice(0, 80);
            debouncedSearch();
          }
        });

        page.addEventListener('submit', function (event) {
          event.preventDefault();
          if (event.target === els.search && event.target.form) {
            /* Enter trong ô tìm kiếm: áp dụng ngay không chờ debounce */
          }
        });

        page.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' && event.target === els.search) {
            event.preventDefault();
            applyChange(true);
          }
        });

        page.addEventListener('click', function (event) {
          var btn = event.target.closest('[data-action]');
          if (!btn || !page.contains(btn)) return;
          var action = btn.getAttribute('data-action');
          if (action === 'cat-load-more') {
            catalogState.visible += PAGE_SIZE;
            renderResults(false);
            /* Giữ tiêu điểm gần danh sách sau khi tải thêm */
            var firstNew = els.grid.querySelectorAll('.product-card')[catalogState.visible - PAGE_SIZE];
            if (firstNew) {
              var link = firstNew.querySelector('.product-card__title a');
              if (link) link.focus({ preventScroll: true });
            }
          } else if (action === 'cat-remove-filter') {
            var filter = btn.getAttribute('data-filter');
            if (filter === 'category') catalogState.category = 'all';
            else if (filter === 'price') catalogState.price = 'all';
            else if (filter === 'q') catalogState.q = '';
            updateControls();
            applyChange(true);
          } else if (action === 'cat-clear-all') {
            clearFilters();
            updateControls();
            applyChange(true);
          } else if (action === 'cat-open-filters') {
            setFiltersOpen(true);
          } else if (action === 'cat-close-filters' || action === 'cat-apply-filters') {
            var isApply = action === 'cat-apply-filters';
            setFiltersOpen(false);
            if (isApply) {
              applyChange(true);
              if (els.toggle) els.toggle.focus({ preventScroll: true });
            }
          }
        });

        updateControls();
        applyChange(true);
      }
    };
  };
})(window.ML);
