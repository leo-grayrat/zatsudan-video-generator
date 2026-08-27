# 多人电台工作台

> 把对话自动变成视频。

`多人电台工作台`是一个面向多人电台 / 杂谈节目创作者的可视化工具。准备好分轨音频和头像，它就能自动生成一段"看起来像专业剪辑过"的视频——统一字体、说话人配色、当前说话人高亮、字幕样式，全都帮你排好。

<!-- TODO: 添加截图 -->

## 为什么做这个

- 每期节目都要在剪辑软件里重复设置字号、颜色、字幕位置
- 不同期节目视觉风格飘忽，观众记不住
- 字幕和头像需要逐帧对齐，机械又容易错
- 想做的效果好，但不想学剪辑软件

## 3 步上手

**1. 安装**
```bash
npm install
```

**2. 准备素材（放进 public/）**
```
public/
  audio/a.wav        # 说话人 A 的分轨音频
  audio/b.wav        # 说话人 B 的分轨音频
  avatars/a.png      # 说话人 A 的头像
  avatars/b.png      # 说话人 B 的头像
  subtitles.vtt      # 字幕文件（SRT/VTT/JSON 都行）
```

**3. 编辑配置 → 渲染成片**
```bash
# 启动可视化工作台，浏览器里调样式
npm run studio

# 或直接渲染出 mp4
npm run premix -- examples/episode.example.json
npm run build -- out/episode.mp4
```

打开浏览器后，点右上角「⚙ 设置」，按 5 步引导配置说话人 → 音轨 → 台词 → 风格。配置自动保存到本地。

## 特性

- 🎨 **4 种头像布局** —— 水平 / 垂直 / 主C+副 / 弧形，适配 2 到 8 个说话人
- ✨ **2 种当前说话人高亮** —— 缩放提亮 / 发光调暗，自带 150ms 缓出过渡
- 💬 **3 种字幕样式** —— 底栏彩色条 / 姓名+台词双层 / Galgame 式（可 DIY 字体）
- 🖼 **4 种可插拔背景** —— 纯色 / 渐变 / 静态图 / 动态噪点
- 〰️ **语音波形** —— 显示在头像下方或字幕上方，按帧插值
- 📥 **字幕一键导入** —— SRT / VTT / JSON 自动解析，支持每行「说话人: 台词」格式
- ↶ **撤销 / 重做** —— ⌘+Z / ⌘+Y，栈深度 50
- 💾 **自动保存** —— 每次改动都写 localStorage，刷新不丢
- 📤 **JSON 导入导出** —— 配置可版本化、团队共享、批量改

## 输入示例

```json
{
  "meta": { "title": "第 1 期", "episodeNo": 1, "date": "2026-08-27", "fps": 30, "width": 1920, "height": 1080 },
  "speakers": [
    { "id": "spk-1", "name": "A", "color": "#ff6b6b", "avatar": "avatars/a.png", "fontFamily": "Noto Sans CJK SC" },
    { "id": "spk-2", "name": "B", "color": "#4ecdc4", "avatar": "avatars/b.png", "fontFamily": "Noto Sans CJK SC" }
  ],
  "tracks": [
    { "speakerId": "spk-1", "file": "audio/a.wav" },
    { "speakerId": "spk-2", "file": "audio/b.wav" }
  ],
  "cues": [
    { "start": 0, "end": 3.5, "speakerId": "spk-1", "text": "大家好，欢迎来到本期电台节目。" },
    { "start": 3.5, "end": 7, "speakerId": "spk-2", "text": "今天我们来聊聊最近的游戏。" }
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

- BGM 混音（在外部工具合成后作为额外分轨提供）
- 片头 / 片尾 / 章节标记
- 字幕自动转写（需要 STT）
- 头像表情 / 姿势切换
- 多平台发布分发

## 路线图

- v0.2：Karaoke 逐字字幕
- v0.3：头像表情 / 姿势分轨切换
- v0.4：片头片尾 + 章节标记
- v0.5：Studio 原生面板 API（替换 localStorage 桥接）

## 开发者命令

```bash
npm install            # 安装依赖
npm run studio         # 启动可视化工作台（Remotion Studio）
npm run premix -- <json>  # 分轨混音 + 预计算波形
npm run build -- out.mp4  # 渲染成片
npm run lint           # 类型检查
```

需要本机安装 `ffmpeg` 和 `ffprobe`（premix 步骤依赖）。

## 反馈

欢迎在 GitHub Issues 提需求和 bug。优先级最高的下一个功能是「BGM 混音 + 自动坜底」。
