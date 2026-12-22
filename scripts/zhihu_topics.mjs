/**
 * Topic, question-type and citation-mode classification for the Zhihu corpus.
 *
 * The goal is to make each indexed answer usable while drafting articles:
 * - what subject it covers (32 shared/extended topics);
 * - what kind of question it answers (11 question types);
 * - whether it fits "观点引用" (argument reference) or "原话摘抄" (quote);
 * - a few short, clean sentences that can be quoted with attribution.
 *
 * All classification is deterministic and keyword-based so daily rebuilds stay
 * reproducible and every label can be audited against a local word list.
 */

import {
  TOPIC_DEFINITIONS,
  scoreTranscript,
} from "./transcript_topics.mjs";

const ZHIHU_EXTRA_TERMS = {
  macro: {
    strong: [
      "经济增速",
      "经济下行",
      "经济周期",
      "通货膨胀",
      "通胀",
      "通缩",
      "加息",
      "降息",
      "降准",
      "放水",
      "印钱",
      "货币超发",
      "M2",
      "社融",
      "滞胀",
      "债务危机",
    ],
    normal: ["经济", "GDP", "人民币", "利率", "汇率", "货币政策", "财政政策", "经济形势"],
  },
  fiscal: {
    strong: [
      "独山县",
      "专项债",
      "地方债",
      "城投债",
      "土地财政",
      "政府债务",
      "转移支付",
      "减税降费",
      "个税",
      "增值税",
      "消费税",
      "所得税",
      "税率",
      "税制",
      "预算",
      "赤字",
      "财政部",
      "税务总局",
      "债务率",
      "隐性债务",
      "房产税",
      "房地产税",
    ],
    normal: ["财政", "税收", "税务", "税负", "补贴", "退税"],
  },
  finance: {
    strong: [
      "比特币",
      "加密货币",
      "黄金",
      "A股",
      "美股",
      "港股",
      "股市",
      "基金",
      "理财",
      "美联储",
      "贷款",
      "房贷",
      "汇率",
      "人民币",
      "美元",
      "降息",
      "加息",
      "降准",
      "银行",
      "保险",
      "证券",
      "股价",
      "市值",
      "IPO",
      "债券",
      "融资",
      "牛市",
      "熊市",
      "散户",
      "期货",
      "汇率操纵",
    ],
    normal: ["投资", "股票", "资产", "金融", "利息", "资本", "收益", "泡沫"],
  },
  trade: {
    strong: [
      "关税",
      "贸易战",
      "出口",
      "进口",
      "外资",
      "外企",
      "制裁",
      "稀土",
      "贸易顺差",
      "贸易逆差",
      "贸易摩擦",
      "反倾销",
      "供应链",
      "外贸",
      "跨境电商",
      "海关",
      "WTO",
      "出口管制",
      "进出口",
      "外资撤离",
    ],
    normal: ["外贸", "贸易", "外需", "出口额", "进口额", "订单"],
  },
  industry: {
    strong: [
      "华为",
      "小米",
      "苹果公司",
      "特斯拉",
      "比亚迪",
      "富士康",
      "新能源车",
      "汽车",
      "电池",
      "光伏",
      "产能过剩",
      "制造业",
      "产业链",
      "供应链",
      "工厂",
      "钢铁",
      "车企",
      "宁德时代",
      "芯片制造",
      "造船",
      "化工",
      "水泥",
      "产能",
      "矿山",
      "代工",
      "工业",
      "整车",
      "汽车产业",
      "大飞机",
      "C919",
    ],
    normal: ["产业", "制造", "手机", "设备", "矿产", "矿石", "加工", "车间"],
  },
  technology: {
    strong: [
      "ChatGPT",
      "OpenAI",
      "DeepSeek",
      "字节跳动",
      "豆包",
      "大模型",
      "人工智能",
      "AI",
      "芯片",
      "半导体",
      "光刻机",
      "航天",
      "SpaceX",
      "星舰",
      "登月",
      "机器人",
      "量子",
      "无人机",
      "核聚变",
      "自动驾驶",
      "英伟达",
      "华为",
      "鸿蒙",
      "安卓",
      "iOS",
      "操作系统",
      "云计算",
      "5G",
      "卫星",
      "基因编辑",
      "脑机接口",
      "具身智能",
      "人工智能算法",
    ],
    normal: ["科技", "技术", "互联网", "软件", "算法", "数字化", "智能", "研发", "专利", "程序员", "代码"],
  },
  platform: {
    strong: [
      "知乎",
      "微博",
      "B站",
      "小红书",
      "抖音",
      "微信",
      "淘宝",
      "美团",
      "拼多多",
      "京东",
      "贴吧",
      "天涯",
      "论坛",
      "公众号",
      "朋友圈",
      "短视频",
      "直播平台",
      "社交平台",
      "平台经济",
      "网评员",
      "水军",
      "大V",
      "博主",
      "UP主",
      "网红",
      "流量",
      "审核",
      "禁言",
      "封禁",
      "热搜",
      "热榜",
      "自媒体",
      "算法推荐",
      "限流",
      "带货",
      "粉丝经济",
      "弹幕",
      "豆瓣",
      "快手",
      "视频号",
      "账号封禁",
    ],
    normal: ["评论区", "网友", "粉丝", "关注", "点赞", "转发", "平台", "用户", "直播", "网民"],
  },
  housing: {
    strong: [
      "万科",
      "碧桂园",
      "恒大",
      "买房",
      "卖房",
      "二手房",
      "新房",
      "楼市",
      "房价",
      "房地产",
      "房贷",
      "租房",
      "物业",
      "住房",
      "公积金",
      "烂尾楼",
      "保交楼",
      "开发商",
      "房东",
      "租金",
      "装修",
      "商品房",
      "限购",
      "城中村",
      "棚改",
      "土地出让",
      "物业费",
      "期房",
    ],
    normal: ["土地", "卖地", "小区", "房子", "住宅", "居住", "看房", "楼盘"],
  },
  infrastructure: {
    strong: [
      "雅鲁藏布江",
      "水电站",
      "大坝",
      "水利",
      "高铁",
      "铁路",
      "地铁",
      "公路",
      "桥梁",
      "隧道",
      "港口",
      "机场",
      "基建",
      "基础设施",
      "运河",
      "雄安",
      "迁都",
      "电网",
      "特高压",
      "南水北调",
      "跨海大桥",
      "工程队",
      "施工",
    ],
    normal: ["工程", "施工", "建设", "工期", "工地"],
  },
  transport: {
    strong: [
      "东航",
      "MU5735",
      "航空",
      "航班",
      "飞机",
      "机场",
      "高铁",
      "地铁",
      "铁路",
      "公路",
      "公交",
      "出租车",
      "网约车",
      "通勤",
      "停车",
      "物流",
      "列车",
      "自驾",
      "车匪路霸",
      "车祸",
      "交通事故",
      "春运",
      "12306",
      "民航",
      "飞行员",
      "空难",
      "火车站",
      "高速公路",
      "驾照",
      "堵车",
    ],
    normal: ["交通", "出行", "乘客", "车站", "线路", "车票", "机票", "司机", "汽车", "货车"],
  },
  labor: {
    strong: [
      "应届生",
      "找工作",
      "职场",
      "上班",
      "辞职",
      "跳槽",
      "内卷",
      "裁员",
      "加班",
      "工资",
      "就业",
      "失业",
      "招聘",
      "工时",
      "农民工",
      "劳务",
      "劳动",
      "工会",
      "罢工",
      "欠薪",
      "职业",
      "外卖",
      "骑手",
      "考公",
      "编制",
      "996",
      "社保",
      "工伤",
      "劳动法",
      "劳动合同",
      "实习生",
      "试用期",
      "打工人",
      "灵活就业",
      "零工",
      "快递员",
      "网约车司机",
      "下岗",
    ],
    normal: ["工作", "岗位", "面试", "学历", "同事", "老板", "员工", "打工", "企业", "薪水", "薪资", "收入", "职业"],
  },
  population: {
    strong: [
      "彩礼",
      "婚姻",
      "结婚",
      "离婚",
      "生育",
      "出生率",
      "人口",
      "老龄化",
      "少子化",
      "养老",
      "幼儿园",
      "不婚",
      "独居",
      "抚养",
      "生育率",
      "性别",
      "女权",
      "男女",
      "相亲",
      "恋爱",
      "女朋友",
      "男朋友",
      "催婚",
      "丁克",
      "单身",
      "托育",
      "产假",
      "婚育",
      "人口流动",
      "留守儿童",
      "空巢老人",
    ],
    normal: ["家庭", "孩子", "父母", "老人", "婚恋", "男生", "女生", "后代", "子女", "婚假"],
  },
  education: {
    strong: [
      "教育",
      "高考",
      "中考",
      "学校",
      "中学",
      "小学",
      "大学",
      "学生",
      "教师",
      "招生",
      "留学",
      "补习",
      "考研",
      "高校",
      "教材",
      "课堂",
      "考试",
      "校长",
      "985",
      "211",
      "双一流",
      "本科",
      "专科",
      "研究生",
      "博士",
      "硕士",
      "专业",
      "志愿",
      "作文",
      "语文",
      "培训机构",
      "学区房",
      "义务教育",
      "职业教育",
      "中考分流",
      "录取",
      "分数线",
      "学费",
      "补课",
      "教培",
      "双减",
      "衡水中学",
      "清华",
      "北大",
    ],
    normal: ["老师", "学院", "课程", "校园", "读书", "学历", "学习", "班级", "宿舍", "毕业生"],
  },
  health: {
    strong: [
      "医疗",
      "医保",
      "医院",
      "药品",
      "集采",
      "医生",
      "疾病",
      "疫苗",
      "疫情",
      "公共卫生",
      "传染病",
      "癌症",
      "临床",
      "手术",
      "药价",
      "药店",
      "中医",
      "中药",
      "医药",
      "防疫",
      "抑郁",
      "心理",
      "失眠",
      "睡眠",
      "秃顶",
      "减肥",
      "健康",
      "核酸",
      "新冠",
      "肺炎",
      "病毒",
      "体检",
      "护理",
      "护士",
      "挂号",
      "看病",
      "医患",
      "医疗器械",
      "创新药",
    ],
    normal: ["药", "病人", "治疗", "身体", "焦虑", "病房", "患者"],
  },
  science: {
    strong: [
      "科学",
      "研究",
      "论文",
      "院士",
      "实验",
      "学术",
      "科研",
      "实验室",
      "期刊",
      "数学",
      "物理",
      "化学",
      "生物",
      "天文",
      "宇宙",
      "太阳系",
      "月球",
      "行星",
      "外星",
      "光年",
      "量子",
      "相对论",
      "进化",
      "物种",
      "基因",
      "诺贝尔奖",
      "学术不端",
      "论文造假",
      "科普",
      "引力波",
      "黑洞",
      "航天员",
      "火星",
    ],
    normal: ["科学家", "理论", "文献", "原理", "观测", "数据"],
  },
  agriculture: {
    strong: [
      "农业",
      "农村",
      "粮食",
      "种子",
      "农民",
      "肥料",
      "化肥",
      "养殖",
      "耕地",
      "乡村",
      "农田",
      "农产品",
      "种粮",
      "生猪",
      "土地流转",
      "乡村振兴",
      "猪肉",
      "主粮",
      "水稻",
      "小麦",
      "玉米",
      "大豆",
      "转基因",
      "农药",
      "农机",
      "合作社",
      "宅基地",
      "承包地",
      "丰收",
      "秋收",
      "粮价",
      "农村户口",
    ],
    normal: ["村庄", "农户", "种地", "庄稼", "养殖户"],
  },
  energy: {
    strong: [
      "能源",
      "电力",
      "电价",
      "天然气",
      "煤炭",
      "光伏",
      "核电",
      "石油",
      "风电",
      "储能",
      "发电",
      "燃油",
      "电网",
      "新能源",
      "充电桩",
      "油田",
      "停电",
      "限电",
      "煤矿",
      "煤电",
      "火电",
      "水电站",
      "锂电",
      "电池",
      "氢能",
      "页岩气",
      "成品油",
      "油价",
      "核电站",
      "特高压",
    ],
    normal: ["加油站", "锂电池", "水电", "煤", "气价"],
  },
  environment: {
    strong: [
      "环境",
      "污染",
      "气候",
      "碳排放",
      "生态",
      "垃圾",
      "回收",
      "环保",
      "水污染",
      "空气",
      "碳中和",
      "湿地",
      "森林",
      "雾霾",
      "排污",
      "排放",
      "地形",
      "地貌",
      "地理",
      "河流",
      "山脉",
      "海域",
      "极光",
      "地震",
      "秦岭",
      "淮河",
      "黄河",
      "长江",
      "渤海",
      "洛河",
      "滦河",
      "垃圾分类",
      "塑料污染",
      "荒漠化",
      "退耕还林",
      "自然保护区",
      "环保督察",
      "水质",
      "大气污染",
    ],
    normal: ["塑料", "植树", "天气", "温度", "暴雨", "火山", "生态保护"],
  },
  governance: {
    strong: [
      "政府",
      "官员",
      "治理",
      "监管",
      "执法",
      "考核",
      "公务员",
      "编制",
      "基层",
      "政务",
      "反腐",
      "纪委",
      "城管",
      "街道办",
      "事业单位",
      "行政审批",
      "干部",
      "体制",
      "机关",
      "留置",
      "巡查组",
      "县委",
      "市长",
      "书记",
      "官僚主义",
      "形式主义",
      "基层治理",
      "网格员",
      "居委会",
      "村委会",
      "听证会",
      "公文",
      "汇报",
      "督查",
      "问责",
      "巡视",
      "一把手",
      "县委书记",
      "镇长",
    ],
    normal: ["政策", "改革", "制度", "部门", "中央", "地方", "领导", "官方", "行政管理", "公共服务"],
  },
  law: {
    strong: [
      "法律",
      "法院",
      "司法",
      "诉讼",
      "判决",
      "刑法",
      "立法",
      "律师",
      "检察",
      "违法",
      "犯罪",
      "警察",
      "民法典",
      "立案",
      "判刑",
      "纠纷",
      "官司",
      "法规",
      "上诉",
      "翻案",
      "冤案",
      "行拘",
      "刑拘",
      "法治",
      "赔偿",
      "案件",
      "未成年人",
      "劳动法",
      "合同法",
      "宪法",
      "行政处罚",
      "司法解释",
      "罪名",
      "有期徒刑",
      "死刑",
      "缓刑",
      "取保候审",
      "律师函",
      "起诉",
      "败诉",
      "胜诉",
      "开庭",
      "派出所",
      "公安",
      "正当防卫",
      "防卫过当",
    ],
    normal: ["条例", "处罚", "合法", "权利", "维权", "侵权", "被告", "原告", "证据", "指控", "执法"],
  },
  politics: {
    strong: [
      "选举",
      "政党",
      "竞选",
      "候选人",
      "议会",
      "国会",
      "投票",
      "表决",
      "执政党",
      "在野党",
      "弹劾",
      "内阁",
      "首相",
      "总统",
      "政治局",
      "党代会",
      "人大",
      "政协",
      "公投",
      "特朗普",
      "拜登",
      "普京",
      "泽连斯基",
      "人大代表",
      "政协委员",
      "全国人大",
    ],
    normal: ["党派", "政府", "政局", "外交", "选民", "民主", "共和"],
  },
  international: {
    strong: [
      "外交",
      "国际关系",
      "联合国",
      "欧盟",
      "北约",
      "中美",
      "中俄",
      "中欧",
      "中日",
      "中韩关系",
      "俄乌",
      "巴以",
      "中东",
      "制裁",
      "乌克兰",
      "俄罗斯",
      "以色列",
      "伊朗",
      "美国",
      "欧洲",
      "日本",
      "韩国",
      "英国",
      "法国",
      "德国",
      "印度",
      "越南",
      "朝鲜",
      "阿富汗",
      "塔利班",
      "普京",
      "泽连斯基",
      "特朗普",
      "拜登",
      "马斯克",
      "SpaceX",
      "菲律宾",
      "南海",
      "台海",
      "东南亚",
      "非洲",
      "拉美",
      "加拿大",
      "澳大利亚",
      "墨西哥",
      "巴西",
      "土耳其",
      "沙特",
      "埃及",
      "巴基斯坦",
      "塞尔维亚",
      "匈牙利",
      "波兰",
    ],
    normal: ["外国", "国际", "大使", "西方", "国外", "海外", "邻国", "周边国家"],
  },
  taiwan: {
    strong: [
      "台湾",
      "两岸",
      "台海",
      "国民党",
      "民进党",
      "赖清德",
      "蔡英文",
      "柯文哲",
      "香港",
      "澳门",
      "港府",
      "一国两制",
      "台湾问题",
      "台独",
      "反送中",
      "李家超",
      "立法会",
      "台湾经济",
      "台北",
      "高雄",
    ],
    normal: ["岛内", "台湾人", "港澳", "特区"],
  },
  military: {
    strong: [
      "军事",
      "军队",
      "战争",
      "国防",
      "导弹",
      "军舰",
      "空军",
      "海军",
      "武器",
      "士兵",
      "演习",
      "军费",
      "征兵",
      "坦克",
      "战斗机",
      "航母",
      "部队",
      "战场",
      "俄军",
      "乌军",
      "防空",
      "核武器",
      "长津湖",
      "抗美援朝",
      "解放军",
      "美军",
      "军工",
      "弹药",
      "火炮",
      "无人机",
      "核潜艇",
      "潜艇",
      "战略轰炸机",
      "军事基地",
      "退伍军人",
      "军属",
    ],
    normal: ["冲突", "军人", "打击", "作战", "战斗力", "军事装备"],
  },
  history: {
    strong: [
      "历史",
      "古代",
      "清朝",
      "明朝",
      "民国",
      "皇帝",
      "考古",
      "史料",
      "宋代",
      "唐代",
      "汉代",
      "近代",
      "王朝",
      "秦始皇",
      "文物",
      "三国",
      "唐朝",
      "宋朝",
      "汉朝",
      "秦朝",
      "科举",
      "孔子",
      "儒家",
      "红军",
      "长征",
      "文革",
      "上山下乡",
      "苏联",
      "世界大战",
      "史记",
      "永乐大典",
      "司马迁",
      "秦始皇陵",
      "兵马俑",
      "长城",
      "故宫",
      "乾隆",
      "康熙",
      "雍正",
      "慈禧",
      "李鸿章",
      "曾国藩",
      "抗日战争",
      "解放战争",
      "冷战",
      "苏联解体",
    ],
    normal: ["文献", "封建", "朝代", "史书", "历史学", "考古学", "古人"],
  },
  culture: {
    strong: [
      "电影",
      "电视剧",
      "动漫",
      "动画",
      "游戏",
      "小说",
      "综艺",
      "音乐",
      "艺术",
      "文学",
      "博物馆",
      "演出",
      "娱乐",
      "影视",
      "戏剧",
      "刘亦菲",
      "胡歌",
      "杨幂",
      "宋承宪",
      "明星",
      "演员",
      "春晚",
      "相声",
      "德云社",
      "二次元",
      "手办",
      "网文",
      "科幻",
      "三体",
      "临高启明",
      "猫和老鼠",
      "喜羊羊",
      "金瓶梅",
      "红楼梦",
      "西游记",
      "水浒传",
      "雪中悍刀行",
      "孔乙己",
      "孙悟空",
      "原神",
      "王者荣耀",
      "黑神话",
      "票房",
      "主演",
      "导演",
      "歌手",
      "偶像",
      "选秀",
      "演唱会",
      "话剧",
      "音乐剧",
      "美术馆",
      "非遗",
      "传统文化",
      "汉服",
      "古装剧",
    ],
    normal: ["文化", "传统", "观众", "作品", "编剧", "追星", "颜值", "演技", "剧", "书", "阅读", "宗教", "佛教", "哲学"],
  },
  media: {
    strong: [
      "媒体",
      "新闻",
      "舆论",
      "记者",
      "自媒体",
      "热搜",
      "报纸",
      "电视台",
      "出版",
      "审查",
      "采访",
      "报道",
      "观察者网",
      "胡锡进",
      "司马南",
      "油管",
      "YouTube",
      "UP主",
      "博主",
      "网红",
      "粉丝",
      "饭圈",
      "播放量",
      "停更",
      "禁言",
      "封禁",
      "剪辑",
      "字幕",
      "新闻专业主义",
      "传媒",
      "新闻学",
      "舆论战",
      "信息茧房",
      "标题党",
      "反转新闻",
      "假新闻",
    ],
    normal: [
      "评论区",
      "传播",
      "网友",
      "节目",
      "内容",
      "账号",
      "观众",
      "评论",
      "编辑",
      "新闻媒体",
      "睡前消息",
      "马前卒",
      "马督工",
      "督工",
      "节目组",
      "观视频",
    ],
  },
  welfare: {
    strong: [
      "福利",
      "低保",
      "救助",
      "慈善",
      "贫困",
      "扶贫",
      "养老金",
      "社保",
      "残疾人",
      "五保",
      "特困",
      "救济",
      "兜底",
      "社会保障",
      "捐款",
      "捐出",
      "积蓄",
      "退休",
      "退休金",
      "抚恤",
      "捐赠",
      "公益",
      "医保",
      "失业金",
      "保障房",
      "困难群众",
      "脱贫",
      "返贫",
      "慈善机构",
      "红十字会",
      "水滴筹",
      "临时救助",
      "特困人员",
      "孤儿",
      "孤寡老人",
    ],
    normal: ["补贴", "老人", "困难", "支援", "帮扶"],
  },
  sports: {
    strong: [
      "体育",
      "足球",
      "篮球",
      "奥运",
      "运动员",
      "世界杯",
      "联赛",
      "冠军",
      "球队",
      "赛事",
      "健身",
      "国乒",
      "乒乓球",
      "羽毛球",
      "张本智和",
      "亚运会",
      "NBA",
      "CBA",
      "网球",
      "马拉松",
      "男足",
      "国足",
      "女排",
      "田径",
      "游泳",
      "跳水",
      "滑雪",
      "电竞",
      "奥运会",
      "金牌",
      "球迷",
      "球员",
    ],
    normal: ["教练", "运动", "赛场", "决赛", "半决赛", "比赛"],
  },
  consumer: {
    strong: [
      "消费",
      "消费者",
      "物价",
      "零售",
      "品牌",
      "商品",
      "餐饮",
      "旅游",
      "家电",
      "购物",
      "价格",
      "超市",
      "海底捞",
      "西贝",
      "肯德基",
      "麦当劳",
      "星巴克",
      "瑞幸",
      "钟薛高",
      "奶茶",
      "面包",
      "饭店",
      "餐厅",
      "美食",
      "咖啡",
      "拼多多",
      "京东",
      "淘宝",
      "直播带货",
      "双十一",
      "酒店",
      "奢侈品",
      "广告",
      "溢价",
      "消费主义",
      "消费降级",
      "性价比",
      "外卖",
      "预制菜",
      "食品安全",
      "配料表",
      "价格战",
      "品牌溢价",
    ],
    normal: ["市场", "销售", "产品", "菜单", "菜", "吃", "喝", "买", "顾客", "门店", "商场"],
  },
  life: {
    strong: [
      "生活",
      "日常",
      "习惯",
      "作息",
      "熬夜",
      "做饭",
      "穿搭",
      "宠物",
      "猫",
      "狗",
      "搬家",
      "租房",
      "驾照",
      "室友",
      "周末",
      "假期",
      "过年",
      "生日",
      "礼物",
      "相亲",
      "恋爱",
      "健身",
      "减肥",
      "购物",
      "手机",
      "电脑",
      "通勤",
      "独居",
      "失眠",
      "焦虑",
      "抑郁",
      "迷茫",
      "孤独",
      "快乐",
      "幸福",
      "爱好",
      "兴趣",
      "阅读",
      "旅行",
      "自驾游",
      "露营",
      "种菜",
      "养花",
      "咖啡",
      "奶茶",
      "外卖",
      "家务",
      "收纳",
      "装修",
      "婚礼",
      "葬礼",
      "家庭关系",
      "父母关系",
      "朋友关系",
      "社交",
      "社恐",
      "内向",
      "性格",
      "选择困难",
      "拖延症",
      "自律",
      "早起",
      "午睡",
      "洗澡",
      "理发",
    ],
    normal: ["自己", "朋友", "家人", "体验", "选择", "喜欢", "状态", "感受", "经历", "有趣", "无聊"],
  },
};

const ZHIHU_SPECIFIC_TERMS = {
  technology: {
    strong: ["Anthropic", "百度", "白名单", "网络白名单", "发明"],
    normal: [],
  },
  platform: {
    strong: ["百度", "白名单", "网络白名单"],
    normal: [],
  },
  education: {
    strong: ["英语", "汉语", "普通话", "张雪峰", "文科", "应试"],
    normal: ["语言", "外语"],
  },
  labor: {
    strong: ["月薪", "年薪", "五险一金", "工资条"],
    normal: [],
  },
  population: {
    strong: ["生养", "生育登记", "托举"],
    normal: [],
  },
  governance: {
    strong: ["文明城市", "临时首都", "首都", "三沙市", "市辖区"],
    normal: ["省会"],
  },
  environment: {
    strong: ["夏至", "节气", "贵州"],
    normal: [],
  },
  science: {
    strong: ["原子", "分子", "镜子", "自转", "地球自转", "圆周率", "几何", "物理题"],
    normal: ["造假"],
  },
  culture: {
    strong: [
      "文德嗣",
      "马千瞩",
      "澳宋",
      "临高位面",
      "元老",
      "五百废",
      "虫洞",
      "平安经",
      "七窍玲珑心",
      "上联",
      "下联",
      "对联",
      "佛陀",
      "佛经",
      "高僧",
      "星云大师",
      "石狮子",
      "丐帮",
      "大宋",
      "郭靖",
      "许三多",
      "阿甘",
      "时代周刊",
      "《时代》",
    ],
    normal: ["入关学", "汉服", "古装"],
  },
  media: {
    strong: ["赛雷三分钟", "平原公子", "未明子", "公知", "入关学", "时代周刊", "《时代》"],
    normal: [],
  },
  law: {
    strong: ["罗翔", "罗翔教授"],
    normal: [],
  },
  sports: {
    strong: ["野球场", "野球", "球场"],
    normal: [],
  },
  life: {
    strong: [
      "中年",
      "人生",
      "三观",
      "泡面",
      "方便面",
      "炒鸡蛋",
      "炒豆腐",
      "菜谱",
      "炒菜",
      "雨天",
      "雪天",
      "骑行",
      "绅装",
      "石狮子",
    ],
    normal: ["城市", "省会"],
  },
  consumer: {
    strong: ["泡面", "方便面", "炒鸡蛋", "炒豆腐", "家常菜"],
    normal: [],
  },
  international: {
    strong: ["俄方", "乌方", "乌军", "两德合并", "德国统一", "东德", "西德"],
    normal: [],
  },
  history: {
    strong: ["李渊", "两德合并", "德国统一", "东德", "西德", "伪史论", "称帝", "称王"],
    normal: [],
  },
  health: {
    strong: ["开方", "药方", "中医开方"],
    normal: [],
  },
  energy: {
    strong: ["页岩气", "成品油", "核电站", "特高压"],
    normal: [],
  },
};

const BASE_DEFINITIONS = [
  ...TOPIC_DEFINITIONS,
  { code: "life", label: "生活日常", strong: [], normal: [] },
  { code: "other", label: "其他话题", strong: [], normal: [] },
];

function dedupeTerms(terms) {
  const seen = new Set();
  const result = [];
  for (const term of terms ?? []) {
    const trimmed = String(term ?? "").trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase("zh-CN");
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

const ZHIHU_TERM_REPLACEMENTS = new Map([["中韩", "中韩关系"]]);

function zhihuTerms(terms) {
  return dedupeTerms(
    (terms ?? []).map((term) => ZHIHU_TERM_REPLACEMENTS.get(term) ?? term),
  );
}

export const ZHIHU_TOPIC_DEFINITIONS = BASE_DEFINITIONS.map((topic) => {
  const extra = ZHIHU_EXTRA_TERMS[topic.code] ?? {};
  const specific = ZHIHU_SPECIFIC_TERMS[topic.code] ?? {};
  return {
    ...topic,
    strong: zhihuTerms([...(topic.strong ?? []), ...(extra.strong ?? []), ...(specific.strong ?? [])]),
    normal: zhihuTerms([...(topic.normal ?? []), ...(extra.normal ?? []), ...(specific.normal ?? [])]),
  };
});

const TOPIC_BY_CODE = new Map(ZHIHU_TOPIC_DEFINITIONS.map((topic) => [topic.code, topic]));

/**
 * Question types are matched in priority order: the first matching pattern wins.
 * More specific rhetorical forms (评价/原因/假设) are checked before broad ones
 * such as "有没有" or "有哪些".
 */
export const QUESTION_TYPES = [
  {
    code: "hypothetical",
    label: "假设推演",
    pattern: /如果|假如|假设|要是|倘若|穿越|魂穿|一觉醒来/,
  },
  {
    code: "creation",
    label: "创作续写",
    pattern: /如何以|以.{0,40}为开头|写一个故事|写一篇|写文章|怎么写|如何写/,
  },
  {
    code: "evaluation",
    label: "评价看法",
    pattern:
      /如何评价|如何看待|如何看|怎么评价|怎么看|怎样看待|怎样看|怎么看待|怎样评价|如何看到|如何理解|如何解读|如何分析|评价一下|如何认识|怎么评价/,
  },
  {
    code: "explanation",
    label: "原因机制",
    pattern: /为什么|为何|怎么会|何以|原理|怎么做到的|是怎么|怎么实现|如何做到|什么原因/,
  },
  {
    code: "impact",
    label: "影响研判",
    pattern:
      /意味着什么|意味着|释放.{0,8}信号|信号|反映.{0,8}(?:什么问题|什么现象|什么趋势|什么)|影响|后果|会怎样|趋势|走向/,
  },
  {
    code: "howto",
    label: "办法建议",
    pattern:
      /怎么办|怎么破|如何解决|怎么解决|如何应对|怎么应对|如何避免|该怎么|怎么才能|怎样才能|如何才能|如何提高|如何提升|如何回答|如何反驳|怎么反驳|有什么办法|怎样做|怎么做|如何做|怎么选|如何选|如何成长|^(?:如何|怎样|怎么)/,
  },
  {
    code: "comparison",
    label: "对比选择",
    pattern:
      /区别|差异|相比|对比|哪个更|谁更|哪个好|选哪个|选哪一个|哪一个更|优势在哪|(?:是|选|要|去).{0,20}还是/,
  },
  {
    code: "experience",
    label: "经历体验",
    pattern: /体验|经历|感受|故事|见过|真人|是什么感觉|是怎样的感受/,
  },
  {
    code: "fact",
    label: "事实核查",
    pattern:
      /是否|真的吗|是不是|能否|会不会|可不可以|算不算|有没有|能不能|该不该|应不应该|属实|是什么|什么是|何为|多少钱|多少人|多久|哪一年|哪里|谁|吗[？?]?$/,
  },
  {
    code: "enumeration",
    label: "盘点列举",
    pattern: /有哪些|有什么|哪些|例子|推荐|盘点|排名/,
  },
  { code: "other", label: "其他提问", pattern: null },
];

const QUESTION_TYPE_BY_CODE = new Map(QUESTION_TYPES.map((type) => [type.code, type]));

export const REFERENCE_MODES = [
  { code: "viewpoint", label: "观点引用" },
  { code: "quote", label: "原话摘抄" },
];

const REFERENCE_MODE_BY_CODE = new Map(REFERENCE_MODES.map((mode) => [mode.code, mode]));

const ARGUMENT_MARKERS =
  /因为|所以|本质|关键|问题在于|应该|必须|实际上|意味着|说明|原因|结论|我认为|问题不在|真正|不是.{0,12}而是/;

const VIEWPOINT_QUESTION_TYPES = new Set([
  "evaluation",
  "explanation",
  "impact",
  "comparison",
  "howto",
  "fact",
]);

/**
 * Remove YAML front matter, title heading, link/date metadata and image-only
 * lines from an answer markdown file, leaving readable body text.
 */
export function stripMarkdownMetadata(raw) {
  let text = String(raw ?? "").replace(/^\uFEFF/, "");
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const lines = text.split(/\r?\n/);
  const kept = [];
  let seenContent = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (kept.length && kept[kept.length - 1] !== "") kept.push("");
      continue;
    }
    if (/^-{3,}$/.test(trimmed)) continue;
    if (/^!\[[^\]]*\]\([^)]*\)$/.test(trimmed)) continue;
    if (/^[-*]\s*(链接|发布|来源|作者|问题|更新时间|编辑于)[：:]/.test(trimmed)) continue;
    if (/^(?:(?:微博|视频|文本|原文|相关|详情见|详见)链接)[：:]?$/.test(trimmed)) continue;
    if (/^.{0,10}链接[：:]\s*$/.test(trimmed)) continue;
    if (/^https?:\/\/\S+$/.test(trimmed)) continue;
    if (/^<!--/.test(trimmed)) continue;
    if (!seenContent && /^#\s+/.test(trimmed)) {
      seenContent = true;
      continue;
    }
    seenContent = true;
    const cleaned = trimmed
      .replace(/^>\s*/, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) continue;
    kept.push(cleaned);
  }

  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * The first complete sentence of the cleaned body, capped at 240 characters.
 */
export function extractOpening(bodyText) {
  const normalized = String(bodyText ?? "").replace(/\s+/g, " ").trim();
  if (!normalized) return "";
  const limit = Math.min(normalized.length, 240);
  for (let index = 0; index < limit; index += 1) {
    if ("。！？!?".includes(normalized[index])) {
      return normalized.slice(0, index + 1).trim();
    }
    if (normalized[index] === "…" && normalized[index + 1] === "…") {
      return normalized.slice(0, index + 2).trim();
    }
  }
  return normalized.slice(0, limit).trim();
}

/**
 * Detect a leading list marker without treating dates, decimals or quantities
 * such as "2021.7.18", "99.99%" or "14省98县" as numbering.
 */
const QUANTITY_PREFIX_PATTERN =
  /^(?:世纪|年代|小时|公斤|公里|千米|%|％|出头|[年月日号时分秒岁人个次期篇名位天周吨克斤升元块角毛亿万千百十度倍层楼组条项种类家台辆艘架枚颗片张页本册章节句字发届晚省市区])/;

function detectLeadingListMarker(line) {
  if (!line) return null;
  const parenthesized = line.match(/^[（(]\s*(\d{1,2})\s*[）)]\s*/);
  if (parenthesized) {
    return { length: parenthesized[0].length, number: Number(parenthesized[1]), explicit: true };
  }
  const chinese = line.match(/^[一二三四五六七八九十百]+[、.]\s*/);
  if (chinese) {
    return { length: chinese[0].length, number: 1, explicit: true };
  }
  const hierarchical = line.match(/^(\d{1,2})\.(\d{1,2})\s+/);
  if (hierarchical) {
    const rest = line.slice(hierarchical[0].length);
    if (rest && !QUANTITY_PREFIX_PATTERN.test(rest)) {
      return {
        length: hierarchical[0].length,
        number: Number(hierarchical[1]),
        explicit: true,
        hierarchical: true,
      };
    }
  }
  const punctuated = line.match(/^(\d{1,3})[.、)）](?!\d)\s*/);
  if (punctuated) {
    return { length: punctuated[0].length, number: Number(punctuated[1]), explicit: true };
  }
  if (/^\d{1,2}\s*(?:年|月|日|号|点|时|分|秒)(?:\s*\d|\s*[，。；：、]|\s*$)/.test(line)) {
    return null;
  }
  const spaced = line.match(/^(\d{1,2})\s+(?=\S)/);
  if (spaced) {
    const rest = line.slice(spaced[0].length);
    if (rest) {
      return {
        length: spaced[0].length,
        number: Number(spaced[1]),
        explicit: !QUANTITY_PREFIX_PATTERN.test(rest),
      };
    }
  }
  const bare = line.match(/^(\d{1,2})(?=[\u4e00-\u9fa5A-Za-z])/);
  if (bare && Number(bare[1]) > 0 && Number(bare[1]) <= 20) {
    const rest = line.slice(bare[0].length);
    if (rest && !QUANTITY_PREFIX_PATTERN.test(rest)) {
      return { length: bare[0].length, number: Number(bare[1]), explicit: false };
    }
  }
  return null;
}

/**
 * Pick a few short declarative sentences that can be quoted directly.
 * Question sentences, URLs, navigation metadata and over-long sentences are
 * filtered out; remaining candidates are ranked by argumentative signal.
 */
export function extractQuoteCandidates(bodyText, limit = 3) {
  const lines = String(bodyText ?? "")
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^[\s>*\-–—]+/, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\s+/g, " ")
        .trim(),
    );
  const markerByLine = lines.map((line) => detectLeadingListMarker(line));
  const numberedLines = markerByLine
    .map((marker, index) => (marker ? { index, number: marker.number } : null))
    .filter(Boolean);

  const candidates = [];
  const seen = new Set();
  let order = 0;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    let line = lines[lineIndex];
    if (!line) continue;
    if (/^(?:https?:\/\/|!\[|\|)/.test(line)) continue;

    const marker = markerByLine[lineIndex];
    if (marker) {
      const inSequence = numberedLines.some(
        (other) =>
          other.index !== lineIndex
          && (other.number === marker.number - 1 && other.index < lineIndex
            || other.number === marker.number + 1 && other.index > lineIndex),
      );
      if (marker.explicit || (marker.number <= 9 && inSequence)) {
        line = line.slice(marker.length).trim();
      }
    }
    if (!line) continue;

    const pieces = line
      .split(/(?<=[。！？!?])/)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const piece of pieces) {
      const text = piece.replace(/\s+/g, " ").trim();
      if (!text) continue;
      if (text.length < 4 || text.length > 90) continue;
      if (/https?:\/\//i.test(text)) continue;
      if (/[？?]$/.test(text)) continue;
      if (/^(?:链接|发布|图片)[：:]/.test(text)) continue;
      if (/^!?\[/.test(text)) continue;

      const compact = text.replace(/\s+/g, "");
      if (compact.length < 4) continue;
      if (seen.has(compact)) continue;

      let score = 1;
      const length = compact.length;
      if (length >= 12 && length <= 60) score += 2;
      else if (length > 60) score += 1;
      const markerCount = (text.match(new RegExp(ARGUMENT_MARKERS.source, "g")) ?? []).length;
      score += Math.min(markerCount, 3) * 1.5;
      if (/\d/.test(text)) score += 0.5;
      if (/[，；：]/.test(text)) score += 0.3;
      score += Math.max(0, 1 - order * 0.01);

      seen.add(compact);
      candidates.push({
        text,
        line: lineIndex + 1,
        score: Number(score.toFixed(2)),
        order,
      });
      order += 1;
    }
  }

  candidates.sort((left, right) => right.score - left.score || left.order - right.order);
  return candidates.slice(0, limit).map(({ text, line }) => ({ text, line }));
}

/**
 * Classify an answer into up to three primary topics using the shared
 * transcript scoring engine (title > headings > body).
 */
export function classifyZhihuTopics({ title, body }, options = {}) {
  const limit = options.limit ?? 3;
  const threshold = options.threshold ?? 4;
  const relativeThreshold = options.relativeThreshold ?? 0.55;
  const scored = scoreTranscript(
    { title: title ?? "", sections: [], body: body ?? "" },
    { definitions: ZHIHU_TOPIC_DEFINITIONS },
  );
  if (!scored.length) return [{ code: "other", label: "其他话题", score: 0 }];

  const topScore = scored[0].score;
  const chosen = scored
    .filter((topic) => topic.score >= threshold && topic.score >= topScore * relativeThreshold)
    .slice(0, limit);
  if (chosen.length) return chosen;
  return [{ code: "other", label: "其他话题", score: topScore }];
}

/**
 * Detailed ranked topic scores for auditing and downstream filtering.
 */
export function scoreZhihuTopics({ title, body }, options = {}) {
  const scored = scoreTranscript(
    { title: title ?? "", sections: [], body: body ?? "" },
    { definitions: ZHIHU_TOPIC_DEFINITIONS },
  );
  return options.limit ? scored.slice(0, options.limit) : scored;
}

/**
 * Identify the rhetorical form of the question title.
 */
export function classifyQuestionType(title) {
  const text = String(title ?? "").trim();
  for (const type of QUESTION_TYPES) {
    if (type.pattern && type.pattern.test(text)) {
      return { code: type.code, label: type.label };
    }
  }
  const fallback = QUESTION_TYPE_BY_CODE.get("other");
  return { code: fallback.code, label: fallback.label };
}

/**
 * Suggest whether an answer suits "观点引用", "原话摘抄", or both.
 */
export function inferReferenceModes({ body, questionType, quoteCandidates }) {
  const compactBody = String(body ?? "").replace(/\s+/g, "");
  const length = compactBody.length;
  const hasArgumentMarker = ARGUMENT_MARKERS.test(compactBody);
  const viewpointEligible =
    length >= 240
    || (length >= 80
      && (hasArgumentMarker || VIEWPOINT_QUESTION_TYPES.has(questionType)));
  const quoteEligible = Array.isArray(quoteCandidates) && quoteCandidates.length > 0;

  const modes = [];
  if (viewpointEligible) modes.push("viewpoint");
  if (quoteEligible) modes.push("quote");
  return modes;
}

export function labelForZhihuTopic(code) {
  return TOPIC_BY_CODE.get(code)?.label ?? code;
}

export function labelForQuestionType(code) {
  return QUESTION_TYPE_BY_CODE.get(code)?.label ?? code;
}

export function labelForReferenceMode(code) {
  return REFERENCE_MODE_BY_CODE.get(code)?.label ?? code;
}

/**
 * Metadata written into the index so consumers can map codes to Chinese labels
 * without importing this module.
 */
export function taxonomySummary() {
  return {
    topics: ZHIHU_TOPIC_DEFINITIONS.map(({ code, label }) => ({ code, label })),
    questionTypes: QUESTION_TYPES.map(({ code, label }) => ({ code, label })),
    referenceModes: REFERENCE_MODES.map(({ code, label }) => ({ code, label })),
  };
}
