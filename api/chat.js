/**
 * Vercel Serverless Function — API 代理
 *
 * 接收前端请求 → 拼接技能提示词 → 调用 DeepSeek API → 返回结果
 *
 * 部署时在 Vercel 环境变量中设置：
 *   DEEPSEEK_API_KEY=sk-xxxxxxxx
 *   DEEPSEEK_BASE_URL=https://api.deepseek.com/anthropic
 */

export const config = {
  runtime: 'edge',
}

export default async function handler(req) {
  // 仅允许 POST
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { prompt, message } = await req.json()

    if (!prompt || !message) {
      return new Response(JSON.stringify({ error: 'Missing prompt or message' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const apiKey = process.env.DEEPSEEK_API_KEY
    const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/anthropic'

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // 调用 DeepSeek Anthropic 兼容端点
    const resp = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'deepseek-v4-pro',
        max_tokens: 2048,
        system: prompt,
        messages: [
          {
            role: 'user',
            content: message,
          },
        ],
      }),
    })

    if (!resp.ok) {
      const errText = await resp.text()
      console.error('DeepSeek API error:', resp.status, errText)
      return new Response(JSON.stringify({
        error: `API 请求失败 (${resp.status})`,
        content: `抱歉，AI 服务暂时不可用。请稍后重试。\n\n错误信息: ${resp.status}`,
      }), {
        status: 200, // 返回 200 让前端正常显示错误信息
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const data = await resp.json()

    // 提取 Anthropic 格式的回复
    let content = ''
    if (data.content && Array.isArray(data.content)) {
      content = data.content
        .filter(c => c.type === 'text')
        .map(c => c.text)
        .join('\n')
    } else if (data.choices && Array.isArray(data.choices)) {
      content = data.choices[0]?.message?.content || ''
    } else {
      content = JSON.stringify(data)
    }

    return new Response(JSON.stringify({ content }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })

  } catch (err) {
    console.error('Chat API error:', err)
    return new Response(JSON.stringify({
      error: 'Internal server error',
      content: `抱歉，服务器内部错误。请稍后重试。\n\n${err.message}`,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
