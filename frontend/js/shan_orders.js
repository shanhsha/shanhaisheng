﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：订单页脚本，加载订单列表、状态筛选并展示订单详情弹层。
 */
'use strict';

var shan_orderStatus = '';

function shan_orderHtml(shan_order) {
  var shan_items = shan_order.items || [];
  return '<article class="shan_order shan_fade-in" data-shan-order="' + shan_order.id + '">' +
    '<div class="shan_order__head">' +
    '<div class="shan_order__shop"><svg class="shan_icon shan_icon--18"><use href="images/shan_icons.svg#shan_icon_shop"></use></svg>' + shan_escape(shan_order.shop_name || '商家') + '</div>' +
    '<span class="shan_order__status' + shan_statusClass(shan_order.status) + '">' + shan_statusText(shan_order.status) + '</span>' +
    '</div>' +
    '<div class="shan_order__items">' +
    shan_items.map(function (shan_item) {
      return '<div class="shan_order__item"><span>' + shan_escape(shan_item.dish_name) + ' × ' + shan_item.quantity + '</span><span>￥' + shan_money(Number(shan_item.price) * shan_item.quantity) + '</span></div>';
    }).join('') +
    '</div>' +
    '<div class="shan_order__foot"><span>' + shan_escape(shan_order.created_at ? String(shan_order.created_at).replace('T', ' ').slice(0, 16) : '') + '</span>' +
    '<span>合计 <span class="shan_order__total">￥' + shan_money(shan_order.total_amount) + '</span></span></div>' +
    '</article>';
}

function shan_loadOrders() {
  var shan_box = document.getElementById('shanOrderList');
  var shan_tip = document.getElementById('shanOrderTip');
  shan_tip.textContent = '加载中...';
  var shan_query = '/orders?page=1&size=20' + (shan_orderStatus ? '&status=' + shan_orderStatus : '');

  shan_request(shan_query)
    .then(function (shan_data) {
      if (!shan_data.list.length) {
        shan_box.innerHTML = '<div class="shan_empty"><div class="shan_empty__icon"><svg class="shan_icon shan_icon--28"><use href="images/shan_icons.svg#shan_icon_order"></use></svg></div>暂无订单，去下一单吧</div>';
        shan_tip.textContent = '';
        return;
      }
      shan_box.innerHTML = shan_data.list.map(shan_orderHtml).join('');
      shan_tip.textContent = '共 ' + shan_data.total + ' 笔订单';
    })
    .catch(function (shan_error) {
      shan_tip.textContent = '';
      shan_box.innerHTML = '<div class="shan_empty">订单加载失败，请重新登录后重试</div>';
      shan_toast(shan_error.message, 'error');
    });
}

function shan_openOrderSheet(shan_orderId) {
  shan_request('/orders/' + shan_orderId)
    .then(function (shan_order) {
      document.getElementById('shanOrderDetail').innerHTML =
        '<div class="shan_card" style="box-shadow:none;padding:0;">' +
        '<div class="shan_summary-row"><span>订单号</span><span>' + shan_escape(shan_order.order_no) + '</span></div>' +
        '<div class="shan_summary-row"><span>商家</span><span>' + shan_escape(shan_order.shop_name || '') + '</span></div>' +
        '<div class="shan_summary-row"><span>状态</span><span>' + shan_statusText(shan_order.status) + '</span></div>' +
        '<div class="shan_summary-row"><span>收货地址</span><span style="max-width:60%;text-align:right;">' + shan_escape(shan_order.address) + '</span></div>' +
        '<div class="shan_summary-row"><span>下单时间</span><span>' + String(shan_order.created_at).replace('T', ' ').slice(0, 19) + '</span></div>' +
        '<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #EFEFEF;">' +
        shan_order.items.map(function (shan_item) {
          return '<div class="shan_order__item"><span>' + shan_escape(shan_item.dish_name) + ' × ' + shan_item.quantity + '</span><span>￥' + shan_money(Number(shan_item.price) * shan_item.quantity) + '</span></div>';
        }).join('') +
        '</div>' +
        '<div class="shan_summary-row shan_summary-row--total" style="margin-top:6px;"><span>合计</span><span>￥' + shan_money(shan_order.total_amount) + '</span></div>' +
        '</div>';
      document.getElementById('shanOrderSheet').classList.add('shan_sheet--open');
    })
    .catch(function (shan_error) {
      shan_toast(shan_error.message, 'error');
    });
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_requireLogin()) return;
  shan_loadOrders();

  document.getElementById('shanOrderFilter').addEventListener('click', function (shan_event) {
    var shan_btn = shan_event.target.closest('.shan_chip');
    if (!shan_btn) return;
    document.querySelectorAll('#shanOrderFilter .shan_chip').forEach(function (shan_el) {
      shan_el.classList.remove('shan_chip--active');
    });
    shan_btn.classList.add('shan_chip--active');
    shan_orderStatus = shan_btn.getAttribute('data-status');
    shan_loadOrders();
  });

  document.getElementById('shanOrderList').addEventListener('click', function (shan_event) {
    var shan_card = shan_event.target.closest('[data-shan-order]');
    if (shan_card) {
      shan_openOrderSheet(Number(shan_card.getAttribute('data-shan-order')));
    }
  });

  document.querySelectorAll('[data-shan-close-sheet]').forEach(function (shan_el) {
    shan_el.addEventListener('click', function () {
      document.getElementById('shanOrderSheet').classList.remove('shan_sheet--open');
    });
  });
});
