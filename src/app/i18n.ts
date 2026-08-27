// Centralised Chinese copy. No English. No fabrication. Per Hallmark discipline #2.

export const STRINGS = {
  appName: "杂谈电台·工作台",
  appTagline: "把多嘉宾对话排成一段视频",
  appEdition: "第 4 期 · 2026 年 8 月 27 日",

  nav: {
    about: "关于",
    shortcut: "快捷键",
    newProject: "新项目",
  },

  hero: {
    eyebrow: "新刊 · 多人电台工作台",
    headline: "把一段对话，排成一段视频。",
    lede: "按顺序完成节目信息、说话人、台词与画面四步，最后按一下「印刊」，得到一段可以直接发布的成片。",
    ctaPrimary: "开始排版",
    ctaSecondary: "看 30 秒范例",
    sections: [
      { num: "01", title: "节目信息", body: "标题、期号、画幅、帧率。一次设好，整期生效。" },
      { num: "02", title: "说话人", body: "每位嘉宾起个名字、挑一个代表色、关联一条分轨。" },
      { num: "03", title: "台词", body: "把字幕文件拖进来；说一句是一句。" },
      { num: "04", title: "画面", body: "头像怎么排、字幕怎么压、波形放哪，一处可调。" },
    ],
  },

  wizard: {
    badge: "新手引导",
    title: "四步排版一段视频。",
    subtitle: "每一步只问最关键的几件事；中途可以回头改。",
    back: "上一步",
    next: "下一步",
    skip: "我熟悉了，直接进入",
    done: "进入工作台",
    startOver: "重新走一遍引导",
    steps: [
      {
        title: "节目信息",
        icon: "I.",
        body: "给这一期起个名字。画幅、帧率一旦设好，下面所有步骤都按它来。",
        hint: "1920×1080 30fps 是大多数平台的默认；竖屏 1080×1920 适合手机。",
      },
      {
        title: "说话人",
        icon: "II.",
        body: "为每位嘉宾起一个名字、挑一个代表色，再关联一条分轨音频。",
        hint: "颜色会同时出现在头像高亮、字幕条与波形上；相近的颜色容易混在一起，建议拉开色相差距。",
      },
      {
        title: "台词",
        icon: "III.",
        body: "把字幕文件拖进来，自动按时间排好。也可以手填。",
        hint: "支持 SRT / VTT / JSON。字幕里写「说话人ID: 台词」就能自动按人切。",
      },
      {
        title: "画面",
        icon: "IV.",
        body: "排头像、放字幕、调背景。每改一项，左侧预览会立刻变。",
        hint: "拿不准就先用默认深色；后期可以一改再改。",
      },
    ],
  },

  workbench: {
    leftHeading: "目录",
    projectMeta: "节目",
    speakers: "说话人",
    tracks: "音轨",
    cues: "台词",
    style: "画面",
    render: "印刊",
    statusIdle: "未开始",
    statusQueued: "排队中",
    statusRunning: "渲染中",
    statusDone: "已印好",
    statusFailed: "失败",
    timelineTitle: "时轨",
    timelineEmpty: "还没有台词。先回到「台词」一步加几条。",
    playerTitle: "预览",
    playLabel: "播放",
    pauseLabel: "暂停",
    restartLabel: "回到开头",
    muteLabel: "静音",
    unmuteLabel: "取消静音",
    importButton: "导入配置",
    exportButton: "导出配置",
    renderButton: "印刊成 mp4",
    renderShortButton: "印刊",
    presetBadge: "四套预设",
    presetLoad: "应用预设",
    loadExample: "载入示例",
    resetButton: "恢复默认",
    statusSaved: "已自动存到本地",
    renderStartHint: "开始渲染一段 mp4，通常 30 秒到 2 分钟。",
    renderQueued: (n: number) => `排队中，前面还有 ${n} 个任务。`,
    renderRunning: (elapsed: string) => `正在渲染…已经 ${elapsed}。可以最小化窗口，渲染完会有提示。`,
    renderDone: "已印好！下载链接已生成。",
    renderFailed: (error: string) => `渲染失败：${error}`,
    renderNoFfmpeg: "渲染服务没检测到 ffmpeg。请先安装 ffmpeg 后再试。",
    renderNoServer: "渲染服务没启动。先在终端跑 `npm run dev:all`，或单独跑 `node server/render-server.mjs`。",
    renderConfirmTitle: "准备印刊",
    renderConfirmBody: "将根据当前配置印出一段 mp4。视时长与机器性能，可能需要 30 秒到几分钟。",
    renderStart: "开始印刊",
    renderCancel: "等一下",
  },

  fields: {
    add: "添加",
    remove: "删",
    confirmRemove: (name: string) => `删掉「${name}」？可以撤销（Ctrl+Z）。`,
  },

  meta: {
    title: "节目标题",
    episodeNo: "期号",
    date: "日期",
    fps: "帧率",
    width: "宽度",
    height: "高度",
  },

  speakers: {
    title: "说话人",
    add: "+ 加一位说话人",
    empty: "还没人。先加两位，才好做对话节目。",
    name: "显示名",
    id: "ID（程序内部用，别用中文）",
    color: "代表色",
    glowColor: "光环色（可选）",
    avatar: "头像路径",
    fontFamily: "字体",
    fontSize: "字号",
    textColor: "台词文字颜色",
  },

  tracks: {
    title: "音轨",
    add: "+ 加一条音轨",
    empty: "还没音轨。说话人加好后，在这里为每人关联一条音频文件。",
    speakerId: "说话人",
    file: "音频文件路径",
    gainDb: "音量 (dB)",
  },

  cues: {
    title: "台词",
    add: "+ 加一条台词",
    import: "导入字幕文件",
    empty: "还没台词。点「导入字幕文件」可一键读入 SRT / VTT / JSON。",
    start: "开始（秒）",
    end: "结束（秒）",
    speakerId: "说话人",
    text: "台词",
    importedToast: (n: number) => `已读入 ${n} 条台词`,
    importFail: (m: string) => `字幕读入失败：${m}`,
  },

  style: {
    title: "画面",
    presetsTitle: "四套预设",
    presets: [
      { id: "default", label: "默认深色", desc: "暗底白字，稳重；适合大多数节目。" },
      { id: "warm", label: "暖意播客", desc: "暖橙渐变；适合轻松聊天。" },
      { id: "fresh", label: "清新冷色", desc: "青蓝渐变；适合科技、游戏话题。" },
      { id: "broadcast", label: "广播电台", desc: "高对比黑底；适合正式访谈。" },
    ],
    layoutTitle: "头像排法",
    layout: [
      { value: "horizontal", label: "水平", desc: "几个头像一字排开" },
      { value: "vertical", label: "垂直", desc: "头像上下排列" },
      { value: "hostWithGuests", label: "主C+副", desc: "一位主咖居中，多位嘉宾在下方" },
      { value: "arc", label: "弧形", desc: "头像按圆弧排开" },
    ],
    highlightTitle: "当前说话人",
    highlight: [
      { value: "scaleBrightness", label: "缩放提亮", desc: "说话人放大，其他人变暗" },
      { value: "glowDimOthers", label: "发光调暗", desc: "说话人有彩色光环" },
    ],
    captionTitle: "字幕样式",
    caption: [
      { value: "bar", label: "底栏彩色条", desc: "经典电台字幕" },
      { value: "named", label: "姓名+台词", desc: "上姓名下台词" },
      { value: "galgame", label: "Galgame 式", desc: "左侧姓名框+右侧台词" },
    ],
    backgroundTitle: "背景",
    backgroundTypes: [
      { value: "solid", label: "纯色" },
      { value: "gradient", label: "渐变" },
      { value: "image", label: "静态图" },
      { value: "noise", label: "动态噪点" },
    ],
    color: "颜色",
    colorFrom: "起始色",
    colorTo: "结束色",
    angle: "角度",
    image: "图片路径",
    blur: "模糊",
    dim: "暗度",
    noiseScale: "噪点密度",
    waveformTitle: "波形",
    waveformEnabled: "显示波形",
    waveformPosition: "位置",
    waveformHeight: "高度",
    waveformColor: "颜色",
    waveformPositions: [
      { value: "off", label: "关闭" },
      { value: "underAvatar", label: "头像下方" },
      { value: "aboveCaption", label: "字幕上方" },
    ],
  },

  toast: {
    saved: "已自动保存",
    importOk: "配置已读入",
    importFail: (m: string) => `读入失败：${m}`,
    exportOk: "配置已导出",
    exampleLoaded: "已载入示例",
    reset: "已恢复默认",
  },

  // Help / FAQ
  faq: {
    title: "常见疑问",
    items: [
      { q: "渲染一段 30 秒视频要多久？", a: "通常 30 秒到 2 分钟，取决于机器配置。渲染期间可以最小化窗口。" },
      { q: "我能在浏览器里直接编辑字幕吗？", a: "可以。导入 SRT/VTT 之后，在「台词」里继续手填或改时间戳都行。" },
      { q: "配置存在哪里？会被上传吗？", a: "只存在你本机的浏览器 localStorage，不上传任何东西。" },
      { q: "如何换字体？", a: "每位说话人都能单独指定 fontFamily。常见中文字体：PingFang SC、Noto Sans CJK SC、Source Han Sans。" },
    ],
  },

  footer: {
    line1: "杂谈电台·工作台 — 把多嘉宾对话排成一段视频",
    line2: "本地渲染，无云端依赖",
    links: ["关于", "快捷键", "GitHub"],
  },

  shortcut: {
    title: "快捷键",
    isMac: typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform),
    items: [
      { key: "{mod} + Z", desc: "撤销" },
      { key: "{mod} + Y", desc: "重做" },
      { key: "{mod} + S", desc: "手动保存" },
      { key: "{mod} + Enter", desc: "进入下一步 / 触发印刊" },
      { key: "Space", desc: "播放 / 暂停预览" },
    ],
  },

  errors: {
    configInvalid: (m: string) => `配置不合法：${m}`,
    colorInvalid: "颜色格式应为 #RGB 或 #RRGGBB",
  },
} as const;

export type Strings = typeof STRINGS;
