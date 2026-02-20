// 六爻排盘核心算法

// 八卦
export const BAGUA = {
  qian: { name: "乾", symbol: "☰", element: "金", lines: [1, 1, 1] },
  dui: { name: "兑", symbol: "☱", element: "金", lines: [1, 1, 0] },
  li: { name: "离", symbol: "☲", element: "火", lines: [1, 0, 1] },
  zhen: { name: "震", symbol: "☳", element: "木", lines: [1, 0, 0] },
  xun: { name: "巽", symbol: "☴", element: "木", lines: [0, 1, 1] },
  kan: { name: "坎", symbol: "☵", element: "水", lines: [0, 1, 0] },
  gen: { name: "艮", symbol: "☶", element: "土", lines: [0, 0, 1] },
  kun: { name: "坤", symbol: "☷", element: "土", lines: [0, 0, 0] },
} as const

// 天干
export const TIANGAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]

// 地支
export const DIZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

// 五行
export const WUXING = {
  金: { generates: "水", restrains: "木", generatedBy: "土", restrainedBy: "火" },
  木: { generates: "火", restrains: "土", generatedBy: "水", restrainedBy: "金" },
  水: { generates: "木", restrains: "火", generatedBy: "金", restrainedBy: "土" },
  火: { generates: "土", restrains: "金", generatedBy: "木", restrainedBy: "水" },
  土: { generates: "金", restrains: "水", generatedBy: "火", restrainedBy: "木" },
} as const

// 六十四卦表
export const HEXAGRAM_64: Record<string, { name: string; description: string }> = {
  "111111": { name: "乾为天", description: "元亨利贞" },
  "000000": { name: "坤为地", description: "元亨，利牝马之贞" },
  "100010": { name: "水雷屯", description: "元亨利贞，勿用有攸往" },
  "010001": { name: "山水蒙", description: "亨。匪我求童蒙，童蒙求我" },
  "111010": { name: "水天需", description: "有孚，光亨，贞吉" },
  "010111": { name: "天水讼", description: "有孚窒惕，中吉" },
  "010000": { name: "地水师", description: "贞，丈人吉" },
  "000010": { name: "水地比", description: "吉。原筮元永贞" },
  "111011": { name: "风天小畜", description: "亨。密云不雨" },
  "110111": { name: "天泽履", description: "履虎尾，不咥人。亨" },
  "111000": { name: "地天泰", description: "小往大来，吉亨" },
  "000111": { name: "天地否", description: "否之匪人" },
  "101111": { name: "天火同人", description: "同人于野，亨" },
  "111101": { name: "火天大有", description: "元亨" },
  "001000": { name: "地山谦", description: "亨，君子有终" },
  "000100": { name: "雷地豫", description: "利建侯行师" },
  // ... 更多卦象可后续补充
}

// 六亲关系
export type LiuQin = "父母" | "兄弟" | "子孙" | "妻财" | "官鬼"

export interface YaoInfo {
  position: number // 1-6, 从下到上
  yin_yang: 0 | 1 // 0阴1阳
  moving: boolean // 是否动爻
  changed_to?: 0 | 1 // 变爻结果
  dizhi: string // 地支
  liuqin: LiuQin // 六亲
  shi_ying: "世" | "应" | "" // 世爻/应爻
}

export interface HexagramResult {
  mainGua: string // 主卦名
  changedGua: string // 变卦名
  upperGua: string // 上卦
  lowerGua: string // 下卦
  yaos: YaoInfo[]
  dateInfo: {
    year: string
    month: string
    day: string
    hour: string
  }
  summary: string
}

/**
 * 模拟摇卦 - 随机生成六爻
 * 实际应用中可以由用户手动输入或时间起卦
 */
export function shakeHexagram(): YaoInfo[] {
  const yaos: YaoInfo[] = []

  for (let i = 1; i <= 6; i++) {
    // 模拟三枚铜钱
    // 6=老阴(变), 7=少阳, 8=少阴, 9=老阳(变)
    const coins = Array.from({ length: 3 }, () =>
      Math.random() > 0.5 ? 3 : 2
    )
    const sum = coins.reduce((a, b) => a + b, 0)

    const yinYang: 0 | 1 = sum === 7 || sum === 9 ? 1 : 0
    const moving = sum === 6 || sum === 9

    yaos.push({
      position: i,
      yin_yang: yinYang,
      moving,
      changed_to: moving ? (yinYang === 1 ? 0 : 1) : undefined,
      dizhi: DIZHI[Math.floor(Math.random() * 12)], // 简化：实际需要根据卦宫推算
      liuqin: (["父母", "兄弟", "子孙", "妻财", "官鬼"] as LiuQin[])[
        Math.floor(Math.random() * 5)
      ], // 简化
      shi_ying: i === 3 ? "世" : i === 6 ? "应" : "",
    })
  }

  return yaos
}

/**
 * 根据六爻获取卦象名
 */
export function getHexagramName(yaos: YaoInfo[]): string {
  const binary = yaos.map((y) => y.yin_yang).join("")
  return HEXAGRAM_64[binary]?.name || "未知卦象"
}

/**
 * 格式化卦象信息为文本
 */
export function formatHexagramInfo(yaos: YaoInfo[]): string {
  const mainName = getHexagramName(yaos)

  // 计算变卦
  const changedYaos = yaos.map((y) => ({
    ...y,
    yin_yang: y.moving ? (y.changed_to as 0 | 1) : y.yin_yang,
  }))
  const changedName = getHexagramName(changedYaos)

  let info = `主卦：${mainName}\n`
  if (yaos.some((y) => y.moving)) {
    info += `变卦：${changedName}\n`
  }
  info += `\n各爻详情（从下到上）：\n`

  yaos.forEach((y) => {
    const symbol = y.yin_yang === 1 ? "━━━" : "━ ━"
    const movingMark = y.moving ? " ○动" : ""
    const shiYing = y.shi_ying ? ` [${y.shi_ying}]` : ""
    info += `第${y.position}爻: ${symbol} ${y.dizhi} ${y.liuqin}${movingMark}${shiYing}\n`
  })

  const now = new Date()
  info += `\n起卦时间：${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours()}时`

  return info
}
