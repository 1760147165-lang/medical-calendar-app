# 在 Render 上部署医疗日历管理系统

本文档将指导您如何将医疗日历管理系统部署到 Render 平台上，以便其他用户可以从不同设备访问完整的服务。

## 部署前准备

1. 注册 [Render](https://render.com/) 账户
2. 拥有阿里云千问API密钥
3. Fork 或复制本项目代码到您的 GitHub/GitLab 仓库

## 部署步骤

### 1. 创建 Web Service

1. 登录 Render 账户
2. 点击 "New +" 按钮，选择 "Web Service"
3. 连接到您的 GitHub/GitLab 账户
4. 选择包含本项目的仓库
5. 配置 Web Service：

   - **名称**: 输入服务名称（如 `medical-calendar-app`）
   - **运行时**: Render 会自动检测为 Node
   - **构建命令**: `npm install`
   - **启动命令**: `npm start`
   - **环境**: Production

### 2. 配置环境变量

在 "Environment Variables" 部分添加以下变量：

- `QWEN_API_KEY`: 您的阿里云千问API密钥（格式：sk-xxxxxxxxxx）

### 3. 高级设置（可选）

- **分支**: 指定部署的分支（通常是 main 或 master）
- **磁盘**: 如需持久化存储，可配置磁盘空间（注意：免费版有限制）

### 4. 完成部署

点击 "Create Web Service" 按钮开始部署。

## API密钥安全说明

为了保护您的API密钥安全，我们采用了以下措施：

1. API密钥通过环境变量传递，不会出现在代码中
2. 前端不直接访问API密钥，所有AI请求通过后端代理
3. 在GitHub仓库中，API密钥不会被暴露

## 部署后配置

部署完成后：

1. 访问分配的URL（通常是 `https://your-service-name.onrender.com`）
2. 测试各项功能，包括AI咨询和日历管理
3. 确认API调用正常工作

## 故障排除

### 常见问题

1. **API调用失败**
   - 检查 `QWEN_API_KEY` 环境变量是否正确设置
   - 确认API密钥在阿里云控制台是有效的

2. **页面加载缓慢或无法加载**
   - 检查Render服务是否仍在构建
   - 确认没有超出免费额度限制

3. **功能异常**
   - 查看Render日志中的错误信息
   - 检查前端控制台是否有错误信息

## 性能优化建议

1. **API调用优化**:
   - 考虑添加缓存机制减少重复API调用
   - 实现请求节流防止API超限

2. **数据持久化**:
   - 目前数据存储在本地文件中，可考虑集成数据库
   - 使用Render提供的PostgreSQL服务

## 维护和更新

1. 更新代码后，Render 会自动重新部署（如果启用了自动部署）
2. 如需手动重新部署，可在 Render 仪表板点击 "Manual Deploy"
3. 定期检查API使用量，避免超出限额

## 成本说明

- Render 提供免费套餐，但有使用限制
- API调用会产生阿里云费用，请监控API使用情况
- 如需更高性能或更多资源，可升级到付费套餐