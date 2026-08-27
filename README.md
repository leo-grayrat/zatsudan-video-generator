# 杂谈电台·工作台

> 把多嘉宾对话排成一段视频。

一个面向多人电台 / 杂谈节目创作者的可视化工具。把分轨音频和头像丢进去，跟着 4 步引导走完，最后点一下「印刊」，得到一段可以直接发布的成片。

## 为什么做这个

- 每期节目都要在剪辑软件里重复设置字号、颜色、字幕位置
- 不同期节目视觉风格飘忽，观众记不住
- 字幕和头像需要逐帧对齐，机械又容易错
- 想做的效果好，但不想学剪辑软件

## 5 步上手

```bash
npm install          # 装依赖
npm run dev:all      # 同时启动 Vite (Web App) + render-server (渲染 mp4)
# 或分别启动：
npm run dev          # 只启动 Web App（5180）
npm run dev:server   # 只启动渲染服务（5181）
```

打开浏览器 (http://127.0.0.1:5180)，跟着 5 步引导：
1. **节目信息** — 标题、期号、画幅、帧率
2. **说话人** — 每位嘉宾起名 + 选色
3. **音轨** — 关联说话人 ↔ 音频文件（可以先占位）
4. **台词** — 导入 SRT / VTT / JSON
5. **画面** — 从 8 套预设主题里挑一套

走完引导进入工作台，调好样式后点左侧底部 **「印刊成 mp4」**，等渲染完成就能下载。

## 特性

- 📰 **杂志式界面** — 罗马数字章节、衬线大字、暖红强调、纸感米色
- 👥 **4 种头像布局** — 水平 / 垂直 / 主C+副 / 弧形
- ✨ **2 种说话人高亮** — 缩放提亮 / 发光调暗
- 💬 **3 种字幕样式** — 底栏彩色条 / 姓名+台词 / Galgame 式
- 🖼 **4 种背景** — 纯色 / 渐变 / 静态图 / 动态噪点
- 〰️ **语音波形** — 头像下方 / 字幕上方 / 关闭
- 📥 **字幕一键导入** — SRT / VTT / JSON
- 🎬 **一键印刊** — 在 Web App 内点「印刊」直接渲染 mp4，浏览器内下载
- 🎨 **8 套预设主题** — 默认深色 / 暖意播客 / 清新冷色 / 广播电台 / 杂志社论 / 极客终端 / 波普海报 / 低保真噪点
- 💾 **本地自动保存** — 写到 localStorage，刷新不丢

## 开发者命令

```bash
npm install          # 装依赖
npm run dev          # 只启动 Web App（5180）
npm run dev:all      # Web App + 渲染服务（推荐开发时用）
npm run dev:server   # 只启动渲染服务（5181）
npm run build:app    # 生产构建
npm run preview      # 预览生产构建
npm run remotion:render  # 直接用 remotion CLI 渲染（绕开 Web App）
npm run premix       # 分轨混音 + 预计算波形
npm run lint         # tsc --noEmit 类型检查
```

## 渲染服务 API

`render-server.mjs` 监听 5181，浏览器通过 fetch 调用：

- `GET /health` — 检查 ffmpeg 是否可用
- `POST /render` — 提交渲染任务（body: `{ config: EpisodeConfig }`），立即返回 `{ id }`
- `GET /status/:id` — 轮询任务状态（`queued` / `running` / `done` / `failed`）
- `GET /download/:id` — 下载渲染好的 mp4

需要本机安装 `ffmpeg`（`npm run premix` 也依赖它）。

## 输入示例

`examples/episode.example.json` 里有一个 2 人 30 秒对话的完整示例。点工作台顶部「载入示例」可一键读入。

## 首期不包含

- BGM 混音（外部工具合成后再来）
- 片头 / 片尾 / 章节标记
- 字幕自动转写（需要 STT）
- 头像表情 / 姿势切换
- 多平台发布分发

## 设计参考

- 主题：Newsprint（杂志风格）
- Macrostructure：Workbench
- Nav：N9 Edge-aligned minimal
- Footer：Ft2 Inline rule

## 反馈

欢迎在 GitHub Issues 提需求和 bug。
