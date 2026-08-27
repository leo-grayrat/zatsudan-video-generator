# 多人电台视频自动生成器（Zatsudan Video Generator）

> 输入分轨音频 + 时间戳字幕 + 固定头像 + 视觉配置 → 一键渲染出"有设计感"的多人电台成片。

基于 [Remotion 4.x](https://www.remotion.dev/) Studio 模式，所有视觉规律可程序化、所有样式可 DIY。

## 特性

- 4 种头像布局（水平 / 垂直 / 主C+副 / 弧形）
- 2 种当前说话人高亮（缩放+亮度 / 发光+他人调灰）
- 3 种字幕样式（底栏彩色条 / 姓名+台词双层 / Galgame 式）
- 4 种可插拔背景（纯色 / 渐变 / 静态图 / 动态噪点）
- 说话人语音**波形**（头像下方 / 字幕上方）
- Studio 内置可视化配置面板，支持字段级调样式 + **导入 / 导出 JSON**
- 画幅、分辨率、FPS 全部可调（默认 1920×1080 30fps）
- 字幕输入：SRT / VTT / JSON（自写解析器，零依赖）
- 字体：每名说话人可独立指定 `fontFamily`

## 快速开始

```bash
# 1) 安装
npm install

# 2) 准备素材（在 public/ 下）
public/
  audio/a.wav
  audio/b.wav
  avatars/a.png
  avatars/b.png
  # 字幕文件用 examples/episode.example.json 的结构

# 3) 编辑配置（可手写 JSON，或启动 Studio 后用面板编辑）
#    examples/episode.example.json

# 4) 混音 + 预计算波形（依赖本机 ffmpeg / ffprobe）
npm run premix -- examples/episode.example.json
# 产物：public/mixed.wav + public/waveforms/<speakerId>.json

# 5) 启动 Studio（预览 + 调样式）
npm run studio

# 6) 渲染成片
npm run build -- out/episode.mp4
```

## 输入格式

### 字幕：3 种皆可

- **SRT**（`spk-1: 大家好...` 这种"说话人前缀: 文本"格式被解析为 speakerId）
- **VTT**：同上
- **JSON**：
  ```json
  [{ "start": 0, "end": 3.5, "speakerId": "spk-1", "text": "大家好" }]
  ```

### 音频
- 每人一条 wav/mp3，路径写在 `tracks[].file`
- `gainDb` 可逐轨调音量

### 头像
- 任意静态图（png/jpg），路径写在 `speakers[].avatar`，运行时由 Remotion `staticFile()` 加载
- 必须是**正方形或近正方形**，自动裁切

### 视觉配置
详见 `examples/episode.example.json` 全部字段；Studio 内右上角"⚙ Config"按钮可视化编辑。

## 视觉规律（自动生成不"贴图感"的核心）

- 当前说话人 150ms 缓出过渡，切换有 80ms 交叉
- 字幕条 60% 不透明度说话人颜色 + 文字 100% 对比
- 姓名色与头像高亮色统一引用同一字段
- 背景层 → 头像层 → 字幕层 z 轴永远不变
- 所有过渡用 Material 标准 bezier(0.4, 0, 0.2, 1)
- 波形按帧插值，70% 透明叠加

## 目录结构

```
src/
  Root.tsx                  Remotion Composition 根
  index.ts                  registerRoot + 挂载 ConfigPanel
  compositions/Episode.tsx  单期视频主组合
  components/
    BackgroundLayer.tsx     4 模式背景
    CaptionBar/Named/Galgame.tsx   3 模式字幕
    SpeakerAvatar.tsx       头像（2 模式高亮）
    SpeakerLayout.tsx       头像布局（4 模式）
    WaveformBar.tsx         波形条
  schema/episodeSchema.ts   Zod 校验
  captions/                 SRT/VTT/JSON 解析
  studio/                   Studio ConfigPanel + 字段
scripts/premix.mjs          分轨混音 + 波形预计算
examples/                   示例 JSON/SRT/VTT
```

## 不在首期范围

- BGM 混音（由用户在外部工具合成后作为额外分轨提供）
- 片头 / 片尾 / 章节标记
- 字幕自动转写（需 STT）
- 头像表情 / 姿势切换
- 多平台发布分发

## 路线图

- v0.2：Studio 自定义面板 API（替换当前的 `localStorage` 桥接）
- v0.3：Karaoke 逐字字幕
- v0.4：头像表情/姿势分轨切换
- v0.5：片头片尾 + 章节标记
