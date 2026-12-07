﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页交互逻辑，提交账号密码并展示连接结果。
 */
'use strict';

(function shan_initDatabasePage() {
  var shan_form = document.getElementById('shanDbForm');
  var shan_userInput = document.getElementById('shanDbUser');
  var shan_passwordInput = document.getElementById('shanDbPassword');
  var shan_submitBtn = document.getElementById('shanDbSubmit');
  var shan_resultBox = document.getElementById('shanDbResult');

  if (!shan_form) return;
  var shan_defaultBtnText = shan_submitBtn.textContent;

  function shan_showResult(shan_type, shan_title, shan_message, shan_details) {
    shan_resultBox.hidden = false;
    shan_resultBox.className = 'shan_result shan_result--' + shan_type;
    var shan_html = '<p class="shan_result-title">' +
      (shan_type === 'success' ? '✔ ' : shan_type === 'error' ? '✖ ' : '⏳ ') +
      shan_escape(shan_title) + '</p><p class="shan_result-message">' + shan_escape(shan_message) + '</p>';
    if (shan_details && shan_details.length) {
      shan_html += '<ul class="shan_result-detail">' + shan_details.map(function (shan_item) {
        return '<li><span>' + shan_escape(shan_item[0]) + '</span><span>' + shan_escape(shan_item[1]) + '</span></li>';
      }).join('') + '</ul>';
    }
    shan_resultBox.innerHTML = shan_html;
  }

  function shan_setLoading(shan_loading) {
    shan_submitBtn.disabled = shan_loading;
    shan_submitBtn.textContent = shan_loading ? '连接中...' : shan_defaultBtnText;
  }

  shan_form.addEventListener('submit', async function (shan_event) {
    shan_event.preventDefault();
    var shan_user = shan_userInput.value.trim();
    var shan_password = shan_passwordInput.value;

    if (!shan_user || !shan_password) {
      shan_showResult('error', '连接失败', '请填写数据库用户名和密码。');
      return;
    }

    shan_setLoading(true);
    shan_showResult('loading', '正在连接', '正在连接 MySQL，请稍候...');

    try {
      var shan_response = await fetch('/api/database/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ shan_username: shan_user, shan_password: shan_password })
      });
      var shan_payload = await shan_response.json();
      console.log('[shan_database] 接口响应：', shan_payload);

      if (shan_payload.code === 0) {
        var shan_data = shan_payload.data || {};
        shan_showResult('success', shan_payload.msg || '数据库连接成功', '凭证有效，数据库连接已建立。', [
          ['连接主机', shan_data.host || '-'],
          ['目标数据库', shan_data.database || '-'],
          ['MySQL 版本', shan_data.serverVersion || '-'],
          ['数据表数量', String(shan_data.tableCount)],
          ['连接耗时', String(shan_data.elapsedMs) + ' ms']
        ]);
      } else {
        console.error('[shan_database] 连接失败：', shan_payload.msg);
        shan_showResult('error', '连接失败', shan_payload.msg || '数据库连接失败，请稍后重试。');
      }
    } catch (shan_error) {
      console.error('[shan_database] 请求异常：', shan_error);
      shan_showResult('error', '连接失败', '无法连接后端服务，请确已运行 start_backend.bat。');
    } finally {
      shan_setLoading(false);
    }
  });

  console.log('[shan_database] 数据库连接页已就绪。');
})();
