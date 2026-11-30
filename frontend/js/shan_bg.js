/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：全屏 canvas 粒子背景动画，包含粒子漂移、近距连线与鼠标交互。
 */
(function shan_initBackground() {
  'use strict';

  var shan_canvas = document.getElementById('shanBgCanvas');
  if (!shan_canvas || !shan_canvas.getContext) {
    return;
  }

  var shan_ctx = shan_canvas.getContext('2d');
  var shan_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shan_width = 0;
  var shan_height = 0;
  var shan_dpr = 1;
  var shan_particles = [];
  var shan_animationId = 0;
  var shan_mouse = { x: -9999, y: -9999, active: false };

  var SHAN_LINK_DISTANCE = 128;
  var SHAN_MOUSE_DISTANCE = 168;
  var SHAN_COLORS = ['94, 234, 212', '96, 165, 250', '167, 139, 250'];

  function shan_resize() {
    shan_dpr = Math.min(window.devicePixelRatio || 1, 2);
    shan_width = window.innerWidth;
    shan_height = window.innerHeight;
    shan_canvas.width = Math.floor(shan_width * shan_dpr);
    shan_canvas.height = Math.floor(shan_height * shan_dpr);
    shan_canvas.style.width = shan_width + 'px';
    shan_canvas.style.height = shan_height + 'px';
    shan_ctx.setTransform(shan_dpr, 0, 0, shan_dpr, 0, 0);
    shan_createParticles();
  }

  function shan_createParticles() {
    var shan_count = Math.min(140, Math.max(36, Math.floor((shan_width * shan_height) / 15000)));
    shan_particles = [];

    for (var shan_i = 0; shan_i < shan_count; shan_i += 1) {
      shan_particles.push({
        x: Math.random() * shan_width,
        y: Math.random() * shan_height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        radius: Math.random() * 1.7 + 0.9,
        color: SHAN_COLORS[Math.floor(Math.random() * SHAN_COLORS.length)]
      });
    }
  }

  function shan_updateParticles() {
    shan_particles.forEach(function (shan_particle) {
      shan_particle.x += shan_particle.vx;
      shan_particle.y += shan_particle.vy;

      if (shan_particle.x < -20) {
        shan_particle.x = shan_width + 20;
      } else if (shan_particle.x > shan_width + 20) {
        shan_particle.x = -20;
      }

      if (shan_particle.y < -20) {
        shan_particle.y = shan_height + 20;
      } else if (shan_particle.y > shan_height + 20) {
        shan_particle.y = -20;
      }
    });
  }

  function shan_drawParticles() {
    shan_ctx.clearRect(0, 0, shan_width, shan_height);

    // 粒子之间的连线
    for (var shan_i = 0; shan_i < shan_particles.length; shan_i += 1) {
      var shan_a = shan_particles[shan_i];

      for (var shan_j = shan_i + 1; shan_j < shan_particles.length; shan_j += 1) {
        var shan_b = shan_particles[shan_j];
        var shan_dx = shan_a.x - shan_b.x;
        var shan_dy = shan_a.y - shan_b.y;
        var shan_distance = Math.sqrt(shan_dx * shan_dx + shan_dy * shan_dy);

        if (shan_distance < SHAN_LINK_DISTANCE) {
          var shan_alpha = (1 - shan_distance / SHAN_LINK_DISTANCE) * 0.34;
          shan_ctx.strokeStyle = 'rgba(125, 211, 252, ' + shan_alpha.toFixed(3) + ')';
          shan_ctx.lineWidth = 0.7;
          shan_ctx.beginPath();
          shan_ctx.moveTo(shan_a.x, shan_a.y);
          shan_ctx.lineTo(shan_b.x, shan_b.y);
          shan_ctx.stroke();
        }
      }
    }

    // 粒子与鼠标之间的连线
    if (shan_mouse.active) {
      shan_particles.forEach(function (shan_particle) {
        var shan_dx = shan_particle.x - shan_mouse.x;
        var shan_dy = shan_particle.y - shan_mouse.y;
        var shan_distance = Math.sqrt(shan_dx * shan_dx + shan_dy * shan_dy);

        if (shan_distance < SHAN_MOUSE_DISTANCE) {
          var shan_alpha = (1 - shan_distance / SHAN_MOUSE_DISTANCE) * 0.5;
          shan_ctx.strokeStyle = 'rgba(94, 234, 212, ' + shan_alpha.toFixed(3) + ')';
          shan_ctx.lineWidth = 0.9;
          shan_ctx.beginPath();
          shan_ctx.moveTo(shan_particle.x, shan_particle.y);
          shan_ctx.lineTo(shan_mouse.x, shan_mouse.y);
          shan_ctx.stroke();
        }
      });
    }

    // 粒子的光点
    shan_particles.forEach(function (shan_particle) {
      shan_ctx.beginPath();
      shan_ctx.fillStyle = 'rgba(' + shan_particle.color + ', 0.9)';
      shan_ctx.shadowColor = 'rgba(' + shan_particle.color + ', 0.75)';
      shan_ctx.shadowBlur = 8;
      shan_ctx.arc(shan_particle.x, shan_particle.y, shan_particle.radius, 0, Math.PI * 2);
      shan_ctx.fill();
      shan_ctx.shadowBlur = 0;
    });
  }

  function shan_loop() {
    shan_updateParticles();
    shan_drawParticles();
    shan_animationId = window.requestAnimationFrame(shan_loop);
  }

  function shan_handlePointerMove(shan_event) {
    shan_mouse.x = shan_event.clientX;
    shan_mouse.y = shan_event.clientY;
    shan_mouse.active = true;
  }

  function shan_handlePointerLeave() {
    shan_mouse.active = false;
    shan_mouse.x = -9999;
    shan_mouse.y = -9999;
  }

  shan_resize();
  shan_drawParticles();

  if (shan_reduceMotion) {
    console.log('[shan_bg] 已启用减少动态效果模式，仅绘制静态粒子背景。');
    return;
  }

  window.addEventListener('resize', shan_resize);
  window.addEventListener('pointermove', shan_handlePointerMove);
  window.addEventListener('pointerleave', shan_handlePointerLeave);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.cancelAnimationFrame(shan_animationId);
    } else {
      shan_animationId = window.requestAnimationFrame(shan_loop);
    }
  });

  shan_animationId = window.requestAnimationFrame(shan_loop);
  console.log('[shan_bg] 粒子背景动画已启动。');
})();
