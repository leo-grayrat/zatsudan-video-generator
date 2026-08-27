export const STRINGS = {
  appName: "多人电台工作台",
  appTagline: "把对话自动变成视频",

  nav: {
    workbench: "工作台",
    export: "导出",
    settings: "设置",
  },

  wizard: {
    badge: "新手引导",
    title: "5 分钟做出你的第一期电台视频",
    subtitle: "跟着下面 5 步走，每步只问最关键的问题。",
    back: "上一步",
    next: "下一步",
    skip: "跳过引导",
    done: "开始制作",
    startOver: "重新开始引导",
    steps: [
      {
        title: "准备好素材",
        icon: "📁",
        body: "把每位说话人的音频和头像放进项目里。文件先放到以下路径：",
        hint: "音频：public/audio/a.wav  头像：public/avatars/a.png",
        cta: "我已经把素材放进 public/ 了",
      },
      {
        title: "添加说话人",
        icon: "👥",
        body: "为每位嘉宾起个名字、挑一个代表色。颜色会同时用在头像高亮、字幕条和波形上。",
        hint: "至少添加 2 位说话人（电台对话至少要两个人）",
        cta: "已添加好说话人",
      },
      {
        title: "关联音轨",
        icon: "🎙️",
        body: "把每位说话人和他的音频文件连起来。系统会自动按说话人混音。",
        hint: "如果还没有音频，可以先随便指一个占位文件，后面再改",
        cta: "已关联好音轨",
      },
      {
        title: "导入台词",
        icon: "💬",
        body: "把字幕文件拖进来，自动按时间排序。",
        hint: "支持 SRT / VTT / JSON；字幕里写「说话人ID: 台词」就能自动分人",
        cta: "台词已就绪",
      },
      {
        title: "挑一个风格",
        icon: "🎨",
        body: "在右侧挑一个预设主题。每改一项，左边预览会立刻变。",
        hint: "挑完风格后点「开始制作」进入工作台",
        cta: "开始制作",
      },
    ],
  },

  workbench: {
    leftPanel: {
      title: "项目",
      meta: "节目",
      speakers: "说话人",
      tracks: "音轨",
      cues: "台词",
      style: "风格",
    },
    player: {
      title: "预览",
      play: "播放",
      pause: "暂停",
      restart: "重新播放",
      fullscreen: "全屏",
      mute: "静音",
      unmute: "取消静音",
    },
    timeline: {
      title: "时间轴",
      empty: "还没有台词，回到「台词」步骤添加或导入字幕。",
      jumpTo: "跳到",
    },
    rightPanel: {
      tabs: {
        meta: "节目",
        speakers: "说话人",
        tracks: "音轨",
        cues: "台词",
        style: "风格",
      },
    },
    statusBar: {
      saved: "已自动保存",
      speakers: "说话人",
      cues: "台词",
      duration: "时长",
      loadExample: "载入示例",
      exportJson: "导出 JSON",
      importJson: "导入 JSON",
      reset: "恢复默认",
    },
  },

  fields: {
    add: "添加",
    remove: "删除",
    confirmRemove: (name: string) => `确定删除「${name}」吗？此操作可撤销（Ctrl+Z）。`,
  },

  meta: {
    title: "标题",
    episodeNo: "期号",
    date: "日期",
    fps: "帧率",
    width: "宽度 (px)",
    height: "高度 (px)",
  },

  speakers: {
    title: "说话人",
    add: "+ 添加说话人",
    empty: "还没有说话人。点击下方按钮添加第一位。",
    name: "显示名",
    id: "ID（唯一标识）",
    color: "代表色",
    glowColor: "光环色（可选）",
    avatar: "头像路径",
    fontFamily: "字体",
    fontSize: "字号 (px)",
    textColor: "台词文字颜色",
  },

  tracks: {
    title: "音轨",
    add: "+ 添加音轨",
    empty: "还没有音轨。先在上面添加说话人，再为每人关联一条音频。",
    speakerId: "说话人",
    file: "音频文件路径",
    gainDb: "音量 (dB)",
  },

  cues: {
    title: "台词",
    add: "+ 添加一条台词",
    import: "导入字幕文件",
    empty: "还没有台词。点「导入字幕文件」可一键导入 SRT / VTT / JSON。",
    start: "开始 (秒)",
    end: "结束 (秒)",
    speakerId: "说话人",
    text: "台词",
    importedToast: (n: number) => `已导入 ${n} 条台词`,
  },

  style: {
    title: "风格",
    presets: {
      title: "预设主题",
      items: [
        { id: "default", label: "默认深色", desc: "稳重的暗色渐变，适合大多数节目" },
        { id: "warm", label: "暖意播客", desc: "暖橙渐变，适合轻松聊天类" },
        { id: "fresh", label: "清新冷色", desc: "青蓝渐变，适合科技/游戏话题" },
        { id: "broadcast", label: "广播电台", desc: "高对比黑底，适合正式访谈" },
      ],
    },
    layout: {
      title: "头像排列",
      options: [
        { value: "horizontal", label: "水平排列", desc: "所有头像一字排开" },
        { value: "vertical", label: "垂直排列", desc: "头像从上到下排列在左侧" },
        { value: "hostWithGuests", label: "主C+副", desc: "一位主咖居中，多位嘉宾在下方" },
        { value: "arc", label: "弧形排列", desc: "头像按圆弧排开" },
      ],
    },
    highlight: {
      title: "当前说话人高亮",
      options: [
        { value: "scaleBrightness", label: "缩放提亮", desc: "说话人放大，其他变暗" },
        { value: "glowDimOthers", label: "发光调暗", desc: "说话人有彩色光环" },
      ],
    },
    caption: {
      title: "字幕样式",
      options: [
        { value: "bar", label: "底栏彩色条", desc: "经典电台字幕" },
        { value: "named", label: "姓名+台词", desc: "上姓名下台词，识别度高" },
        { value: "galgame", label: "Galgame 式", desc: "左侧姓名框 + 右侧台词区" },
      ],
    },
    background: {
      title: "背景",
      types: [
        { value: "solid", label: "纯色" },
        { value: "gradient", label: "渐变" },
        { value: "image", label: "静态图片" },
        { value: "noise", label: "动态噪点" },
      ],
      color: "颜色",
      colorFrom: "起始色",
      colorTo: "结束色",
      angle: "角度",
      image: "图片路径",
      blur: "模糊度",
      dim: "暗度",
      noiseScale: "噪点密度",
    },
    waveform: {
      title: "波形",
      enabled: "显示波形",
      position: "位置",
      positions: [
        { value: "off", label: "关闭" },
        { value: "underAvatar", label: "头像下方" },
        { value: "aboveCaption", label: "字幕上方" },
      ],
      height: "高度 (px)",
      color: "颜色",
    },
  },

  toast: {
    saved: "已自动保存",
    importOk: "配置已导入",
    importFail: (m: string) => `导入失败：${m}`,
    exportOk: "配置已导出",
    exampleLoaded: "已载入示例",
    reset: "已恢复默认",
    subtitleFail: (m: string) => `字幕导入失败：${m}`,
  },

  presets: {
    apply: "应用预设",
  },

  empty: {
    project: "还没有任何配置。点「开始引导」从零开始，或者点「载入示例」看一个完整例子。",
  },

  errors: {
    configInvalid: (m: string) => `配置不合法：${m}`,
    fileNotFound: (path: string) => `文件不存在：${path}`,
    colorInvalid: "颜色格式应为 #RGB 或 #RRGGBB",
  },
} as const;

export type Strings = typeof STRINGS;
