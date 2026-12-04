// -*- coding: utf-8 -*-
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType,
  Table, TableRow, TableCell, BorderStyle, WidthType, ShadingType, VerticalAlign
} = require("docx");

const FONT_SONG = "SimSun";
const FONT_HEI = "SimHei";
const FONT_ASCII = "Times New Roman";

const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };

function cellText(text, opts = {}) {
  const runs = [];
  const lines = Array.isArray(text) ? text : [text];
  lines.forEach(line => {
    runs.push(new Paragraph({
      alignment: opts.align || (opts.center ? AlignmentType.CENTER : AlignmentType.LEFT),
      children: [new TextRun({
        text: line,
        bold: !!opts.bold,
        font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: opts.font || FONT_SONG },
        size: opts.size || 21
      })],
      spacing: { line: 300, after: 60 }
    }));
  });
  return runs;
}

function cell(text, opts = {}) {
  return new TableCell({
    borders,
    width: { size: opts.width, type: WidthType.DXA },
    columnSpan: opts.span || 1,
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.shade ? { fill: "F2F2F2", type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: cellText(text, opts)
  });
}

// A4 portrait, margins 1440 => content width = 11906 - 2880 = 9026 DXA
const W = [1600, 2213, 1600, 3613]; // sums 9026

function labelCell(text, w) {
  return cell(text, { width: w, bold: true, center: true, shade: true, font: FONT_HEI });
}

// ---------- 各部分内容 ----------
const meaningLines = [
  "本课题来源于大学生及年轻职场群体日益突出的饮食健康问题。随着生活节奏加快与外卖消费的普及，该群体普遍存在膳食结构失衡、营养摄入不均衡等现象[1]，对科学饮食指导与便捷健康管理工具的需求日益迫切。轻食以少油、少糖、少盐和低热量、高营养密度的特点受到年轻人青睐[2]，但消费者在选购时普遍缺乏菜品营养信息参考与个性化的选餐指导。为此，本课题拟设计并实现一套基于Spring Boot的智能健康轻食管理系统。",
  "（一）本选题的意义",
  "1．理论意义：本课题将菜品信息管理、基于健康目标的个性化推荐与饮食打卡记录有机结合，把健康管理理念引入餐饮信息服务领域，通过用户健康档案与菜品营养属性的关联建模，探索规则匹配推荐策略在轻食消费场景下的具体应用方式，是对健康管理类信息系统研究的有益补充，丰富了推荐技术在垂直生活场景中的应用研究。",
  "2．实践意义：系统面向大学生及年轻职场群体，提供轻食菜品浏览、个性化推荐、饮食打卡与热量趋势统计等功能，帮助用户直观掌握每日热量与营养素摄入情况，逐步形成科学的饮食习惯。系统采用主流开源技术栈开发，使用门槛低、部署成本低、易于推广，既可服务于高校周边轻食商家，也可作为个人健康管理的辅助工具，具有较强的实际落地价值。",
  "（二）国内外研究现状",
  "1．国内研究现状：国内对饮食健康管理类系统的研究伴随\"互联网+健康\"理念的推广不断深化。早期研究多集中于医院营养膳食管理与社区慢性病饮食干预领域，系统偏向专业化与重型化；近年来面向大众用户的饮食健康管理应用大量涌现，研究重点转向食品营养数据库构建、膳食记录分析与个性化健康指导等方向。在技术实现上，国内普遍采用B/S架构与关系型数据库相结合的方式，基于SSM、Spring Boot等主流框架的开发实践层出不穷[3-5,10-11]。但总体来看，现有系统功能体系较重、操作流程繁琐，对年轻群体轻量化、个性化的使用需求关注不足，且多数系统缺乏与用户健康目标的深度联动。",
  "2．国外研究现状：国外在个性化饮食推荐领域的研究起步较早。Koren等提出的矩阵分解模型显著提升了协同过滤推荐的精度，奠定了个性化推荐算法的经典理论基础[6]；Zhang等开发的智能点餐系统被验证能够以较低成本连续采集大学生长期膳食数据，并对营养素摄入给出有效估计[7]；部分研究引入营养学约束模型，将每日热量预算与营养素配比作为硬约束嵌入推荐过程；还有研究结合移动端应用实现饮食拍照识别与自动记录，在交互方式上进行了较多探索。相关成果表明，将营养参数与用户健康目标关联建模是提升饮食推荐有效性的关键路径。",
  "3．研究现状综述：综合国内外研究可以看出，饮食健康管理系统的信息化、智能化已成为明确的发展趋势，个性化推荐技术在该领域的应用日趋成熟。但现有系统在年轻群体轻量化需求适配、推荐结果可解释性、记录与反馈闭环设计等方面仍存在改进空间。本课题面向大学生及年轻职场群体，采用规则匹配与内容评分相结合的推荐策略，构建\"选餐—用餐—记录—反馈\"的完整健康管理闭环，具有明确的研究价值与应用前景。"
];

const problemLines = [
  "本课题拟解决的主要问题包括：（1）轻食菜品营养信息的结构化管理问题，解决菜品热量、营养成分等数据分散、查询不便的问题；（2）个性化选餐指导问题，解决用户难以根据自身健康目标科学选择菜品的问题，通过规则匹配与评分排序实现智能推荐；（3）饮食行为记录与反馈问题，解决用户无法便捷追踪每日热量与营养素摄入的问题，通过打卡记录与趋势统计形成管理闭环；（4）系统的安全性与易用性问题，实现用户认证、权限控制与简洁友好的交互界面。"
];

const viewpointLines = [
  "（一）主要观点：本课题认为，面向年轻群体的饮食健康管理工具应当坚持轻量化、实用化的设计方向。系统采用B/S架构，后端基于Spring Boot框架结合MyBatis-Plus与MySQL数据库实现业务逻辑与数据持久化，前端基于Vue 3与Element Plus构建响应式交互界面，通过JWT实现安全的身份认证；将用户健康档案（身高、体重、BMI、健康目标）作为个性化服务的核心输入，使菜品推荐与健康指导有据可依；通过饮食打卡与热量趋势统计形成管理闭环，切实发挥系统对用户饮食行为的引导作用。",
  "（二）创新点：1．用户定位创新——系统专为大学生及年轻职场群体设计，聚焦轻食消费场景，功能精简实用，区别于传统重型化健康管理系统；2．推荐机制创新——采用健康目标驱动的规则匹配与多维营养评分相结合的推荐策略，推荐结果与减脂、维持、增肌等目标直接关联，兼具个性化与可解释性；3．管理闭环创新——将菜品浏览、智能推荐、饮食打卡、热量趋势反馈串联为完整链路，使系统从单纯的信息查询工具升级为可持续使用的健康管理助手。"
];

const scheduleLines = [
  "2026年10月28日前：完成毕业论文（设计）选题；",
  "2026年11月28日前：下达毕业论文（设计）任务书；",
  "2026年12月9日前：提交毕业论文（设计）开题报告；",
  "2027年1月31日前：中期检查；",
  "2027年2月28日前：提交毕业论文（设计）初稿；",
  "2027年3月15日前：提交毕业论文（设计）二稿；",
  "2027年3月20日前：检查写作要求和格式规范，提交毕业论文（设计）定稿；",
  "2027年3月21日—4月5日：开展毕业论文（设计）查重，诚信检测；",
  "2027年4月15日—4月30日：组织毕业论文（设计）答辩。"
];

const refLines = [
  "[1] 臧艳, 荣爽, 李婷婷, 等. 大学生膳食结构、进食窗口与睡眠质量的相关性研究[J]. 中国健康教育, 2024, 40(5): 472-478.",
  "[2] 张梦雪, 王静, 朱惠莲, 等. 对于轻食的认知现状：一项基于专家和青年消费者的调查[J]. 营养学报, 2023, 45(4): 366-370,377.",
  "[3] 张岩. 基于Spring Boot的公共卫生服务平台设计[J]. 现代信息科技, 2026, 10(1): 105-110+116.",
  "[4] 曹浩, 黎杰, 谢彬. 基于SpringBoot+Vue的桂林龙胜各族自治县的旅游信息系统设计[J]. 现代信息科技, 2024, 8(16): 102-106.",
  "[5] 朱芊慧, 刘风华, 钱进, 等. 基于Spring Boot+Vue技术的煤矿安全培训后台设计与实现[J]. 现代信息科技, 2024, 8(18): 116-119+124.",
  "[6] Koren Y, Bell R, Volinsky C. Matrix factorization techniques for recommender systems[J]. Computer, 2009, 42(8): 30-37.",
  "[7] Zhang Y, Gu D, Luo M, et al. Relative validity of an intelligent ordering system to estimate dietary intake among university students from a medical school in Shanghai, China[J]. International Journal of Behavioral Nutrition and Physical Activity, 2024, 21(1): 70.",
  "[8] 周志华. 机器学习[M]. 北京: 清华大学出版社, 2016.",
  "[9] Walls C. Spring Boot in Action[M]. Shelter Island: Manning Publications, 2016.",
  "[10] 周瑛琪, 张秀梅. 智慧校园学习交流与交易网站设计与实现[J]. 现代信息科技, 2024, 8(5): 49-53.",
  "[11] 王科翔, 刘星含, 娄志城, 等. 基于Spring Boot+Vue框架的智慧学习平台的设计与实现[J]. 无线互联科技, 2023(14): 65-68.",
  "[12] 申正阳, 王枫, 任环宇. 基于JWT的EAST实验数据用户身份和服务权限认证[J]. 计算机应用与软件, 2024, 41(5): 327-331,344.",
  "[13] 中国营养学会. 中国居民膳食指南（2022）[M]. 北京: 人民卫生出版社, 2022."
];

// ---------- 构建表格 ----------
const rows = [];
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("姓名", W[0]),
    cell("Xxx", { width: W[1], center: true }),
    labelCell("学号", W[2]),
    cell("Xxxxxxxxxx", { width: W[3], center: true })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("专业", W[0]),
    cell("（写全称）", { width: W[1], center: true }),
    labelCell("班级", W[2]),
    cell("计科2341班", { width: W[3], center: true })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("指导教师", W[0]),
    cell("Xxxxxx", { width: W[1], center: true }),
    labelCell("职称", W[2]),
    cell("Xxxxx", { width: W[3], center: true })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("毕业论文（设计）题目", W[0]),
    cell("基于Spring Boot的智能健康轻食管理系统的设计与实现", { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("本选题的意义及国内外研究现状", W[0]),
    cell(meaningLines, { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("本选题拟解决的主要问题", W[0]),
    cell(problemLines, { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("毕业论文（设计）的主要观点及创新点", W[0]),
    cell(viewpointLines, { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("毕业论文（设计）进度计划", W[0]),
    cell(scheduleLines, { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("主要参考文献", W[0]),
    cell(refLines, { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));
rows.push(new TableRow({
  cantSplit: true,
  children: [
    labelCell("是否可以进行论文（设计）研究与撰写", W[0]),
    cell(["是否可以进行论文（设计）研究与撰写：同意开题", "", "指导小组组长签名：              指导教师签名：", "", "（学院公章）", "", "2026年12月8日                  2026年11月25日"], { width: W[1] + W[2] + W[3], span: 3 })
  ]
}));

const table = new Table({
  width: { size: 9026, type: WidthType.DXA },
  columnWidths: W,
  rows: rows
});

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG }, size: 21 }
      }
    }
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({
          text: "广西财经学院本科生毕业论文（设计）开题报告",
          bold: true,
          font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI },
          size: 32
        })],
        spacing: { after: 360 }
      }),
      table
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("智能健康轻食管理系统-开题报告.docx", buffer);
  console.log("proposal docx written, size=", buffer.length);
});
