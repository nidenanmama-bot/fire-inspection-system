# 部署指南

## 一键部署到 Render（推荐）

### 方法一：使用 GitHub 部署（最简单）

1. **将代码推送到 GitHub**
   - 在 GitHub 创建一个新仓库
   - 将所有文件推送到仓库

2. **登录 Render**
   - 访问 https://render.com
   - 使用 GitHub 账号登录

3. **创建新服务**
   - 点击 "New +" → "Web Service"
   - 选择您的 GitHub 仓库
   - 点击 "Connect"

4. **配置服务**
   - **Name**: `fire-inspection-system`
   - **Environment**: `Node`
   - **Region**: 选择离您最近的区域
   - **Branch**: `main` 或 `master`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: 选择 `Free`

5. **配置环境变量**
   - 点击 "Advanced"
   - 添加环境变量：
     ```
     Key: ARK_API_KEY
     Value: 您的API密钥 (58747252-595c-4ae2-8d8f-0e1979373dfd)
     ```

6. **部署**
   - 点击 "Create Web Service"
   - 等待几分钟，部署完成后会获得一个 URL

---

### 方法二：使用 render.yaml 配置

1. **将代码推送到 GitHub**

2. **在 Render 中导入**
   - 登录 Render
   - 点击 "New +" → "Web Service"
   - 选择仓库
   - Render 会自动识别 `render.yaml` 配置文件

3. **配置环境变量**
   - 在 Render 控制台添加 `ARK_API_KEY`

4. **部署完成！**

---

## 部署后的使用

- **访问地址**: Render 提供的 URL（如 `https://fire-inspection-system.onrender.com`）
- **手机使用**: 直接在手机浏览器访问该地址
- **电脑使用**: 在电脑浏览器访问该地址
- **不依赖本地电脑**: 部署后您的电脑可以关机，不影响使用

---

## 免费额度说明

### Render 免费计划
- ✅ 每月 750 小时运行时间（够用）
- ✅ 自动 HTTPS
- ✅ 免费 SSL 证书
- ✅ 自动从 GitHub 部署

---

## 其他部署选项

### Railway
- 免费额度：每月 500 小时
- 访问：https://railway.app

### Fly.io
- 免费额度：3 个共享 CPU 虚拟机
- 访问：https://fly.io

---

## 需要帮助？

如果部署过程中遇到问题，请检查：
1. API密钥是否正确配置
2. package.json 是否存在
3. server.js 中的端口是否使用 `process.env.PORT`（已配置）
