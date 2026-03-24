# Voice AI Transcriber - 语音转文字应用

## 1. Project Overview

- **Project Name**: Voice AI Transcriber
- **Type**: Web App (可打包为 iOS/Android App)
- **Core Functionality**: 识别音视频中的内容，转换为文字
- **Target Users**: 需要将音频/视频转文字的用户

## 2. UI/UX Specification

### Layout Structure

- **Header**: Logo + 标题
- **Main Content**: 
  - 4个上传方式卡片（录音/本地上传/链接/网盘）
  - 识别结果展示区
- **Footer**: 版权信息

### Responsive Breakpoints
- Mobile: < 768px (单列布局)
- Tablet: 768px - 1024px (双列)
- Desktop: > 1024px (4列网格)

### Visual Design

**Color Palette**:
- Primary: #6366F1 (Indigo)
- Secondary: #8B5CF6 (Purple)
- Accent: #10B981 (Emerald)
- Background: #0F172A (Slate 900)
- Surface: #1E293B (Slate 800)
- Text Primary: #F8FAFC (Slate 50)
- Text Secondary: #94A3B8 (Slate 400)
- Error: #EF4444 (Red)
- Success: #22C55E (Green)

**Typography**:
- Font Family: Inter, system-ui
- Heading: 24px/32px bold
- Body: 16px regular
- Caption: 14px

**Spacing**:
- Container padding: 24px
- Card gap: 16px
- Section gap: 32px

### Components

1. **Upload Card**
   - Icon (64x64)
   - Title
   - Description
   - Hover: scale(1.02), shadow
   - Click: Open modal/dialog

2. **Record Modal**
   - 录音按钮（大圆形）
   - 录音波形动画
   - 计时器
   - 停止/完成按钮

3. **File Picker**
   - 支持格式: mp3, wav, m4a, mp4, mov, avi, webm
   - 拖拽上传区域

4. **Link Input**
   - URL输入框
   - 验证按钮
   - 下载进度条

5. **Cloud Storage**
   - 模拟网盘选择界面
   - 支持 Google Drive, Dropbox, OneDrive

6. **Result Display**
   - 文字展示区
   - 复制按钮
   - 下载按钮
   - 一键复制全文

## 3. Functionality Specification

### Core Features

1. **录音上传 (Recording)**
   - 调用浏览器 MediaRecorder API
   - 实时录音
   - 录音完成后自动识别

2. **本地上传 (Local Upload)**
   - 文件选择器
   - 拖拽上传
   - 支持格式: audio/*, video/*

3. **链接识别 (URL Import)**
   - 输入视频/音频URL
   - 下载文件（后端处理）
   - 返回识别结果

4. **网盘上传 (Cloud Storage)**
   - OAuth授权（模拟）
   - 选择文件
   - 上传并识别

5. **语音识别 (Speech Recognition)**
   - 使用 Web Speech API (前端)
   - 或调用后端 API (如 讯飞/阿里云/Google)

### User Flow
```
选择上传方式 → 上传文件/录音 → 识别处理中 → 展示结果 → 复制/下载
```

### Edge Cases
- 不支持的格式: 提示错误
- 文件太大: 提示限制
- 网络错误: 重试机制
- 识别失败: 显示错误信息

## 4. Technical Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Audio**: Web Audio API, MediaRecorder
- **Deployment**: 可打包为 PWA / Capacitor App

## 5. Acceptance Criteria

- [ ] 4种上传方式都可以正常工作
- [ ] 录音功能正常，支持开始/停止
- [ ] 文件上传支持拖拽和点击
- [ ] 链接输入可以验证
- [ ] 识别结果显示在界面上
- [ ] 可以复制结果到剪贴板
- [ ] 响应式布局在手机/平板/桌面都正常
- [ ] UI 符合设计规范
