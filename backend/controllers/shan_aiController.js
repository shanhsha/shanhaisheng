/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 点餐助手控制器，由后端代理调用 SiliconFlow 大模型，失败时降级为本地规则推荐。
 */
'use strict';

const path = require('path');
const shanPool = require('../config/shan_db');
const { shan_ok, shan_fail } = require('../utils/shan_response');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function shan_fallbackPicks(shan_dishes, shan_preference, shan_budget) {
  const shan_keywords = String(shan_preference || '').split(/[\s,，。;；、]+/).filter((item) => item.length >= 1);
  const shan_scored = shan_dishes.map((shan_dish) => {
    let shan_score = shan_dish.sales / 100;
    const shan_text = shan_dish.name + shan_dish.description;
    shan_keywords.forEach((shan_word) => {
      if (shan_text.includes(shan_word)) shan_score += 50;
    });
    if (shan_budget > 0 && Number(shan_dish.price) <= shan_budget) shan_score += 30;
    return { shan_dish, shan_score };
  });
  shan_scored.sort((shan_a, shan_b) => shan_b.shan_score - shan_a.shan_score);
  return shan_scored.slice(0, 3).map((item) => ({
    ...item.shan_dish,
    reason: '销量 ' + item.shan_dish.sales + ' 份，口味与预算较匹配的热门菜品'
  }));
}

async function shan_recommend(req, res, next) {
  const shan_body = req.body || {};
  const shan_shopId = parseInt(shan_body.shopId, 10) || 0;
  const shan_preference = String(shan_body.preference || '').trim();
  const shan_budget = Number(shan_body.budget) || 0;

  if (!shan_preference) {
    shan_fail(res, 400, '请描述你的口味偏好，例如“不吃辣，预算 30 元”');
    return;
  }

  try {
    let shan_dishes;
    if (shan_shopId > 0) {
      [shan_dishes] = await shanPool.query(
        'SELECT id, name, price, description, sales, image FROM shan_dishes WHERE shop_id = ? AND status = 1 ORDER BY sales DESC LIMIT 20',
        [shan_shopId]
      );
    } else {
      [shan_dishes] = await shanPool.query(
        'SELECT id, name, price, description, sales, image FROM shan_dishes WHERE status = 1 ORDER BY sales DESC LIMIT 20'
      );
    }

    if (!shan_dishes.length) {
      shan_fail(res, 404, '暂无可推荐的菜品');
      return;
    }

    const shan_apiKey = process.env.AI_API_KEY;
    if (!shan_apiKey) {
      shan_ok(res, {
        source: 'local',
        reply: 'AI 服务暂不可用，已为你推荐热门菜品',
        dishes: shan_fallbackPicks(shan_dishes, shan_preference, shan_budget)
      }, '本地推荐');
      return;
    }

    const shan_menuText = shan_dishes
      .map((item) => `#${item.id} ${item.name} ￥${Number(item.price).toFixed(2)} 简介：${item.description} 销量：${item.sales}`)
      .join('\n');

    const shan_messages = [
      {
        role: 'system',
        content: '你是美团外卖的 AI 点餐助手。请仅根据给出的菜单，结合用户口味偏好与预算推荐 2-3 道菜。只输出 JSON，格式为 {"reply":"一句话推荐语","picks":[{"dishId":1,"reason":"推荐理由"}]}，不要输出 JSON 以外的内容。'
      },
      {
        role: 'user',
        content: `用户偏好：${shan_preference}\n预算：${shan_budget > 0 ? shan_budget + ' 元' : '不限'}\n菜单：\n${shan_menuText}`
      }
    ];

    const shan_controller = new AbortController();
    const shan_timer = setTimeout(() => shan_controller.abort(), 45000);

    let shan_aiText = '';
    const shan_requestStartedAt = Date.now();
    try {
      const shan_response = await fetch(process.env.AI_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + shan_apiKey
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash',
          messages: shan_messages,
          temperature: 0.7,
          max_tokens: 400
        }),
        signal: shan_controller.signal
      });
      if (!shan_response.ok) {
        throw new Error('上游接口状态码 ' + shan_response.status);
      }
      const shan_result = await shan_response.json();
      shan_aiText = shan_result.choices && shan_result.choices[0] && shan_result.choices[0].message
        ? shan_result.choices[0].message.content
        : '';
    } finally {
      clearTimeout(shan_timer);
    }

    const shan_jsonMatch = /{[\s\S]*}/.exec(shan_aiText || '');
    if (!shan_jsonMatch) {
      throw new Error('AI 返回内容无法解析');
    }
    const shan_parsed = JSON.parse(shan_jsonMatch[0]);
    const shan_picks = Array.isArray(shan_parsed.picks) ? shan_parsed.picks : [];
    const shan_reasonMap = new Map();
    shan_picks.forEach((item) => {
      const shan_dishId = parseInt(item.dishId, 10);
      if (shan_dishId) shan_reasonMap.set(shan_dishId, String(item.reason || ''));
    });

    const shan_recommended = shan_dishes
      .filter((item) => shan_reasonMap.has(item.id))
      .slice(0, 3)
      .map((item) => ({ ...item, reason: shan_reasonMap.get(item.id) }));

    if (!shan_recommended.length) {
      throw new Error('AI 未返回有效菜品');
    }

    console.log('[shan_ai] AI 推荐成功（耗时 ' + (Date.now() - shan_requestStartedAt) + 'ms）：', shan_recommended.map((item) => item.name).join('、'));
    shan_ok(res, {
      source: 'ai',
      reply: String(shan_parsed.reply || '已根据你的口味生成推荐'),
      dishes: shan_recommended
    }, 'AI 推荐成功');
  } catch (shanError) {
    console.error('[shan_ai] 调用失败，执行本地降级：', shanError.message);
    try {
      let shan_dishes;
      if (shan_shopId > 0) {
        [shan_dishes] = await shanPool.query(
          'SELECT id, name, price, description, sales, image FROM shan_dishes WHERE shop_id = ? AND status = 1 ORDER BY sales DESC LIMIT 20',
          [shan_shopId]
        );
      } else {
        [shan_dishes] = await shanPool.query(
          'SELECT id, name, price, description, sales, image FROM shan_dishes WHERE status = 1 ORDER BY sales DESC LIMIT 20'
        );
      }
      shan_ok(res, {
        source: 'local',
        reply: 'AI 服务暂不可用，已为你推荐热门菜品',
        dishes: shan_fallbackPicks(shan_dishes, shan_preference, shan_budget)
      }, '本地推荐');
    } catch (shanFallbackError) {
      next(shanFallbackError);
    }
  }
}

module.exports = { shan_recommend };
