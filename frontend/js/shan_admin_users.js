﻿/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户管理脚本，实现用户列表、搜索、分页与增删改查。
 */
'use strict';

var shan_userState = { page: 1, size: 10, kw: '', list: [] };

function shan_userRowsHtml(shan_rows) {
  if (!shan_rows.length) {
    return '<tr><td colspan="6"><div class="shan_admin__empty">暂无用户数据</div></td></tr>';
  }
  return shan_rows.map(function (shan_row) {
    return '<tr>' +
      '<td>' + shan_row.id + '</td>' +
      '<td>' + shan_adminEscape(shan_row.username) + '</td>' +
      '<td>' + shan_adminEscape(shan_row.phone) + '</td>' +
      '<td><span class="shan_admin__tag ' + (shan_row.role === 'admin' ? 'shan_admin__tag--admin' : '') + '">' + (shan_row.role === 'admin' ? '管理员' : '普通用户') + '</span></td>' +
      '<td>' + String(shan_row.created_at).replace('T', ' ').slice(0, 16) + '</td>' +
      '<td><button class="shan_admin__btn shan_admin__btn--ghost shan_admin__btn--sm" type="button" data-shan-edit="' + shan_row.id + '">编辑</button> ' +
      '<button class="shan_admin__btn shan_admin__btn--danger shan_admin__btn--sm" type="button" data-shan-delete="' + shan_row.id + '">删除</button></td>' +
      '</tr>';
  }).join('');
}

function shan_loadUsers() {
  shan_adminRequest('/admin/users?page=' + shan_userState.page + '&size=' + shan_userState.size + '&kw=' + encodeURIComponent(shan_userState.kw))
    .then(function (shan_data) {
      shan_userState.list = shan_data.list;
      document.getElementById('shanUserTableBody').innerHTML = shan_userRowsHtml(shan_data.list);
      document.getElementById('shanUserTotal').textContent = shan_data.total;
      shan_adminRenderPager('shanUserPager', shan_data.page, shan_data.size, shan_data.total, function (shan_next) {
        shan_userState.page = shan_next;
        shan_loadUsers();
      });
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

function shan_resetUserForm() {
  document.getElementById('shanUserModalTitle').textContent = '新增用户';
  document.getElementById('shanUserId').value = '';
  document.getElementById('shanUserName').value = '';
  document.getElementById('shanUserPhone').value = '';
  document.getElementById('shanUserRole').value = 'user';
  document.getElementById('shanUserPassword').value = '';
}

function shan_editUser(shan_id) {
  var shan_user = shan_userState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!shan_user) return;
  document.getElementById('shanUserModalTitle').textContent = '编辑用户 #' + shan_user.id;
  document.getElementById('shanUserId').value = shan_user.id;
  document.getElementById('shanUserName').value = shan_user.username;
  document.getElementById('shanUserPhone').value = shan_user.phone;
  document.getElementById('shanUserRole').value = shan_user.role;
  document.getElementById('shanUserPassword').value = '';
  shan_adminOpenModal('shanUserModal');
}

function shan_deleteUser(shan_id) {
  var shan_user = shan_userState.list.find(function (shan_row) { return shan_row.id === shan_id; });
  if (!window.confirm('确定删除用户“' + (shan_user ? shan_user.username : shan_id) + '”吗？')) return;
  shan_adminRequest('/admin/users/' + shan_id, { method: 'DELETE' })
    .then(function () {
      shan_adminToast('删除成功');
      shan_loadUsers();
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_adminGuard()) return;
  shan_adminInitShell();
  shan_loadUsers();

  document.getElementById('shanUserSearch').addEventListener('click', function () {
    shan_userState.kw = document.getElementById('shanUserKeyword').value.trim();
    shan_userState.page = 1;
    shan_loadUsers();
  });
  document.getElementById('shanUserKeyword').addEventListener('keydown', function (shan_event) {
    if (shan_event.key === 'Enter') {
      shan_event.preventDefault();
      document.getElementById('shanUserSearch').click();
    }
  });

  document.getElementById('shanUserCreate').addEventListener('click', function () {
    shan_resetUserForm();
    shan_adminOpenModal('shanUserModal');
  });

  document.getElementById('shanUserTableBody').addEventListener('click', function (shan_event) {
    var shan_editBtn = shan_event.target.closest('[data-shan-edit]');
    var shan_deleteBtn = shan_event.target.closest('[data-shan-delete]');
    if (shan_editBtn) shan_editUser(Number(shan_editBtn.getAttribute('data-shan-edit')));
    if (shan_deleteBtn) shan_deleteUser(Number(shan_deleteBtn.getAttribute('data-shan-delete')));
  });

  document.getElementById('shanUserForm').addEventListener('submit', function (shan_event) {
    shan_event.preventDefault();
    var shan_id = Number(document.getElementById('shanUserId').value);
    var shan_body = {
      username: document.getElementById('shanUserName').value.trim(),
      phone: document.getElementById('shanUserPhone').value.trim(),
      role: document.getElementById('shanUserRole').value,
      password: document.getElementById('shanUserPassword').value
    };

    if (!/^[A-Za-z0-9_]{3,20}$/.test(shan_body.username)) {
      shan_adminToast('用户名需为 3-20 位字母、数字或下划线', true);
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(shan_body.phone)) {
      shan_adminToast('请输入正确的 11 位手机号', true);
      return;
    }
    if (!shan_id && shan_body.password.length < 6) {
      shan_adminToast('新增用户时密码不能少于 6 位', true);
      return;
    }
    if (shan_body.password && shan_body.password.length < 6) {
      shan_adminToast('密码不能少于 6 位', true);
      return;
    }

    shan_adminRequest(shan_id ? '/admin/users/' + shan_id : '/admin/users', {
      method: shan_id ? 'PUT' : 'POST',
      body: shan_body
    })
      .then(function () {
        shan_adminToast(shan_id ? '修改成功' : '新增成功');
        shan_adminCloseModal('shanUserModal');
        shan_loadUsers();
      })
      .catch(function (shan_error) {
        shan_adminToast(shan_error.message, true);
      });
  });
});
