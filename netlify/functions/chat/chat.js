/**
 * Netlify Serverless Function — API 代理
 *
 * 接收前端请求 → 拼接技能提示词 → 调用 DeepSeek API → 返回结果
 *
 * 在 Netlify 环境变量中设置：
 *   DEEPSEEK_API_KEY=sk-xxxxxxxx
 *   DEEPSEEK_BASE_URL=https://api.deepseek.com/anthropic
 */

exports.handler = async (event) => {
  // CORS 预检
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    }
  }

  // 仅允许 POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ error: 'Method not allowed' }),
    }
  }

  try {
    const { prompt, message } = JSON.parse(event.body)

    if (!prompt || !message) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ error: 'Missing prompt or message' }),
      }
    }

    const apiKey = process.env.DEEPSEEK_API_KEY
    const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/anthropic'

    if (!apiKey) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ error: 'API key not configured' }),
      }
    }

    // 调用 DeepSeek Anthropic 兼容端点
    const resp = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'deepseek-v4-pro',
        max_tokens: 2048,
        system: prompt,
        messages: [{ role: 'user', content: message }],
      }),
    })

    if (!resp.ok) {
      const errText = await resp.text()
      console.error('DeepSeek API error:', resp.status, errText)
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          error: `API 请求失败 (${resp.status})`,
          content: `抱歉，AI 服务暂时不可用。请稍后重试。\n\n错误信息: ${resp.status}`,
        }),
      }
    }

    const data = await resp.json()

    // 提取回复内容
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

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    }

  } catch (err) {
    console.error('Chat API error:', err)
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        error: 'Internal server error',
        content: `抱歉，服务器内部错误。请稍后重试。\n\n${err.message}`,
      }),
    }
  }
}
