﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：菜品管理脚本，实现菜品列表、按商家与名称搜索、分页与增删改查。
 */
'use strict';

var shan_dishState = { page: 1, size: 10, kw: '', shopId: 0, list: [], shops: [] };

function shan_dishRowsHtml(shan_rows) {
  if (!shan_rows.length) {
    return '<tr><td colspan="8"><div class="shan_admin__empty">暂无菜品数据</div></td></tr>';
  }
  return shan_rows.map(function (shan_dish) {
    return '<tr>' +
      '<td>' + shan_dish.id + '</td>' +
      '<td><img class="shan_admin__thumb" src="' + shan_adminEscape(shan_dish.image) + '" alt="菜品"></td>' +
      '<td>' + shan_adminEscape(shan_dish.name) + '</td>' +
      '<td>' + shan_adminEscape(shan_dish.shop_name || '-') + '</td>' +
      '<td>￥' + Number(shan_dish.price).toFixed(2) + '</td>' +
      '<td>' + shan_dish.sales + '</td>' +
      '<td><span class="shan_admin__tag ' + (shan_dish.status ? 'shan_admin__tag--on' : 'shan_admin__tag--off') + '">' + (shan_dish.status ? '已上架' : '已下架') + '</span></td>' +
      '<td><button class="shan_admin__btn shan_admin__btn--ghost shan_admin__btn--sm" type="button" data-shan-edit="' + shan_dish.id + '">编辑</button> ' +
      '<button class="shan_admin__btn shan_admin__btn--danger shan_admin__btn--sm" type="button" data-shan-delete="' + shan_dish.id + '">删除</button></td>' +
      '</tr>';
  }).join('');
}

function shan_loadDishes() {
  var shan_query = '/admin/dishes?page=' + shan_dishState.page + '&size=' + shan_dishState.size +
    '&kw=' + encodeURIComponent(shan_dishState.kw) + '&shopId=' + shan_dishState.shopId;
  shan_adminRequest(shan_query)
    .then(function (shan_data) {
      shan_dishState.list = shan_data.list;
      document.getElementById('shanDishTableBody').innerHTML = shan_dishRowsHtml(shan_data.list);
      document.getElementById('shanDishTotal').textContent = shan_data.total;
      shan_adminRenderPager('shanDishPager', shan_data.page, shan_data.size, shan_data.total, function (shan_next) {
        shan_dishState.page = shan_next;
        shan_loadDishes();
      });
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

function shan_loadShopOptions() {
  shan_adminRequest('/admin/shops?page=1&size=50')
    .then(function (shan_data) {
      shan_dishState.shops = shan_data.list;
      var shan_options = shan_data.list.map(function (shan_shop) {
        return '<option value="' + shan_shop.id + '">' + shan_adminEscape(shan_shop.name) + '</option>';
      }).join('');
      document.getElementById('shanDishShopFilter').innerHTML = '<option value="0">全部商家</option>' + shan_options;
      document.getElementById('shanDishShop').innerHTML = shan_options;
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

function shan_resetDishForm() {
  document.getElementById('shanDishModalTitle').textContent = '新增菜品';
  document.getElementById('shanDishId').value = '';
  document.getElementById('shanDishName').value = '';
  document.getElementById('shanDishImage').value = '/images/shan_dish_burger.jpg';
  document.getElementById('shanDishPrice').value = '';
  document.getElementById('shanDishSales').value = '0';
  document.getElementById('shanDishDesc').value = '';
  document.getElementById('shanDishStatus').value = '1';
  if (shan_dishState.shops.length) {
    document.getElementById('shanDishShop').value = String(shan_dishState.shops[0].id);
  }
}

function shan_editDish(shan_id) {
  var shan_dish = shan_dishState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!shan_dish) return;
  document.getElementById('shanDishModalTitle').textContent = '编辑菜品 #' + shan_dish.id;
  document.getElementById('shanDishId').value = shan_dish.id;
  document.getElementById('shanDishName').value = shan_dish.name;
  document.getElementById('shanDishShop').value = String(shan_dish.shop_id);
  document.getElementById('shanDishImage').value = shan_dish.image;
  document.getElementById('shanDishPrice').value = shan_dish.price;
  document.getElementById('shanDishSales').value = shan_dish.sales;
  document.getElementById('shanDishDesc').value = shan_dish.description;
  document.getElementById('shanDishStatus').value = String(shan_dish.status);
  shan_adminOpenModal('shanDishModal');
}

function shan_deleteDish(shan_id) {
  var shan_dish = shan_dishState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!window.confirm('确定删除菜品“' + (shan_dish ? shan_dish.name : shan_id) + '”吗？')) return;
  shan_adminRequest('/admin/dishes/' + shan_id, { method: 'DELETE' })
    .then(function () {
      shan_adminToast('删除成功');
      shan_loadDishes();
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_adminGuard()) return;
  shan_adminInitShell();
  shan_loadShopOptions();
  shan_loadDishes();

  document.getElementById('shanDishSearch').addEventListener('click', function () {
    shan_dishState.kw = document.getElementById('shanDishKeyword').value.trim();
    shan_dishState.shopId = Number(document.getElementById('shanDishShopFilter').value);
    shan_dishState.page = 1;
    shan_loadDishes();
  });

  document.getElementById('shanDishShopFilter').addEventListener('change', function () {
    document.getElementById('shanDishSearch').click();
  });

  document.getElementById('shanDishCreate').addEventListener('click', function () {
    shan_resetDishForm();
    shan_adminOpenModal('shanDishModal');
  });

  document.getElementById('shanDishTableBody').addEventListener('click', function (shan_event) {
    var shan_editBtn = shan_event.target.closest('[data-shan-edit]');
    var shan_deleteBtn = shan_event.target.closest('[data-shan-delete]');
    if (shan_editBtn) shan_editDish(Number(shan_editBtn.getAttribute('data-shan-edit')));
    if (shan_deleteBtn) shan_deleteDish(Number(shan_deleteBtn.getAttribute('data-shan-delete')));
  });

  document.getElementById('shanDishForm').addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_id = Number(document.getElementById('shanDishId').value);
    var shan_body = {
      name: document.getElementById('shanDishName').value.trim(),
      shopId: Number(document.getElementById('shanDishShop').value),
      image: document.getElementById('shanDishImage').value.trim(),
      price: Number(document.getElementById('shanDishPrice').value),
      sales: Number(document.getElementById('shanDishSales').value),
      description: document.getElementById('shanDishDesc').value.trim(),
      status: Number(document.getElementById('shanDishStatus').value)
    };

    if (!shan_body.name || !shan_body.shopId) {
      shan_adminToast('菜品名称与所属商家不能为空', true);
      return;
    }
    if (!(shan_body.price > 0)) {
      shan_adminToast('价格必须大于 0', true);
      return;
    }

    shan_adminRequest(shan_id ? '/admin/dishes/' + shan_id : '/admin/dishes', {
      method: shan_id ? 'PUT' : 'POST',
      body: shan_body
    })
      .then(function () {
        shan_adminToast(shan_id ? '修改成功' : '新增成功');
        shan_adminCloseModal('shanDishModal');
        shan_loadDishes();
      })
      .catch(function (shan_error) {
        shan_adminToast(shan_error.message, true);
      });
  });
});
