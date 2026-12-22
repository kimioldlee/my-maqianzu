/**
 * Topic taxonomy for the ShuiQianXiaoXi transcript corpus.
 *
 * The classifier is deliberately keyword-based and deterministic. It scores a
 * topic by where its terms appear: episode title > section headings > body.
 * This keeps the index reproducible while reducing false positives from common
 * words that appear in almost every transcript.
 */

export const TOPIC_DEFINITIONS = [
  {
    code: "macro",
    label: "宏观经济",
    strong: ["GDP", "经济增速", "经济增长", "货币政策", "CPI", "PPI", "通货膨胀", "通胀", "通缩", "经济周期", "金融危机", "汇率"],
    normal: ["经济", "利率", "降息", "加息", "财政政策"],
  },
  {
    code: "fiscal",
    label: "财政税收",
    strong: ["增值税", "消费税", "所得税", "个税", "出口退税", "退税", "税制", "税率", "税收", "财政部", "税务总局", "预算", "赤字", "转移支付", "地方债", "城投债", "专项债", "土地财政", "政府债务", "房地产税", "房产税", "征税", "减税", "税负"],
    normal: ["财政", "债务", "补贴", "税"],
  },
  {
    code: "finance",
    label: "金融证券",
    strong: ["金融", "银行", "股票", "股市", "债券", "基金", "保险", "证券", "央行", "贷款", "融资", "上市", "IPO", "股价", "市值", "降准"],
    normal: ["资本", "投资", "利率", "汇率"],
  },
  {
    code: "trade",
    label: "外贸外资",
    strong: ["外贸", "出口", "进口", "贸易顺差", "贸易逆差", "顺差", "逆差", "关税", "海关", "跨境电商", "出口退税", "WTO", "贸易战", "外资", "外企"],
    normal: ["贸易", "出口额", "进口额", "制裁"],
  },
  {
    code: "industry",
    label: "制造产业",
    strong: ["制造业", "工厂", "产能", "产业链", "供应链", "工业", "钢铁", "水泥", "造船", "化工", "汽车", "电池", "新能源车", "光伏", "矿山", "设备制造", "铜矿", "铁矿", "锂矿", "稀土"],
    normal: ["产业", "制造", "电车", "矿产", "矿石"],
  },
  {
    code: "technology",
    label: "科技AI",
    strong: ["人工智能", "大模型", "算法", "AI", "芯片", "半导体", "航天", "卫星", "机器人", "5G", "量子", "软件", "数字化", "无人机", "核聚变"],
    normal: ["科技", "技术", "数据", "互联网", "手机"],
  },
  {
    code: "platform",
    label: "平台互联网",
    strong: ["互联网平台", "平台经济", "电商平台", "社交平台", "短视频平台", "直播平台", "流量", "支付", "社交媒体", "垄断", "电商", "短视频", "直播", "网约车", "算法推荐", "微信", "抖音", "淘宝", "美团", "大厂"],
    normal: ["平台", "用户数据", "评论区"],
  },
  {
    code: "housing",
    label: "房地产土地",
    strong: ["房价", "楼市", "房地产", "商品房", "购房", "房贷", "限购", "公积金", "烂尾楼", "保交楼", "开发商", "土地出让", "城中村", "棚改", "住宅", "租房", "物业", "住房"],
    normal: ["土地", "卖地"],
  },
  {
    code: "infrastructure",
    label: "基建工程",
    strengthNote: "区别于交通出行，强调工程建设本身",
    strong: ["高铁", "铁路", "地铁", "公路", "桥梁", "隧道", "港口", "机场", "水利", "电网", "基建", "基础设施", "运河", "大坝"],
    normal: ["工程", "施工"],
  },
  {
    code: "transport",
    label: "交通出行",
    strong: ["民航", "航班", "飞机", "机场", "公交", "出租车", "网约车", "通勤", "停车", "物流", "高铁", "地铁", "铁路", "公路", "港口"],
    normal: ["交通", "出行"],
  },
  {
    code: "labor",
    label: "劳动就业",
    strong: ["劳动", "工会", "罢工", "工资", "就业", "失业", "外卖", "骑手", "加班", "裁员", "欠薪", "招聘", "工时", "农民工", "劳务"],
    normal: ["社保", "打工", "企业"],
  },
  {
    code: "population",
    label: "人口家庭",
    strong: ["生育", "出生率", "人口", "老龄化", "少子化", "养老", "长护险", "幼儿园", "婚姻", "结婚", "不婚", "独居", "抚养", "生育率"],
    normal: ["家庭", "孩子", "老人"],
  },
  {
    code: "education",
    label: "教育",
    strong: ["教育", "高考", "中考", "学校", "中学", "小学", "学生", "教师", "招生", "留学", "补习", "考研", "高校", "教材", "课堂", "考试", "校长"],
    normal: ["大学", "老师", "学院", "课程"],
  },
  {
    code: "health",
    label: "医疗健康",
    strong: ["医疗", "医保", "医院", "药品", "集采", "医生", "疾病", "疫苗", "疫情", "公共卫生", "传染病", "诊所", "癌症", "临床", "手术", "药价", "药店", "中医", "中药", "医药", "防疫"],
    normal: ["药", "病人", "治疗", "健康"],
  },
  {
    code: "science",
    label: "科研学术",
    strong: ["科学", "研究", "论文", "院士", "实验", "学术", "临床试验", "科研", "实验室", "期刊", "数学", "物理", "化学", "生物"],
    normal: ["理论", "科学家", "文献"],
  },
  {
    code: "agriculture",
    label: "农业农村",
    strong: ["农业", "农村", "粮食", "种子", "农民", "肥料", "化肥", "养殖", "耕地", "乡村", "农田", "农产品", "种粮", "生猪", "土地流转"],
    normal: ["村庄", "农户"],
  },
  {
    code: "energy",
    label: "能源电力",
    strong: ["能源", "电力", "电价", "天然气", "煤炭", "光伏", "核电", "石油", "风电", "储能", "发电", "燃油", "电网", "新能源", "充电桩", "油田", "停电", "限电", "煤矿", "煤电", "火电"],
    normal: ["加油站", "锂电", "电池", "水电"],
  },
  {
    code: "environment",
    label: "环境生态",
    strong: ["环境", "污染", "气候", "碳排放", "生态", "垃圾", "回收", "环保", "水污染", "空气", "碳中和", "湿地", "森林", "雾霾", "排污", "排放"],
    normal: ["塑料", "植树"],
  },
  {
    code: "governance",
    label: "政府治理",
    strong: ["政府", "官员", "治理", "监管", "执法", "考核", "公务员", "编制", "基层", "政务", "反腐", "纪委", "城管", "街道办", "事业单位", "行政审批"],
    normal: ["政策", "改革", "制度", "部门"],
  },
  {
    code: "law",
    label: "法律司法",
    strong: ["法律", "法院", "司法", "诉讼", "判决", "刑法", "立法", "律师", "检察", "违法", "犯罪", "警察", "民法典", "立案", "判刑", "纠纷", "官司", "法规"],
    normal: ["条例", "处罚", "执法"],
  },
  {
    code: "politics",
    label: "政治选举",
    strong: ["选举", "政党", "竞选", "候选人", "议会", "国会", "投票", "表决", "执政党", "在野党", "弹劾", "内阁", "首相", "总统", "政治局", "党代会", "人大", "政协", "公投"],
    normal: ["党派", "政府"],
  },
  {
    code: "international",
    label: "国际外交",
    strong: ["外交", "国际关系", "联合国", "欧盟", "北约", "中美", "中俄", "中欧", "中日", "中韩", "俄乌", "巴以", "中东", "制裁", "乌克兰", "以色列", "伊朗", "白俄罗斯", "南非", "土耳其", "印尼"],
    normal: ["越南", "印度", "美国", "欧洲", "俄罗斯", "日本", "韩国", "外国", "国际", "大使", "朝鲜", "英国", "法国", "德国"],
  },
  {
    code: "taiwan",
    label: "台港澳",
    strong: ["台湾", "两岸", "台海", "国民党", "民进党", "赖清德", "蔡英文", "柯文哲", "香港", "澳门", "港府", "一国两制"],
    normal: [],
  },
  {
    code: "military",
    label: "军事安全",
    strong: ["军事", "军队", "战争", "国防", "导弹", "军舰", "空军", "海军", "武器", "士兵", "演习", "军费", "征兵", "坦克", "战斗机", "航母", "部队", "战场"],
    normal: ["冲突"],
  },
  {
    code: "history",
    label: "历史",
    strong: ["历史", "古代", "清朝", "明朝", "民国", "皇帝", "考古", "史料", "宋代", "唐代", "汉代", "近代", "王朝", "秦始皇", "文物"],
    normal: ["文献"],
  },
  {
    code: "culture",
    label: "文化娱乐",
    strong: ["电影", "电视剧", "动漫", "游戏", "小说", "综艺", "音乐", "艺术", "文学", "博物馆", "演出", "娱乐", "影视", "戏剧"],
    normal: ["文化", "传统", "观众", "作品"],
  },
  {
    code: "media",
    label: "媒体舆论",
    strong: ["媒体", "新闻", "舆论", "记者", "自媒体", "热搜", "报纸", "电视台", "出版", "审查", "采访", "报道"],
    normal: ["评论区", "传播"],
  },
  {
    code: "welfare",
    label: "社会保障",
    strong: ["福利", "低保", "救助", "慈善", "贫困", "扶贫", "养老金", "社保", "残疾人", "五保", "特困", "救济", "兜底", "社会保障"],
    normal: ["补贴", "捐赠", "公益"],
  },
  {
    code: "sports",
    label: "体育",
    strong: ["体育", "足球", "篮球", "奥运", "运动员", "世界杯", "联赛", "冠军", "球队", "赛事", "健身"],
    normal: ["比赛", "球员", "教练"],
  },
  {
    code: "consumer",
    label: "消费市场",
    strong: ["消费", "消费者", "物价", "零售", "品牌", "商品", "餐饮", "旅游", "家电", "购物", "价格", "超市"],
    normal: ["市场", "销售"],
  },
];

const BY_CODE = new Map(TOPIC_DEFINITIONS.map((topic) => [topic.code, topic]));

function folded(value) {
  return String(value).toLocaleLowerCase("zh-CN");
}

function occurrences(text, term) {
  const source = folded(text);
  const needle = folded(term);
  if (!needle) return 0;
  if (/^[a-z0-9]+$/i.test(term)) {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = source.match(new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "g"));
    return matches ? matches.length : 0;
  }
  let count = 0;
  let from = 0;
  while (true) {
    const index = source.indexOf(needle, from);
    if (index === -1) return count;
    count += 1;
    from = index + Math.max(needle.length, 1);
  }
}

function scoreTermInText(text, term, weights) {
  const titleHits = occurrences(text.title, term);
  const headingHits = Math.min(occurrences(text.headings, term), 2);
  const bodyHits = occurrences(text.body, term);
  const score =
    titleHits * weights.title
    + headingHits * weights.heading
    + (bodyHits > 0 ? weights.bodyDistinct + Math.min(bodyHits, weights.bodyCap) * weights.bodyPerHit : 0);
  return { score, titleHits, headingHits, bodyHits };
}

function scoreAllTopics(transcript, definitions = TOPIC_DEFINITIONS) {
  const text = {
    title: transcript.title ?? "",
    headings: (transcript.sections ?? []).join("\n"),
    body: transcript.body ?? "",
  };

  return definitions.map((topic) => {
    let score = 0;
    let titleHits = 0;
    let headingHits = 0;
    let bodyStrongTerms = 0;

    for (const term of topic.strong) {
      const result = scoreTermInText(text, term, {
        title: 40,
        heading: 20,
        bodyDistinct: 2,
        bodyPerHit: 0.2,
        bodyCap: 5,
      });
      score += result.score;
      titleHits += result.titleHits;
      headingHits += result.headingHits;
      if (result.bodyHits > 0) bodyStrongTerms += 1;
    }

    for (const term of topic.normal) {
      const result = scoreTermInText(text, term, {
        title: 10,
        heading: 4,
        bodyDistinct: 0.3,
        bodyPerHit: 0.1,
        bodyCap: 3,
      });
      score += result.score;
      titleHits += result.titleHits;
      headingHits += result.headingHits;
    }

    return {
      code: topic.code,
      label: topic.label,
      score: Number(score.toFixed(2)),
      eligible: titleHits > 0 || headingHits > 0 || bodyStrongTerms >= 3,
    };
  })
    .filter((topic) => topic.score > 0)
    .sort((left, right) => right.score - left.score);
}

/**
 * Classify one transcript.
 *
 * @param {{title?: string, sections?: string[], body?: string}} transcript
 * @param {{limit?: number, threshold?: number, relativeThreshold?: number, definitions?: Array<{code: string, label: string, strong: string[], normal: string[]}>}} options
 * @returns {{code: string, label: string, score: number}[]} primary topics
 */
export function classifyTranscript(transcript, options = {}) {
  const limit = options.limit ?? 3;
  const threshold = options.threshold ?? 4;
  const relativeThreshold = options.relativeThreshold ?? 0.55;
  const scores = scoreAllTopics(transcript, options.definitions ?? TOPIC_DEFINITIONS);
  if (!scores.length) return [];

  const eligible = scores.filter((topic) => topic.eligible);
  const pool = eligible.length ? eligible : scores;
  const topScore = pool[0].score;
  const chosen = pool
    .filter((topic) => topic.score >= threshold && topic.score >= topScore * relativeThreshold)
    .slice(0, limit)
    .map(({ code, label, score }) => ({ code, label, score }));

  return chosen.length ? chosen : [{ code: pool[0].code, label: pool[0].label, score: pool[0].score }];
}

/**
 * Return detailed scores for audit/debugging.
 */
export function scoreTranscript(transcript, options = {}) {
  return scoreAllTopics(transcript, options.definitions ?? TOPIC_DEFINITIONS).map(({ code, label, score }) => ({ code, label, score }));
}

export function labelForTopic(code) {
  return BY_CODE.get(code)?.label ?? code;
}