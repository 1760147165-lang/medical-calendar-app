# 千问API集成说明

## 重要安全提醒

⚠️ **切勿将API密钥直接嵌入前端代码！**

将API密钥暴露在前端代码中会导致严重的安全风险，任何人都可以查看网页源代码并获取您的密钥，可能导致费用滥用或其他安全问题。

## 推荐部署方案

### 方案一：后端代理（推荐）

我们在项目中已经提供了后端代理实现：

1. `server.js` 中包含了API代理端点 `/api/qwen`
2. API密钥存储在服务器端，不会暴露给前端
3. 前端通过 `/api/qwen` 端点与千问API通信

### 方案二：云函数（适合现代架构）

使用云函数服务（如Vercel Functions、Netlify Functions、AWS Lambda等）：

```javascript
// 示例：Vercel Function
export default async function handler(req, res) {
  const { prompt } = req.body;

  const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.QWEN_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: "qwen-max",
      input: { prompt },
      parameters: { temperature: 0.7, max_tokens: 500 }
    })
  });

  const data = await response.json();
  res.status(200).json(data);
}
```

## 环境变量配置

在生产环境中，请使用环境变量管理API密钥：

```bash
# .env 文件
QWEN_API_KEY=your_actual_api_key_here
```

## 演示版本说明

`telemedicine_demo.html` 是一个演示版本，展示了如何从前端调用API代理。
实际部署时，请确保：

1. API密钥存储在服务器端
2. 实施适当的速率限制
3. 记录API使用情况以便监控成本

## 监控API使用

定期检查API使用情况，避免超出预算。可以在阿里云控制台监控API调用次数和费用。

## 部署命令

```bash
# 启动服务器
npm start

# 访问应用
http://localhost:3000
```