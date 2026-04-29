const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const app = express();
const PORT = 3000;
const DATA_FILE = './events.json';

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// 确保数据文件存在
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// 读取事件数据
function readEvents() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('读取事件数据失败:', err);
    return [];
  }
}

// 写入事件数据
function writeEvents(events) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(events, null, 2));
  } catch (err) {
    console.error('写入事件数据失败:', err);
  }
}

// API 路由

// 获取所有事件
app.get('/api/events', (req, res) => {
  const events = readEvents();
  res.json(events);
});

// 获取特定日期的事件
app.get('/api/events/:date', (req, res) => {
  const { date } = req.params;
  const events = readEvents();
  
  // 过滤出指定日期的事件
  const filteredEvents = events.filter(event => {
    if (event.type === 'medication') {
      // 处理重复用药逻辑
      if (event.frequency === 'once') {
        return event.startDate === date;
      } else if (event.frequency === 'daily') {
        return isDateInRange(date, event.startDate, event.endDate);
      } else if (event.frequency === 'every2days') {
        return isDateInRange(date, event.startDate, event.endDate) && 
               isEveryNDays(date, event.startDate, 2);
      } else if (event.frequency === 'every3days') {
        return isDateInRange(date, event.startDate, event.endDate) && 
               isEveryNDays(date, event.startDate, 3);
      } else if (event.frequency === 'weekly') {
        return isDateInRange(date, event.startDate, event.endDate) && 
               isSameWeekday(date, event.startDate);
      } else if (event.frequency === 'times_per_day') {
        // 一天多次的逻辑：每天都在范围内
        return isDateInRange(date, event.startDate, event.endDate);
      }
    } else if (event.type === 'appointment') {
      return event.date === date;
    }
    return false;
  });
  
  res.json(filteredEvents);
});

// 检查日期是否在范围内
function isDateInRange(checkDate, startDate, endDate) {
  return checkDate >= startDate && checkDate <= endDate;
}

// 检查是否是每隔N天
function isEveryNDays(checkDate, startDate, n) {
  const check = new Date(checkDate);
  const start = new Date(startDate);
  const diffTime = Math.abs(check - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays % n === 0;
}

// 检查是否是相同的星期几
function isSameWeekday(checkDate, startDate) {
  const check = new Date(checkDate);
  const start = new Date(startDate);
  return check.getDay() === start.getDay();
}

// 创建新事件
app.post('/api/events', (req, res) => {
  const { type, title, time, frequency, notes, startDate, endDate, date, times } = req.body;
  
  if (!type || !title) {
    return res.status(400).json({ error: '缺少必需字段' });
  }
  
  const events = readEvents();
  
  const newEvent = {
    id: Date.now().toString(), // 简单的ID生成
    type,
    title,
    time: time || '',
    frequency: frequency || 'once',
    notes: notes || '',
    startDate: startDate || date,
    endDate: endDate || date,
    date: date, // 用于预约类型
    times: times // 用于一天多次用药
  };
  
  events.push(newEvent);
  writeEvents(events);
  
  res.status(201).json(newEvent);
});

// 更新事件
app.put('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const { type, title, time, frequency, notes, startDate, endDate, date, times } = req.body;
  
  const events = readEvents();
  const eventIndex = events.findIndex(event => event.id === id);
  
  if (eventIndex === -1) {
    return res.status(404).json({ error: '事件未找到' });
  }
  
  // 更新事件
  events[eventIndex] = {
    ...events[eventIndex],
    type: type || events[eventIndex].type,
    title: title || events[eventIndex].title,
    time: time || events[eventIndex].time,
    frequency: frequency || events[eventIndex].frequency,
    notes: notes || events[eventIndex].notes,
    startDate: startDate || events[eventIndex].startDate,
    endDate: endDate || events[eventIndex].endDate,
    date: date || events[eventIndex].date,
    times: times || events[eventIndex].times
  };
  
  writeEvents(events);
  res.json(events[eventIndex]);
});

// 删除事件
app.delete('/api/events/:id', (req, res) => {
  const { id } = req.params;
  let events = readEvents();
  
  const eventIndex = events.findIndex(event => event.id === id);
  
  if (eventIndex === -1) {
    return res.status(404).json({ error: '事件未找到' });
  }
  
  events = events.filter(event => event.id !== id);
  writeEvents(events);
  
  res.status(204).send();
});

// 代理千问API请求
const QWEN_API_KEY = process.env.QWEN_API_KEY || 'sk-d7dc298add9540369bf1de142b4f5f87'; // 开发环境备用密钥
const QWEN_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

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

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log('医疗日历管理系统已启动');
});