export const STRINGS = {
  productTitle: "多人电台工作台",
  productSubtitle: "把对话自动变成视频",

  configButton: "⚙ 设置",
  panelTitle: "节目配置",

  sections: {
    meta: "节目信息",
    speakers: "说话人",
    tracks: "音轨",
    cues: "台词",
    style: "画面风格",
  },

  buttons: {
    export: "导出配置",
    import: "导入配置",
    addSpeaker: "+ 添加说话人",
    addTrack: "+ 添加音轨",
    addCue: "+ 添加台词",
    remove: "删除",
    reset: "恢复默认",
    loadExample: "载入示例",
    importSubtitles: "导入字幕文件",
    jumpToCue: "跳到该时刻",
  },

  meta: {
    title: "标题",
    episodeNo: "期号",
    date: "日期",
    fps: "帧率",
    width: "宽度",
    height: "高度",
  },

  speakers: {
    id: "ID",
    name: "名称",
    color: "主色",
    glowColor: "光环色",
    avatar: "头像路径",
    fontFamily: "字体",
    fontSize: "字号",
    textColor: "文字颜色",
  },

  tracks: {
    speakerId: "说话人",
    file: "音频文件",
    gainDb: "音量增益 (dB)",
  },

  cues: {
    start: "开始 (秒)",
    end: "结束 (秒)",
    speakerId: "说话人",
    text: "台词",
  },

  layout: {
    horizontal: "水平排列",
    vertical: "垂直排列",
    hostWithGuests: "主C + 副",
    arc: "弧形",
  },
  highlight: {
    scaleBrightness: "缩放提亮",
    glowDimOthers: "发光调暗",
  },
  caption: {
    bar: "底栏彩色条",
    named: "姓名 + 台词",
    galgame: "Galgame 式",
  },
  backgroundType: {
    solid: "纯色",
    gradient: "渐变",
    image: "静态图片",
    noise: "动态噪点",
  },
  waveformPos: {
    underAvatar: "头像下方",
    aboveCaption: "字幕上方",
    off: "关闭",
  },

  styleFields: {
    type: "类型",
    color: "颜色",
    colorFrom: "起始色",
    colorTo: "结束色",
    angle: "角度",
    image: "图片路径",
    blur: "模糊度",
    dim: "暗度",
    noiseScale: "噪点密度",
    enabled: "启用",
    position: "位置",
    height: "高度",
    layout: "布局",
    highlight: "高亮",
    caption: "字幕",
    background: "背景",
    waveform: "波形",
  },

  empty: {
    speakers: "还没有说话人，点上面添加第一位吧。",
    tracks: "还没有音轨，请关联说话人和音频文件。",
    cues: "还没有台词，可以手填，也可以一键导入 SRT/VTT。",
  },

  toast: {
    saved: "配置已自动保存",
    invalid: (msg: string) => `配置不合法：${msg}`,
    importFailed: (msg: string) => `导入失败：${msg}`,
    subtitleImported: (n: number) => `字幕已导入：${n} 条`,
    exampleLoaded: "已载入示例",
    reset: "已恢复默认",
  },

  onboarding: [
    { title: "准备素材", desc: "把音频放进 public/audio/，头像放进 public/avatars/" },
    { title: "添加说话人", desc: "为每位嘉宾设置名称、主色、头像" },
    { title: "关联音轨", desc: "为每位说话人指定一条音频文件" },
    { title: "导入台词", desc: "支持 SRT、VTT、JSON 字幕一键导入" },
    { title: "调整风格", desc: "头像布局、字幕样式、背景，实时预览" },
  ],

  onboardingCta: {
    next: "继续",
    back: "上一步",
    skip: "跳过引导",
    done: "开始使用",
  },
} as const;

export function t(key: keyof typeof STRINGS): string {
  return STRINGS[key] as string;
}

type SectionKey = keyof typeof STRINGS.sections;
type ButtonKey = keyof typeof STRINGS.buttons;
type EmptyKey = keyof typeof STRINGS.empty;
type ToastKey = keyof Omit<typeof STRINGS.toast, "saved" | "invalid" | "importFailed" | "subtitleImported" | "exampleLoaded" | "reset">;
type MetaKey = keyof typeof STRINGS.meta;
type SpeakerKey = keyof typeof STRINGS.speakers;
type TrackKey = keyof typeof STRINGS.tracks;
type CueKey = keyof typeof STRINGS.cues;
type LayoutKey = keyof typeof STRINGS.layout;
type HighlightKey = keyof typeof STRINGS.highlight;
type CaptionKey = keyof typeof STRINGS.caption;
type BgTypeKey = keyof typeof STRINGS.backgroundType;
type WavePosKey = keyof typeof STRINGS.waveformPos;
type StyleFieldKey = keyof typeof STRINGS.styleFields;

export const tSection = (k: SectionKey) => STRINGS.sections[k];
export const tButton = (k: ButtonKey) => STRINGS.buttons[k];
export const tEmpty = (k: EmptyKey) => STRINGS.empty[k];
export const tMeta = (k: MetaKey) => STRINGS.meta[k];
export const tSpeaker = (k: SpeakerKey) => STRINGS.speakers[k];
export const tTrack = (k: TrackKey) => STRINGS.tracks[k];
export const tCue = (k: CueKey) => STRINGS.cues[k];
export const tLayout = (k: LayoutKey) => STRINGS.layout[k];
export const tHighlight = (k: HighlightKey) => STRINGS.highlight[k];
export const tCaption = (k: CaptionKey) => STRINGS.caption[k];
export const tBgType = (k: BgTypeKey) => STRINGS.backgroundType[k];
export const tWavePos = (k: WavePosKey) => STRINGS.waveformPos[k];
export const tStyleField = (k: StyleFieldKey) => STRINGS.styleFields[k];
export const tToast = {
  saved: STRINGS.toast.saved,
  invalid: STRINGS.toast.invalid,
  importFailed: STRINGS.toast.importFailed,
  subtitleImported: STRINGS.toast.subtitleImported,
  exampleLoaded: STRINGS.toast.exampleLoaded,
  reset: STRINGS.toast.reset,
};
