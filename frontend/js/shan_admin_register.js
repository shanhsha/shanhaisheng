/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-10
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理员注册脚本，携带邀请码校验并自动写入管理员登录态。
 */
'use strict';

document.getElementById('shanAdminRegisterForm').addEventListener('submit', function (shan_event) {
  shan_event.preventDefault();
  var shan_username = document.getElementById('shanAdminRegUsername').value.trim();
  var shan_phone = document.getElementById('shanAdminRegPhone').value.trim();
  var shan_password = document.getElementById('shanAdminRegPassword').value;
  var shan_code = document.getElementById('shanAdminRegCode').value.trim();
  var shan_errorBox = document.getElementById('shanAdminRegError');
  var shan_btn = shan_event.target.querySelector('button[type="submit"]');

  shan_errorBox.textContent = '';
  if (!shan_username || !shan_phone || !shan_password || !shan_code) {
    shan_errorBox.textContent = '请填写完整的注册信息';
    return;
  }

  shan_btn.disabled = true;
  shan_btn.textContent = '注册中...';

  fetch('/api/auth/admin-register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      username: shan_username,
      phone: shan_phone,
      password: shan_password,
      adminCode: shan_code
    })
  })
    .then(function (shan_res) { return shan_res.json(); })
    .then(function (shan_result) {
      console.log('[shan_admin] 注册响应：', shan_result);
      if (shan_result.code !== 0) {
        throw new Error(shan_result.msg || '注册失败');
      }
      localStorage.setItem(shan_adminTokenKey, shan_result.data.token);
      localStorage.setItem(shan_adminUserKey, JSON.stringify(shan_result.data.user));
      shan_adminToast('注册成功，正在进入后台');
      setTimeout(function () {
        location.href = 'dashboard.html';
      }, 400);
    })
    .catch(function (shan_error) {
      console.error('[shan_admin] 注册失败：', shan_error.message);
      shan_errorBox.textContent = shan_error.message;
      shan_btn.disabled = false;
      shan_btn.textContent = '注册并进入后台';
    });
});
