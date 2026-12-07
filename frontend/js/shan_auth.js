/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录与注册页脚本，包含正则校验、错误提示、登录态写入与页面跳转。
 */
'use strict';

var SHAN_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
var SHAN_PHONE_REG = /^1[3-9]\d{9}$/;
var SHAN_PASSWORD_REG = /^[A-Za-z0-9_!@#$%^&*.]{6,20}$/;

function shan_setError(shan_id, shan_message) {
  var shan_el = document.getElementById(shan_id);
  if (shan_el) shan_el.textContent = shan_message || '';
}

function shan_redirectBack() {
  var shan_redirect = shan_qs('redirect');
  if (shan_redirect && /^[A-Za-z0-9_\-./?=&%]+$/.test(shan_redirect)) {
    location.href = shan_redirect;
  } else {
    location.href = shan_getUser() && shan_getUser().role === 'admin' ? 'admin/dashboard.html' : 'index.html';
  }
}

function shan_initLogin() {
  var shan_form = document.getElementById('shanLoginForm');
  if (!shan_form) return;

  shan_form.addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_username = document.getElementById('shanLoginUsername').value.trim();
    var shan_password = document.getElementById('shanLoginPassword').value;
    var shan_valid = true;

    shan_setError('shanLoginUsernameError', '');
    shan_setError('shanLoginPasswordError', '');

    if (!SHAN_USERNAME_REG.test(shan_username)) {
      shan_setError('shanLoginUsernameError', '用户名需为 3-20 位字母、数字或下划线');
      shan_valid = false;
    }
    if (!SHAN_PASSWORD_REG.test(shan_password)) {
      shan_setError('shanLoginPasswordError', '密码需为 6-20 位字符');
      shan_valid = false;
    }
    if (!shan_valid) return;

    var shan_btn = shan_form.querySelector('button[type="submit"]');
    shan_btn.classList.add('shan_btn--disabled');
    shan_btn.textContent = '登录中...';

    shan_request('/auth/login', {
      method: 'POST',
      body: { username: shan_username, password: shan_password }
    })
      .then(function (shan_data) {
        shan_setAuth(shan_data.token, shan_data.user);
        shan_toast('登录成功，欢迎 ' + shan_data.user.username);
        setTimeout(shan_redirectBack, 500);
      })
      .catch(function (shan_error) {
        shan_btn.classList.remove('shan_btn--disabled');
        shan_btn.textContent = '登录';
        shan_setError('shanLoginPasswordError', shan_error.message);
        shan_toast(shan_error.message, 'error');
      });
  });
}

function shan_initRegister() {
  var shan_form = document.getElementById('shanRegisterForm');
  if (!shan_form) return;

  shan_form.addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_username = document.getElementById('shanRegUsername').value.trim();
    var shan_phone = document.getElementById('shanRegPhone').value.trim();
    var shan_password = document.getElementById('shanRegPassword').value;
    var shan_confirm = document.getElementById('shanRegConfirm').value;
    var shan_valid = true;

    ['shanRegUsernameError', 'shanRegPhoneError', 'shanRegPasswordError', 'shanRegConfirmError'].forEach(function (shan_id) {
      shan_setError(shan_id, '');
    });

    if (!SHAN_USERNAME_REG.test(shan_username)) {
      shan_setError('shanRegUsernameError', '用户名需为 3-20 位字母、数字或下划线');
      shan_valid = false;
    }
    if (!SHAN_PHONE_REG.test(shan_phone)) {
      shan_setError('shanRegPhoneError', '请输入正确的 11 位手机号');
      shan_valid = false;
    }
    if (!SHAN_PASSWORD_REG.test(shan_password)) {
      shan_setError('shanRegPasswordError', '密码需为 6-20 位字母、数字或符号');
      shan_valid = false;
    }
    if (shan_confirm !== shan_password) {
      shan_setError('shanRegConfirmError', '两次输入的密码不一致');
      shan_valid = false;
    }
    if (!shan_valid) return;

    var shan_btn = shan_form.querySelector('button[type="submit"]');
    shan_btn.classList.add('shan_btn--disabled');
    shan_btn.textContent = '注册中...';

    shan_request('/auth/register', {
      method: 'POST',
      body: { username: shan_username, phone: shan_phone, password: shan_password }
    })
      .then(function (shan_data) {
        shan_setAuth(shan_data.token, shan_data.user);
        shan_toast('注册成功，已自动登录');
        setTimeout(function () {
          location.href = 'index.html';
        }, 600);
      })
      .catch(function (shan_error) {
        shan_btn.classList.remove('shan_btn--disabled');
        shan_btn.textContent = '注册并登录';
        shan_setError('shanRegUsernameError', shan_error.message);
        shan_toast(shan_error.message, 'error');
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  shan_initLogin();
  shan_initRegister();
});
