# 多人电台工作台

> 把对话自动变成视频。

一个面向多人电台 / 杂谈节目创作者的可视化工具。准备好分轨音频和头像，它就能自动生成一段"看起来像专业剪辑过"的视频——统一字体、说话人配色、当前说话人高亮、字幕样式，全都帮你排好。

## 为什么做这个

- 每期节目都要在剪辑软件里重复设置字号、颜色、字幕位置
- 不同期节目视觉风格飘忽，观众记不住
- 字幕和头像需要逐帧对齐，机械又容易错
- 想做的效果好，但不想学剪辑软件

## 5 步上手

```bash
npm install          # 装依赖
npm run dev          # 启动可视化工作台（浏览器自动打开）
```

打开后会自动进入新手引导，跟着 5 步走：
1. **准备好素材**（音频 + 头像放进 public/）
2. **添加说话人**（每人起个名字 + 挑颜色）
3. **关联音轨**（说话人 ↔ 音频文件）
4. **导入台词**（SRT / VTT / JSON 一键导入）
5. **挑一个风格**（4 套预设主题任意选）

## 特性

- 🎨 **5 步引导式新手流程** —— 不让你面对 49 行 JSON，跟着引导一步步走
- 👥 **4 种头像布局** —— 水平 / 垂直 / 主C+副 / 弧形
- ✨ **2 种当前说话人高亮** —— 缩放提亮 / 发光调暗，150ms 缓出
- 💬 **3 种字幕样式** —— 底栏彩色条 / 姓名+台词 / Galgame 式
- 🖼 **4 种可插拔背景** —— 纯色 / 渐变 / 静态图 / 动态噪点
- 〰️ **语音波形** —— 头像下方 / 字幕上方 / 关闭
- 📥 **字幕一键导入** —— SRT / VTT / JSON，支持 `说话人ID: 台词` 语法
- ⏱ **实时预览** —— 改任意字段，中央播放器立刻变
- 💾 **自动保存** —— 写到浏览器 localStorage，刷新不丢
- 📤 **JSON 导入导出** —— 配置可版本化、团队共享
- 🎯 **4 套预设主题** —— 默认深色 / 暖意播客 / 清新冷色 / 广播电台，一键切换

## 输入示例

```json
{
  "meta": { "title": "第 1 期", "episodeNo": 1, "date": "2026-08-27", "fps": 30, "width": 1920, "height": 1080 },
  "speakers": [
    { "id": "speaker1", "name": "老王", "color": "#ff6b6b", "avatar": "avatars/laowang.png", "fontFamily": "PingFang SC" },
    { "id": "speaker2", "name": "小李", "color": "#4ecdc4", "avatar": "avatars/xiaoli.png", "fontFamily": "PingFang SC" }
  ],
  "tracks": [
    { "speakerId": "speaker1", "file": "audio/laowang.wav" },
    { "speakerId": "speaker2", "file": "audio/xiaoli.wav" }
  ],
  "cues": [
    { "start": 0, "end": 3.5, "speakerId": "speaker1", "text": "大家好，欢迎来到本期电台节目。" },
    { "start": 3.5, "end": 7, "speakerId": "speaker2", "text": "今天我们来聊聊最近的游戏。" }
  ],
  "style": {
    "layout": "horizontal",
    "highlight": "scaleBrightness",
    "caption": "bar",
    "background": { "type": "gradient", "colorFrom": "#1a1d24", "colorTo": "#2a2233", "angle": 180 },
    "waveform": { "enabled": true, "position": "aboveCaption", "height": 60, "color": "#ffffff" }
  }
}
```

## 首期不包含

- BGM 混音（外部工具合成后再来）
- 片头 / 片尾 / 章节标记
- 字幕自动转写（需要 STT）
- 头像表情 / 姿势切换
- 多平台发布分发

## 路线图

- v0.2：把 remotion 渲染接回来（用 `npx remotion render` 命令行）
- v0.3：Karaoke 逐字字幕
- v0.4：头像表情 / 姿势分轨切换
- v0.5：片头片尾 + 章节标记

## 开发者命令

```bash
npm install          # 装依赖
npm run dev          # 启动开发服务器（默认 5180 端口）
npm run build:app    # 生产构建到 dist/
npm run preview      # 预览生产构建
npm run lint         # tsc --noEmit 类型检查
```

## 反馈

欢迎在 GitHub Issues 提需求和 bug。优先级最高的下一个功能是「remotion 渲染回写 + BGM 混音」。
