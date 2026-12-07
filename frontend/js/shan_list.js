﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：商家列表页脚本，实现分类筛选、排序切换与分页加载更多。
 */
'use strict';

var shan_listState = {
  categoryId: Number(shan_qs('categoryId')) || 0,
  sort: 'default',
  page: 1,
  size: 6,
  total: 0,
  loading: false
};

function shan_listShopHtml(shan_shop) {
  return '<a class="shan_shop-card shan_fade-in" href="detail.html?id=' + shan_shop.id + '">' +
    '<div class="shan_shop-card__cover"><img src="' + shan_escape(shan_shop.image) + '" alt="' + shan_escape(shan_shop.name) + '"></div>' +
    '<div class="shan_shop-card__body">' +
    '<p class="shan_shop-card__name">' + shan_escape(shan_shop.name) + '</p>' +
    '<div class="shan_shop-card__meta">' +
    '<span class="shan_shop-card__rating"><svg class="shan_icon shan_icon--14"><use href="images/shan_icons.svg#shan_icon_star"></use></svg>' + Number(shan_shop.rating).toFixed(1) + '</span>' +
    '<span>月售 ' + shan_shop.monthly_sales + '</span>' +
    '<span>' + shan_shop.delivery_time + ' 分钟</span>' +
    '</div>' +
    '<div class="shan_shop-card__tags"><span class="shan_tag">' + shan_escape(shan_shop.category_name || '美食') + '</span><span class="shan_tag">起送 ￥' + shan_money(shan_shop.min_order) + '</span></div>' +
    '<div class="shan_shop-card__foot"><span>配送费 ￥' + shan_money(shan_shop.delivery_fee) + '</span><span style="color:#FF8A00;">' + (shan_shop.status ? '营业中' : '休息中') + '</span></div>' +
    '</div></a>';
}

function shan_renderCategoryFilter(shan_categories) {
  var shan_box = document.getElementById('shanCategoryFilter');
  var shan_html = '<button class="shan_chip' + (shan_listState.categoryId === 0 ? ' shan_chip--active' : '') + '" type="button" data-category="0">全部</button>';
  shan_html += shan_categories.map(function (shan_item) {
    return '<button class="shan_chip' + (shan_listState.categoryId === shan_item.id ? ' shan_chip--active' : '') + '" type="button" data-category="' + shan_item.id + '">' + shan_escape(shan_item.name) + '</button>';
  }).join('');
  shan_box.innerHTML = shan_html;

  shan_box.querySelectorAll('.shan_chip').forEach(function (shan_chip) {
    shan_chip.addEventListener('click', function () {
      shan_box.querySelectorAll('.shan_chip').forEach(function (shan_el) {
        shan_el.classList.remove('shan_chip--active');
      });
      shan_chip.classList.add('shan_chip--active');
      shan_listState.categoryId = Number(shan_chip.getAttribute('data-category'));
      shan_listState.page = 1;
      document.getElementById('shanShopList').innerHTML = '';
      shan_loadShopList(false);
    });
  });
}

function shan_loadShopList(shan_append) {
  if (shan_listState.loading) return;
  shan_listState.loading = true;
  var shan_tip = document.getElementById('shanListTip');
  shan_tip.textContent = '加载中...';

  var shan_query = '?page=' + shan_listState.page + '&size=' + shan_listState.size + '&sort=' + shan_listState.sort;
  if (shan_listState.categoryId) {
    shan_query += '&categoryId=' + shan_listState.categoryId;
  }

  shan_request('/shops' + shan_query)
    .then(function (shan_data) {
      shan_listState.total = shan_data.total;
      var shan_box = document.getElementById('shanShopList');
      var shan_html = shan_data.list.map(shan_listShopHtml).join('');
      if (!shan_html) {
        shan_box.innerHTML = '<div class="shan_empty"><div class="shan_empty__icon"><svg class="shan_icon shan_icon--28"><use href="images/shan_icons.svg#shan_icon_shop"></use></svg></div>该分类暂无商家</div>';
        shan_tip.textContent = '';
      } else if (shan_append) {
        shan_box.insertAdjacentHTML('beforeend', shan_html);
      } else {
        shan_box.innerHTML = shan_html;
      }

      if (shan_listState.page * shan_listState.size < shan_listState.total) {
        shan_tip.innerHTML = '<button class="shan_btn shan_btn--sm shan_btn--ghost" type="button" id="shanLoadMore">加载更多（' + shan_listState.total + ' 家）</button>';
        document.getElementById('shanLoadMore').addEventListener('click', function () {
          shan_listState.page += 1;
          shan_loadShopList(true);
        });
      } else {
        shan_tip.textContent = shan_listState.total ? '已经到底啦' : '';
      }
    })
    .catch(function (shan_error) {
      shan_tip.textContent = '加载失败，请稍后重试';
      shan_toast(shan_error.message, 'error');
    })
    .then(function () {
      shan_listState.loading = false;
    });
}

document.addEventListener('DOMContentLoaded', function () {
  shan_request('/categories')
    .then(shan_renderCategoryFilter)
    .catch(function (shan_error) {
      shan_toast(shan_error.message, 'error');
    });
  shan_loadShopList(false);

  document.querySelectorAll('#shanSortBar .shan_sort__item').forEach(function (shan_btn) {
    shan_btn.addEventListener('click', function () {
      document.querySelectorAll('#shanSortBar .shan_sort__item').forEach(function (shan_el) {
        shan_el.classList.remove('shan_sort__item--active');
      });
      shan_btn.classList.add('shan_sort__item--active');
      shan_listState.sort = shan_btn.getAttribute('data-sort');
      shan_listState.page = 1;
      document.getElementById('shanShopList').innerHTML = '';
      shan_loadShopList(false);
    });
  });
});
