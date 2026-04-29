const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 替换为您的实际API密钥
const QWEN_API_KEY = 'sk-d7dc298add9540369bf1de142b4f5f87';
const QWEN_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

// 代理API端点
app.post('/api/qwen', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // 构建请求到千问API
    const response = await axios.post(
      QWEN_API_URL,
      {
        model: "qwen-max", // 或者 qwen-plus, qwen-turbo 根据需要
        input: {
          prompt: prompt
        },
        parameters: {
          temperature: 0.7,
          max_tokens: 500
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // 返回API响应
    res.json(response.data);
  } catch (error) {
    console.error('Error calling Qwen API:', error.response?.data || error.message);
    res.status(500).json({ 
      error: '调用AI服务时发生错误',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Qwen API代理服务运行在 http://localhost:${PORT}`);
});