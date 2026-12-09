-- =========================================================
-- 乡镇农田灌溉设备巡检管理系统 建表脚本 schema.sql
-- MySQL 8.0（与当前运行库结构完全一致，可直接用于全新部署）
-- =========================================================

DROP TABLE IF EXISTS ai_recognize_record;
DROP TABLE IF EXISTS fault_knowledge;
DROP TABLE IF EXISTS farming_calendar;
DROP TABLE IF EXISTS repair_record;
DROP TABLE IF EXISTS work_order;
DROP TABLE IF EXISTS inspect_record;
DROP TABLE IF EXISTS inspect_task;
DROP TABLE IF EXISTS notice;
DROP TABLE IF EXISTS device;
DROP TABLE IF EXISTS sys_user;

-- 1. 用户表
CREATE TABLE sys_user (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  username    VARCHAR(50)  NOT NULL COMMENT '账号',
  password    VARCHAR(100) NOT NULL COMMENT '密码（MD5）',
  real_name   VARCHAR(50)  COMMENT '真实姓名',
  phone       VARCHAR(20)  COMMENT '手机号',
  role        VARCHAR(20)  NOT NULL COMMENT '角色 INSPECTOR/OPS/ADMIN',
  create_time DATETIME     COMMENT '创建时间',
  deleted     INT          DEFAULT 0 COMMENT '逻辑删除 0未删 1已删',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_username (username)
);

-- 2. 设备档案表
CREATE TABLE device (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  device_code  VARCHAR(50)  NOT NULL COMMENT '设备编号',
  device_name  VARCHAR(100) NOT NULL COMMENT '设备名称',
  device_type  VARCHAR(50)  COMMENT '设备类型 水泵/阀门/管道/闸门/喷头',
  location     VARCHAR(200) COMMENT '安装位置',
  area         VARCHAR(100) DEFAULT '青山镇' COMMENT '所属片区',
  install_date DATE         COMMENT '安装日期',
  status       VARCHAR(20)  DEFAULT 'NORMAL' COMMENT '状态 NORMAL/FAULT',
  create_time  DATETIME     COMMENT '创建时间',
  deleted      INT          DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uk_device_code (device_code)
);

-- 3. 巡检任务表
CREATE TABLE inspect_task (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  task_name    VARCHAR(100) NOT NULL COMMENT '任务名称',
  device_id    BIGINT       NOT NULL COMMENT '设备ID',
  inspector_id BIGINT       COMMENT '巡检员ID',
  plan_date    DATE         COMMENT '计划日期',
  status       VARCHAR(20)  DEFAULT 'PENDING' COMMENT 'PENDING/DONE',
  remark       VARCHAR(500),
  create_time  DATETIME,
  deleted      INT          DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_task_device (device_id),
  KEY idx_task_inspector (inspector_id)
);

-- 4. 巡检记录表（打卡记录）
CREATE TABLE inspect_record (
  id               BIGINT       NOT NULL AUTO_INCREMENT,
  task_id          BIGINT       COMMENT '巡检任务ID（自由输入时为空）',
  device_id        BIGINT       COMMENT '设备ID（自由输入时为空）',
  inspector_id     BIGINT       NOT NULL COMMENT '巡检员ID',
  check_time       DATETIME     NOT NULL COMMENT '巡检时间',
  is_normal        INT          DEFAULT 1 COMMENT '1正常 0异常',
  photo_path       VARCHAR(500) COMMENT '现场照片（多张以逗号分隔）',
  remark           VARCHAR(500),
  create_time      DATETIME,
  deleted          INT          DEFAULT 0,
  task_name_text   VARCHAR(100) COMMENT '自由输入的任务名',
  device_name_text VARCHAR(100) COMMENT '自由输入的设备名',
  PRIMARY KEY (id),
  KEY idx_rec_task (task_id),
  KEY idx_rec_inspector (inspector_id)
);

-- 5. 故障报修工单表
CREATE TABLE work_order (
  id               BIGINT       NOT NULL AUTO_INCREMENT,
  order_code       VARCHAR(50)  NOT NULL COMMENT '工单号',
  device_id        BIGINT       COMMENT '设备ID（自由输入时为空）',
  reporter_id      BIGINT       NOT NULL COMMENT '报修人ID',
  fault_desc       VARCHAR(500) NOT NULL COMMENT '故障描述',
  status           VARCHAR(20)  DEFAULT 'PENDING_AUDIT' COMMENT 'PENDING_AUDIT/PENDING_REPAIR/REPAIRED/CLOSED',
  repairman_id     BIGINT       COMMENT '维修人ID',
  audit_remark     VARCHAR(500) COMMENT '结案备注',
  assign_remark    VARCHAR(500) COMMENT '派单备注',
  create_time      DATETIME,
  update_time      DATETIME,
  deleted          INT          DEFAULT 0,
  device_name_text VARCHAR(100) COMMENT '自由输入的设备名',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wo_code (order_code),
  KEY idx_wo_device (device_id),
  KEY idx_wo_status (status)
);

-- 6. 维修记录表
CREATE TABLE repair_record (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  order_id     BIGINT       NOT NULL COMMENT '工单ID',
  repairman_id BIGINT       NOT NULL COMMENT '维修人ID',
  material     VARCHAR(200) COMMENT '使用耗材',
  work_hours   DECIMAL(10,1) COMMENT '工时(小时)',
  repair_desc  VARCHAR(500) NOT NULL COMMENT '维修说明',
  finish_time  DATETIME     COMMENT '完成时间',
  create_time  DATETIME,
  deleted      INT          DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_repair_order (order_id)
);

-- 7. 公告表
CREATE TABLE notice (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  title        VARCHAR(200) NOT NULL COMMENT '公告标题',
  content      TEXT         COMMENT '公告内容',
  publisher_id BIGINT       COMMENT '发布人ID',
  create_time  DATETIME,
  deleted      INT          DEFAULT 0,
  PRIMARY KEY (id)
);

-- 8. AI 照片识别记录表
CREATE TABLE ai_recognize_record (
  id                BIGINT       NOT NULL AUTO_INCREMENT,
  inspect_record_id BIGINT       COMMENT '关联巡检记录ID',
  photo_path        VARCHAR(500) COMMENT '识别照片路径',
  fault_type        VARCHAR(100) COMMENT '识别出的故障类型',
  fault_desc        VARCHAR(500) COMMENT '故障描述',
  confidence        DECIMAL(5,2) COMMENT '置信度 0-1',
  recognize_time    DATETIME     COMMENT '识别时间',
  create_time       DATETIME,
  deleted           INT          DEFAULT 0,
  PRIMARY KEY (id)
);

-- 9. 故障知识库表
CREATE TABLE fault_knowledge (
  id             BIGINT       NOT NULL AUTO_INCREMENT,
  fault_type     VARCHAR(100) COMMENT '故障类型',
  fault_symptom  VARCHAR(500) COMMENT '故障现象',
  fault_cause    VARCHAR(500) COMMENT '可能原因',
  repair_plan    VARCHAR(500) COMMENT '维修方案',
  replace_parts  VARCHAR(300) COMMENT '需更换配件',
  device_type    VARCHAR(50)  COMMENT '适用设备类型',
  hit_count      INT          DEFAULT 0 COMMENT '命中次数',
  create_time    DATETIME,
  deleted        INT          DEFAULT 0,
  PRIMARY KEY (id)
);

-- 10. 农时日历表（农时联动维保提醒）
CREATE TABLE farming_calendar (
  id               BIGINT       NOT NULL AUTO_INCREMENT,
  crop_name        VARCHAR(100) COMMENT '作物名称',
  area             VARCHAR(100) COMMENT '片区',
  irrigation_cycle VARCHAR(100) COMMENT '灌溉周期说明',
  busy_start       DATE         COMMENT '农忙开始',
  busy_end         DATE         COMMENT '农忙结束',
  create_time      DATETIME,
  deleted          INT          DEFAULT 0,
  PRIMARY KEY (id)
);
