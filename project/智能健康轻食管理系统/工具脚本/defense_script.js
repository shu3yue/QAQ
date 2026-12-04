const { Document, Packer, Paragraph, TextRun, AlignmentType } = require('docx');
const fs = require('fs');

const CJK = "SimSun";
const HEAD = "SimHei";
const body = (text, opts = {}) => new Paragraph({
  spacing: { line: 360, after: 80 },
  ...opts,
  children: [new TextRun({ text, font: { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: CJK }, size: 24, ...opts.run })]
});
const h1 = (text) => new Paragraph({
  spacing: { before: 320, after: 160 },
  children: [new TextRun({ text, font: { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: HEAD }, size: 32, bold: true })]
});
const h2 = (text) => new Paragraph({
  spacing: { before: 240, after: 120 },
  children: [new TextRun({ text, font: { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: HEAD }, size: 26, bold: true })]
});
const say = (text) => body(text, { indent: { left: 240 }, shading: { type: "clear", fill: "F2F7EE" } });

const children = [];
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 200 },
  children: [new TextRun({ text: "智能健康轻食管理系统", font: { eastAsia: HEAD, ascii: "Times New Roman", hAnsi: "Times New Roman" }, size: 44, bold: true })]
}));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 320 },
  children: [new TextRun({ text: "毕业答辩 8 分钟逐字稿", font: { eastAsia: HEAD, ascii: "Times New Roman", hAnsi: "Times New Roman" }, size: 32, bold: true })]
}));
children.push(body("使用说明：本稿按“讲 4 分钟 + 演示 3 分钟 + 收尾 1 分钟”设计。灰色底纹段落为建议台词，可脱稿复述；方括号内为动作提示，不要念出来。请提前掐表演练两遍，控制在 7 分 30 秒至 8 分钟。"));

children.push(h1("一、时间分配总览"));
const schedule = [
  "0:00–0:40　开场与选题背景（PPT 第 1–3 页）",
  "0:40–1:40　需求分析：谁用、解决什么（PPT 第 4 页）",
  "1:40–2:40　技术架构（PPT 第 5 页，指架构图讲）",
  "2:40–3:20　数据库设计（PPT 第 6 页，指表关系讲）",
  "3:20–6:20　系统现场演示（浏览器 localhost:5173）",
  "6:20–7:00　测试与部署（PPT 第 10 页）",
  "7:00–8:00　创新点、不足与结束语（PPT 第 11–12 页）"
];
schedule.forEach(s => children.push(body(s)));

children.push(h1("二、逐段台词"));
children.push(h2("0:00–0:40　开场（背熟，脱稿）"));
children.push(say("各位老师好，我是 XXX，指导老师是 XXX 老师。我的毕业设计题目是《智能健康轻食管理系统的设计与实现》。这个选题来源于我身边的一个观察：很多同学有减脂、控糖的需求，但外卖软件只告诉你吃什么便宜，不告诉你吃什么健康。所以我想做一个把健康目标和菜品推荐关联起来的系统。下面从需求、设计、实现和测试四个部分汇报。"));

children.push(h2("0:40–1:40　需求分析"));
children.push(say("系统有两类角色。普通用户的核心诉求是四个：不知道自己每天该吃多少热量——所以要有健康档案；不知道哪道菜适合自己——所以要有智能推荐；吃了没记录——所以要有饮食打卡；喜欢的菜找不到——所以要有收藏。管理员则负责菜品维护、订单处理和经营数据查看。围绕这些诉求，系统划分为菜品、健康档案、推荐、打卡、收藏、订单、后台统计七个功能模块。"));

children.push(h2("1:40–2:40　技术架构"));
children.push(say("技术上采用前后端分离。后端 Spring Boot 2.7 加 MyBatis-Plus 加 MySQL 8，统一提供 RESTful 接口，端口 8080；前端 Vue 3 加 Element Plus，图表用 ECharts，端口 5173。鉴权用 JWT：登录签发 token，前端 axios 拦截器自动携带，后端拦截器统一校验，无状态、不需要服务端存 session。推荐算法我选用基于营养规则的加权评分而不是协同过滤，原因是菜品 50 种、用户数据量小，规则方案可解释、无冷启动，更适合本系统规模。"));

children.push(h2("2:40–3:20　数据库设计"));
children.push(say("数据库共 7 张表：用户、菜品、健康档案、收藏、饮食打卡、订单、订单明细。用户与健康档案一对一；用户与收藏、打卡、订单一对多；订单与明细一对多，明细关联菜品；收藏表用用户 ID 加菜品 ID 做联合唯一约束，防止重复收藏。"));

children.push(h2("3:20–6:20　现场演示（核心环节，放慢语速）"));
children.push(body("[动作：切换到提前登录好 user01 的浏览器标签，管理端 admin 标签也已开好。]"));
children.push(body("第 1 步：登录（约 20 秒）"));
children.push(say("输入账号密码登录，后端签发 JWT，后续请求自动携带 token。"));
children.push(body("第 2 步：健康档案与智能推荐（约 70 秒，核心亮点）"));
children.push(body("[动作：进入健康档案页，填身高体重、选“减脂”目标并保存，再切到智能推荐页。]"));
children.push(say("系统根据我的身高体重和减脂目标，用 Mifflin-St Jeor 公式估算基础代谢，得出每日热量目标，再对 50 种菜品的卡路里、蛋白质、脂肪标签加权打分排序——大家可以看到，推荐结果明显偏向低热量、高蛋白的菜品。修改目标为增肌，推荐列表会随之变化。"));
children.push(body("第 3 步：收藏与打卡（约 50 秒）"));
children.push(body("[动作：收藏一道菜，进入收藏页确认；在打卡页记录一餐。]"));
children.push(say("收藏和打卡会实时入库，打卡页按日期汇总当日摄入热量，并与目标值对比。"));
children.push(body("第 4 步：管理端（约 40 秒）"));
children.push(body("[动作：切换到已登录 admin 的标签页，展示数据看板。]"));
children.push(say("管理端有 ECharts 数据看板，以及菜品和订单的管理功能。我的演示就到这里。"));

children.push(h2("6:20–7:00　测试与部署"));
children.push(say("测试方面，我对登录、推荐、收藏、打卡等核心流程做了端到端功能验证，覆盖正常与异常输入。部署方面，前端已构建并发布到云端静态托管，后端 Java 服务运行在本地——这也是目前的部署边界。"));

children.push(h2("7:00–8:00　收尾"));
children.push(say("本系统的特点是打通了“健康目标—菜品推荐—下单—打卡反馈”的完整闭环，而不只是一个菜品展示网站。不足有三点：推荐算法目前基于规则，后续可引入协同过滤；菜品图片部分为示意；后端尚未上云。通过本次设计，我完整实践了前后端分离项目的开发流程。以上就是我的汇报，请各位老师批评指正，谢谢！"));

children.push(h1("三、高频提问与回答要点（备用）"));
const qa = [
  ["为什么选 Spring Boot + Vue 前后端分离？", "Spring Boot 自动配置省去大量 XML 配置，内嵌 Tomcat 便于部署；Vue 3 组合式 API 配合 Element Plus 开发效率高。前后端通过 RESTful 接口解耦，将来换小程序端也不用改后端。"],
  ["推荐算法怎么实现的？", "基于规则的加权匹配：由身高体重年龄和健康目标用 Mifflin-St Jeor 公式估算基础代谢，得到每日热量目标，再结合菜品营养标签按目标差异度与营养配比加权打分排序。轻量、可解释，比直接套协同过滤更贴合当前数据规模。"],
  ["登录安全怎么做的？", "登录成功用 JJWT 签发 token，前端存 localStorage，axios 拦截器自动携带；后端 JwtInterceptor 统一校验，合法才放行并解析用户身份，无状态、无需服务端 session。"],
  ["数据库怎么设计的？", "7 张表，用户与健康档案一对一，用户与收藏、打卡、订单一对多，订单与明细一对多并关联菜品，收藏表联合唯一约束防重复。"],
  ["创新点和不足？", "把轻食菜品库、健康目标建模、营养推荐与打卡追踪整合为闭环。不足：算法基于规则、部分图片为示意、后端未上云，后续引入协同过滤并整体上云。"]
];
qa.forEach(([q, a]) => { children.push(body("问：" + q, { run: { bold: true } })); children.push(body("答：" + a)); });

children.push(h1("四、排练检查清单（答辩前一天完成）"));
[
  "本机跑通 start-backend.bat 与 start-frontend.bat，确认 5173、8080 正常。",
  "浏览器提前开好两个标签并登录好（user01 与 admin），现场只切换不输入。",
  "健康档案页先清空或填一半，让“保存→推荐变化”的效果现场可见。",
  "全程录屏备用，现场服务异常就播放录屏并说明。",
  "完整掐表演练两遍，超时就砍需求分析部分。",
  "PPT 里云端地址只作截图展示，不要现场点开。"
].forEach((s, i) => children.push(body((i + 1) + "．" + s)));

const doc = new Document({
  styles: { default: { document: { run: { font: { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: CJK }, size: 24 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children
  }]
});
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("毕业答辩-8分钟逐字稿.docx", buf);
  console.log("OK 毕业答辩-8分钟逐字稿.docx");
});
