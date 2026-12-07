﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：购物车脚本，负责本地购物车渲染、数量增减、总价联动与提交订单。
 */
'use strict';

function shan_cartItemHtml(shan_item) {
  return '<div class="shan_cart-item" style="box-shadow:none;padding:8px 0;margin-bottom:0;">' +
    '<div class="shan_dish__cover" style="width:56px;height:56px;"><img src="' + shan_escape(shan_item.image) + '" alt="' + shan_escape(shan_item.name) + '"></div>' +
    '<div class="shan_cart-item__body"><p class="shan_cart-item__name">' + shan_escape(shan_item.name) + '</p>' +
    '<p class="shan_cart-item__price">￥' + shan_money(shan_item.price) + '</p></div>' +
    '<div class="shan_stepper">' +
    '<button class="shan_stepper__btn shan_stepper__btn--minus" type="button" data-shan-cart-dish="' + shan_item.id + '" data-shan-act="minus" aria-label="减少">' +
    '<svg class="shan_icon shan_icon--16"><use href="images/shan_icons.svg#shan_icon_minus"></use></svg></button>' +
    '<span class="shan_stepper__num">' + shan_item.quantity + '</span>' +
    '<button class="shan_stepper__btn" type="button" data-shan-cart-dish="' + shan_item.id + '" data-shan-act="plus" aria-label="添加">' +
    '<svg class="shan_icon shan_icon--16"><use href="images/shan_icons.svg#shan_icon_plus"></use></svg></button>' +
    '</div></div>';
}

function shan_renderCart() {
  var shan_cart = shan_getCart();
  var shan_empty = document.getElementById('shanCartEmpty');
  var shan_content = document.getElementById('shanCartContent');

  if (!shan_cart.items.length) {
    shan_empty.style.display = '';
    shan_content.style.display = 'none';
    return;
  }

  shan_empty.style.display = 'none';
  shan_content.style.display = '';
  document.getElementById('shanCartShopName').textContent = shan_cart.shopName;
  document.getElementById('shanCartItems').innerHTML = shan_cart.items.map(shan_cartItemHtml).join('');

  var shan_goods = shan_cart.items.reduce(function (shan_sum, shan_item) {
    return shan_sum + Number(shan_item.price) * shan_item.quantity;
  }, 0);
  var shan_fee = Number(shan_cart.deliveryFee) || 0;
  var shan_total = shan_goods + shan_fee;

  document.getElementById('shanGoodsTotal').textContent = '￥' + shan_money(shan_goods);
  document.getElementById('shanDeliveryFee').textContent = '￥' + shan_money(shan_fee);
  document.getElementById('shanPayTotal').textContent = '￥' + shan_money(shan_total);

  var shan_submit = document.getElementById('shanSubmitOrder');
  var shan_tip = document.getElementById('shanCartTip');
  if (!shan_isLogin()) {
    shan_tip.textContent = '下单前请先登录';
    shan_submit.classList.add('shan_btn--disabled');
  } else if (shan_goods < Number(shan_cart.minOrder)) {
    shan_tip.textContent = '还差 ￥' + shan_money(Number(shan_cart.minOrder) - shan_goods) + ' 起送';
    shan_submit.classList.add('shan_btn--disabled');
  } else {
    shan_tip.textContent = '配送费 ￥' + shan_money(shan_fee) + '，预计 30 分钟送达';
    shan_submit.classList.remove('shan_btn--disabled');
  }
}

function shan_submitOrder() {
  if (!shan_isLogin()) {
    shan_toast('请先登录');
    setTimeout(function () {
      location.href = 'login.html?redirect=' + encodeURIComponent('cart.html');
    }, 600);
    return;
  }

  var shan_cart = shan_getCart();
  if (!shan_cart.items.length) {
    shan_toast('购物车为空');
    return;
  }
  var shan_address = document.getElementById('shanAddress').value.trim();
  if (shan_address.length < 5) {
    shan_toast('请填写完整的收货地址');
    return;
  }

  var shan_btn = document.getElementById('shanSubmitOrder');
  shan_btn.classList.add('shan_btn--disabled');
  shan_btn.textContent = '提交中...';

  shan_request('/orders', {
    method: 'POST',
    body: {
      shopId: shan_cart.shopId,
      address: shan_address,
      items: shan_cart.items.map(function (shan_item) {
        return { dishId: shan_item.id, quantity: shan_item.quantity };
      })
    }
  })
    .then(function (shan_order) {
      localStorage.setItem('shan_last_address', shan_address);
      shan_clearCart();
      shan_toast('下单成功，订单号 ' + shan_order.order_no);
      setTimeout(function () {
        location.href = 'orders.html';
      }, 900);
    })
    .catch(function (shan_error) {
      shan_btn.classList.remove('shan_btn--disabled');
      shan_btn.textContent = '提交订单';
      shan_toast(shan_error.message, 'error');
    });
}

document.addEventListener('DOMContentLoaded', function () {
  shan_renderCart();

  var shan_savedAddress = localStorage.getItem('shan_last_address') || '';
  if (shan_savedAddress) {
    document.getElementById('shanAddress').value = shan_savedAddress;
  }

  document.getElementById('shanCartItems').addEventListener('click', function (shan_event) {
    var shan_btn = shan_event.target.closest('[data-shan-cart-dish]');
    if (!shan_btn) return;
    var shan_id = Number(shan_btn.getAttribute('data-shan-cart-dish'));
    shan_changeQty(shan_id, shan_btn.getAttribute('data-shan-act') === 'plus' ? 1 : -1);
    shan_renderCart();
  });

  document.getElementById('shanClearCart').addEventListener('click', function () {
    if (!shan_getCart().items.length) {
      shan_toast('购物车已经是空的');
      return;
    }
    if (window.confirm('确定清空购物车吗？')) {
      shan_clearCart();
      shan_renderCart();
      shan_toast('已清空购物车');
    }
  });

  document.getElementById('shanSubmitOrder').addEventListener('click', shan_submitOrder);
});
