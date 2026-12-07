/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：仪表盘脚本，拉取统计数据并用原生 Canvas + requestAnimationFrame 绘制图表。
 */
'use strict';

var SHAN_CHART_COLORS = ['#FFD100', '#FF8A00', '#2F80ED', '#22B573', '#9B51E0', '#FF4D4F', '#00B8D9', '#B0B0B0'];
var SHAN_STATUS_LABELS = {
  pending: '待接单',
  preparing: '备餐中',
  delivering: '配送中',
  completed: '已完成',
  cancelled: '已取消'
};

function shan_setupCanvas(shan_canvas) {
  var shan_ratio = window.devicePixelRatio || 1;
  var shan_width = shan_canvas.clientWidth || shan_canvas.width;
  var shan_height = 260;
  shan_canvas.width = shan_width * shan_ratio;
  shan_canvas.height = shan_height * shan_ratio;
  var shan_ctx = shan_canvas.getContext('2d');
  shan_ctx.setTransform(shan_ratio, 0, 0, shan_ratio, 0, 0);
  return { ctx: shan_ctx, width: shan_width, height: shan_height };
}

function shan_drawBarChart(shan_canvas, shan_rows) {
  var shan_setup = shan_setupCanvas(shan_canvas);
  var shan_ctx = shan_setup.ctx;
  var shan_width = shan_setup.width;
  var shan_height = shan_setup.height;
  var shan_padding = { left: 34, right: 12, top: 18, bottom: 40 };
  var shan_max = Math.max.apply(null, shan_rows.map(function (item) { return Number(item.total); }).concat([1]));
  var shan_barWidth = Math.min(38, (shan_width - shan_padding.left - shan_padding.right) / shan_rows.length * 0.55);

  function shan_draw(shan_progress) {
    shan_ctx.clearRect(0, 0, shan_width, shan_height);
    shan_ctx.font = '11px -apple-system, "Microsoft YaHei", sans-serif';

    // 网格线
    for (var shan_g = 0; shan_g <= 4; shan_g += 1) {
      var shan_y = shan_padding.top + (shan_height - shan_padding.top - shan_padding.bottom) * (shan_g / 4);
      shan_ctx.beginPath();
      shan_ctx.strokeStyle = '#F0F0F0';
      shan_ctx.moveTo(shan_padding.left, shan_y);
      shan_ctx.lineTo(shan_width - shan_padding.right, shan_y);
      shan_ctx.stroke();
      shan_ctx.fillStyle = '#B0B0B0';
      shan_ctx.fillText(String(Math.round(shan_max * (1 - shan_g / 4))), 6, shan_y + 4);
    }

    var shan_areaWidth = shan_width - shan_padding.left - shan_padding.right;
    var shan_step = shan_areaWidth / shan_rows.length;
    var shan_areaHeight = shan_height - shan_padding.top - shan_padding.bottom;

    shan_rows.forEach(function (shan_row, shan_i) {
      var shan_value = Number(shan_row.total);
      var shan_barHeight = (shan_value / shan_max) * shan_areaHeight * shan_progress;
      var shan_x = shan_padding.left + shan_step * shan_i + (shan_step - shan_barWidth) / 2;
      var shan_y = shan_height - shan_padding.bottom - shan_barHeight;

      var shan_gradient = shan_ctx.createLinearGradient(0, shan_y, 0, shan_height - shan_padding.bottom);
      shan_gradient.addColorStop(0, '#FFD100');
      shan_gradient.addColorStop(1, '#FFE775');
      shan_ctx.fillStyle = shan_gradient;
      shan_ctx.beginPath();
      shan_ctx.roundRect(shan_x, shan_y, shan_barWidth, shan_barHeight, 5);
      shan_ctx.fill();

      shan_ctx.fillStyle = '#1F1F1F';
      shan_ctx.textAlign = 'center';
      shan_ctx.fillText(String(shan_value), shan_x + shan_barWidth / 2, shan_y - 5);

      shan_ctx.fillStyle = '#7A7A7A';
      shan_ctx.fillText(shan_row.name, shan_x + shan_barWidth / 2, shan_height - shan_padding.bottom + 16);
      shan_ctx.textAlign = 'left';
    });
  }

  shan_animate(shan_draw);
}

function shan_drawDonutChart(shan_canvas, shan_rows) {
  var shan_setup = shan_setupCanvas(shan_canvas);
  var shan_ctx = shan_setup.ctx;
  var shan_width = shan_setup.width;
  var shan_height = shan_setup.height;
  var shan_centerX = shan_width / 2;
  var shan_centerY = shan_height / 2;
  var shan_radius = Math.min(shan_width, shan_height) / 2 - 24;
  var shan_total = shan_rows.reduce(function (shan_sum, shan_row) { return shan_sum + Number(shan_row.total); }, 0) || 1;

  function shan_draw(shan_progress) {
    shan_ctx.clearRect(0, 0, shan_width, shan_height);
    var shan_start = -Math.PI / 2;
    shan_rows.forEach(function (shan_row, shan_i) {
      var shan_angle = (Number(shan_row.total) / shan_total) * Math.PI * 2 * shan_progress;
      shan_ctx.beginPath();
      shan_ctx.strokeStyle = SHAN_CHART_COLORS[shan_i % SHAN_CHART_COLORS.length];
      shan_ctx.lineWidth = 26;
      shan_ctx.arc(shan_centerX, shan_centerY, shan_radius, shan_start, shan_start + shan_angle);
      shan_ctx.stroke();
      shan_start += shan_angle;
    });

    shan_ctx.fillStyle = '#1F1F1F';
    shan_ctx.textAlign = 'center';
    shan_ctx.font = 'bold 22px -apple-system, "Microsoft YaHei", sans-serif';
    shan_ctx.fillText(String(shan_total), shan_centerX, shan_centerY + 2);
    shan_ctx.font = '11px -apple-system, "Microsoft YaHei", sans-serif';
    shan_ctx.fillStyle = '#9A9A9A';
    shan_ctx.fillText('订单总数', shan_centerX, shan_centerY + 20);
    shan_ctx.textAlign = 'left';
  }

  shan_animate(shan_draw);
}

function shan_drawLineChart(shan_canvas, shan_rows) {
  var shan_setup = shan_setupCanvas(shan_canvas);
  var shan_ctx = shan_setup.ctx;
  var shan_width = shan_setup.width;
  var shan_height = shan_setup.height;
  var shan_padding = { left: 34, right: 16, top: 20, bottom: 34 };
  var shan_max = Math.max.apply(null, shan_rows.map(function (item) { return Number(item.total); }).concat([1]));
  var shan_areaWidth = shan_width - shan_padding.left - shan_padding.right;
  var shan_areaHeight = shan_height - shan_padding.top - shan_padding.bottom;
  var shan_step = shan_rows.length > 1 ? shan_areaWidth / (shan_rows.length - 1) : 0;

  function shan_point(shan_i, shan_value) {
    return {
      x: shan_padding.left + shan_step * shan_i,
      y: shan_padding.top + shan_areaHeight - (shan_value / shan_max) * shan_areaHeight
    };
  }

  function shan_draw(shan_progress) {
    shan_ctx.clearRect(0, 0, shan_width, shan_height);
    shan_ctx.font = '11px -apple-system, "Microsoft YaHei", sans-serif';

    for (var shan_g = 0; shan_g <= 4; shan_g += 1) {
      var shan_gridY = shan_padding.top + shan_areaHeight * (shan_g / 4);
      shan_ctx.beginPath();
      shan_ctx.strokeStyle = '#F0F0F0';
      shan_ctx.moveTo(shan_padding.left, shan_gridY);
      shan_ctx.lineTo(shan_width - shan_padding.right, shan_gridY);
      shan_ctx.stroke();
      shan_ctx.fillStyle = '#B0B0B0';
      shan_ctx.fillText(String(Math.round(shan_max * (1 - shan_g / 4))), 6, shan_gridY + 4);
    }

    shan_ctx.beginPath();
    shan_rows.forEach(function (shan_row, shan_i) {
      var shan_pt = shan_point(shan_i, Number(shan_row.total) * shan_progress);
      if (shan_i === 0) shan_ctx.moveTo(shan_pt.x, shan_pt.y);
      else shan_ctx.lineTo(shan_pt.x, shan_pt.y);
    });
    shan_ctx.strokeStyle = '#FF8A00';
    shan_ctx.lineWidth = 2.5;
    shan_ctx.stroke();

    shan_rows.forEach(function (shan_row, shan_i) {
      var shan_pt = shan_point(shan_i, Number(shan_row.total) * shan_progress);
      shan_ctx.beginPath();
      shan_ctx.fillStyle = '#FFD100';
      shan_ctx.arc(shan_pt.x, shan_pt.y, 4, 0, Math.PI * 2);
      shan_ctx.fill();
      shan_ctx.fillStyle = '#7A7A7A';
      shan_ctx.textAlign = 'center';
      shan_ctx.fillText(shan_row.day.slice(5), shan_pt.x, shan_height - 10);
      shan_ctx.textAlign = 'left';
    });
  }

  shan_animate(shan_draw);
}

function shan_animate(shan_drawFn) {
  var shan_startedAt = 0;
  var shan_duration = 650;
  function shan_frame(shan_timestamp) {
    if (!shan_startedAt) shan_startedAt = shan_timestamp;
    var shan_progress = Math.min(1, (shan_timestamp - shan_startedAt) / shan_duration);
    var shan_eased = 1 - Math.pow(1 - shan_progress, 3);
    shan_drawFn(shan_eased);
    if (shan_progress < 1) requestAnimationFrame(shan_frame);
  }
  requestAnimationFrame(shan_frame);
}

document.addEventListener('DOMContentLoaded', function () {
  if (!shan_adminGuard()) return;
  shan_adminInitShell();

  shan_adminRequest('/admin/stat/overview')
    .then(function (shan_data) {
      document.getElementById('shanStatUsers').textContent = shan_data.counts.users;
      document.getElementById('shanStatShops').textContent = shan_data.counts.shops;
      document.getElementById('shanStatDishes').textContent = shan_data.counts.dishes;
      document.getElementById('shanStatOrders').innerHTML = shan_data.counts.orders + ' <small>￥' + Number(shan_data.counts.amount).toFixed(2) + '</small>';

      shan_drawBarChart(document.getElementById('shanBarChart'), shan_data.categoryStats);
      shan_drawDonutChart(document.getElementById('shanDonutChart'), shan_data.orderStatus);
      shan_drawLineChart(document.getElementById('shanLineChart'), shan_data.recentOrders);

      document.getElementById('shanDonutLegend').innerHTML = shan_data.orderStatus.map(function (shan_row, shan_i) {
        return '<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' +
          SHAN_CHART_COLORS[shan_i % SHAN_CHART_COLORS.length] + ';margin-right:4px;"></i>' +
          (SHAN_STATUS_LABELS[shan_row.status] || shan_row.status) + ' ' + shan_row.total + '</span>';
      }).join('');
    })
    .catch(function (shan_error) {
      shan_adminToast(shan_error.message, true);
    });

  window.addEventListener('resize', function () {
    // 窗口尺寸变化时重绘一次，保证 canvas 清晰
    shan_adminRequest('/admin/stat/overview').then(function (shan_data) {
      shan_drawBarChart(document.getElementById('shanBarChart'), shan_data.categoryStats);
      shan_drawDonutChart(document.getElementById('shanDonutChart'), shan_data.orderStatus);
      shan_drawLineChart(document.getElementById('shanLineChart'), shan_data.recentOrders);
    }).catch(function () {});
  });
});
