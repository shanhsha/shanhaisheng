/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本，负责双列商家信息流渲染、服务入口提示与「小团」AI 点餐弹层交互。
 */
(function () {
  'use strict';

  /* ------------------ 商家信息流 ------------------ */
  function shan_shopCardHtml(shan_shop, shan_index) {
    var shan_tall = shan_index % 4 === 0 ? ' shan_home-card--tall' : '';
    var shan_fee = Number(shan_shop.delivery_fee) || 0;
    return '<a class="shan_home-card shan_fade-in' + shan_tall + '" href="detail.html?id=' + shan_shop.id + '">' +
      '<div class="shan_home-card__cover">' +
      '<img src="' + shan_escape(shan_shop.image) + '" alt="' + shan_escape(shan_shop.name) + '" loading="lazy">' +
      '<span class="shan_home-card__eta">外卖 · ' + shan_shop.delivery_time + '分钟</span>' +
      '</div>' +
      '<div class="shan_home-card__body">' +
      '<p class="shan_home-card__name"><span class="shan_home-card__coupon">神券</span>' + shan_escape(shan_shop.name) + '</p>' +
      '<p class="shan_home-card__meta">' +
      '<span class="shan_home-card__rating"><svg class="shan_icon shan_icon--12"><use href="images/shan_icons.svg#shan_icon_star"></use></svg>' + Number(shan_shop.rating).toFixed(1) + '</span>' +
      '<span>月售 ' + shan_shop.monthly_sales + '</span>' +
      '<span>起送 ￥' + Number(shan_shop.min_order) + '</span>' +
      '</p>' +
      '<div class="shan_home-card__promos">' +
      '<span class="shan_home-card__promo">配送 ￥' + shan_fee + '</span>' +
      '<span class="shan_home-card__promo shan_home-card__promo--plain">' + shan_escape(shan_shop.category_name || '美食') + '</span>' +
      '</div>' +
      '</div></a>';
  }

  function shan_loadFeed() {
    shan_request('/shops?page=1&size=10')
      .then(function (shan_data) {
        var shan_cols = ['', ''];
        // 按下标奇偶分到左右两列，模拟双列瀑布流
        shan_data.list.forEach(function (shan_shop, shan_i) {
          shan_cols[shan_i % 2] += shan_shopCardHtml(shan_shop, shan_i);
        });
        document.getElementById('shanHomeFeed').innerHTML =
          '<div class="shan_home-col">' + shan_cols[0] + '</div>' +
          '<div class="shan_home-col">' + shan_cols[1] + '</div>';
      })
      .catch(function (shan_error) {
        document.getElementById('shanHomeFeed').innerHTML = '<div class="shan_empty">商家加载失败，请稍后重试</div>';
        shan_toast(shan_error.message, 'error');
      });
  }

  /* ------------------ 服务入口提示 ------------------ */
  function shan_initSoon() {
    document.addEventListener('click', function (shan_event) {
      var shan_target = shan_event.target.closest('[data-shan-soon]');
      if (!shan_target) return;
      shan_event.preventDefault();
      shan_toast('「' + shan_target.getAttribute('data-shan-soon') + '」正在建设中，先点外卖吧～');
    });
  }

  /* ------------------ 小团 AI 点餐弹层 ------------------ */
  function shan_initTuan() {
    var shan_sheet = document.getElementById('shanTuanSheet');
    var shan_openBtn = document.getElementById('shanTuanBtn');
    var shan_input = document.getElementById('shanAiInput');
    if (!shan_sheet || !shan_openBtn) return;

    function shan_setSheet(shan_open) {
      shan_sheet.classList.toggle('shan_sheet--open', shan_open);
      document.body.classList.toggle('shan_noscroll', shan_open);
      if (shan_open && shan_input) {
        setTimeout(function () {
          shan_input.focus();
        }, 260);
      }
    }

    shan_openBtn.addEventListener('click', function () {
      shan_setSheet(true);
    });

    shan_sheet.querySelectorAll('[data-shan-sheet-close]').forEach(function (shan_el) {
      shan_el.addEventListener('click', function () {
        shan_setSheet(false);
      });
    });

    document.addEventListener('keydown', function (shan_event) {
      if (shan_event.key === 'Escape' && shan_sheet.classList.contains('shan_sheet--open')) {
        shan_setSheet(false);
      }
    });

    // 快捷口味标签
    shan_sheet.querySelectorAll('[data-shan-quick]').forEach(function (shan_el) {
      shan_el.addEventListener('click', function () {
        shan_input.value = shan_el.getAttribute('data-shan-quick');
        shan_input.focus();
      });
    });

    var shan_form = document.getElementById('shanAiForm');
    if (!shan_form) return;

    shan_form.addEventListener('submit', function (shan_event) {
      shan_event.preventDefault();
      var shan_preference = shan_input.value.trim();
      if (!shan_preference) {
        shan_toast('请先描述你的口味偏好');
        return;
      }

      var shan_loading = document.getElementById('shanAiLoading');
      var shan_result = document.getElementById('shanAiResult');
      shan_loading.classList.add('shan_tuan__loading--show');
      shan_result.classList.remove('shan_tuan__result--show');

      shan_request('/ai/recommend', { method: 'POST', body: { preference: shan_preference } })
        .then(function (shan_data) {
          shan_loading.classList.remove('shan_tuan__loading--show');
          var shan_picks = shan_data.dishes.map(function (shan_dish) {
            return '<a class="shan_tuan__pick" href="detail.html?id=' + shan_dish.id + '">' +
              '<div><p class="shan_tuan__pick-name">' + shan_escape(shan_dish.name) + '</p>' +
              '<p class="shan_tuan__pick-reason">' + shan_escape(shan_dish.reason || '') + '</p></div>' +
              '<span class="shan_tuan__pick-price">￥' + shan_money(shan_dish.price) + '</span></a>';
          }).join('');
          shan_result.innerHTML = '<p class="shan_tuan__reply">' + shan_escape(shan_data.reply) + '</p>' + shan_picks;
          shan_result.classList.add('shan_tuan__result--show');
        })
        .catch(function (shan_error) {
          shan_loading.classList.remove('shan_tuan__loading--show');
          shan_toast(shan_error.message, 'error');
        });
    });
  }

  /* ------------------ 初始化 ------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    shan_loadFeed();
    shan_initSoon();
    shan_initTuan();
  });
})();
