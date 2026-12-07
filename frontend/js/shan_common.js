/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：前台公共脚本，包含请求封装、登录态、Toast、购物车本地存储与公共交互。
 */
'use strict';

var SHAN_TOKEN_KEY = 'shan_token';
var SHAN_USER_KEY = 'shan_user';
var SHAN_CART_KEY = 'shan_cart_v1';

/* ------------------ 登录态 ------------------ */
function shan_getToken() {
  return localStorage.getItem(SHAN_TOKEN_KEY) || '';
}

function shan_getUser() {
  try {
    return JSON.parse(localStorage.getItem(SHAN_USER_KEY) || 'null');
  } catch (shanError) {
    return null;
  }
}

function shan_setAuth(shan_token, shan_user) {
  localStorage.setItem(SHAN_TOKEN_KEY, shan_token);
  localStorage.setItem(SHAN_USER_KEY, JSON.stringify(shan_user));
}

function shan_clearAuth() {
  localStorage.removeItem(SHAN_TOKEN_KEY);
  localStorage.removeItem(SHAN_USER_KEY);
}

function shan_isLogin() {
  return Boolean(shan_getToken());
}

function shan_requireLogin() {
  if (shan_isLogin()) return true;
  var shan_back = location.pathname.split('/').pop() + location.search;
  location.href = 'login.html?redirect=' + encodeURIComponent(shan_back);
  return false;
}

/* ------------------ 请求封装 ------------------ */
function shan_request(shan_path, shan_options) {
  var shan_opts = shan_options || {};
  var shan_headers = { 'Content-Type': 'application/json; charset=utf-8' };
  var shan_token = shan_getToken();
  if (shan_token) {
    shan_headers.Authorization = 'Bearer ' + shan_token;
  }

  return fetch('/api' + shan_path, {
    method: shan_opts.method || 'GET',
    headers: shan_headers,
    body: shan_opts.body ? JSON.stringify(shan_opts.body) : undefined
  })
    .then(function (shan_res) {
      return shan_res.json().catch(function () {
        return { code: shan_res.status, msg: '服务器返回格式异常', data: null };
      });
    })
    .then(function (shan_result) {
      if (shan_result.code === 0) {
        console.log('[shan_api] ' + shan_path + ' 请求成功：', shan_result.data);
        return shan_result.data;
      }
      console.error('[shan_api] ' + shan_path + ' 请求失败：', shan_result);
      if (shan_result.code === 401) {
        shan_clearAuth();
        if (location.pathname.indexOf('login.html') === -1) {
          var shan_back = location.pathname.split('/').pop() + location.search;
          setTimeout(function () {
            location.href = 'login.html?redirect=' + encodeURIComponent(shan_back);
          }, 600);
        }
      }
      throw new Error(shan_result.msg || '请求失败');
    })
    .catch(function (shan_error) {
      console.error('[shan_api] ' + shan_path + ' 网络异常：', shan_error.message);
      throw shan_error;
    });
}

/* ------------------ Toast ------------------ */
function shan_toast(shan_message, shan_type) {
  var shan_old = document.querySelector('.shan_toast');
  if (shan_old) shan_old.remove();

  var shan_el = document.createElement('div');
  shan_el.className = 'shan_toast' + (shan_type === 'error' ? ' shan_toast--error' : '');
  shan_el.textContent = shan_message;
  document.body.appendChild(shan_el);

  requestAnimationFrame(function () {
    shan_el.classList.add('shan_toast--show');
  });
  setTimeout(function () {
    shan_el.classList.remove('shan_toast--show');
    setTimeout(function () {
      shan_el.remove();
    }, 260);
  }, 1800);
}

/* ------------------ 工具函数 ------------------ */
function shan_qs(shan_name) {
  return new URLSearchParams(location.search).get(shan_name) || '';
}

function shan_money(shan_value) {
  var shan_num = Number(shan_value) || 0;
  return shan_num.toFixed(2);
}

function shan_escape(shan_text) {
  return String(shan_text == null ? '' : shan_text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shan_statusText(shan_status) {
  var shan_map = {
    pending: '待接单',
    preparing: '商家备餐中',
    delivering: '骑手配送中',
    completed: '已完成',
    cancelled: '已取消'
  };
  return shan_map[shan_status] || shan_status;
}

function shan_statusClass(shan_status) {
  return shan_status === 'completed' ? ' shan_order__status--completed'
    : shan_status === 'cancelled' ? ' shan_order__status--cancelled'
      : shan_status === 'delivering' ? ' shan_order__status--delivering'
        : '';
}

/* ------------------ 购物车（localStorage） ------------------ */
function shan_getCart() {
  try {
    var shan_cart = JSON.parse(localStorage.getItem(SHAN_CART_KEY) || 'null');
    if (!shan_cart || !Array.isArray(shan_cart.items)) {
      return { shopId: 0, shopName: '', deliveryFee: 0, minOrder: 0, items: [] };
    }
    return shan_cart;
  } catch (shanError) {
    return { shopId: 0, shopName: '', deliveryFee: 0, minOrder: 0, items: [] };
  }
}

function shan_saveCart(shan_cart) {
  localStorage.setItem(SHAN_CART_KEY, JSON.stringify(shan_cart));
  shan_refreshCartBadge();
}

function shan_clearCart() {
  localStorage.removeItem(SHAN_CART_KEY);
  shan_refreshCartBadge();
}

function shan_cartCount() {
  return shan_getCart().items.reduce(function (shan_sum, shan_item) {
    return shan_sum + shan_item.quantity;
  }, 0);
}

function shan_cartTotal() {
  return shan_getCart().items.reduce(function (shan_sum, shan_item) {
    return shan_sum + Number(shan_item.price) * shan_item.quantity;
  }, 0);
}

function shan_cartQty(shan_dishId) {
  var shan_item = shan_getCart().items.find(function (shan_row) {
    return shan_row.id === shan_dishId;
  });
  return shan_item ? shan_item.quantity : 0;
}

function shan_addToCart(shan_shop, shan_dish) {
  var shan_cart = shan_getCart();
  if (shan_cart.shopId && shan_cart.shopId !== shan_shop.id) {
    var shan_confirm = window.confirm('购物车中已有其他商家的菜品，是否清空并添加当前商家的菜品？');
    if (!shan_confirm) return false;
    shan_cart = { shopId: 0, shopName: '', deliveryFee: 0, minOrder: 0, items: [] };
  }

  shan_cart.shopId = shan_shop.id;
  shan_cart.shopName = shan_shop.name;
  shan_cart.deliveryFee = Number(shan_shop.delivery_fee) || 0;
  shan_cart.minOrder = Number(shan_shop.min_order) || 0;

  var shan_found = shan_cart.items.find(function (shan_row) {
    return shan_row.id === shan_dish.id;
  });
  if (shan_found) {
    shan_found.quantity += 1;
  } else {
    shan_cart.items.push({
      id: shan_dish.id,
      name: shan_dish.name,
      price: Number(shan_dish.price),
      image: shan_dish.image,
      quantity: 1
    });
  }
  shan_saveCart(shan_cart);
  return true;
}

function shan_changeQty(shan_dishId, shan_delta) {
  var shan_cart = shan_getCart();
  var shan_item = shan_cart.items.find(function (shan_row) {
    return shan_row.id === shan_dishId;
  });
  if (!shan_item) return;
  shan_item.quantity += shan_delta;
  if (shan_item.quantity <= 0) {
    shan_cart.items = shan_cart.items.filter(function (shan_row) {
      return shan_row.id !== shan_dishId;
    });
  }
  if (!shan_cart.items.length) {
    shan_clearCart();
    return;
  }
  shan_saveCart(shan_cart);
}

function shan_refreshCartBadge() {
  var shan_count = shan_cartCount();
  document.querySelectorAll('[data-shan-cart-count]').forEach(function (shan_el) {
    if (shan_count > 0) {
      shan_el.textContent = shan_count > 99 ? '99+' : String(shan_count);
      shan_el.style.display = '';
    } else {
      shan_el.style.display = 'none';
    }
  });
}

/* ------------------ 公共初始化 ------------------ */
function shan_initTabbar() {
  var shan_page = document.body.getAttribute('data-page') || '';
  document.querySelectorAll('.shan_tabbar__item').forEach(function (shan_item) {
    if (shan_item.getAttribute('data-tab') === shan_page) {
      shan_item.classList.add('shan_tabbar__item--active');
    }
  });
  shan_refreshCartBadge();
}

function shan_initBackTop() {
  var shan_btn = document.querySelector('.shan_backtop');
  if (!shan_btn) return;
  window.addEventListener('scroll', function () {
    if (window.scrollY > 320) {
      shan_btn.classList.add('shan_backtop--show');
    } else {
      shan_btn.classList.remove('shan_backtop--show');
    }
  });
  shan_btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function shan_initHeaderUser() {
  var shan_user = shan_getUser();
  document.querySelectorAll('[data-shan-username]').forEach(function (shan_el) {
    shan_el.textContent = shan_user ? shan_user.username : '未登录';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  shan_initTabbar();
  shan_initBackTop();
  shan_initHeaderUser();
});
