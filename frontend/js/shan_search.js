/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页脚本，实现关键词搜索、本地搜索历史与结果渲染。
 */
'use strict';

var SHAN_HISTORY_KEY = 'shan_search_history';

function shan_getHistory() {
  try {
    return JSON.parse(localStorage.getItem(SHAN_HISTORY_KEY) || '[]');
  } catch (shanError) {
    return [];
  }
}

function shan_renderHistory() {
  var shan_box = document.getElementById('shanHistoryBox');
  var shan_rows = shan_getHistory();
  if (!shan_rows.length) {
    shan_box.innerHTML = '<span style="font-size:12px;color:#9A9A9A;">暂无搜索历史</span>';
    return;
  }
  shan_box.innerHTML = shan_rows.map(function (shan_kw) {
    return '<button class="shan_keyword shan_keyword--history" type="button" data-shan-kw="' + shan_escape(shan_kw) + '">' + shan_escape(shan_kw) + '</button>';
  }).join('');
  shan_bindKeywords();
}

function shan_pushHistory(shan_kw) {
  var shan_rows = shan_getHistory().filter(function (shan_item) {
    return shan_item !== shan_kw;
  });
  shan_rows.unshift(shan_kw);
  localStorage.setItem(SHAN_HISTORY_KEY, JSON.stringify(shan_rows.slice(0, 8)));
  shan_renderHistory();
}

function shan_bindKeywords() {
  document.querySelectorAll('[data-shan-kw]').forEach(function (shan_btn) {
    if (shan_btn.getAttribute('data-shan-bound')) return;
    shan_btn.setAttribute('data-shan-bound', '1');
    shan_btn.addEventListener('click', function () {
      document.getElementById('shanSearchInput').value = shan_btn.getAttribute('data-shan-kw');
      shan_doSearch(shan_btn.getAttribute('data-shan-kw'));
    });
  });
}

function shan_shopResultHtml(shan_shop) {
  return '<a class="shan_shop-card" href="detail.html?id=' + shan_shop.id + '">' +
    '<div class="shan_shop-card__cover"><img src="' + shan_escape(shan_shop.image) + '" alt="' + shan_escape(shan_shop.name) + '"></div>' +
    '<div class="shan_shop-card__body">' +
    '<p class="shan_shop-card__name">' + shan_escape(shan_shop.name) + '</p>' +
    '<div class="shan_shop-card__meta"><span class="shan_shop-card__rating"><svg class="shan_icon shan_icon--14"><use href="images/shan_icons.svg#shan_icon_star"></use></svg>' + Number(shan_shop.rating).toFixed(1) + '</span><span>月售 ' + shan_shop.monthly_sales + '</span></div>' +
    '<div class="shan_shop-card__tags"><span class="shan_tag">' + shan_escape(shan_shop.category_name || '美食') + '</span><span class="shan_tag">' + shan_shop.delivery_time + ' 分钟</span></div>' +
    '</div></a>';
}

function shan_doSearch(shan_kw) {
  var shan_keyword = String(shan_kw || '').trim();
  if (!shan_keyword) {
    shan_toast('请输入搜索关键词');
    return;
  }
  shan_pushHistory(shan_keyword);
  document.getElementById('shanKeywordPanel').style.display = 'none';
  var shan_panel = document.getElementById('shanSearchResult');
  var shan_box = document.getElementById('shanResultList');
  shan_panel.style.display = '';
  document.getElementById('shanResultTitle').textContent = '“' + shan_keyword + '”的搜索结果';
  shan_box.innerHTML = '<div class="shan_loading">搜索中...</div>';

  shan_request('/search?kw=' + encodeURIComponent(shan_keyword) + '&page=1&size=10')
    .then(function (shan_data) {
      var shan_html = '';
      if (shan_data.dishes && shan_data.dishes.length) {
        shan_html += '<p class="shan_section__title" style="font-size:13px;margin:4px 0 8px;">相关菜品</p>';
        shan_html += shan_data.dishes.map(function (shan_dish) {
          return '<a class="shan_shop-card" href="detail.html?id=' + shan_dish.shop_id + '">' +
            '<div class="shan_shop-card__cover"><img src="' + shan_escape(shan_dish.image) + '" alt="' + shan_escape(shan_dish.name) + '"></div>' +
            '<div class="shan_shop-card__body"><p class="shan_shop-card__name">' + shan_escape(shan_dish.name) + '</p>' +
            '<div class="shan_shop-card__meta"><span>' + shan_escape(shan_dish.shop_name || '') + '</span></div>' +
            '<div class="shan_shop-card__foot"><span class="shan_price--sm">￥' + shan_money(shan_dish.price) + '</span><span>去看看</span></div>' +
            '</div></a>';
        }).join('');
      }
      if (shan_data.list && shan_data.list.length) {
        shan_html += '<p class="shan_section__title" style="font-size:13px;margin:4px 0 8px;">相关商家</p>';
        shan_html += shan_data.list.map(shan_shopResultHtml).join('');
      }
      if (!shan_html) {
        shan_html = '<div class="shan_empty"><div class="shan_empty__icon"><svg class="shan_icon shan_icon--28"><use href="images/shan_icons.svg#shan_icon_search"></use></svg></div>没有找到与“' + shan_escape(shan_keyword) + '”相关的内容</div>';
      }
      shan_box.innerHTML = shan_html;
    })
    .catch(function (shan_error) {
      shan_box.innerHTML = '<div class="shan_empty">搜索失败，请稍后重试</div>';
      shan_toast(shan_error.message, 'error');
    });
}

document.addEventListener('DOMContentLoaded', function () {
  shan_renderHistory();
  shan_bindKeywords();

  document.getElementById('shanSearchForm').addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    shan_doSearch(document.getElementById('shanSearchInput').value);
  });

  document.getElementById('shanClearHistory').addEventListener('click', function () {
    localStorage.removeItem(SHAN_HISTORY_KEY);
    shan_renderHistory();
    shan_toast('已清空搜索历史');
  });

  var shan_initial = shan_qs('kw');
  if (shan_initial) {
    document.getElementById('shanSearchInput').value = shan_initial;
    shan_doSearch(shan_initial);
  }
});
