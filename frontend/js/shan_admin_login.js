/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台登录脚本，校验账号密码与管理员角色。
 */
'use strict';

document.getElementById('shanAdminLoginForm').addEventListener('submit', function (shan_event) {
  shan_event.preventDefault();
  var shan_username = document.getElementById('shanAdminUsername').value.trim();
  var shan_password = document.getElementById('shanAdminPassword').value;
  var shan_errorBox = document.getElementById('shanAdminLoginError');
  var shan_btn = shan_event.target.querySelector('button[type="submit"]');

  shan_errorBox.textContent = '';
  if (!shan_username || !shan_password) {
    shan_errorBox.textContent = '请输入管理员账号和密码';
    return;
  }

  shan_btn.disabled = true;
  shan_btn.textContent = '登录中...';

  fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ username: shan_username, password: shan_password })
  })
    .then(function (shan_res) { return shan_res.json(); })
    .then(function (shan_result) {
      console.log('[shan_admin] 登录响应：', shan_result);
      if (shan_result.code !== 0) {
        throw new Error(shan_result.msg || '登录失败');
      }
      if (!shan_result.data.user || shan_result.data.user.role !== 'admin') {
        throw new Error('该账号不是管理员，无权进入后台');
      }
      localStorage.setItem(SHAN_ADMIN_TOKEN_KEY, shan_result.data.token);
      localStorage.setItem(SHAN_ADMIN_USER_KEY, JSON.stringify(shan_result.data.user));
      shan_adminToast('登录成功，正在进入后台');
      setTimeout(function () {
        location.href = 'dashboard.html';
      }, 400);
    })
    .catch(function (shan_error) {
      console.error('[shan_admin] 登录失败：', shan_error.message);
      shan_errorBox.textContent = shan_error.message;
      shan_btn.disabled = false;
      shan_btn.textContent = '登录后台';
    });
});
