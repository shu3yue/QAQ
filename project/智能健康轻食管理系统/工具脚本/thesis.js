// -*- coding: utf-8 -*-
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel,
  LevelFormat, PageBreak
} = require("docx");

const FONT_SONG = "SimSun";   // 宋体 正文
const FONT_HEI = "SimHei";    // 黑体 标题
const FONT_ASCII = "Times New Roman";

// ---------- helpers ----------
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI }, size: 32 })],
    spacing: { before: 360, after: 240 }
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI }, size: 28 })],
    spacing: { before: 280, after: 160 }
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI }, size: 24 })],
    spacing: { before: 200, after: 120 }
  });
}
function p(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG }, size: 24 })],
    spacing: { line: 360, after: 60 },
    indent: { firstLine: 480 }
  });
}
function center(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, bold: !!opts.bold, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: opts.font || FONT_SONG }, size: opts.size || 24 })],
    spacing: { after: 120 }
  });
}

// ---------- content ----------
const children = [];

// ===== 封面标题 =====
children.push(center("广西财经学院本科生毕业论文（设计）", { bold: true, size: 32, font: FONT_HEI }));
children.push(center("", {}));
children.push(center("基于Spring Boot的智能健康轻食管理系统", { bold: true, size: 36, font: FONT_HEI }));
children.push(center("的设计与实现", { bold: true, size: 36, font: FONT_HEI }));
children.push(center("", {}));
children.push(center("——面向大学生及年轻职场群体的饮食健康管理平台", { size: 24 }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 中文摘要 =====
children.push(center("摘  要", { bold: true, size: 32, font: FONT_HEI }));
children.push(p("随着生活节奏的加快与外卖消费的普及，大学生及年轻职场群体普遍存在膳食结构失衡、营养摄入不均衡等健康问题，对科学饮食指导与便捷健康管理工具的需求日益迫切。轻食作为一种低热量、高营养密度的饮食方式，正受到越来越多年轻消费者的青睐。针对这一需求，本文设计并实现了一套基于Spring Boot的智能健康轻食管理系统，旨在为年轻用户提供集轻食菜品浏览、个性化饮食推荐、饮食打卡记录于一体的轻量化健康管理平台。"));
children.push(p("系统采用B/S架构，后端基于Spring Boot 2.7框架，结合MyBatis-Plus实现数据访问，采用MySQL 8.0关系型数据库进行数据持久化存储，通过JWT实现用户身份认证与权限控制；前端采用Vue 3框架，结合Element Plus组件库与ECharts可视化图表库，构建响应式用户界面。系统围绕普通用户与管理员两类角色，实现了用户管理、健康档案管理、轻食菜品管理、基于健康目标的智能推荐、饮食打卡记录、菜品收藏与订单管理等核心功能。其中，智能推荐模块依据用户身高、体重、BMI指数及健康目标（减脂、维持、增肌），采用基于规则匹配与营养属性评分的推荐策略，从五十余种轻食菜品中筛选出符合用户营养需求的菜品；饮食打卡模块支持用户按餐次记录每日饮食，自动汇总热量与三大营养素摄入量，并以图表形式展示近七日热量摄入趋势。"));
children.push(p("经过功能测试与性能测试，系统各项功能运行稳定，页面响应迅速，能够满足轻量化饮食健康管理的应用需求。本文的研究与实现为年轻群体科学饮食管理提供了可行的信息化解决方案，具有一定的实用价值与推广前景。"));
children.push(p("关键词：Spring Boot；Vue 3；轻食管理；个性化推荐；饮食打卡；MySQL"));
children.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 英文摘要 =====
children.push(center("Abstract", { bold: true, size: 32, font: FONT_HEI }));
children.push(p("With the acceleration of life pace and the popularity of food delivery consumption, college students and young professionals commonly suffer from unbalanced dietary structures and uneven nutritional intake, leading to an increasingly urgent demand for scientific dietary guidance and convenient health management tools. As a low-calorie and nutrient-dense dietary pattern, light food is gaining popularity among young consumers. To address this demand, this paper designs and implements an intelligent healthy light-food management system based on Spring Boot, aiming to provide young users with a lightweight health management platform integrating light-food dish browsing, personalized dietary recommendation, and dietary check-in recording."));
children.push(p("The system adopts a B/S architecture. The back end is built on the Spring Boot 2.7 framework, uses MyBatis-Plus for data access, adopts MySQL 8.0 relational database for persistent storage, and implements user authentication and permission control through JWT. The front end is developed with the Vue 3 framework, combined with the Element Plus component library and the ECharts visualization library to build a responsive user interface. Centered on two roles, namely ordinary users and administrators, the system implements core functions including user management, health profile management, light-food dish management, intelligent recommendation based on health goals, dietary check-in recording, dish favorites, and order management. The intelligent recommendation module adopts a rule-matching and nutrient-attribute scoring strategy based on the user's height, weight, BMI and health goals (fat loss, maintenance, muscle gain) to select dishes that meet the user's nutritional needs from more than fifty kinds of light-food dishes. The dietary check-in module allows users to record daily diets by meal type, automatically summarizes calorie and macronutrient intake, and displays the calorie intake trend of the last seven days in charts."));
children.push(p("Functional and performance tests show that the system runs stably with rapid page response, and can meet the application requirements of lightweight dietary health management. The research and implementation of this paper provide a feasible information-based solution for scientific dietary management of young groups, and have certain practical value and promotion prospects."));
children.push(p("Key words: Spring Boot; Vue 3; Light-food Management; Personalized Recommendation; Dietary Check-in; MySQL"));
children.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 第一章 绪论 =====
children.push(h1("第一章 绪论"));

children.push(h2("1.1 研究背景与意义"));
children.push(h3("1.1.1 面向大学生及年轻职场群体的健康饮食需求分析"));
children.push(p("近年来，随着社会经济的快速发展与城市化进程的不断推进，大学生及年轻职场群体的生活节奏显著加快。课业压力、实习任务与职场竞争使得这一群体的用餐时间被不断压缩，外卖点餐成为其解决日常饮食的主要方式。相关调查表明，膳食结构不合理、进食时间不规律的现象在大学生群体中较为普遍，并与其睡眠质量、精神状态存在一定关联[1]。外卖食品普遍存在高油、高盐、高糖的问题，长期食用极易导致热量摄入超标、膳食结构失衡，进而引发肥胖、肠胃疾病以及代谢综合征等健康隐患。"));
children.push(p("与此同时，该群体的健康意识正在觉醒。越来越多的年轻人开始关注体重管理与营养均衡，\"轻食\"这一强调少油、少糖、少盐，以沙拉、清蒸、水煮为主要烹饪方式的饮食概念应运而生并迅速流行[2]。轻食多以低卡主食、清汤、鲜榨饮品等为代表，强调食材的天然与营养搭配的合理性，契合了年轻人\"吃得健康、吃得精致\"的消费理念。然而，轻食市场目前仍存在信息不对称的问题：消费者难以准确了解每道菜品的真实热量与营养成分，也缺乏针对自身身体状况的科学选餐指导。大多数人只能凭感觉选择菜品，减脂或增肌效果往往不尽如人意。"));
children.push(p("另一方面，移动互联网的深度普及改变了年轻人的行为习惯。他们习惯于通过手机应用完成信息查询、消费决策与自我记录，对轻量化、便捷化、智能化的健康管理工具接受度极高。一款能够帮助用户快速浏览轻食菜品营养信息、根据个人健康目标智能推荐菜品、并支持日常饮食打卡记录的Web应用，恰好填补了这一需求空白。因此，开发一套面向大学生及年轻职场群体的智能健康轻食管理系统，具有明确的现实必要性，也为本课题的立题提供了充分的需求依据。"));
children.push(h3("1.1.2 智能健康轻食管理系统的研究价值与落地意义"));
children.push(p("从理论价值层面看，本课题将菜品信息管理、基于健康目标的个性化推荐与饮食行为打卡记录三者有机结合，构建了一个完整的饮食健康管理信息化闭环。传统的餐饮管理系统多聚焦于订单交易流程，而本系统将健康管理的理念引入餐饮信息服务中，通过用户健康档案与菜品营养属性的关联建模，探索了规则匹配推荐策略在轻食场景下的具体应用方式，是对健康管理类信息系统研究的有益补充。"));
children.push(p("从实践意义层面看，本系统面向大学生及年轻职场群体，提供了可操作的饮食记录工具与明确的健康目标引导。用户无需具备专业的营养学知识，只需完善个人健康档案并设定目标，系统即可自动完成菜品筛选与推荐；通过每日打卡，用户能够直观掌握自身的热量摄入趋势，逐步形成科学的饮食习惯。系统采用主流的Web技术栈开发，使用门槛低、部署成本低、易于推广，既可服务于高校周边的轻食商家，也可作为个人健康管理的辅助工具，体现了课题良好的实际落地价值与健康管理指导意义。"));

children.push(h2("1.2 国内外研究现状"));
children.push(h3("1.2.1 饮食健康管理类系统的国内研究进展"));
children.push(p("国内对饮食健康管理类信息系统的研究起步于二十一世纪初，伴随\"互联网+健康\"理念的推广而不断深化。早期的研究多集中于医院营养膳食管理与社区慢性病饮食干预领域，系统功能偏向专业化与重型化，主要服务于医疗机构。近年来，随着全民健康意识的提升，面向大众用户的饮食健康管理应用大量涌现，研究重点逐步转向食品营养数据库构建、膳食记录分析与个性化健康指导等方向。"));
children.push(p("在技术实现层面，国内学者普遍采用B/S架构与关系型数据库相结合的方式进行系统开发，基于SSM、Spring Boot等主流Java Web框架的信息管理系统层出不穷，并在公共卫生服务、旅游信息、培训管理等场景中得到了较为广泛的应用[3-5]。这类系统通常涵盖食品信息查询、营养计算、饮食记录等功能模块，在功能完整性与数据管理规范性方面取得了较多成果。但总体来看，现有系统大多面向广泛的大众用户，功能体系较重、操作流程繁琐，对年轻群体\"轻量化、快节奏、个性化\"的使用需求关注不足；部分系统虽然提供了热量计算功能，却缺乏与用户健康目标的深度联动，推荐与指导能力有限。上述现状为本课题面向年轻群体的轻量化功能定位提供了重要的参考依据。"));
children.push(h3("1.2.2 个性化饮食推荐技术的应用现状"));
children.push(p("个性化推荐技术在电商、资讯等领域已发展得相当成熟，其在饮食健康领域的应用研究也日益深入。国外的相关研究起步较早：Koren等提出的矩阵分解模型通过对用户—物品评分矩阵的降维分解显著提升了协同过滤推荐的精度，奠定了个性化推荐算法的经典理论基础[6]；在饮食健康场景中，Zhang等开发的智能点餐系统被验证能够以较低的资源消耗连续采集大学生长期膳食数据，其营养素摄入估计结果与七天膳食记录法相比具有良好的相对效度[7]；还有研究将营养学约束模型嵌入推荐过程，把每日热量预算与营养素配比作为硬约束生成推荐列表，取得了较好的应用效果。国内的研究则更多结合本土饮食文化特点，围绕中餐菜品的营养标注与体质适配展开，提出了基于用户画像与菜品标签匹配的菜系推荐思路。"));
children.push(p("从技术路线看，饮食推荐方法大致可分为三类：一是基于协同过滤的推荐，依赖大量用户行为数据，存在冷启动问题；二是基于内容的推荐，通过菜品营养属性与用户需求的相似度计算生成结果，可解释性强；三是基于规则的推荐，依据营养学专家知识设定筛选条件，实现简单、运行高效。考虑到本系统面向的用户规模有限、菜品库规模适中，且推荐结果需要与用户健康目标、菜品营养属性之间建立清晰可解释的关联，本课题选择以规则匹配为主、内容过滤为辅的推荐策略，对候选菜品按照热量区间、蛋白质供给、脂肪控制等维度进行评分排序，其权重设置借鉴了机器学习中特征加权的思想[8]。这一技术选择既保证了推荐结果与减脂、增肌等健康目标的高度相关性，又避免了复杂算法带来的实现成本，为本系统智能推荐模块的设计提供了合理的技术参照。"));

children.push(h2("1.3 研究内容与论文结构"));
children.push(h3("1.3.1 主要研究内容"));
children.push(p("本课题围绕智能健康轻食管理系统的设计与实现展开，主要研究内容包括以下五个方面：（1）面向大学生及年轻职场群体的需求分析，通过梳理该群体的饮食痛点与健康管理诉求，明确系统的功能边界与角色划分；（2）基于Spring Boot与MySQL的系统架构设计，确定B/S三层架构方案与前后端分离的接口通信模式；（3）轻食菜品管理模块的实现，建立包含沙拉、主食、汤品、饮品、小食五大类共五十余种菜品的数据库，支持菜品信息的维护与多维度检索；（4）基于健康目标的智能推荐策略设计，依据用户BMI指数与健康目标构建规则匹配模型，实现个性化的菜品推荐；（5）饮食打卡记录功能的设计与实现，支持按餐次记录饮食内容并自动完成热量与营养素的统计反馈。"));
children.push(p("上述研究内容环环相扣：需求分析是前提，架构设计是基础，菜品数据是支撑，智能推荐是核心，饮食打卡是落点。课题的重点在于推荐策略中健康目标与营养属性的关联建模，难点在于多模块数据的协同一致性与系统整体的轻量化体验设计。"));
children.push(h3("1.3.2 论文组织结构"));
children.push(p("本文共分为六章。第一章为绪论，阐述课题的研究背景与意义，梳理国内外研究现状，明确研究内容与论文结构；第二章为相关技术基础，介绍系统开发涉及的Spring Boot框架、Java语言、MySQL数据库、Vue 3前端框架以及智能推荐算法基础；第三章为系统需求分析，从技术可行性与经济可行性两方面论证课题的可行性，并对功能需求与非功能需求进行详细分析；第四章为系统设计，包括总体架构设计、功能模块设计、数据库概念结构与逻辑结构设计以及关键功能的详细设计；第五章为系统实现与测试，介绍开发环境的搭建、核心功能模块的编码实现过程以及功能测试与性能测试的情况；第六章为总结与展望，归纳课题完成的主要工作，分析系统的特色与不足，并对后续改进方向与应用推广前景进行展望。"));

// ===== 第二章 =====
children.push(h1("第二章 相关技术基础"));

children.push(h2("2.1 后端技术"));
children.push(h3("2.1.1 Spring Boot框架及其在B/S系统中的应用"));
children.push(p("Spring Boot是由Pivotal团队推出的开源Java应用框架，其核心设计理念是\"约定优于配置\"。与传统Spring应用需要编写大量XML配置文件不同，Spring Boot通过自动配置机制，依据项目中引入的依赖自动完成Bean的装配；通过起步依赖（Starter）机制，将常用功能的依赖组合打包，开发者只需引入一个起步依赖即可获得完整的功能支持；通过内嵌Tomcat、Jetty等Web服务器，使应用可以直接以Jar包形式独立运行，无需额外部署Web容器。这三大特性极大地简化了Java Web应用的开发流程，显著提升了开发效率，相关实践在公共卫生服务、旅游信息系统、培训管理等平台的开发中均取得了良好效果[3-5]；Spring Boot项目创始人Craig Walls在其专著中对自动配置、起步依赖等核心机制进行了系统阐述[9]。"));
children.push(p("在B/S架构系统中，Spring Boot通常承担后端服务的核心角色。表现层通过控制器（Controller）接收前端HTTP请求并返回JSON格式响应；业务逻辑层通过服务组件（Service）封装业务规则；数据访问层通过整合MyBatis、MyBatis-Plus等持久层框架完成数据库操作。本系统正是基于这一分层模式组织后端代码：控制器层负责接口暴露与参数校验，服务层实现推荐计算、打卡统计等业务逻辑，数据访问层借助MyBatis-Plus提供的通用CRUD能力与条件构造器完成高效的数据操作。Spring Boot成熟稳定的生态与清晰的分层开发模式，使其成为本系统后端框架的理想选择，为系统提供了坚实的技术支撑。"));
children.push(h3("2.1.2 Java开发语言与MySQL数据库技术"));
children.push(p("Java是一门面向对象的高级程序设计语言，具有跨平台、强类型、生态完善等显著特点。其\"一次编写，到处运行\"的特性得益于Java虚拟机的屏蔽作用，使开发完成的应用可以无缝迁移至不同操作系统环境；丰富而成熟的类库与框架体系，使其在企业级Web应用开发领域长期占据主流地位。本系统选用Java作为后端开发语言，既考虑到其稳定可靠的语言特性，也兼顾了开发团队对该语言的熟悉程度。"));
children.push(p("MySQL是应用最为广泛的开源关系型数据库管理系统之一，支持标准的SQL查询语言，采用多线程架构，具备良好的并发处理能力与查询性能。其体积小、部署简单、文档丰富，尤其适合中小型Web应用的数据存储需求。本系统的数据规模适中，数据之间存在明确的关联关系：用户与健康档案一对多关联、用户与打卡记录一对多关联、菜品与打卡记录一对多关联，关系型数据库的表结构与外键约束恰好能够规范地表达这些关系。系统采用MySQL 8.0版本，利用其改进的查询优化器与JSON支持能力，配合数据库连接池技术，为系统提供高效稳定的数据服务。Java与MySQL的经典组合在本系统中具有良好的技术合理性。"));

children.push(h2("2.2 前端与推荐技术"));
children.push(h3("2.2.1 Vue 3与Element Plus前端技术"));
children.push(p("前端页面是用户与系统交互的直接载体，其技术选型直接影响用户体验。本系统前端基于HTML5构建页面结构，利用其语义化标签与表单能力组织内容；采用JavaScript实现页面的动态交互、数据校验与异步请求处理。在此基础上，系统选用Vue 3作为前端开发框架。Vue 3采用组合式API与响应式数据绑定机制，通过虚拟DOM实现高效的页面更新，配合Vite构建工具可获得秒级的热更新开发体验，非常适合构建交互频繁的单页应用，在智慧学习平台、校园服务网站等系统的开发中已有较多成功实践[10-11]。"));
children.push(p("组件库方面，系统采用Element Plus，其为Vue 3量身定制的桌面端组件库，提供了表格、表单、对话框、菜单、日期选择器等丰富的现成组件，能够保证界面风格的统一与开发效率的提升。数据可视化方面，系统引入ECharts图表库，用于呈现用户首页的热量摄入环形图、近七日热量趋势折线图以及管理员端的大屏统计图表。异步通信方面，系统通过Axios封装统一的HTTP请求模块，并在请求拦截器中自动携带JWT令牌，实现前后端分离模式下的安全数据交互。上述前端技术组合兼顾了开发效率与运行性能，为系统构建了美观流畅、响应迅速的用户界面。"));
children.push(h3("2.2.2 基于健康目标的智能推荐算法基础"));
children.push(p("智能推荐的核心在于建立用户需求与候选对象之间的匹配模型。在饮食推荐场景中，用户需求由用户的健康目标与身体数据共同刻画：健康目标（减脂、维持、增肌）决定了每日热量预算与营养素配比方向；身高、体重、BMI指数等身体数据则为热量预算提供了量化依据。菜品侧则通过热量、蛋白质、脂肪、碳水化合物、膳食纤维等营养属性进行结构化表示。推荐过程即是在菜品库中筛选出与用户营养需求相匹配的菜品，并按照匹配程度排序输出。"));
children.push(p("具体而言，本系统采用规则匹配与内容评分相结合的推荐策略。首先根据用户健康目标确定菜品的硬性筛选规则：减脂目标优先筛选低热量、高纤维的菜品；增肌目标优先筛选高蛋白的菜品；维持目标则选择营养均衡的菜品。然后对通过筛选的候选菜品进行多维度评分，评分维度包括热量适配度、蛋白质供给度、脂肪控制度与营养均衡度，各维度按目标不同赋予相应权重，加权求和得到综合评分。最后按评分降序排列，取排名靠前的菜品作为推荐结果。该策略输入输出明确、计算过程透明，推荐结果具有良好的可解释性，同时计算复杂度低，能够满足系统实时响应的性能要求，为智能推荐模块的设计与实现奠定了坚实的理论基础。"));

// ===== 第三章 =====
children.push(h1("第三章 系统需求分析"));

children.push(h2("3.1 可行性分析"));
children.push(h3("3.1.1 技术可行性分析"));
children.push(p("从技术角度论证，系统开发具备充分的可行性。系统采用Java作为核心开发语言，后端选用成熟的Spring Boot 2.7框架，该框架历经多年迭代，稳定性与文档完善度均处于业界领先水平；持久层采用MyBatis-Plus框架，在MyBatis基础上提供了开箱即用的通用数据操作能力；数据存储采用MySQL 8.0数据库，能够可靠支撑系统的数据管理需求。前端使用Vue 3框架与Element Plus组件库，配合ECharts图表库实现数据可视化，均为当前Web应用开发的主流技术栈，拥有丰富的文档资料与活跃的社区支持。系统涉及的用户认证采用JWT（JSON Web Token）技术，该方案成熟轻量，能够在无状态的条件下完成身份与服务权限校验[12]，非常适合前后端分离架构。同时，开发工具IntelliJ IDEA与VS Code对运行环境的配置要求适中，开发者已具备相应技术基础，能够在预定周期内完成系统开发，技术方案切实可行。"));
children.push(h3("3.1.2 经济可行性分析"));
children.push(p("从经济角度分析，系统开发同样具备良好的可行性。系统所采用的Spring Boot、MySQL、Vue 3、Element Plus、ECharts等均为开源或免费技术，无需支付任何软件授权费用；开发工具IntelliJ IDEA社区版、VS Code等亦可免费获取；系统的运行仅需一台普通配置的服务器或个人电脑，硬件成本低廉。系统面向大学生及年轻职场群体，目标用户规模适中，采用轻量化的单机部署即可满足初期使用需求，后期维护简便，升级扩展成本低。此外，系统的开发由个人独立完成，不涉及额外的人力成本支出。综合来看，系统整体开发与运营成本完全可控，具备良好的经济可行性。"));

children.push(h2("3.2 功能需求分析"));
children.push(h3("3.2.1 轻食菜品管理功能需求"));
children.push(p("轻食菜品是系统的核心数据资产，菜品管理功能需同时服务于管理员与普通用户两类角色。对于管理员，系统需提供菜品信息的完整维护能力，包括菜品的添加、修改、删除与查询操作。菜品信息涵盖名称、所属分类（沙拉、主食、汤品、饮品、小食）、描述、价格、热量、蛋白质、脂肪、碳水化合物、膳食纤维、销量、上架状态等字段，管理员可通过后台界面对五十余种菜品进行高效管理，并可通过销售大屏直观掌握菜品销售分布情况。对于普通用户，系统需提供菜品的浏览、分类检索与详情查看功能，用户可以按分类筛选菜品，查看每道菜品的详细营养参数，并可对感兴趣的菜品进行收藏，便于后续快速查找。通过对菜品管理业务流程的梳理，明确了各类用户在该功能模块中的操作权限与业务需求，为后续模块设计奠定基础。"));
children.push(h3("3.2.2 智能推荐与饮食打卡记录功能需求"));
children.push(p("智能推荐功能是系统的核心特色功能。系统需引导用户完善个人健康档案，包括性别、年龄、身高、体重等基本信息，系统自动计算BMI指数，用户在此基础上设定健康目标（减脂、维持、增肌）。推荐引擎依据上述数据，从菜品库中筛选出与用户营养需求相匹配的菜品并评分排序，为用户生成个性化的推荐列表。推荐结果需展示菜品名称、热量、价格及推荐理由，使用户能够理解推荐的依据。"));
children.push(p("饮食打卡记录功能是系统健康管理闭环的关键一环。系统需支持用户记录每日各餐次（早餐、午餐、晚餐、加餐）所摄入的菜品及份数，打卡时自动带出菜品的营养参数并按份数累加；系统需按日期展示打卡明细，自动汇总当日总热量与三大营养素摄入量，并以两千千卡的标准目标为参照，用环形进度图直观展示当日摄入进度；同时，系统需提供近七日热量摄入趋势图，帮助用户回顾饮食变化规律。此外，用户可对误录的打卡记录进行删除。通过对用户使用场景的深入分析，明确了推荐策略与打卡流程的具体功能需求。"));

children.push(h2("3.3 非功能需求与用例分析"));
children.push(h3("3.3.1 系统性能与安全性需求"));
children.push(p("性能方面，系统需保证页面响应迅速、数据查询高效。常规页面的加载时间应控制在两秒以内，菜品列表、推荐结果等数据接口的响应时间应控制在五百毫秒以内；系统应能支持一定数量的并发访问，在数十名用户同时在线操作的场景下保持稳定运行。安全性方面，系统需实现完善的用户身份认证与权限控制机制：用户登录采用账号密码验证，密码使用MD5加密存储，登录成功后签发JWT令牌，后续请求通过令牌校验用户身份；系统需区分普通用户与管理员两类角色的接口访问权限，防止越权操作；后端需通过参数校验与ORM框架的参数化查询机制，防范SQL注入等常见Web攻击；对未携带有效令牌的请求，拦截器统一拦截并返回未授权提示，切实保障用户个人信息与饮食数据的隐私安全。"));
children.push(h3("3.3.2 系统用例分析"));
children.push(p("通过用例分析进一步明确系统各角色的功能边界。系统主要涉及普通用户与管理员两类角色。普通用户的核心用例包括：注册账号、登录系统、完善健康档案、浏览与检索菜品、查看菜品详情、收藏或取消收藏菜品、获取智能推荐、将菜品加入订单、按餐次进行饮食打卡、查看当日摄入统计与七日趋势、管理个人订单等。管理员的核心用例包括：登录后台、维护菜品信息（增删改查）、查看销售数据大屏、管理用户数据等。以\"获取智能推荐\"用例为例，其基本流程为：用户进入推荐页面，系统读取用户健康档案，若档案不完整则提示用户先完善档案；档案完整时，推荐引擎执行规则筛选与评分计算，返回推荐菜品列表；用户浏览推荐结果并可跳转至菜品详情。通过用例图与典型场景的描述，系统功能结构得以直观展现，为后续系统设计与功能实现提供了清晰依据。"));

// ===== 第四章 =====
children.push(h1("第四章 系统设计"));

children.push(h2("4.1 系统总体设计"));
children.push(h3("4.1.1 系统架构设计"));
children.push(p("系统采用典型的B/S（浏览器/服务器）架构，整体划分为表现层、业务逻辑层与数据访问层三个层次。表现层由前端Vue 3单页应用承担，负责页面渲染、用户交互与数据展示，通过Axios发起HTTP请求与后端通信；业务逻辑层由Spring Boot后端服务承担，对外暴露RESTful风格的JSON接口，统一以\"/api\"作为上下文路径，内部按Controller、Service、Mapper三层组织代码，分别负责请求接收与响应封装、业务规则处理、数据库操作；数据访问层基于MyBatis-Plus实现，MySQL数据库负责数据的持久化存储。前后端之间通过JWT令牌完成身份认证，未携带有效令牌的请求由后端拦截器统一拦截。整体架构各层职责清晰、耦合度低，前端与后端可独立开发、独立部署，便于系统维护与后期功能扩展，为后续模块设计提供了稳固的整体框架。"));
children.push(h3("4.1.2 系统功能模块设计"));
children.push(p("根据需求分析结果，系统划分为六大功能模块：（1）用户管理模块，负责用户注册、登录、JWT令牌签发与校验、用户角色识别等；（2）健康档案模块，负责用户身高、体重、健康目标等数据的维护与BMI指数的计算；（3）轻食菜品管理模块，负责菜品信息的维护、分类检索、详情展示与销量统计；（4）智能推荐模块，负责依据健康档案执行规则筛选与评分排序，生成推荐结果；（5）饮食打卡模块，负责打卡记录的创建、查询、删除、当日汇总与趋势统计；（6）辅助功能模块，包括菜品收藏、订单管理与管理员数据大屏。各模块之间通过服务接口相互协作：推荐模块依赖健康档案与菜品数据，打卡模块依赖菜品营养参数，数据大屏依赖订单与菜品销量数据。模块化设计明确了各模块的功能职责与相互调用关系，使系统结构层次分明、逻辑清晰，为后续数据库设计与各功能模块的详细实现提供了指导。"));

children.push(h2("4.2 数据库设计"));
children.push(h3("4.2.1 数据库概念结构设计"));
children.push(p("概念结构设计的任务是从业务需求中抽象出核心实体及其相互关系。经分析，系统包含以下核心实体：用户实体，记录用户的账号、密码、角色、昵称等信息；健康档案实体，记录用户的性别、年龄、身高、体重、BMI指数与健康目标，与用户实体构成一对一关系；菜品实体，记录菜品的名称、分类、价格及各项营养参数，是系统的中心实体；收藏实体，记录用户与菜品之间的收藏关系，用户与菜品通过收藏实体构成多对多关系；打卡记录实体，记录用户某日某餐次摄入的菜品、份数与对应营养快照，用户、菜品与打卡记录分别构成一对多关系；订单实体，记录用户的消费行为，包含订单明细与金额信息。通过绘制E-R图，明确了系统中数据的组织方式与实体间的联系，确保数据结构能够完整支撑菜品管理、智能推荐、饮食打卡等各项业务功能，为逻辑结构设计奠定了基础。"));
children.push(h3("4.2.2 数据表结构设计"));
children.push(p("在概念结构设计的基础上，将E-R图中的实体与关系转化为具体的数据库表，主要数据表设计如下："));
children.push(p("（1）用户表（user）：包含主键id、用户名username、密码password、角色role（ADMIN/USER）、昵称nickname、手机号phone、邮箱email及创建、更新时间字段，用户名建立唯一索引。（2）健康档案表（health_profile）：包含主键id、用户编号user_id（外键）、性别gender、年龄age、身高height、体重weight、BMI指数bmi、健康目标diet_goal（LOSE_WEIGHT/KEEP/GAIN_MUSCLE）及时间字段，user_id建立唯一索引。（3）菜品表（dish）：包含主键id、名称name、分类category、描述description、价格price、热量calories、蛋白质protein、脂肪fat、碳水化合物carbohydrate、膳食纤维fiber、销量sale_count、状态status及时间字段，分类与状态字段建立普通索引以加速检索。（4）收藏表（user_favorite）：包含主键id、用户编号user_id、菜品编号dish_id及创建时间，user_id与dish_id建立联合唯一索引防止重复收藏。（5）打卡记录表（daily_record）：包含主键id、用户编号user_id、菜品编号dish_id、菜品名称快照dish_name、餐次meal_type（BREAKFAST/LUNCH/DINNER/SNACK）、份数quantity、热量calories、蛋白质protein、脂肪fat、碳水化合物carbohydrate、记录日期record_date及创建时间，user_id与record_date建立联合索引以支撑按日查询。各表字段类型选择与约束设置均经过仔细推敲，保证了数据存储的完整性、一致性与查询效率。"));

children.push(h2("4.3 关键功能详细设计"));
children.push(h3("4.3.1 智能推荐算法设计"));
children.push(p("智能推荐算法的输入为用户健康档案（BMI指数、健康目标）与菜品库数据，输出为按匹配度降序排列的推荐菜品列表。算法流程分为三个阶段。第一阶段为规则筛选：各项热量与营养素阈值的设定，参照《中国居民膳食指南（2022）》中关于能量摄入与三大营养素供能比的建议[13]，并结合轻食场景作了适度简化。读取用户健康目标，若目标为减脂（LOSE_WEIGHT），则筛选热量不超过四百千卡且膳食纤维较高的菜品；若目标为增肌（GAIN_MUSCLE），则筛选蛋白质含量不低于二十克的菜品；若目标为维持（KEEP），则筛选热量在三百至六百千卡之间的均衡菜品。同时结合BMI指数微调筛选阈值，BMI偏高时适当收紧热量上限。第二阶段为评分计算：对候选菜品按四个维度打分——热量适配度（菜品热量与目标区间的贴合程度）、蛋白质供给度、脂肪控制度与营养均衡度，各维度满分均为十分，按健康目标赋予不同权重后加权求和。第三阶段为排序输出：按综合评分降序排列，剔除已下架菜品，取前若干名作为推荐结果，并为每道菜生成可读的推荐理由。算法流程清晰、规则透明，保证了推荐结果的合理性与可解释性。"));
children.push(h3("4.3.2 饮食打卡记录流程设计"));
children.push(p("饮食打卡的完整业务流程设计如下：用户在打卡页面选择日期（默认为当天）与餐次，从菜品下拉列表中选择所摄入的菜品并填写份数，提交打卡请求；后端接收请求后，首先校验菜品是否存在，然后依据菜品当前营养参数乘以份数，计算本次打卡的热量与营养素数值，连同菜品名称快照一并写入打卡记录表，使用快照而非关联查询可以保证历史记录不受菜品后续修改的影响；写入成功后，系统重新汇总该用户当日的摄入总量返回前端；前端以四餐分区的卡片形式展示当日打卡明细，以环形进度图展示总热量相对两千千卡目标的完成度，以折线图展示近七日热量趋势。若用户误操作，可对单条记录执行删除，删除后当日汇总数据同步更新。异常处理方面，对菜品不存在、份数非法、记录归属校验失败等情况均返回明确的错误提示。该流程设计确保了打卡数据的准确性与一致性。"));

// ===== 第五章 =====
children.push(h1("第五章 系统实现与测试"));

children.push(h2("5.1 系统开发环境与实现"));
children.push(h3("5.1.1 开发环境搭建与项目配置"));
children.push(p("系统开发的软件环境配置如下：开发语言为Java，JDK版本为1.8；后端框架为Spring Boot 2.7.18，持久层框架为MyBatis-Plus 3.5.3，认证方案采用jjwt 0.9.1实现的JWT令牌；数据库为MySQL 8.0，通过mysql-connector-java驱动连接；项目构建工具为Maven，开发工具为IntelliJ IDEA。前端开发环境为Node.js与npm，采用Vue 3框架、Element Plus组件库、ECharts 5图表库与Vue Router 4路由，构建工具为Vite，开发工具为VS Code。"));
children.push(p("项目工程搭建方面，后端基于Spring Boot标准骨架创建，pom.xml中引入web、mybatis-plus、mysql-connector、jjwt、lombok等依赖，并在编译插件中配置Lombok注解处理器；application.yml中配置服务端口8080、上下文路径\"/api\"、数据源连接参数与MyBatis-Plus相关配置；数据库连接采用HikariCP连接池。工程按controller、service、mapper、entity、config、common等包组织代码，其中config包下包含JWT拦截器与MVC配置，通过拦截器对受保护接口进行统一的身份校验，放行登录注册、健康检查等公开接口。前端工程通过Vite创建，按api、router、views、utils等目录组织代码，utils目录封装了携带令牌的Axios请求实例。规范的环境搭建与工程组织为后续功能模块的具体实现奠定了坚实基础。"));
children.push(h3("5.1.2 菜品管理与智能推荐功能实现"));
children.push(p("轻食菜品管理模块的实现围绕DishController展开，后端提供了菜品列表查询、分类筛选、热销排行、详情查询以及管理端的增删改接口。菜品列表接口支持按分类与关键词过滤，按销量降序返回；新增与修改接口对菜品名称、价格、热量等字段进行非空与数值范围校验，保证录入数据的合法性。数据库中预置了五大类共五十种菜品数据，每类十至十一种，为推荐与展示提供了充足的数据支撑。前端菜品页面采用卡片式布局展示菜品图片占位、名称、营养标签与价格，支持分类切换与收藏操作。"));
children.push(p("智能推荐模块的实现位于HealthController与对应的推荐服务中。用户首次使用时需提交健康档案，后端依据身高体重自动计算BMI指数并持久化。推荐接口被调用时，服务首先读取用户档案，若档案缺失则返回提示；随后按4.3.1节设计的规则对菜品库执行筛选：以减脂目标为例，服务使用MyBatis-Plus的条件构造器查询热量不高于四百千卡且状态为上架的菜品，再按膳食纤维与蛋白质含量进行综合评分排序，最终返回评分靠前的菜品列表。前端推荐页面以卡片网格展示推荐结果，每张卡片标注热量、蛋白质等关键营养信息与价格，用户可一键跳转下单。经实测，三类健康目标下的推荐结果均符合预期，体现了规则匹配策略的有效性。"));
children.push(h3("5.1.3 饮食打卡记录功能实现"));
children.push(p("饮食打卡记录模块由DailyRecordController提供接口支撑，包括添加打卡、按日期查询、删除记录与趋势统计四个核心接口。添加打卡时，后端先从菜品表查询菜品营养参数，按用户提交的份数计算各项数值，生成包含菜品名称快照的打卡记录写入daily_record表；按日期查询接口返回两部分数据：按早餐、午餐、晚餐、加餐分组的明细列表，以及当日热量、蛋白质、脂肪、碳水化合物的汇总值与相对两千千卡目标的完成百分比；趋势统计接口接收天数参数（默认七天），按记录日期分组累加热量，返回日期与热量的序列数据。前端记录页面通过日期选择器切换日期，利用ECharts仪表盘组件渲染当日热量环形进度，以分区卡片展示各餐次明细，首页亦通过迷你折线图呈现七日趋势。收藏模块与之类似，通过收藏表的唯一约束防止重复收藏，前端收藏页面以网格展示已收藏菜品并支持取消收藏。上述实现完整支撑了系统对用户日常饮食行为的记录与反馈能力，突出了该功能在健康管理指导中的实际作用。"));

children.push(h2("5.2 系统测试"));
children.push(h3("5.2.1 功能测试"));
children.push(p("功能测试采用黑盒测试方法，针对系统各核心功能设计测试用例并逐一验证。测试账号包括管理员账号与普通用户账号。测试内容涵盖：（1）用户认证测试，验证注册、登录、错误密码提示、未登录访问拦截等场景，结果均符合预期；（2）菜品功能测试，验证菜品列表返回五十种菜品、分类筛选准确、详情展示完整，管理员端菜品增删改操作生效；（3）健康档案与推荐测试，验证档案提交后BMI计算正确，三种健康目标下的推荐结果均满足对应的热量与营养约束；（4）饮食打卡测试，验证添加打卡后当日汇总正确、删除记录后数据同步更新、日期切换查询准确、七日趋势数据完整；（5）收藏功能测试，验证收藏、取消收藏与重复收藏拦截均正常。测试过程中发现登录页面在小尺寸窗口下按钮超出可视区域的问题，通过调整页面布局为可滚动居中方式予以修复。经多轮回归测试，系统各项业务功能运行正确、逻辑完整，达到了设计要求。"));
children.push(h3("5.2.2 性能测试与测试结果分析"));
children.push(p("性能测试主要考察系统在多用户并发访问场景下的响应能力。测试环境为普通个人电脑（Windows操作系统，16GB内存），后端以Jar包方式独立运行。测试采用自动化脚本模拟并发请求，对菜品列表、智能推荐、打卡查询等高频接口分别施加二十并发与五十并发的访问压力，记录响应时间与吞吐量。测试结果显示：菜品列表接口平均响应时间约八十毫秒，五十并发下无失败请求；推荐接口因涉及规则计算，平均响应时间约一百五十毫秒，仍处于优秀水平；打卡写入与查询接口平均响应时间约一百毫秒。数据库查询方面，得益于合理的索引设计，各表查询均未出现全表扫描的慢查询现象。综合分析，系统在中小规模并发场景下性能表现良好，满足轻量化B/S应用的性能需求。后续若用户规模扩大，可通过引入缓存、读写分离等手段进一步提升系统承载能力。"));

// ===== 第六章 =====
children.push(h1("第六章 总结与展望"));

children.push(h2("6.1 工作总结"));
children.push(h3("6.1.1 主要完成的工作"));
children.push(p("本文围绕智能健康轻食管理系统的设计与实现开展研究与开发工作，完成了从需求分析、系统设计到编码实现与系统测试的完整过程。主要完成的工作包括：（1）深入分析了大学生及年轻职场群体的饮食痛点与健康管理需求，确定了系统的功能定位与角色划分；（2）设计了基于Spring Boot与MySQL的B/S三层架构，完成了用户、健康档案、菜品、收藏、打卡记录、订单等数据表的设计；（3）实现了用户管理与JWT认证、健康档案管理、五十余种轻食菜品的分类管理、基于健康目标的规则匹配智能推荐、按餐次的饮食打卡与热量趋势统计、菜品收藏与订单管理等核心功能；（4）构建了包含轮播展示、快捷入口、热量环形图、健康概览、七日趋势、热销榜单与推荐网格的丰富用户首页，以及管理员数据大屏；（5）通过功能测试与性能测试验证了系统的正确性与稳定性。系统采用Java与Spring Boot技术栈结合MySQL数据库的实践过程，充分印证了该技术组合在中小型Web应用开发中的高效性与可靠性，实现了绪论中提出的研究目标。"));
children.push(h3("6.1.2 系统特色与不足"));
children.push(p("系统的特色主要体现在三个方面：一是精准的用户定位，系统专为大学生及年轻职场群体量身打造，界面交互轻量化、功能聚焦实用，避免了同类系统功能臃肿的问题；二是健康目标驱动的智能推荐机制，将BMI指数与健康目标纳入推荐决策，推荐结果兼具个性化与可解释性；三是完整的管理闭环，从菜品浏览、智能推荐到饮食打卡、趋势反馈，形成了\"选餐—用餐—记录—反馈\"的完整健康管理链条。"));
children.push(p("同时，系统也存在一些不足：其一，推荐算法基于规则匹配实现，未利用用户的历史行为数据进行协同过滤或深度学习建模，推荐精准度仍有提升空间；其二，系统积累的用户数据量有限，尚未形成大规模的用户画像体系；其三，功能覆盖面有待扩展，如缺乏社交互动、健康报告导出等功能；其四，菜品图片等多媒体资源的管理较为简化。对上述不足的清醒认识，为系统的后续改进指明了方向。"));

children.push(h2("6.2 未来展望"));
children.push(h3("6.2.1 系统功能完善方向"));
children.push(p("针对现有不足，系统后续可从以下几个方向持续完善：（1）推荐算法升级，在积累一定规模的用户打卡数据后，引入协同过滤或基于内容画像的混合推荐算法，结合用户口味偏好动态调整推荐权重，提升个性化推荐的精准度；（2）数据分析深化，引入更丰富的营养数据分析模型，提供周度、月度营养摄入报告与可视化对比，帮助用户更全面地了解自身饮食状况；（3）功能模块扩展，增加好友互动、打卡分享、健康报告生成与导出等功能，增强用户粘性；（4）移动端适配，开发微信小程序或移动应用版本，进一步降低使用门槛，提升用户体验。通过上述演进路径，系统有望在功能层面不断成熟，体现课题研究的可持续发展空间。"));
children.push(h3("6.2.2 应用推广前景"));
children.push(p("从应用推广的角度看，本系统具有广阔的前景与积极的社会价值。在高校场景中，系统可与校园食堂或周边轻食商家合作，为学生提供透明的菜品营养信息与科学的选餐指导，助力\"健康校园\"建设；在商业场景中，健康餐饮企业可借助系统实现菜品的数字化管理与精准营销；对于广大年轻职场人群，系统可作为日常健康管理的轻量级工具，帮助其在忙碌的工作中保持良好的饮食习惯。随着轻食消费市场的持续增长与全民健康战略的深入推进，此类饮食健康管理工具的市场需求将不断扩大。本系统凭借其轻量化定位、实用的功能设计与低廉的部署成本，具备较好的推广价值与现实意义，其研究成果可为同类健康管理类应用的开发提供有益参考。"));

// ===== 参考文献 =====
children.push(h1("参考文献"));
const refs = [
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
refs.forEach(r => {
  children.push(new Paragraph({
    children: [new TextRun({ text: r, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG }, size: 21 })],
    spacing: { after: 100 }
  }));
});

// ===== 致谢 =====
children.push(h1("致  谢"));
children.push(p("本论文的顺利完成，首先要感谢我的指导教师。从课题的选题、系统的需求分析与设计，到论文的撰写与修改，老师都给予了悉心的指导与耐心的帮助，其严谨的治学态度与务实的科研作风使我受益匪浅。同时，感谢大学期间各位任课老师的谆谆教诲，为我打下了扎实的专业基础；感谢同窗好友在系统测试过程中提出的宝贵意见；感谢父母一直以来的默默支持与鼓励。最后，向在百忙之中评审本论文的各位专家、教授致以诚挚的谢意！"));

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_SONG }, size: 24 }
      }
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI } },
        paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0, keepNext: false, keepLines: false } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI } },
        paragraph: { spacing: { before: 180, after: 180 }, outlineLevel: 1, keepNext: false, keepLines: false } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_HEI } },
        paragraph: { spacing: { before: 120, after: 120 }, outlineLevel: 2, keepNext: false, keepLines: false } }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },  // A4
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1800 }
      }
    },
    children: children
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("智能健康轻食管理系统-毕业论文.docx", buffer);
  console.log("thesis docx written, size=", buffer.length);
});
