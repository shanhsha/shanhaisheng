/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台公共脚本，提供管理员守卫、请求封装、Toast、弹窗与分页组件。
 */
'use strict';

var SHAN_ADMIN_TOKEN_KEY = 'shan_token';
var SHAN_ADMIN_USER_KEY = 'shan_user';

function shan_adminToken() {
  return localStorage.getItem(SHAN_ADMIN_TOKEN_KEY) || '';
}

function shan_adminUser() {
  try {
    return JSON.parse(localStorage.getItem(SHAN_ADMIN_USER_KEY) || 'null');
  } catch (shanError) {
    return null;
  }
}

function shan_adminClear() {
  localStorage.removeItem(SHAN_ADMIN_TOKEN_KEY);
  localStorage.removeItem(SHAN_ADMIN_USER_KEY);
}

function shan_adminGuard() {
  var shan_user = shan_adminUser();
  if (!shan_adminToken() || !shan_user || shan_user.role !== 'admin') {
    location.replace('login.html');
    return false;
  }
  return true;
}

function shan_adminEscape(shan_text) {
  return String(shan_text == null ? '' : shan_text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shan_adminToast(shan_message, shan_isError) {
  var shan_old = document.querySelector('.shan_admin__toast');
  if (shan_old) shan_old.remove();
  var shan_el = document.createElement('div');
  shan_el.className = 'shan_admin__toast' + (shan_isError ? ' shan_admin__toast--error' : '');
  shan_el.textContent = shan_message;
  document.body.appendChild(shan_el);
  requestAnimationFrame(function () {
    shan_el.classList.add('shan_admin__toast--show');
  });
  setTimeout(function () {
    shan_el.classList.remove('shan_admin__toast--show');
    setTimeout(function () { shan_el.remove(); }, 260);
  }, 1900);
}

function shan_adminRequest(shan_path, shan_options) {
  var shan_opts = shan_options || {};
  return fetch('/api' + shan_path, {
    method: shan_opts.method || 'GET',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: 'Bearer ' + shan_adminToken()
    },
    body: shan_opts.body ? JSON.stringify(shan_opts.body) : undefined
  })
    .then(function (shan_res) {
      return shan_res.json().catch(function () {
        return { code: shan_res.status, msg: '服务器返回格式异常', data: null };
      });
    })
    .then(function (shan_result) {
      if (shan_result.code === 0) {
        console.log('[shan_admin] ' + shan_path + ' 请求成功：', shan_result.data);
        return shan_result.data;
      }
      console.error('[shan_admin] ' + shan_path + ' 请求失败：', shan_result);
      if (shan_result.code === 401 || shan_result.code === 403) {
        shan_adminClear();
        setTimeout(function () { location.replace('login.html'); }, 600);
      }
      throw new Error(shan_result.msg || '请求失败');
    })
    .catch(function (shan_error) {
      console.error('[shan_admin] ' + shan_path + ' 网络异常：', shan_error.message);
      throw shan_error;
    });
}

function shan_adminOpenModal(shan_id) {
  var shan_modal = document.getElementById(shan_id);
  if (shan_modal) shan_modal.classList.add('shan_modal--open');
}

function shan_adminCloseModal(shan_id) {
  var shan_modal = document.getElementById(shan_id);
  if (shan_modal) shan_modal.classList.remove('shan_modal--open');
}

function shan_adminBindModalClose() {
  document.querySelectorAll('[data-shan-close-modal]').forEach(function (shan_el) {
    shan_el.addEventListener('click', function () {
      var shan_modal = shan_el.closest('.shan_modal');
      if (shan_modal) shan_modal.classList.remove('shan_modal--open');
    });
  });
}

function shan_adminRenderPager(shan_containerId, shan_page, shan_size, shan_total, shan_onChange) {
  var shan_box = document.getElementById(shan_containerId);
  if (!shan_box) return;
  var shan_pages = Math.max(1, Math.ceil(shan_total / shan_size));
  shan_box.innerHTML = '<span>共 ' + shan_total + ' 条 · 第 ' + shan_page + '/' + shan_pages + ' 页</span>' +
    '<button class="shan_admin__btn shan_admin__btn--ghost shan_admin__btn--sm" type="button" data-page="' + (shan_page - 1) + '"' + (shan_page <= 1 ? ' disabled style="opacity:.45;cursor:not-allowed;"' : '') + '>上一页</button>' +
    '<button class="shan_admin__btn shan_admin__btn--ghost shan_admin__btn--sm" type="button" data-page="' + (shan_page + 1) + '"' + (shan_page >= shan_pages ? ' disabled style="opacity:.45;cursor:not-allowed;"' : '') + '>下一页</button>';

  shan_box.querySelectorAll('button[data-page]').forEach(function (shan_btn) {
    if (shan_btn.disabled) return;
    shan_btn.addEventListener('click', function () {
      var shan_next = Number(shan_btn.getAttribute('data-page'));
      if (shan_next >= 1 && shan_next <= shan_pages) shan_onChange(shan_next);
    });
  });
}

function shan_adminInitShell() {
  var shan_user = shan_adminUser();
  document.querySelectorAll('[data-shan-admin-name]').forEach(function (shan_el) {
    shan_el.textContent = shan_user ? shan_user.username : '管理员';
  });
  var shan_page = document.body.getAttribute('data-admin-page') || '';
  document.querySelectorAll('.shan_admin__nav-item').forEach(function (shan_item) {
    if (shan_item.getAttribute('data-nav') === shan_page) {
      shan_item.classList.add('shan_admin__nav-item--active');
    }
  });
  var shan_logout = document.getElementById('shanAdminLogout');
  if (shan_logout) {
    shan_logout.addEventListener('click', function () {
      shan_adminClear();
      location.replace('login.html');
    });
  }
  shan_adminBindModalClose();
}
