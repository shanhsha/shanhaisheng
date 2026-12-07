﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心脚本，加载当前用户资料与收藏列表，支持取消收藏与退出登录。
 */
'use strict';

function shan_favoriteHtml(shan_shop) {
  return '<article class="shan_shop-card" data-shan-favorite="' + shan_shop.id + '">' +
    '<a class="shan_shop-card__cover" href="detail.html?id=' + shan_shop.id + '"><img src="' + shan_escape(shan_shop.image) + '" alt="' + shan_escape(shan_shop.name) + '"></a>' +
    '<div class="shan_shop-card__body">' +
    '<a class="shan_shop-card__name" href="detail.html?id=' + shan_shop.id + '">' + shan_escape(shan_shop.name) + '</a>' +
    '<div class="shan_shop-card__meta"><span class="shan_shop-card__rating"><svg class="shan_icon shan_icon--14"><use href="images/shan_icons.svg#shan_icon_star"></use></svg>' + Number(shan_shop.rating).toFixed(1) + '</span><span>月售 ' + shan_shop.monthly_sales + '</span></div>' +
    '<div class="shan_shop-card__foot"><span>' + shan_escape(shan_shop.category_name || '') + '</span>' +
    '<button class="shan_btn shan_btn--sm shan_btn--danger" type="button" data-shan-cancel-favorite="' + shan_shop.id + '">取消收藏</button></div>' +
    '</div></article>';
}

function shan_renderFavorites() {
  shan_request('/favorites')
    .then(function (shan_rows) {
      document.getElementById('shanFavoriteCount').textContent = shan_rows.length + ' 家';
      if (!shan_rows.length) {
        document.getElementById('shanFavoriteList').innerHTML = '<div class="shan_empty">还没有收藏的商家，去首页逛逛吧</div>';
        return;
      }
      document.getElementById('shanFavoriteList').innerHTML = shan_rows.map(shan_favoriteHtml).join('');
    })
    .catch(function (shan_error) {
      shan_toast(shan_error.message, 'error');
    });
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_requireLogin()) return;

  var shan_cached = shan_getUser() || {};
  document.getElementById('shanProfileName').textContent = shan_cached.username || '用户';
  document.getElementById('shanProfilePhone').textContent = shan_cached.phone || '--';
  if (shan_cached.role === 'admin') {
    document.getElementById('shanAdminEntry').style.display = '';
  }

  shan_request('/auth/me')
    .then(function (shan_user) {
      shan_setAuth(shan_getToken(), shan_user);
      document.getElementById('shanProfileName').textContent = shan_user.username;
      document.getElementById('shanProfilePhone').textContent = shan_user.phone;
      if (shan_user.role === 'admin') {
        document.getElementById('shanAdminEntry').style.display = '';
      }
    })
    .catch(function (shan_error) {
      shan_toast(shan_error.message, 'error');
    });

  shan_renderFavorites();

  document.getElementById('shanFavoriteList').addEventListener('click', function (shan_event) {
    var shan_btn = shan_event.target.closest('[data-shan-cancel-favorite]');
    if (!shan_btn) return;
    var shan_shopId = Number(shan_btn.getAttribute('data-shan-cancel-favorite'));
    if (!window.confirm('确定取消收藏该商家吗？')) return;
    shan_request('/favorites/' + shan_shopId, { method: 'DELETE' })
      .then(function () {
        shan_toast('已取消收藏');
        shan_renderFavorites();
      })
      .catch(function (shan_error) {
        shan_toast(shan_error.message, 'error');
      });
  });

  document.getElementById('shanLogout').addEventListener('click', function () {
    if (!window.confirm('确定退出登录吗？')) return;
    shan_clearAuth();
    shan_toast('已退出登录');
    setTimeout(function () {
      location.href = 'index.html';
    }, 500);
  });
});
