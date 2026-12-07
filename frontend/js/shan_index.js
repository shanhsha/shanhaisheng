﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本，负责分类渲染、商家列表、轮播自动播放与 AI 点餐助手交互。
 */
'use strict';

/* ------------------ 轮播 ------------------ */
function shan_initBanner() {
  var shan_track = document.getElementById('shanBannerTrack');
  var shan_dots = document.querySelectorAll('#shanBannerDots .shan_banner__dot');
  if (!shan_track || !shan_dots.length) return;

  var shan_index = 0;
  var shan_total = shan_track.children.length;

  function shan_goTo(shan_next) {
    shan_index = (shan_next + shan_total) % shan_total;
    shan_track.style.transform = 'translateX(-' + shan_index * 100 + '%)';
    shan_dots.forEach(function (shan_dot, shan_i) {
      shan_dot.classList.toggle('shan_banner__dot--active', shan_i === shan_index);
    });
  }

  var shan_timer = setInterval(function () {
    shan_goTo(shan_index + 1);
  }, 3200);

  shan_dots.forEach(function (shan_dot, shan_i) {
    shan_dot.addEventListener('click', function () {
      clearInterval(shan_timer);
      shan_goTo(shan_i);
      shan_timer = setInterval(function () {
        shan_goTo(shan_index + 1);
      }, 3200);
    });
  });

  // 手势滑动切换
  var shan_startX = 0;
  shan_track.addEventListener('touchstart', function (shan_event) {
    shan_startX = shan_event.touches[0].clientX;
  }, { passive: true });
  shan_track.addEventListener('touchend', function (shan_event) {
    var shan_delta = shan_event.changedTouches[0].clientX - shan_startX;
    if (Math.abs(shan_delta) > 40) {
      shan_goTo(shan_index + (shan_delta < 0 ? 1 : -1));
    }
  });
}

/* ------------------ 分类 ------------------ */
function shan_renderCategories(shan_categories) {
  var shan_box = document.getElementById('shanCategoryList');
  shan_box.innerHTML = shan_categories.map(function (shan_item) {
    return '<a class="shan_category shan_fade-in" href="list.html?categoryId=' + shan_item.id + '">' +
      '<span class="shan_category__icon"><svg class="shan_icon shan_icon--28"><use href="images/shan_icons.svg#shan_icon_' + shan_escape(shan_item.icon) + '"></use></svg></span>' +
      '<span>' + shan_escape(shan_item.name) + '</span>' +
      '</a>';
  }).join('');
}

/* ------------------ 商家列表 ------------------ */
function shan_shopCardHtml(shan_shop) {
  return '<a class="shan_shop-card shan_fade-in" href="detail.html?id=' + shan_shop.id + '">' +
    '<div class="shan_shop-card__cover"><img src="' + shan_escape(shan_shop.image) + '" alt="' + shan_escape(shan_shop.name) + '"></div>' +
    '<div class="shan_shop-card__body">' +
    '<p class="shan_shop-card__name">' + shan_escape(shan_shop.name) + '</p>' +
    '<div class="shan_shop-card__meta">' +
    '<span class="shan_shop-card__rating"><svg class="shan_icon shan_icon--14"><use href="images/shan_icons.svg#shan_icon_star"></use></svg>' + Number(shan_shop.rating).toFixed(1) + '</span>' +
    '<span>月售 ' + shan_shop.monthly_sales + '</span>' +
    '<span>' + shan_shop.delivery_time + ' 分钟</span>' +
    '</div>' +
    '<div class="shan_shop-card__tags"><span class="shan_tag">' + shan_escape(shan_shop.category_name || '美食') + '</span><span class="shan_tag">配送费 ￥' + shan_money(shan_shop.delivery_fee) + '</span></div>' +
    '<div class="shan_shop-card__foot"><span>起送 ￥' + shan_money(shan_shop.min_order) + '</span><span class="shan_price--sm">' + shan_shop.monthly_sales + ' 人推荐</span></div>' +
    '</div></a>';
}

function shan_loadShops() {
  shan_request('/shops?page=1&size=6&sort=rating')
    .then(function (shan_data) {
      document.getElementById('shanShopList').innerHTML = shan_data.list.map(shan_shopCardHtml).join('');
    })
    .catch(function (shan_error) {
      document.getElementById('shanShopList').innerHTML = '<div class="shan_empty">商家加载失败，请稍后重试</div>';
      shan_toast(shan_error.message, 'error');
    });
}

/* ------------------ AI 助手 ------------------ */
function shan_initAi() {
  var shan_form = document.getElementById('shanAiForm');
  if (!shan_form) return;

  shan_form.addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_preference = document.getElementById('shanAiInput').value.trim();
    if (!shan_preference) {
      shan_toast('请先描述你的口味偏好');
      return;
    }

    var shan_loading = document.getElementById('shanAiLoading');
    var shan_result = document.getElementById('shanAiResult');
    shan_loading.classList.add('shan_ai__loading--show');
    shan_result.classList.remove('shan_ai__result--show');

    shan_request('/ai/recommend', { method: 'POST', body: { preference: shan_preference } })
      .then(function (shan_data) {
        shan_loading.classList.remove('shan_ai__loading--show');
        var shan_picks = shan_data.dishes.map(function (shan_dish) {
          return '<a class="shan_ai__pick" href="detail.html?id=' + shan_dish.id + '">' +
            '<div><p class="shan_ai__pick-name">' + shan_escape(shan_dish.name) + '</p>' +
            '<p class="shan_ai__pick-reason">' + shan_escape(shan_dish.reason || '') + '</p></div>' +
            '<span class="shan_ai__pick-price">￥' + shan_money(shan_dish.price) + '</span></a>';
        }).join('');
        shan_result.innerHTML = '<p class="shan_ai__reply">' + shan_escape(shan_data.reply) + '</p>' + shan_picks;
        shan_result.classList.add('shan_ai__result--show');
      })
      .catch(function (shan_error) {
        shan_loading.classList.remove('shan_ai__loading--show');
        shan_toast(shan_error.message, 'error');
      });
  });
}

/* ------------------ 初始化 ------------------ */
document.addEventListener('DOMContentLoaded', function () {
  shan_initBanner();
  shan_initAi();
  shan_loadShops();

  shan_request('/categories')
    .then(shan_renderCategories)
    .catch(function (shan_error) {
      shan_toast(shan_error.message, 'error');
    });
});
