/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：首页页面导航渲染，新增页面后在 shan_pages 中追加一项即可。
 */
(function shan_initIndex() {
  'use strict';

  // 所有已完成的 HTML 页面清单
  var shan_pages = [
    {
      shan_name: '首页',
      shan_file: 'index.html',
      shan_desc: '项目导航中心，汇总全部已完成页面的入口。',
      shan_status: '当前页面'
    }
  ];

  var shan_navList = document.getElementById('shanNavList');
  var shan_navEmpty = document.getElementById('shanNavEmpty');

  function shan_renderNav() {
    if (!shan_navList) {
      return;
    }

    shan_navList.innerHTML = '';

    shan_pages.forEach(function (shan_page, shan_index) {
      var shan_link = document.createElement('a');
      shan_link.className = 'shan_nav-item';
      shan_link.href = shan_page.shan_file;
      shan_link.setAttribute('aria-label', '进入' + shan_page.shan_name);

      var shan_indexText = document.createElement('span');
      shan_indexText.className = 'shan_nav-index';
      shan_indexText.textContent = String(shan_index + 1).padStart(2, '0') + ' / ' + String(shan_pages.length).padStart(2, '0');

      var shan_nameBox = document.createElement('span');
      shan_nameBox.className = 'shan_nav-name';
      shan_nameBox.textContent = shan_page.shan_name;

      var shan_arrow = document.createElement('span');
      shan_arrow.className = 'shan_nav-arrow';
      shan_arrow.textContent = '→';
      shan_arrow.setAttribute('aria-hidden', 'true');
      shan_nameBox.appendChild(shan_arrow);

      var shan_desc = document.createElement('span');
      shan_desc.className = 'shan_nav-desc';
      shan_desc.textContent = shan_page.shan_desc;

      var shan_status = document.createElement('span');
      shan_status.className = 'shan_nav-status';
      shan_status.textContent = shan_page.shan_status;

      shan_link.appendChild(shan_indexText);
      shan_link.appendChild(shan_nameBox);
      shan_link.appendChild(shan_desc);
      shan_link.appendChild(shan_status);
      shan_navList.appendChild(shan_link);
    });

    if (shan_navEmpty) {
      shan_navEmpty.hidden = shan_pages.length > 1;
    }

    console.log('[shan_index] 页面导航渲染完成，共 ' + shan_pages.length + ' 个页面：', shan_pages);
  }

  shan_renderNav();
})();
