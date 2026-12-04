const PptxGenJS = require('pptxgenjs');
const pres = new PptxGenJS();

// 维度常量（必须先声明）
pres.layout = 'LAYOUT_16x9';
const SLIDE_W = 10, SLIDE_H = 5.625;
const MARGIN = 0.5;
const CONTENT_X = MARGIN, CONTENT_Y = MARGIN;
const CONTENT_W = SLIDE_W - 2 * MARGIN, CONTENT_H = SLIDE_H - 2 * MARGIN;

// 主题：森林绿（健康饮食）
const GREEN = '2C5F2D', MOSS = '97BC62', CREAM = 'F5F5F5', INK = '1E2B1A';
const SERIF = 'SimSun', SANS = 'Microsoft YaHei';

// 容器系统（必需）
function createVirtualNode(type, data, parentX = 0, parentY = 0) {
  const opts = data.opts || {};
  const node = { type, data, absX: parentX + (opts.x || 0), absY: parentY + (opts.y || 0), w: opts.w || 0, h: opts.h || 0, children: [] };
  node.addShape = function (shapeType, opts = {}) { const c = createVirtualNode('shape', { shapeType, opts }, node.absX, node.absY); node.children.push(c); return c; };
  node.addText = function (text, opts = {}) {
    const safeOpts = { fit: 'shrink', ...opts };
    const bulletRe = /^(?:[•‣◦⁃∙·●○–—]\s*|\-\s+)/;
    if (Array.isArray(text)) text = text.map(it => (it && it.options && it.options.bullet && typeof it.text === 'string') ? { ...it, text: it.text.replace(bulletRe, '') } : it);
    const c = createVirtualNode('text', { text, opts: safeOpts }, node.absX, node.absY); node.children.push(c); return c;
  };
  node.addImage = function (opts = {}) { const c = createVirtualNode('image', { opts }, node.absX, node.absY); node.children.push(c); return c; };
  node.addTable = function (tableData, opts = {}) { const c = createVirtualNode('table', { tableData, opts }, node.absX, node.absY); node.children.push(c); return c; };
  return node;
}
function flattenNode(node, realSlide) {
  const absOpts = { ...node.data.opts, x: node.absX, y: node.absY };
  if (node.type === 'shape') realSlide.addShape(node.data.shapeType, absOpts);
  else if (node.type === 'text') realSlide.addText(node.data.text, absOpts);
  else if (node.type === 'image') realSlide.addImage(absOpts);
  else if (node.type === 'table') realSlide.addTable(node.data.tableData, absOpts);
  node.children.forEach(c => flattenNode(c, realSlide));
}
const originalAddSlide = pres.addSlide.bind(pres);
pres.addSlide = function (options) {
  const realSlide = originalAddSlide(options);
  const virtualSlide = {
    children: [], _realSlide: realSlide,
    set background(val) { realSlide.background = val; },
    get background() { return realSlide.background; },
    addShape: function (shapeType, opts = {}) { const n = createVirtualNode('shape', { shapeType, opts }, 0, 0); this.children.push(n); return n; },
    addText: function (text, opts = {}) { const n = createVirtualNode('text', { text, opts: { fit: 'shrink', ...opts } }, 0, 0); this.children.push(n); return n; },
    addImage: function (opts = {}) { const n = createVirtualNode('image', { opts }, 0, 0); this.children.push(n); return n; },
    addTable: function (tableData, opts = {}) { const n = createVirtualNode('table', { tableData, opts }, 0, 0); this.children.push(n); return n; },
    addChart: function (t, d, o) { realSlide.addChart(t, d, o); },
    render: function () { this.children.forEach(c => flattenNode(c, realSlide)); }
  };
  return virtualSlide;
};

// 公共元素
function contentSlide(title, notes) {
  const s = pres.addSlide();
  s.background = { color: CREAM };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: SLIDE_W, h: 0.12, fill: { color: GREEN } });
  s.addText(title, { x: CONTENT_X, y: 0.32, w: CONTENT_W, h: 0.62, fontFace: SERIF, fontSize: 30, bold: true, color: GREEN, charSpacing: 1.5 });
  s._realSlide.addNotes(notes || '');
  return s;
}
function card(s, x, y, w, h, title, lines) {
  const c = s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: 'FFFFFF' }, line: { color: MOSS, width: 1 }, rectRadius: 0.08 });
  c.addText(title, { x: 0.18, y: 0.12, w: w - 0.36, h: 0.4, fontFace: SANS, fontSize: 15, bold: true, color: GREEN });
  c.addText(lines, { x: 0.18, y: 0.56, w: w - 0.36, h: h - 0.7, fontFace: SANS, fontSize: 12, color: INK, fit: 'none', autoFit: false, valign: 'top', lineSpacingMultiple: 1.25 });
  return c;
}

// 1 封面
{
  const s = pres.addSlide();
  s.background = { color: GREEN };
  s.addShape(pres.shapes.OVAL, { x: 8.0, y: 0.2, w: 1.6, h: 1.6, fill: { color: MOSS, transparency: 55 } });
  s.addShape(pres.shapes.OVAL, { x: 0.2, y: 4.15, w: 1.2, h: 1.2, fill: { color: MOSS, transparency: 65 } });
  s.addText('本科毕业设计答辩', { x: CONTENT_X, y: 1.05, w: CONTENT_W, h: 0.5, align: 'center', fontFace: SANS, fontSize: 16, color: MOSS, charSpacing: 4 });
  s.addText('智能健康轻食管理系统', { x: CONTENT_X, y: 1.65, w: CONTENT_W, h: 1.0, align: 'center', fontFace: SERIF, fontSize: 40, bold: true, color: 'FFFFFF', charSpacing: 2.5 });
  s.addText('设 计 与 实 现', { x: CONTENT_X, y: 2.65, w: CONTENT_W, h: 0.5, align: 'center', fontFace: SERIF, fontSize: 20, color: 'E8F0E2', charSpacing: 2 });
  s.addText('汇报人：XXX　　学号：XXXXXXXX　　指导教师：XXX', { x: CONTENT_X, y: 3.85, w: CONTENT_W, h: 0.45, align: 'center', fontFace: SANS, fontSize: 14, color: 'E8F0E2' });
  s.addText('健康目标驱动 · 营养标签推荐 · 饮食闭环管理', { x: CONTENT_X, y: 4.5, w: CONTENT_W, h: 0.4, align: 'center', fontFace: SANS, fontSize: 12, italic: true, color: MOSS });
  s._realSlide.addNotes('开场白：各位老师好，我是XXX，指导老师XXX。题目来源于身边观察：同学有减脂控糖需求，但外卖软件只告诉你吃什么便宜，不告诉你吃什么健康。所以做一个把健康目标和菜品推荐关联起来的系统。');
  s.render();
}

// 2 目录
{
  const s = contentSlide('目录', '快速过：从需求、设计、实现和测试四个部分汇报。');
  const items = ['选题背景与意义', '需求分析', '系统设计（架构 / 数据库）', '核心功能与现场演示', '测试与部署', '总结与展望'];
  items.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = CONTENT_X + col * (CONTENT_W / 2), y = 1.25 + row * 1.25;
    const c = s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: CONTENT_W / 2 - 0.25, h: 1.0, fill: { color: 'FFFFFF' }, line: { color: MOSS, width: 1 }, rectRadius: 0.08 });
    c.addShape(pres.shapes.OVAL, { x: 0.18, y: 0.26, w: 0.48, h: 0.48, fill: { color: MOSS } });
    c.addText(String(i + 1), { x: 0.18, y: 0.26, w: 0.48, h: 0.48, align: 'center', fontFace: SANS, fontSize: 16, bold: true, color: GREEN });
    c.addText(t, { x: 0.8, y: 0.26, w: CONTENT_W / 2 - 1.3, h: 0.5, fontFace: SANS, fontSize: 16, bold: true, color: INK });
  });
  s.render();
}

// 3 选题背景
{
  const s = contentSlide('一、选题背景与意义', '外卖只解决便宜和快，不解决健康；理论意义是把营养规则融入推荐建模，实践意义是帮用户形成可量化的饮食管理。');
  card(s, CONTENT_X, 1.2, 4.35, 3.7, '现实痛点', '有减脂、控糖需求的人群扩大\n\n不知道每天该吃多少热量\n\n不知道哪些菜品适合自己\n\n吃了没有记录，难以坚持');
  card(s, CONTENT_X + 4.65, 1.2, 4.35, 3.7, '课题意义', '理论意义：将每日热量目标与菜品营养标签纳入同一推荐模型，探索可解释的轻量级饮食推荐\n\n实践意义：形成“目标—推荐—下单—打卡”闭环，让饮食管理可执行、可追踪');
  s.render();
}

// 4 需求分析
{
  const s = contentSlide('二、需求分析', '两类角色：普通用户四个诉求对应四个功能；管理员负责菜品、订单与统计。系统共七个功能模块。');
  card(s, CONTENT_X, 1.15, 4.35, 2.5, '普通用户', '健康档案：算清每日热量目标\n智能推荐：按目标匹配菜品\n饮食打卡：记录并统计摄入\n菜品收藏：喜欢的菜随时找');
  card(s, CONTENT_X + 4.65, 1.15, 4.35, 2.5, '管理员', '菜品维护：50 种轻食增删改查\n订单处理：查看与管理订单\n经营统计：用户 / 菜品 / 订单看板');
  const mods = ['菜品', '健康档案', '智能推荐', '饮食打卡', '收藏', '订单', '后台统计'];
  mods.forEach((m, i) => {
    const w = (CONTENT_W - 6 * 0.15) / 7;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: CONTENT_X + i * (w + 0.15), y: 4.05, w, h: 0.75, fill: { color: GREEN }, rectRadius: 0.06 })
      .addText(m, { x: 0, y: 0, w, h: 0.75, align: 'center', fontFace: SANS, fontSize: 12, bold: true, color: 'FFFFFF' });
  });
  s.render();
}

// 5 技术架构
{
  const s = contentSlide('三、技术架构：前后端分离 + JWT', '后端 SpringBoot2.7+MyBatis-Plus+MySQL8 端口8080；前端 Vue3+ElementPlus+ECharts 端口5173；JWT 无状态鉴权。推荐算法选规则加权而非协同过滤：菜品50种、数据量小，可解释且无冷启动。');
  const layers = [
    ['前端 Vue 3 + Element Plus + ECharts（5173）', MOSS],
    ['RESTful 接口 / axios 自动携带 token', 'D9E6C8'],
    ['后端 Spring Boot：Controller / Service / Mapper（8080，前缀 /api）', GREEN],
    ['MyBatis-Plus 数据访问 + MySQL 8（7 张表）', 'D9E6C8']
  ];
  layers.forEach(([t, color], i) => {
    const dark = color === GREEN;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: CONTENT_X, y: 1.15 + i * 1.0, w: 5.9, h: 0.8, fill: { color }, rectRadius: 0.06 })
      .addText(t, { x: 0.15, y: 0, w: 5.6, h: 0.8, fontFace: SANS, fontSize: 12.5, bold: true, color: dark ? 'FFFFFF' : INK });
    if (i < 3) s.addShape(pres.shapes.DOWN_ARROW, { x: CONTENT_X + 2.75, y: 1.97 + i * 1.0, w: 0.4, h: 0.2, fill: { color: GREEN } });
  });
  card(s, CONTENT_X + 6.15, 1.15, 2.85, 3.8, '两个关键决策', 'JWT 无状态鉴权：\n登录签发 token，拦截器统一校验，无需服务端 session\n\n推荐用规则加权：\n50 种菜品、数据量小，可解释、无冷启动，优于硬套协同过滤');
  s.render();
}

// 6 数据库设计
{
  const s = contentSlide('四、数据库设计：7 张表', '用户与健康档案一对一；用户与收藏、打卡、订单一对多；订单与明细一对多并关联菜品；收藏表联合唯一约束防重复收藏。');
  const tables = [
    ['user 用户', '账号 / 角色 / 密码'],
    ['user_health 健康档案', '身高体重 / 健康目标'],
    ['dish 菜品', '50 种轻食 / 营养标签'],
    ['user_favorite 收藏', '用户+菜品 联合唯一'],
    ['daily_record 饮食打卡', '按日期记录摄入'],
    ['orders 订单', '用户订单主表'],
    ['order_item 订单明细', '关联菜品与数量']
  ];
  tables.forEach(([t, d], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const w = (CONTENT_W - 3 * 0.2) / 4;
    const x = CONTENT_X + col * (w + 0.2), y = 1.15 + row * 1.35;
    const c = s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 1.1, fill: { color: 'FFFFFF' }, line: { color: MOSS, width: 1 }, rectRadius: 0.06 });
    c.addText(t, { x: 0.1, y: 0.1, w: w - 0.2, h: 0.42, fontFace: SANS, fontSize: 12.5, bold: true, color: GREEN });
    c.addText(d, { x: 0.1, y: 0.55, w: w - 0.2, h: 0.45, fontFace: SANS, fontSize: 10.5, color: INK });
  });
  const lastW = (CONTENT_W - 3 * 0.2) / 4;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: CONTENT_X + 3 * (lastW + 0.2), y: 2.5, w: lastW, h: 1.1, fill: { color: GREEN }, rectRadius: 0.06 })
    .addText('核心闭环\n目标 → 推荐 → 订单 → 打卡', { x: 0.1, y: 0.1, w: lastW - 0.2, h: 0.9, fontFace: SANS, fontSize: 11.5, bold: true, color: 'FFFFFF', align: 'center' });
  s.addText('关系要点：用户 — 健康档案（1:1）　用户 — 收藏 / 打卡 / 订单（1:N）　订单 — 明细（1:N）— 菜品', { x: CONTENT_X, y: 4.15, w: CONTENT_W, h: 0.7, fontFace: SANS, fontSize: 13, color: INK });
  s.render();
}

// 7 核心功能一：健康档案与推荐
{
  const s = contentSlide('五、核心功能：健康档案驱动的智能推荐', '演示重点：填档案选减脂目标保存后，推荐偏向低热量高蛋白；改增肌目标推荐随之变化。');
  const steps = [
    ['① 填写健康档案', '身高 / 体重 / 年龄\n减脂 · 增肌 · 维持'],
    ['② 估算基础代谢', 'Mifflin-St Jeor 公式\n得出每日热量目标'],
    ['③ 营养加权评分', '卡路里 / 蛋白质 / 脂肪\n与目标差异度加权'],
    ['④ 输出推荐列表', '减脂：低热量高蛋白\n目标改变即实时重排']
  ];
  steps.forEach(([t, d], i) => {
    const w = (CONTENT_W - 3 * 0.5) / 4;
    const x = CONTENT_X + i * (w + 0.5);
    const c = s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.35, w, h: 1.9, fill: { color: i % 2 ? 'FFFFFF' : 'EAF2E0' }, line: { color: MOSS, width: 1 }, rectRadius: 0.08 });
    c.addText(t, { x: 0.12, y: 0.15, w: w - 0.24, h: 0.55, fontFace: SANS, fontSize: 13, bold: true, color: GREEN });
    c.addText(d, { x: 0.12, y: 0.8, w: w - 0.24, h: 0.95, fontFace: SANS, fontSize: 11, color: INK, fit: 'none', autoFit: false, lineSpacingMultiple: 1.3 });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + w + 0.08, y: 2.1, w: 0.34, h: 0.34, fill: { color: GREEN } });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: CONTENT_X, y: 3.75, w: CONTENT_W, h: 1.0, fill: { color: GREEN }, rectRadius: 0.08 })
    .addText('亮点：推荐结果可解释——每道菜为什么被推荐，都能用营养标签和热量目标说清楚', { x: 0.3, y: 0, w: CONTENT_W - 0.6, h: 1.0, fontFace: SANS, fontSize: 15, bold: true, color: 'FFFFFF', align: 'center' });
  s.render();
}

// 8 核心功能二：收藏与打卡闭环
{
  const s = contentSlide('六、核心功能：收藏与饮食打卡，形成管理闭环', '收藏与打卡实时入库；打卡页按日期汇总当日摄入热量并与目标对比。');
  const flow = ['智能推荐', '收藏 / 下单', '饮食打卡', '热量统计反馈'];
  flow.forEach((t, i) => {
    const w = 1.95;
    const x = CONTENT_X + i * (w + 0.4);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.3, w, h: 0.85, fill: { color: i === 3 ? MOSS : GREEN }, rectRadius: 0.08 })
      .addText(t, { x: 0, y: 0, w, h: 0.85, align: 'center', fontFace: SANS, fontSize: 14, bold: true, color: 'FFFFFF' });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + w + 0.03, y: 1.55, w: 0.34, h: 0.34, fill: { color: GREEN } });
  });
  card(s, CONTENT_X, 2.6, 4.35, 2.15, '收藏模块', '一键收藏 / 取消收藏\n用户+菜品联合唯一约束防重复\n收藏页随时回看，缩短决策路径');
  card(s, CONTENT_X + 4.65, 2.6, 4.35, 2.15, '打卡模块', '按日期记录每餐菜品与份量\n自动汇总当日摄入热量\n与健康档案目标值对比，形成反馈');
  s.render();
}

// 9 现场演示
{
  const s = contentSlide('七、系统现场演示', '此页仅作过渡，随即切到浏览器 localhost:5173 演示四步。');
  s.addText('演示地址：http://localhost:5173（本机完整环境：前端 5173 + 后端 8080）', { x: CONTENT_X, y: 1.1, w: CONTENT_W, h: 0.5, fontFace: SANS, fontSize: 15, bold: true, color: GREEN });
  const steps = [
    ['1. 登录（20 秒）', '账号登录，后端签发 JWT'],
    ['2. 健康档案 + 智能推荐（70 秒）', '设定减脂目标，推荐实时变化'],
    ['3. 收藏 + 饮食打卡（50 秒）', '收藏入库，打卡汇总热量'],
    ['4. 管理端看板（40 秒）', 'ECharts 统计与菜品订单管理']
  ];
  steps.forEach(([t, d], i) => {
    const c = s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: CONTENT_X, y: 1.75 + i * 0.82, w: CONTENT_W, h: 0.7, fill: { color: 'FFFFFF' }, line: { color: MOSS, width: 1 }, rectRadius: 0.06 });
    c.addText(t, { x: 0.2, y: 0.08, w: 4.4, h: 0.54, fontFace: SANS, fontSize: 13.5, bold: true, color: GREEN });
    c.addText(d, { x: 4.8, y: 0.08, w: CONTENT_W - 5.0, h: 0.54, fontFace: SANS, fontSize: 12.5, color: INK });
  });
  s.render();
}

// 10 测试与部署
{
  const s = contentSlide('八、测试与部署', '核心流程做了端到端验证，覆盖正常与异常输入；前端已云端静态托管，后端本地运行是目前的部署边界。');
  card(s, CONTENT_X, 1.2, 4.35, 3.6, '功能测试', '登录 / 注册：合法与非法输入\n推荐：不同健康目标的结果差异\n收藏：重复收藏被唯一约束拦截\n打卡：跨日期汇总与目标对比\n权限：未登录访问被拦截器拒绝');
  card(s, CONTENT_X + 4.65, 1.2, 4.35, 3.6, '部署情况', '前端：构建为静态产物，已发布到云端静态托管，可在线浏览界面\n\n后端：Java 服务运行于本机 8080，云端不支持 Java 运行时\n\n下一步：后端上云后切换接口地址即可整体上线');
  s.render();
}

// 11 总结与展望
{
  const s = contentSlide('九、总结与展望', '特点：打通健康目标—推荐—下单—打卡闭环。不足：算法基于规则、部分图片示意、后端未上云。');
  card(s, CONTENT_X, 1.2, 4.35, 3.6, '主要收获', '完整实践前后端分离项目开发流程\n打通“健康目标—菜品推荐—下单—打卡反馈”闭环\n以可解释的规则推荐适配小规模真实场景');
  card(s, CONTENT_X + 4.65, 1.2, 4.35, 3.6, '不足与展望', '推荐算法基于规则，后续引入协同过滤\n菜品图片部分为示意，可接入实拍素材\n后端尚未上云，计划整体云化部署');
  s.render();
}

// 12 结束页
{
  const s = pres.addSlide();
  s.background = { color: GREEN };
  s.addShape(pres.shapes.OVAL, { x: 8.1, y: 3.95, w: 1.5, h: 1.5, fill: { color: MOSS, transparency: 55 } });
  s.addText('汇报完毕，恳请各位老师批评指正', { x: CONTENT_X, y: 2.1, w: CONTENT_W, h: 0.9, align: 'center', fontFace: SERIF, fontSize: 32, bold: true, color: 'FFFFFF', charSpacing: 2 });
  s.addText('谢谢聆听', { x: CONTENT_X, y: 3.2, w: CONTENT_W, h: 0.5, align: 'center', fontFace: SANS, fontSize: 16, color: MOSS, charSpacing: 6 });
  s._realSlide.addNotes('结束语：通过本次设计，我完整实践了前后端分离项目的开发流程。以上就是我的汇报，请各位老师批评指正，谢谢！');
  s.render();
}

pres.writeFile({ fileName: '毕业答辩-智能健康轻食管理系统.pptx' }).then(() => console.log('OK 毕业答辩-智能健康轻食管理系统.pptx'));
