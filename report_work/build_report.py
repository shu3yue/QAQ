# -*- coding: utf-8 -*-
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

TEMPLATE = "/workspace/.uploads/224b1462-8358-4649-b926-6da185d06dad_Web程序设计课程实践作业.docx"
OUT = "/workspace/智能健康轻食管理系统-Web程序设计课程实践报告.docx"
WORK = "/workspace/report_work"

BODY_FONT_CN = "宋体"
BODY_FONT_EN = "Times New Roman"
BODY_SIZE = 10.5
GRAY = RGBColor(0x80, 0x80, 0x80)
RED = RGBColor(0xC0, 0x00, 0x00)
BLACK = RGBColor(0x00, 0x00, 0x00)

doc = Document(TEMPLATE)


def clear_cell(cell):
    tc = cell._tc
    for child in list(tc):
        if child.tag != qn("w:tcPr"):
            tc.remove(child)


def style_run(run, size=BODY_SIZE, bold=False, color=None, italic=False):
    run.font.name = BODY_FONT_EN
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), BODY_FONT_EN)
    rFonts.set(qn("w:hAnsi"), BODY_FONT_EN)
    rFonts.set(qn("w:eastAsia"), BODY_FONT_CN)
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color is not None:
        run.font.color.rgb = color


def add_para(cell, text="", size=BODY_SIZE, bold=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
             indent=True, color=None, italic=False, before=0, after=0, line=1.5):
    p = cell.add_paragraph()
    p.alignment = align
    pf = p.paragraph_format
    pf.line_spacing = line
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if indent:
        pf.first_line_indent = Pt(size * 2)
    if text:
        run = p.add_run(text)
        style_run(run, size=size, bold=bold, color=color, italic=italic)
    return p


def shade_paragraph(p, fill):
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    pPr.append(shd)


def border_paragraph(p, color="C00000"):
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement("w:" + edge)
        el.set(qn("w:val"), "dashed")
        el.set(qn("w:sz"), "6")
        el.set(qn("w:space"), "4")
        el.set(qn("w:color"), color)
        pBdr.append(el)
    pPr.append(pBdr)


def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    tcPr.append(shd)


def set_table_borders(tbl):
    tblPr = tbl._tbl.tblPr
    for el in tblPr.findall(qn("w:tblBorders")):
        tblPr.remove(el)
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement("w:" + edge)
        if edge in ("top", "bottom"):
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), "12")
            el.set(qn("w:space"), "0")
            el.set(qn("w:color"), "000000")
        elif edge in ("left", "right"):
            el.set(qn("w:val"), "nil")
        else:
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), "4")
            el.set(qn("w:space"), "0")
            el.set(qn("w:color"), "808080")
        borders.append(el)
    tblPr.append(borders)


def set_cell_margins(cell, top=40, bottom=40, left=80, right=80):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for k, v in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        el = OxmlElement("w:" + k)
        el.set(qn("w:w"), str(v))
        el.set(qn("w:type"), "dxa")
        tcMar.append(el)
    tcPr.append(tcMar)


def add_caption(cell, text, size=9):
    p = cell.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    style_run(run, size=size, bold=True)


def add_image(cell, path, width_in, caption):
    p = cell.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run()
    run.add_picture(path, width=Inches(width_in))
    add_caption(cell, caption)


def add_placeholder(cell, caption, instruction):
    p = cell.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run("【请在此插入截图：" + caption + "】")
    style_run(run, size=10.5, bold=True, color=RED)
    shade_paragraph(p, "FFF2CC")
    border_paragraph(p)
    p2 = cell.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.line_spacing = 1.0
    run2 = p2.add_run(instruction)
    style_run(run2, size=9, color=GRAY, italic=True)
    add_caption(cell, caption)


def add_table(cell, caption, headers, rows, widths):
    add_caption(cell, caption)
    tbl = cell.add_table(rows=1, cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    set_table_borders(tbl)
    # 固定布局
    tblPr = tbl._tbl.tblPr
    layout = OxmlElement("w:tblLayout")
    layout.set(qn("w:type"), "fixed")
    tblPr.append(layout)
    tblW = OxmlElement("w:tblW")
    tblW.set(qn("w:w"), str(int(sum(widths) * 1440)))
    tblW.set(qn("w:type"), "dxa")
    tblPr.append(tblW)
    # 表头
    for i, h in enumerate(headers):
        c = tbl.rows[0].cells[i]
        c.width = Inches(widths[i])
        set_cell_margins(c)
        shade_cell(c, "D9EAD3")
        cp = c.paragraphs[0]
        cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cp.paragraph_format.line_spacing = 1.0
        cp.paragraph_format.keep_with_next = True
        r = cp.add_run(h)
        style_run(r, size=9, bold=True)
    # 表头跨页重复
    header_trPr = tbl.rows[0]._tr.get_or_add_trPr()
    tblHeader = OxmlElement("w:tblHeader")
    tblHeader.set(qn("w:val"), "true")
    header_trPr.append(tblHeader)
    for ri, row in enumerate(rows):
        tr = tbl.add_row()
        trPr = tr._tr.get_or_add_trPr()
        cantSplit = OxmlElement("w:cantSplit")
        trPr.append(cantSplit)
        for i, val in enumerate(row):
            c = tr.cells[i]
            c.width = Inches(widths[i])
            set_cell_margins(c)
            cp = c.paragraphs[0]
            cp.alignment = WD_ALIGN_PARAGRAPH.CENTER if i == 0 else WD_ALIGN_PARAGRAPH.LEFT
            cp.paragraph_format.line_spacing = 1.0
            if ri < len(rows) - 1:
                cp.paragraph_format.keep_with_next = True
            r = cp.add_run(str(val))
            style_run(r, size=9)
    # 表后留一点间距
    sp = cell.add_paragraph()
    sp.paragraph_format.line_spacing = 1.0
    sp.paragraph_format.space_after = Pt(4)
    for r in sp.runs:
        r.font.size = Pt(4)


def render(cell, blocks):
    for b in blocks:
        kind = b[0]
        if kind == "h1":
            add_para(cell, b[1], size=14, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT,
                     indent=False, before=8, after=4)
        elif kind == "h2":
            add_para(cell, b[1], size=12, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT,
                     indent=False, before=5, after=3)
        elif kind == "p":
            add_para(cell, b[1])
        elif kind == "p0":
            add_para(cell, b[1], indent=False)
        elif kind == "center":
            add_para(cell, b[1], align=WD_ALIGN_PARAGRAPH.CENTER, indent=False)
        elif kind == "image":
            add_image(cell, b[1], b[2], b[3])
        elif kind == "placeholder":
            add_placeholder(cell, b[1], b[2])
        elif kind == "table":
            add_table(cell, b[1], b[2], b[3], b[4])
        elif kind == "pagebreak":
            p = cell.add_paragraph()
            p.add_run().add_break(WD_BREAK.PAGE)


# ---------------- 封面项目名称 ----------------
cover = doc.tables[0].rows[2].cells[1]
clear_cell(cover)
p = cover.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("智能健康轻食管理系统的设计与实现")
style_run(r, size=12)

# 删除模板正文行，正文改为普通段落，避免嵌套表格跨页断行
cover_table = doc.tables[0]
for row in list(cover_table.rows)[6:]:
    cover_table._tbl.remove(row._tr)
page_break = doc.add_paragraph()
page_break.add_run().add_break(WD_BREAK.PAGE)

# ---------------- 第一段：目的、要求、需求分析 ----------------
blocks_r6 = [
    ("h1", "实践目的和要求"),
    ("p0", "目的："),
    ("p", "1. 掌握前后端分离 Web 系统的完整开发流程，能够独立完成需求分析、数据库设计、接口设计、页面实现、功能测试和打包部署。"),
    ("p", "2. 熟悉 Spring Boot、MyBatis-Plus、H2 数据库、JWT、Vue 3、Element Plus、ECharts 等技术的综合应用，理解 Controller—Service—Mapper 分层架构和 Vue 组件化开发思想。"),
    ("p", "3. 掌握用户登录认证与角色权限控制、健康档案与 BMI 计算、基于健康目标的菜品推荐、购物车与订单、收藏、饮食记录、后台数据统计等核心业务的设计与实现方法。"),
    ("p", "4. 掌握将前端构建产物打包进后端 jar、使用内置 H2 数据库和启动脚本进行可移植部署的方法，提高系统调试和问题排查能力。"),
    ("p0", "要求："),
    ("p", "1. 核心业务闭环。实现用户注册登录、健康档案、智能推荐、菜品分类展示与搜索、收藏、加入购物车、提交订单、订单状态管理等流程，形成完整的“浏览—推荐—下单—记录”业务链路。"),
    ("p", "2. 基础数据支撑。完成用户表、健康档案表、菜品表、订单表、订单明细表、收藏表、饮食记录表 7 张核心数据表的设计，字段覆盖主要业务属性。"),
    ("p", "3. 基础交互体验。页面布局清晰、导航层级明确，支持菜品分类筛选和关键词搜索，加入购物车、提交订单等核心操作有明确反馈，操作路径不超过 3 步。"),
    ("p", "4. 可移植运行。系统使用内置 H2 文件数据库，前端静态资源打包进后端 jar，提供 Windows 和 macOS/Linux 启动脚本，默认端口为 8086，换电脑运行不需要额外安装 MySQL、Node.js。"),
    ("h1", "系统的功能需求分析"),
    ("p", "系统分为后台管理子系统和前台用户子系统，不同角色登录后进入不同的功能界面。"),
    ("h2", "① 后台管理子系统"),
    ("p", "管理员使用 admin 账号登录后进入后台管理端，主要包含数据大屏、菜品管理和订单管理三个模块。数据大屏展示用户数、菜品数、订单数、今日营收、近 7 天营收趋势、用户健康目标分布和订单状态分布；菜品管理支持菜品分页查询、按名称和分类筛选、新增、修改、删除和上下架；订单管理支持订单分页查询、按状态筛选、查看订单明细和更新订单状态。"),
    ("h2", "② 前台用户子系统"),
    ("p0", "1）未登录用户"),
    ("p", "未登录用户只能访问登录页和注册页，不能进入首页、健康档案、智能推荐、轻食菜单、订单、收藏和饮食记录等业务页面；访问受保护页面时，前端路由守卫会将其重定向到登录页。"),
    ("p0", "2）已登录用户"),
    ("p", "已登录用户除具有浏览权限外，还可以维护个人健康档案、查看 BMI 和健康目标、获取个性化菜品推荐、收藏菜品、加入购物车、提交订单、查看订单状态、管理收藏和记录每日饮食。系统根据用户角色控制菜单和路由，普通用户不能进入后台管理页面。"),
]
render(doc, blocks_r6)

# ---------------- 第二段：功能模块、数据库设计 ----------------
module_rows = [
    ("后台管理", "数据大屏", "用户数、菜品数、订单数、营收、近 7 天营收趋势、健康目标分布、订单状态分布"),
    ("后台管理", "菜品管理", "分页查询、名称/分类筛选、新增、编辑、删除、上下架"),
    ("后台管理", "订单管理", "分页查询、状态筛选、订单明细、状态更新"),
    ("前台用户", "首页", "健康概览、BMI、今日推荐、热销菜品、快捷入口"),
    ("前台用户", "健康档案", "性别、年龄、身高、体重、目标体重、活动量、饮食目标、BMI"),
    ("前台用户", "智能推荐", "根据减脂/维持/增肌目标筛选并排序菜品"),
    ("前台用户", "轻食菜单", "分类、搜索、收藏、加入购物车、提交订单"),
    ("前台用户", "我的订单", "订单列表、订单明细、取消/支付/完成"),
    ("前台用户", "我的收藏", "收藏列表、取消收藏、加入购物车"),
    ("前台用户", "饮食记录", "按日期添加早/中/晚/加餐，统计热量和营养趋势"),
]
blocks_r7 = [
    ("pagebreak",),
    ("h1", "功能模块"),
    ("p", "系统功能模块划分如表 1 所示。系统以用户和菜品为核心，后台管理端负责基础数据和订单维护，前台用户端负责健康管理、菜品选择、下单和饮食记录，两边共用同一套后端接口和数据库。"),
    ("table", "表 1  系统功能模块划分", ["子系统", "模块", "主要功能"], module_rows, [1.0, 1.25, 3.35]),
    ("h2", "① 后台管理子系统"),
    ("p", "后台管理子系统包括数据大屏、菜品管理和订单管理。数据大屏通过统计接口展示核心运营指标和图表；菜品管理提供菜品列表、条件查询、新增、编辑、删除和上下架操作；订单管理提供订单列表、订单明细查看和订单状态更新。"),
    ("h2", "② 前台用户子系统"),
    ("p", "前台用户子系统包括首页、健康档案、智能推荐、轻食菜单、我的订单、我的收藏和饮食记录。首页汇总健康概览、BMI、热销菜品和快捷入口；健康档案保存性别、年龄、身高、体重、目标体重、活动量和饮食目标；智能推荐根据健康档案筛选菜品；轻食菜单支持分类、搜索、收藏、加入购物车和提交订单；订单、收藏和饮食记录页面分别完成订单跟踪、收藏管理和每日营养统计。"),
    ("h1", "数据库设计"),
    ("h2", "1. 数据库概念结构设计"),
    ("p", "系统以用户、健康档案、菜品、订单、订单明细、收藏和饮食记录为核心实体。一个用户对应一份健康档案，一个用户可以创建多个订单、收藏多个菜品、产生多条饮食记录；一个订单包含多条订单明细；订单明细、收藏和饮食记录都关联到具体菜品。实体之间的关系如图 1 所示。"),
    ("image", os.path.join(WORK, "er.png"), 4.55, "图 1  系统 E-R 图"),
    ("h2", "2. 数据库逻辑结构设计"),
    ("p", "系统采用 H2 文件数据库，首次启动时自动执行 schema.sql 和 data.sql 建表并导入 50 道菜品等初始数据。主要数据表设计如下。"),
]
# 数据库表
user_rows = [
    ("id", "BIGINT", "主键，自增", "用户 ID"),
    ("username", "VARCHAR(50)", "唯一，非空", "登录用户名"),
    ("password", "VARCHAR(100)", "非空", "MD5 密码摘要"),
    ("role", "VARCHAR(20)", "非空，默认 USER", "角色：ADMIN/USER"),
    ("nickname", "VARCHAR(50)", "可空", "昵称"),
    ("phone", "VARCHAR(20)", "可空", "手机号"),
    ("email", "VARCHAR(100)", "可空", "邮箱"),
    ("create_time", "TIMESTAMP", "非空", "创建时间"),
    ("update_time", "TIMESTAMP", "非空", "更新时间"),
]
health_rows = [
    ("id", "BIGINT", "主键，自增", "档案 ID"),
    ("user_id", "BIGINT", "唯一，关联 user.id", "用户 ID"),
    ("gender", "VARCHAR(10)", "可空", "性别"),
    ("age", "INT", "可空", "年龄"),
    ("height", "DECIMAL(5,2)", "可空", "身高（cm）"),
    ("weight", "DECIMAL(5,2)", "可空", "体重（kg）"),
    ("target_weight", "DECIMAL(5,2)", "可空", "目标体重（kg）"),
    ("activity_level", "VARCHAR(20)", "默认 MODERATE", "活动量"),
    ("diet_goal", "VARCHAR(30)", "默认 KEEP", "饮食目标"),
    ("bmi", "DECIMAL(5,2)", "可空", "BMI 计算结果"),
]
dish_rows = [
    ("id", "BIGINT", "主键，自增", "菜品 ID"),
    ("name", "VARCHAR(100)", "非空", "菜品名称"),
    ("category", "VARCHAR(50)", "默认 主食", "分类"),
    ("description", "TEXT", "可空", "菜品描述"),
    ("image", "VARCHAR(255)", "可空", "图片地址"),
    ("price", "DECIMAL(8,2)", "非空，默认 0", "价格"),
    ("calories", "INT", "默认 0", "热量（千卡）"),
    ("protein", "DECIMAL(6,2)", "默认 0", "蛋白质（g）"),
    ("fat", "DECIMAL(6,2)", "默认 0", "脂肪（g）"),
    ("carbohydrate", "DECIMAL(6,2)", "默认 0", "碳水化合物（g）"),
    ("fiber", "DECIMAL(6,2)", "默认 0", "膳食纤维（g）"),
    ("sale_count", "INT", "默认 0", "销量"),
    ("status", "TINYINT", "默认 1", "状态：1 上架，0 下架"),
]
orders_rows = [
    ("id", "BIGINT", "主键，自增", "订单 ID"),
    ("order_no", "VARCHAR(32)", "唯一，非空", "订单编号"),
    ("user_id", "BIGINT", "非空，关联 user.id", "下单用户"),
    ("total_amount", "DECIMAL(10,2)", "非空", "订单总金额"),
    ("status", "VARCHAR(20)", "默认 PENDING", "待支付/已支付/已完成/已取消"),
    ("address", "VARCHAR(255)", "可空", "收货地址"),
    ("remark", "VARCHAR(500)", "可空", "订单备注"),
    ("pay_time", "TIMESTAMP", "可空", "支付时间"),
    ("complete_time", "TIMESTAMP", "可空", "完成时间"),
    ("create_time", "TIMESTAMP", "非空", "下单时间"),
]
item_rows = [
    ("id", "BIGINT", "主键，自增", "明细 ID"),
    ("order_id", "BIGINT", "非空，关联 orders.id", "订单 ID"),
    ("dish_id", "BIGINT", "非空，关联 dish.id", "菜品 ID"),
    ("dish_name", "VARCHAR(100)", "非空", "菜品名称快照"),
    ("price", "DECIMAL(8,2)", "非空", "下单时单价"),
    ("quantity", "INT", "非空，默认 1", "购买数量"),
]
fav_rows = [
    ("id", "BIGINT", "主键，自增", "收藏 ID"),
    ("user_id", "BIGINT", "非空，关联 user.id", "用户 ID"),
    ("dish_id", "BIGINT", "非空，关联 dish.id", "菜品 ID"),
    ("create_time", "TIMESTAMP", "非空", "收藏时间"),
]
record_rows = [
    ("id", "BIGINT", "主键，自增", "记录 ID"),
    ("user_id", "BIGINT", "非空，关联 user.id", "用户 ID"),
    ("dish_id", "BIGINT", "非空，关联 dish.id", "菜品 ID"),
    ("dish_name", "VARCHAR(100)", "非空", "菜品名称"),
    ("meal_type", "VARCHAR(20)", "非空", "早餐/午餐/晚餐/加餐"),
    ("quantity", "INT", "非空，默认 1", "数量"),
    ("calories", "INT", "默认 0", "热量"),
    ("protein", "DECIMAL(6,2)", "默认 0", "蛋白质"),
    ("fat", "DECIMAL(6,2)", "默认 0", "脂肪"),
    ("carbohydrate", "DECIMAL(6,2)", "默认 0", "碳水化合物"),
    ("record_date", "DATE", "非空", "记录日期"),
]
blocks_r7 += [
    ("table", "表 2  用户表（user）", ["字段名", "类型", "约束", "说明"], user_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 3  健康档案表（user_health）", ["字段名", "类型", "约束", "说明"], health_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 4  菜品表（dish）", ["字段名", "类型", "约束", "说明"], dish_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 5  订单表（orders）", ["字段名", "类型", "约束", "说明"], orders_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 6  订单明细表（order_item）", ["字段名", "类型", "约束", "说明"], item_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 7  收藏表（user_favorite）", ["字段名", "类型", "约束", "说明"], fav_rows, [1.25, 1.55, 1.55, 2.45]),
    ("table", "表 8  饮食记录表（daily_record）", ["字段名", "类型", "约束", "说明"], record_rows, [1.25, 1.55, 1.55, 2.45]),
    ("p", "说明：user 表中的 password 字段保存的是 MD5 摘要，不保存明文密码；user_health 表的 user_id 设置了唯一约束，保证一个用户只有一份健康档案；order_item 表保存下单时的菜品名称和价格快照，避免菜品后续修改影响历史订单；user_favorite 表对 user_id 和 dish_id 建立联合唯一约束，防止重复收藏。"),
]
render(doc, blocks_r7)

# ---------------- 第三段：实现与测试 ----------------
test_rows = [
    ("1", "登录功能", "使用 admin/123456 登录", "进入管理员数据大屏", "通过"),
    ("2", "登录失败", "使用 admin/错误密码 登录", "提示“密码错误”", "通过"),
    ("3", "注册功能", "使用新用户名注册并登录", "注册成功，可正常登录", "通过"),
    ("4", "健康档案", "填写身高、体重、目标并保存", "保存成功，BMI 计算正确", "通过"),
    ("5", "智能推荐", "设置减脂目标后查看推荐", "返回低脂、高蛋白菜品", "通过"),
    ("6", "菜品搜索", "在轻食菜单搜索“沙拉”", "只显示相关菜品", "通过"),
    ("7", "收藏功能", "点击收藏、再次点击取消", "收藏状态切换，列表同步", "通过"),
    ("8", "购物车", "加入菜品并修改数量", "数量、小计和总价正确", "通过"),
    ("9", "提交订单", "填写地址和备注后提交", "生成订单，状态为待支付", "通过"),
    ("10", "订单状态", "取消订单、支付订单", "订单状态正确更新", "通过"),
    ("11", "菜品管理", "新增、编辑、删除菜品", "列表同步更新", "通过"),
    ("12", "数据大屏", "查看指标卡和图表", "指标和图表正常显示", "通过"),
]
blocks_r8 = [
    ("h1", "系统前后端设计与实现"),
    ("h2", "1. 系统技术架构"),
    ("p", "系统采用前后端分离架构。前端使用 Vue 3、Vue Router、Element Plus、ECharts 和 Axios，负责页面渲染、表单交互和图表展示；后端使用 Spring Boot 2.7.18、MyBatis-Plus 和 H2 数据库，负责业务逻辑和数据持久化；前后端通过 JSON 格式的 REST 接口通信，前端统一使用相对路径 /api，避免部署后接口地址写死。系统架构如图 2 所示。"),
    ("image", os.path.join(WORK, "architecture.png"), 4.0, "图 2  系统架构图"),
    ("p", "前端构建完成后，Vite 生成的静态资源被复制到后端 src/main/resources/static 目录，最终打包进 health-light.jar。运行时只需要启动一个 Java 进程，8086 端口同时提供页面和接口，降低了部署复杂度。"),
    ("h2", "2. 后端设计与实现"),
    ("p0", "（1）登录认证与权限控制"),
    ("p", "后端使用 AuthController 提供 /api/auth/login、/api/auth/register 和 /api/auth/me 接口。用户登录时，UserService 根据用户名查询用户，将输入的密码进行 MD5 摘要后与数据库中的密码比对；比对成功后使用 JWT 生成包含用户 ID、用户名和角色的 token，并返回给前端。前端把 token 保存到 localStorage，之后每次请求通过请求头携带 token。后端 JWT 拦截器对受保护接口进行校验，并根据角色区分管理员和普通用户权限。"),
    ("p0", "（2）健康档案与 BMI"),
    ("p", "健康档案由 HealthController 和 UserHealthService 实现。用户保存性别、年龄、身高、体重、目标体重、活动量和饮食目标后，后端根据身高和体重计算 BMI，并将结果保存到 user_health 表。BMI 计算公式为体重（kg）除以身高（m）的平方。前端健康档案页面采用左右两栏布局，左栏填写性别、年龄、身高和体重，右栏填写目标体重、活动量和饮食目标，保存后页面下方展示 BMI 结果和健康区间。"),
    ("p0", "（3）智能推荐"),
    ("p", "推荐接口为 /api/health/recommend。后端首先查询所有上架菜品；如果用户没有健康档案，则返回前 6 个菜品作为综合推荐；如果有健康档案，则根据饮食目标进行筛选：减脂目标选择热量不高于 450 千卡、脂肪不高于 15 克且蛋白质不低于 15 克的菜品；增肌目标选择蛋白质不低于 25 克且热量不低于 300 千卡的菜品；维持目标选择热量在 200 到 500 千卡之间的菜品。筛选后按照蛋白质、膳食纤维、低脂肪和销量计算得分并排序，最多返回 6 个菜品。如果筛选结果少于 3 个，则补充热销菜品，保证推荐结果不为空。"),
    ("p0", "（4）菜品、订单、收藏与饮食记录"),
    ("p", "菜品接口包括前台列表、详情和管理端分页查询、新增、修改、删除、热销统计。订单接口包括创建订单、我的订单、订单详情、状态更新和管理端订单分页。创建订单时，后端根据订单明细计算总金额、生成唯一订单号，并保存订单主表和订单明细表；订单状态包括待支付、已支付、已完成和已取消。收藏接口提供添加、取消、列表、检查和数量统计；饮食记录接口提供添加、列表、删除和趋势统计，按日期汇总热量和三大营养素。"),
    ("p0", "（5）后台数据统计"),
    ("p", "后台数据大屏接口由 DashboardController 提供，包括总览数据、近 7 天营收趋势、用户健康目标分布和订单状态统计。统计结果以 JSON 返回，前端使用 ECharts 渲染折线图、饼图和柱状图，使管理员能够直观了解系统运营情况。"),
    ("h2", "3. 前端设计与实现"),
    ("p0", "（1）登录与页面布局"),
    ("p", "登录页提供用户名、密码输入框和测试账号提示，登录成功后根据角色跳转到管理员数据大屏或用户首页。系统使用 Vue Router 的全局前置守卫判断 token 和角色，未登录用户访问业务页面时自动跳转到登录页，普通用户访问后台页面时跳转到用户首页。管理员端和用户端分别使用 AdminLayout 和 UserLayout 布局，左侧为导航菜单，右侧为内容区域。"),
    ("p0", "（2）用户首页与健康档案"),
    ("p", "用户首页展示欢迎信息、健康概览、BMI、热销菜品和快捷入口；健康档案页面使用 Element Plus 表单组件完成数据录入，使用 el-row 和 el-col 将表单分为左右两栏，并在保存后展示 BMI 计算结果和健康区间提示。"),
    ("p0", "（3）智能推荐与轻食菜单"),
    ("p", "智能推荐页面调用推荐接口，以卡片形式展示推荐菜品及热量、蛋白质、脂肪、碳水化合物等信息。轻食菜单页面展示 50 道菜品，支持按分类筛选和关键词搜索；每个菜品卡片使用菜品图片作为背景，并将图片透明度设置为 50%，营养信息区域保持透明，文字使用深色并加浅色文字阴影，保证在图片背景上仍然清晰可读。用户可以在卡片上收藏菜品、加入购物车，购物车使用抽屉展示，提交订单时填写地址和备注。"),
    ("p0", "（4）订单、收藏与饮食记录"),
    ("p", "我的订单页面按状态展示订单列表和订单明细，支持取消、支付和完成操作；我的收藏页面展示收藏的菜品，支持取消收藏和加入购物车；饮食记录页面支持按日期添加早餐、午餐、晚餐和加餐，统计当日热量和营养成分，并使用 ECharts 展示近 7 天热量趋势。"),
    ("p0", "（5）管理端页面"),
    ("p", "管理员数据大屏使用 ECharts 展示核心指标和图表；菜品管理页面使用表格和分页组件展示菜品，支持条件查询、新增、编辑、删除和上下架；订单管理页面展示订单列表、订单明细和状态更新操作。"),
    ("h2", "4. 系统部署与运行"),
    ("p", "系统采用内置 H2 文件数据库，数据库文件位于 data/health_light.mv.db，首次启动时自动建表并导入演示数据；前端构建产物已打包进 health-light.jar。Windows 下双击 start.bat，macOS/Linux 下执行 start.sh，等待启动成功后访问 http://localhost:8086。系统默认提供管理员 admin/123456 和普通用户 user01/123456、user02/123456 三组测试账号。启动成功后命令行窗口会显示“Started HealthLightApplication”和“智能健康轻食管理系统启动成功”。"),
    ("placeholder", "图 3  系统启动成功窗口（可选）", "双击 start.bat，等待窗口出现“Started HealthLightApplication”后截图；如不截取可删除本段。"),
    ("h1", "系统功能测试"),
    ("h2", "1. 测试环境"),
    ("p", "操作系统：Windows 10/11 64 位；浏览器：Chrome/Edge；运行环境：项目自带 JRE 8；访问地址：http://localhost:8086；数据库：H2 文件数据库。"),
    ("h2", "2. 测试用例与结果"),
    ("p", "系统主要功能测试用例如表 9 所示。"),
    ("table", "表 9  系统功能测试用例", ["编号", "测试功能", "操作步骤", "预期结果", "结果"], test_rows, [0.5, 1.15, 2.35, 1.75, 0.55]),
    ("p", "除表 9 中的用例外，还对登录失败、重复收藏、空购物车提交订单、未登录访问业务页面等异常情况进行了测试。登录失败时页面提示“密码错误”；重复收藏时后端根据联合唯一约束避免重复数据；空购物车提交订单时按钮处于禁用状态；未登录访问 /user/home 时自动跳转到登录页。"),
    ("placeholder", "图 4  登录失败提示（可选）", "在登录页输入错误密码，截取页面上的“密码错误”提示；如不截取可删除本段。"),
    ("h2", "3. 测试结论"),
    ("p", "经过测试，系统主要功能运行正常，用户能够完成注册登录、健康档案维护、智能推荐、菜品浏览、收藏、加入购物车、提交订单、查看订单和记录饮食等操作；管理员能够完成数据大屏查看、菜品管理和订单管理。系统达到课程实践的要求。"),
]
# 截图占位：登录页、管理端、用户端
blocks_r8 += [
    ("h1", "系统主要界面展示"),
    ("p", "系统主要界面如下，截图时请保持浏览器窗口最大化，保证文字和图表清晰。"),
    ("placeholder", "图 5  系统登录页面", "打开 http://localhost:8086/login，截取完整登录页，保留测试账号提示。"),
    ("placeholder", "图 6  管理员数据大屏", "使用 admin/123456 登录，进入“数据大屏”，截取指标卡和图表。"),
    ("placeholder", "图 7  菜品管理列表", "管理员进入“菜品管理”，截取菜品列表和筛选条件。"),
    ("placeholder", "图 8  新增/编辑菜品", "在菜品管理页点击“新增”或“编辑”，截取弹出的表单窗口。"),
    ("placeholder", "图 9  订单管理", "管理员进入“订单管理”，截取订单列表和状态筛选。"),
    ("placeholder", "图 10  用户首页", "退出管理员，使用 user01/123456 登录，截取用户首页。"),
    ("placeholder", "图 11  健康档案", "用户进入“健康档案”，填写或确认数据后保存，截取左右两栏表单和 BMI 结果。"),
    ("placeholder", "图 12  智能推荐", "用户进入“智能推荐”，截取推荐菜品卡片。"),
    ("placeholder", "图 13  轻食菜单", "用户进入“轻食菜单”，截取带菜品图片背景的卡片列表。"),
    ("placeholder", "图 14  购物车与提交订单", "在轻食菜单点击“加入购物车”，打开右上角购物车抽屉，截取抽屉和提交订单区域。"),
    ("placeholder", "图 15  我的订单", "用户进入“我的订单”，截取订单列表和订单状态。"),
    ("placeholder", "图 16  我的收藏", "用户进入“我的收藏”，截取收藏的菜品列表。"),
    ("placeholder", "图 17  饮食记录", "用户进入“饮食记录”，添加一条记录后截取当日统计和趋势图。"),
]
render(doc, blocks_r8)

# ---------------- 第四段：实践体会 ----------------
blocks_r9 = [
    ("h1", "实践体会"),
    ("p", "通过本次课程实践，我完成了智能健康轻食管理系统的需求分析、数据库设计、后端接口开发、前端页面实现、功能测试和打包部署。系统从最初的“只能在本人电脑上运行”逐步改造成内置 H2 数据库、前端打包进 jar、双击脚本即可运行的可移植版本，这个过程让我对 Web 系统的整体结构有了更直观的认识。"),
    ("p", "在开发过程中，我遇到的主要问题包括：前后端接口地址不一致导致页面请求失败；浏览器缓存旧版 index.html 后加载不到新的 JS 分包；H2 数据库与 MySQL 在关键字、字段类型上的差异；替换 jar 时旧 Java 进程占用文件导致替换不生效等。针对这些问题，我通过统一使用相对路径 /api、给 index.html 增加禁止缓存响应头、为 H2 表名和字段加反引号、先结束 java.exe 再替换文件等方式逐一解决。这些排查过程让我认识到，除了编写功能代码，部署环境、缓存、进程和数据库兼容性同样重要。"),
    ("p", "在功能实现方面，我重点完成了健康档案与 BMI 计算、基于饮食目标的菜品推荐、菜品图片背景卡片、购物车与订单、收藏和饮食记录等功能。健康档案采用左右两栏布局，推荐算法根据减脂、维持、增肌三种目标设置不同的热量、脂肪和蛋白质条件，再结合蛋白质、膳食纤维和销量排序。菜品卡片使用 50% 透明度的菜品图片作为背景，并调整文字颜色和字号，使页面更美观、信息更清晰。"),
    ("p", "通过本次实践，我不仅巩固了 Spring Boot、MyBatis-Plus、Vue 3、Element Plus 和 ECharts 的使用方法，也提高了分析问题、查阅资料和独立解决问题的能力。今后我会继续学习权限管理、性能优化和前后端工程化方面的知识，进一步完善系统。"),
    ("p0", ""),
    ("p0", ""),
]
render(doc, blocks_r9)

# 签名右对齐
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
r = p.add_run("学生签名：")
style_run(r, size=10.5)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
r = p.add_run("年    月    日")
style_run(r, size=10.5)

doc.save(OUT)
print("saved", OUT, os.path.getsize(OUT))
