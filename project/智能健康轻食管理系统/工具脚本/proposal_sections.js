// -*- coding: utf-8 -*-
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel
} = require("docx");

const FONT_SONG = "SimSun";
const FONT_HEI = "SimHei";
const FONT_ASCII = "Times New Roman";

function title(text) {
  return new Paragraph({
    children: [new TextRun({
      text, bold: true,
      font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI },
      size: 24
    })],
    spacing: { before: 240, after: 120 }
  });
}

function body(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({
      text,
      font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG },
      size: 24
    })],
    spacing: { line: 360, after: 80 },
    indent: { firstLine: 480 }
  });
}

function build(children, filename) {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG }, size: 24 }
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
      children
    }]
  });
  return Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync(filename, buffer);
    console.log("written:", filename, buffer.length);
  });
}

// ================= 版本一 =================
const v1 = [];
v1.push(title("一、选题的意义"));
v1.push(body("随着外卖和速食在年轻人生活中越来越普遍，大学生的饮食问题也逐渐显现出来。很多人一日三餐靠点外卖解决，吃得多、动得少，热量摄入和营养搭配都很难自己把握。近两年轻食开始流行，不少同学愿意买单，但点餐时往往只看名字和价格，并不清楚一份沙拉到底有多少热量、蛋白质够不够，也不知道自己该吃哪一类。本文要做的智能健康轻食管理系统，就是针对这个情况提出的。"));
v1.push(body("理论意义方面，本课题把菜品营养数据、用户健康档案和饮食记录放在同一个系统里考虑，用规则匹配的方式将用户的身体指标、减脂或增肌目标与菜品的营养参数对应起来，可以为健康饮食类信息系统的设计提供一个可以参考的思路。"));
v1.push(body("实践意义方面，系统做出来以后可以直接给同学使用。完善健康档案后能拿到推荐菜品，吃完顺手打卡，可以看到当天热量有没有超标、近一周的趋势怎么样。这些功能并不复杂，但能让人对自己的饮食有个直观的数，长期用下来有助于养成比较规律的饮食习惯。对商家来说，把菜品的营养信息放到系统里展示，也比只在菜单上写个“低卡”更有说服力，能减少顾客选餐时的犹豫。系统使用的都是开源技术，部署成本不高，学校食堂或者周边的轻食店都用得上。"));

v1.push(title("二、论文主要内容"));
v1.push(body("主要内容：本文围绕智能健康轻食管理系统的设计与实现展开。首先分析大学生的饮食现状和使用需求，确定系统的功能范围和用户角色；然后进行总体设计，采用前后端分离的B/S结构，后端使用Spring Boot框架，数据库使用MySQL，前端使用Vue 3；接着完成菜品管理、健康档案、智能推荐、饮食打卡、菜品收藏和订单管理等模块的开发，其中推荐部分根据用户的BMI指数和健康目标对菜品进行筛选和打分排序；最后对系统进行功能测试和性能测试，并对结果作出分析。"));
v1.push(body("写作要求：论文按照学校规定的格式撰写，结构上分为绪论、相关技术、需求分析、系统设计、系统实现与测试、总结与展望六章。论述要结合系统的实际开发过程，不能空泛；需求分析要说明依据，设计方案要交代取舍的理由；图表和数据要真实，引用的文献在正文中标注并列入参考文献；全文语言简洁，逻辑清楚，篇幅满足学校的要求。"));

// ================= 版本二 =================
const v2 = [];
v2.push(title("一、选题的意义"));
v2.push(body("这几年大学生点外卖的频率明显变高，食堂排队久、宿舍离得远，很多人干脆一日三餐都在手机上解决。外卖口味偏重，油和盐都不少，吃久了体重上去了，状态也不太好。身边不少同学开始关注轻食，但真到点餐的时候还是凭感觉，看到“低卡”“轻食”的字样就下单，具体热量多少、蛋白质够不够并不清楚，更谈不上根据自己的身体情况去选。"));
v2.push(body("理论意义：本课题尝试把用户的身体数据、健康目标与菜品的营养属性统一到一套数据结构中，用相对简单、结果可解释的规则来完成推荐，在保证合理性同时降低实现难度，对同类型的健康管理类系统有一定的参考价值。相比直接把各种算法堆在一起，这种做法的好处是每一步都能说清楚为什么这么选，用户看到推荐结果也更容易接受。"));
v2.push(body("实践意义：系统面向在校学生和刚参加工作的年轻人，操作比较简单。打开就能看到菜品的热量、蛋白质这些信息，填完身高、体重和目标之后系统会给出推荐，每天吃完记一笔，热量有没有超标一目了然。这样一来，饮食管理就不再是一件需要专业知识才能做的事。系统基于开源框架开发，对服务器配置要求不高，如果以后放到学校食堂或者校园周边的轻食店使用，改动成本也不大。"));

v2.push(title("二、论文主要内容"));
v2.push(body("主要内容：本论文的工作分为需求、设计、实现、测试四个阶段。先通过观察和了解身边同学的用餐习惯，梳理出系统需要解决的问题，划分普通用户和管理员两种角色；再完成系统总体架构和数据库的设计，确定用户、健康档案、菜品、打卡记录等数据表的结构；随后用Spring Boot加Vue 3实现各个功能模块，重点是按健康目标推荐菜品和按餐次记录饮食这两块；最后设计测试用例，对主要功能逐项验证，并测试常用接口的响应时间。"));
v2.push(body("写作要求：论文要如实反映开发过程。需求分析和设计部分要写清楚为什么这样做，不能只罗列功能清单；实现部分配合关键代码和界面截图加以说明；测试部分要有具体的用例和结果，遇到问题也要写出来是怎么改的。全文按照学校的论文格式排版，章节编号统一，参考文献格式规范，正文以陈述为主，避免口语化和夸张的表达。"));

Promise.all([
  build(v1, "开题报告-选题意义与主要内容-版本一.docx"),
  build(v2, "开题报告-选题意义与主要内容-版本二.docx")
]).catch(e => console.error(e));
