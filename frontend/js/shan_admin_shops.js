﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：商家管理脚本，实现商家列表、搜索、分页与新增编辑删除。
 */
'use strict';

var shan_shopState = { page: 1, size: 10, kw: '', list: [] };

function shan_shopRowsHtml(shan_rows) {
  if (!shan_rows.length) {
    return '<tr><td colspan="10"><div class="shan_admin__empty">暂无商家数据</div></td></tr>';
  }
  return shan_rows.map(function (shan_shop) {
    return '<tr>' +
      '<td>' + shan_shop.id + '</td>' +
      '<td><img class="shan_admin__thumb" src="' + shan_adminEscape(shan_shop.image) + '" alt="封面"></td>' +
      '<td>' + shan_adminEscape(shan_shop.name) + '</td>' +
      '<td>' + shan_adminEscape(shan_shop.category_name || '-') + '</td>' +
      '<td>' + Number(shan_shop.rating).toFixed(1) + '</td>' +
      '<td>' + shan_shop.monthly_sales + '</td>' +
      '<td>' + shan_shop.delivery_time + ' 分钟 / ￥' + Number(shan_shop.delivery_fee).toFixed(2) + '</td>' +
      '<td>￥' + Number(shan_shop.min_order).toFixed(2) + '</td>' +
      '<td><span class="shan_admin__tag ' + (shan_shop.status ? 'shan_admin__tag--on' : 'shan_admin__tag--off') + '">' + (shan_shop.status ? '营业中' : '休息中') + '</span></td>' +
      '<td><button class="shan_admin__btn shan_admin__btn--ghost shan_admin__btn--sm" type="button" data-shan-edit="' + shan_shop.id + '">编辑</button> ' +
      '<button class="shan_admin__btn shan_admin__btn--danger shan_admin__btn--sm" type="button" data-shan-delete="' + shan_shop.id + '">删除</button></td>' +
      '</tr>';
  }).join('');
}

function shan_loadShops() {
  shan_adminRequest('/admin/shops?page=' + shan_shopState.page + '&size=' + shan_shopState.size + '&kw=' + encodeURIComponent(shan_shopState.kw))
    .then(function (shan_data) {
      shan_shopState.list = shan_data.list;
      document.getElementById('shanShopTableBody').innerHTML = shan_shopRowsHtml(shan_data.list);
      document.getElementById('shanShopTotal').textContent = shan_data.total;
      shan_adminRenderPager('shanShopPager', shan_data.page, shan_data.size, shan_data.total, function (shan_next) {
        shan_shopState.page = shan_next;
        shan_loadShops();
      });
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

function shan_fillCategorySelect() {
  shan_adminRequest('/categories')
    .then(function (shan_rows) {
      document.getElementById('shanShopCategory').innerHTML = shan_rows.map(function (shan_item) {
        return '<option value="' + shan_item.id + '">' + shan_adminEscape(shan_item.name) + '</option>';
      }).join('');
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

function shan_resetShopForm() {
  document.getElementById('shanShopModalTitle').textContent = '新增商家';
  document.getElementById('shanShopId').value = '';
  document.getElementById('shanShopName').value = '';
  document.getElementById('shanShopImage').value = '/images/shan_shop_1.jpg';
  document.getElementById('shanShopRating').value = '4.8';
  document.getElementById('shanShopSales').value = '0';
  document.getElementById('shanShopTime').value = '30';
  document.getElementById('shanShopFee').value = '3';
  document.getElementById('shanShopMin').value = '20';
  document.getElementById('shanShopAddress').value = '';
  document.getElementById('shanShopNotice').value = '';
  document.getElementById('shanShopStatus').value = '1';
}

function shan_editShop(shan_id) {
  var shan_shop = shan_shopState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!shan_shop) return;
  document.getElementById('shanShopModalTitle').textContent = '编辑商家 #' + shan_shop.id;
  document.getElementById('shanShopId').value = shan_shop.id;
  document.getElementById('shanShopName').value = shan_shop.name;
  document.getElementById('shanShopCategory').value = String(shan_shop.category_id);
  document.getElementById('shanShopImage').value = shan_shop.image;
  document.getElementById('shanShopRating').value = shan_shop.rating;
  document.getElementById('shanShopSales').value = shan_shop.monthly_sales;
  document.getElementById('shanShopTime').value = shan_shop.delivery_time;
  document.getElementById('shanShopFee').value = shan_shop.delivery_fee;
  document.getElementById('shanShopMin').value = shan_shop.min_order;
  document.getElementById('shanShopAddress').value = shan_shop.address;
  document.getElementById('shanShopNotice').value = shan_shop.notice;
  document.getElementById('shanShopStatus').value = String(shan_shop.status);
  shan_adminOpenModal('shanShopModal');
}

function shan_deleteShop(shan_id) {
  var shan_shop = shan_shopState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!window.confirm('确定删除商家“' + (shan_shop ? shan_shop.name : shan_id) + '”吗？删除后不可恢复。')) return;
  shan_adminRequest('/admin/shops/' + shan_id, { method: 'DELETE' })
    .then(function () {
      shan_adminToast('删除成功');
      shan_loadShops();
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_adminGuard()) return;
  shan_adminInitShell();
  shan_fillCategorySelect();
  shan_loadShops();

  document.getElementById('shanShopSearch').addEventListener('click', function () {
    shan_shopState.kw = document.getElementById('shanShopKeyword').value.trim();
    shan_shopState.page = 1;
    shan_loadShops();
  });
  document.getElementById('shanShopKeyword').addEventListener('keydown', function (shan_event) {
    if (shan_event.key === 'Enter') {
      shan_event.preventDefault();
      document.getElementById('shanShopSearch').click();
    }
  });

  document.getElementById('shanShopCreate').addEventListener('click', function () {
    shan_resetShopForm();
    shan_adminOpenModal('shanShopModal');
  });

  document.getElementById('shanShopTableBody').addEventListener('click', function (shan_event) {
    var shan_editBtn = shan_event.target.closest('[data-shan-edit]');
    var shan_deleteBtn = shan_event.target.closest('[data-shan-delete]');
    if (shan_editBtn) shan_editShop(Number(shan_editBtn.getAttribute('data-shan-edit')));
    if (shan_deleteBtn) shan_deleteShop(Number(shan_deleteBtn.getAttribute('data-shan-delete')));
  });

  document.getElementById('shanShopForm').addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_id = Number(document.getElementById('shanShopId').value);
    var shan_body = {
      name: document.getElementById('shanShopName').value.trim(),
      categoryId: Number(document.getElementById('shanShopCategory').value),
      image: document.getElementById('shanShopImage').value.trim(),
      rating: Number(document.getElementById('shanShopRating').value),
      monthlySales: Number(document.getElementById('shanShopSales').value),
      deliveryTime: Number(document.getElementById('shanShopTime').value),
      deliveryFee: Number(document.getElementById('shanShopFee').value),
      minOrder: Number(document.getElementById('shanShopMin').value),
      address: document.getElementById('shanShopAddress').value.trim(),
      notice: document.getElementById('shanShopNotice').value.trim(),
      status: Number(document.getElementById('shanShopStatus').value)
    };

    if (!shan_body.name || !shan_body.categoryId || !shan_body.address) {
      shan_adminToast('商家名称、分类与地址不能为空', true);
      return;
    }
    if (!(shan_body.rating >= 0 && shan_body.rating <= 5)) {
      shan_adminToast('评分需在 0-5 之间', true);
      return;
    }

    shan_adminRequest(shan_id ? '/admin/shops/' + shan_id : '/admin/shops', {
      method: shan_id ? 'PUT' : 'POST',
      body: shan_body
    })
      .then(function () {
        shan_adminToast(shan_id ? '修改成功' : '新增成功');
        shan_adminCloseModal('shanShopModal');
        shan_loadShops();
      })
      .catch(function (shan_error) {
        shan_adminToast(shan_error.message, true);
      });
  });
});
