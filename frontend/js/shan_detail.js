﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：商家详情页脚本，使用 URLSearchParams 读取 id，渲染店铺、菜品、收藏、购物车与 AI 推荐。
 */
'use strict';

var shan_detailShop = null;
var shan_detailDishes = [];
var shan_detailTab = 'hot';
var shan_detailFavorite = false;

function shan_renderShop(shan_shop) {
  document.title = shan_shop.name + ' · 单海晟的美团';
  document.getElementById('shanShopCover').src = shan_shop.image;
  document.getElementById('shanShopName').textContent = shan_shop.name;
  document.getElementById('shanShopRating').textContent = Number(shan_shop.rating).toFixed(1);
  document.getElementById('shanShopSales').textContent = '月售 ' + shan_shop.monthly_sales;
  document.getElementById('shanShopTime').textContent = shan_shop.delivery_time + ' 分钟';
  document.getElementById('shanShopFee').textContent = '配送费 ￥' + shan_money(shan_shop.delivery_fee);
  document.getElementById('shanShopMin').textContent = '起送 ￥' + shan_money(shan_shop.min_order);
  document.getElementById('shanShopNotice').textContent = '公告：' + (shan_shop.notice || '欢迎光临本店');
  document.getElementById('shanShopAddress').textContent = shan_shop.address;
}

function shan_dishRowHtml(shan_dish) {
  var shan_cart = shan_getCart();
  var shan_qty = 0;
  if (shan_cart.shopId === shan_detailShop.id) {
    var shan_found = shan_cart.items.find(function (shan_row) {
      return shan_row.id === shan_dish.id;
    });
    shan_qty = shan_found ? shan_found.quantity : 0;
  }

  return '<article class="shan_dish shan_fade-in">' +
    '<div class="shan_dish__cover"><img src="' + shan_escape(shan_dish.image) + '" alt="' + shan_escape(shan_dish.name) + '"></div>' +
    '<div class="shan_dish__body">' +
    '<h3 class="shan_dish__name">' + shan_escape(shan_dish.name) + '</h3>' +
    '<p class="shan_dish__desc">' + shan_escape(shan_dish.description) + '</p>' +
    '<p class="shan_dish__desc">月售 ' + shan_dish.sales + ' 份</p>' +
    '<div class="shan_dish__foot">' +
    '<span class="shan_dish__price">￥' + shan_money(shan_dish.price) + '</span>' +
    '<div class="shan_stepper">' +
    '<button class="shan_stepper__btn shan_stepper__btn--minus" type="button" data-shan-dish="' + shan_dish.id + '" data-shan-act="minus" style="' + (shan_qty ? '' : 'display:none;') + '" aria-label="减少">' +
    '<svg class="shan_icon shan_icon--16"><use href="images/shan_icons.svg#shan_icon_minus"></use></svg></button>' +
    '<span class="shan_stepper__num" data-shan-num="' + shan_dish.id + '">' + (shan_qty || '') + '</span>' +
    '<button class="shan_stepper__btn" type="button" data-shan-dish="' + shan_dish.id + '" data-shan-act="plus" aria-label="添加">' +
    '<svg class="shan_icon shan_icon--16"><use href="images/shan_icons.svg#shan_icon_plus"></use></svg></button>' +
    '</div></div></div></article>';
}

function shan_renderDishes() {
  var shan_box = document.getElementById('shanDishList');
  var shan_list = shan_detailTab === 'hot'
    ? shan_detailDishes.filter(function (shan_dish) { return shan_dish.sales >= 500; })
    : shan_detailDishes;

  if (!shan_list.length) {
    shan_box.innerHTML = '<div class="shan_empty">暂无菜品</div>';
    return;
  }
  shan_box.innerHTML = shan_list.map(shan_dishRowHtml).join('');
}

function shan_refreshCartBar() {
  var shan_bar = document.getElementById('shanCartBar');
  var shan_cart = shan_getCart();
  if (!shan_detailShop || shan_cart.shopId !== shan_detailShop.id || !shan_cart.items.length) {
    shan_bar.style.display = 'none';
    return;
  }
  shan_bar.style.display = 'flex';
  var shan_goods = shan_cart.items.reduce(function (shan_sum, shan_item) {
    return shan_sum + Number(shan_item.price) * shan_item.quantity;
  }, 0);
  document.getElementById('shanCartTotal').textContent = '￥' + shan_money(shan_goods);
  document.getElementById('shanCartHint').textContent = shan_goods < Number(shan_detailShop.min_order)
    ? '还差 ￥' + shan_money(Number(shan_detailShop.min_order) - shan_goods) + ' 起送'
    : '另需配送费 ￥' + shan_money(shan_detailShop.delivery_fee);
  shan_refreshCartBadge();
}

function shan_updateQtyView(shan_dishId) {
  var shan_cart = shan_getCart();
  var shan_qty = 0;
  var shan_found = shan_cart.items.find(function (shan_row) {
    return shan_row.id === shan_dishId;
  });
  if (shan_found && shan_cart.shopId === shan_detailShop.id) {
    shan_qty = shan_found.quantity;
  }
  document.querySelectorAll('[data-shan-num="' + shan_dishId + '"]').forEach(function (shan_el) {
    shan_el.textContent = shan_qty || '';
  });
  document.querySelectorAll('[data-shan-dish="' + shan_dishId + '"][data-shan-act="minus"]').forEach(function (shan_el) {
    shan_el.style.display = shan_qty ? '' : 'none';
  });
  shan_refreshCartBar();
}

function shan_initFavorite() {
  var shan_btn = document.getElementById('shanFavoriteBtn');
  if (!shan_isLogin()) {
    shan_btn.addEventListener('click', function () {
      shan_toast('请先登录后再收藏');
      setTimeout(function () {
        location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + shan_detailShop.id);
      }, 600);
    });
    return;
  }

  shan_request('/favorites')
    .then(function (shan_rows) {
      shan_detailFavorite = shan_rows.some(function (shan_row) {
        return shan_row.id === shan_detailShop.id;
      });
      shan_renderFavorite();
    })
    .catch(function () {});

  shan_btn.addEventListener('click', function () {
    if (shan_detailFavorite) {
      shan_request('/favorites/' + shan_detailShop.id, { method: 'DELETE' })
        .then(function () {
          shan_detailFavorite = false;
          shan_renderFavorite();
          shan_toast('已取消收藏');
        })
        .catch(function (shan_error) { shan_toast(shan_error.message, 'error'); });
    } else {
      shan_request('/favorites', { method: 'POST', body: { shopId: shan_detailShop.id } })
        .then(function () {
          shan_detailFavorite = true;
          shan_renderFavorite();
          shan_toast('收藏成功');
        })
        .catch(function (shan_error) { shan_toast(shan_error.message, 'error'); });
    }
  });
}

function shan_renderFavorite() {
  document.getElementById('shanFavoriteText').textContent = shan_detailFavorite ? '已收藏' : '收藏';
  document.getElementById('shanFavoriteBtn').style.color = shan_detailFavorite ? '#E8B400' : '';
}

function shan_initAi() {
  document.getElementById('shanAiForm').addEventListener('submit', function (shan_event) {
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

    shan_request('/ai/recommend', { method: 'POST', body: { preference: shan_preference, shopId: shan_detailShop.id } })
      .then(function (shan_data) {
        shan_loading.classList.remove('shan_ai__loading--show');
        shan_result.innerHTML = '<p class="shan_ai__reply">' + shan_escape(shan_data.reply) + '</p>' +
          shan_data.dishes.map(function (shan_dish) {
            return '<div class="shan_ai__pick"><div><p class="shan_ai__pick-name">' + shan_escape(shan_dish.name) + '</p>' +
              '<p class="shan_ai__pick-reason">' + shan_escape(shan_dish.reason || '') + '</p></div>' +
              '<span class="shan_ai__pick-price">￥' + shan_money(shan_dish.price) + '</span></div>';
          }).join('');
        shan_result.classList.add('shan_ai__result--show');
      })
      .catch(function (shan_error) {
        shan_loading.classList.remove('shan_ai__loading--show');
        shan_toast(shan_error.message, 'error');
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  var shan_id = Number(shan_qs('id'));
  if (!shan_id) {
    shan_toast('缺少商家 ID，已返回首页', 'error');
    setTimeout(function () { location.href = 'index.html'; }, 800);
    return;
  }

  shan_request('/shops/' + shan_id)
    .then(function (shan_shop) {
      shan_detailShop = shan_shop;
      shan_detailDishes = shan_shop.dishes || [];
      shan_renderShop(shan_shop);
      shan_renderDishes();
      shan_refreshCartBar();
      shan_initFavorite();
      shan_initAi();
    })
    .catch(function (shan_error) {
      document.getElementById('shanDishList').innerHTML = '<div class="shan_empty">商家加载失败</div>';
      shan_toast(shan_error.message, 'error');
    });

  document.querySelectorAll('[data-dish-tab]').forEach(function (shan_btn) {
    shan_btn.addEventListener('click', function () {
      document.querySelectorAll('[data-dish-tab]').forEach(function (shan_el) {
        shan_el.classList.remove('shan_chip--active');
      });
      shan_btn.classList.add('shan_chip--active');
      shan_detailTab = shan_btn.getAttribute('data-dish-tab');
      var shan_review = document.getElementById('shanReviewPanel');
      var shan_dishes = document.getElementById('shanDishList');
      if (shan_detailTab === 'review') {
        shan_review.style.display = '';
        shan_dishes.style.display = 'none';
      } else {
        shan_review.style.display = 'none';
        shan_dishes.style.display = '';
        shan_renderDishes();
      }
    });
  });

  document.getElementById('shanDishList').addEventListener('click', function (shan_event) {
    var shan_btn = shan_event.target.closest('[data-shan-dish]');
    if (!shan_btn || !shan_detailShop) return;
    var shan_dishId = Number(shan_btn.getAttribute('data-shan-dish'));
    var shan_act = shan_btn.getAttribute('data-shan-act');
    var shan_dish = shan_detailDishes.find(function (shan_row) {
      return shan_row.id === shan_dishId;
    });
    if (!shan_dish) return;

    if (shan_act === 'plus') {
      var shan_added = shan_addToCart(shan_detailShop, shan_dish);
      if (shan_added) {
        shan_toast('已加入购物车');
      }
    } else {
      shan_changeQty(shan_dishId, -1);
    }
    shan_updateQtyView(shan_dishId);
  });

  window.addEventListener('scroll', function () {
    var shan_nav = document.getElementById('shanStickyNav');
    shan_nav.classList.toggle('shan_sticky-nav--scrolled', window.scrollY > 120);
  });
});
