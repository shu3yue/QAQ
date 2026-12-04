-- =============================================
-- 智能健康轻食管理系统 - 数据库初始化脚本
-- MySQL 8.0+
-- =============================================

CREATE DATABASE IF NOT EXISTS health_light DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE health_light;

-- -----------------------------------------------------------
-- 1. 用户表（支持普通用户与管理员）
-- -----------------------------------------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username`    VARCHAR(50)  NOT NULL COMMENT '用户名',
    `password`    VARCHAR(100) NOT NULL COMMENT '密码(MD5)',
    `role`        VARCHAR(20)  NOT NULL DEFAULT 'USER' COMMENT '角色: USER/ADMIN',
    `nickname`    VARCHAR(50)           DEFAULT NULL COMMENT '昵称',
    `phone`       VARCHAR(20)           DEFAULT NULL COMMENT '手机号',
    `email`       VARCHAR(100)          DEFAULT NULL COMMENT '邮箱',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -----------------------------------------------------------
-- 2. 用户健康档案
-- -----------------------------------------------------------
DROP TABLE IF EXISTS `user_health`;
CREATE TABLE `user_health` (
    `id`            BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`       BIGINT        NOT NULL COMMENT '用户ID',
    `gender`        VARCHAR(10)   DEFAULT NULL COMMENT '性别',
    `age`           INT           DEFAULT NULL COMMENT '年龄',
    `height`        DECIMAL(5,2)  DEFAULT NULL COMMENT '身高(cm)',
    `weight`        DECIMAL(5,2)  DEFAULT NULL COMMENT '体重(kg)',
    `target_weight` DECIMAL(5,2)  DEFAULT NULL COMMENT '目标体重(kg)',
    `activity_level` VARCHAR(20)  DEFAULT 'MODERATE' COMMENT '活动量: LOW/MODERATE/HIGH',
    `diet_goal`     VARCHAR(30)   DEFAULT 'KEEP' COMMENT '饮食目标: LOSE_WEIGHT/KEEP/GAIN_MUSCLE',
    `bmi`           DECIMAL(5,2)  DEFAULT NULL COMMENT 'BMI(自动计算)',
    `create_time`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户健康档案';

-- -----------------------------------------------------------
-- 3. 菜品/轻食商品表
-- -----------------------------------------------------------
DROP TABLE IF EXISTS `dish`;
CREATE TABLE `dish` (
    `id`           BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`         VARCHAR(100)  NOT NULL COMMENT '菜品名称',
    `category`     VARCHAR(50)   DEFAULT '主食' COMMENT '分类: 主食/沙拉/汤品/饮品/小食',
    `description`  TEXT          DEFAULT NULL COMMENT '描述',
    `image`        VARCHAR(255)  DEFAULT NULL COMMENT '图片URL',
    `price`        DECIMAL(8,2)  NOT NULL DEFAULT 0 COMMENT '价格(元)',
    `calories`     INT           DEFAULT 0 COMMENT '热量(kcal)',
    `protein`      DECIMAL(6,2)  DEFAULT 0 COMMENT '蛋白质(g)',
    `fat`          DECIMAL(6,2)  DEFAULT 0 COMMENT '脂肪(g)',
    `carbohydrate` DECIMAL(6,2)  DEFAULT 0 COMMENT '碳水化合物(g)',
    `fiber`        DECIMAL(6,2)  DEFAULT 0 COMMENT '膳食纤维(g)',
    `sale_count`   INT           DEFAULT 0 COMMENT '销量',
    `status`       TINYINT       DEFAULT 1 COMMENT '状态: 1上架 0下架',
    `create_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜品/轻食商品表';

-- -----------------------------------------------------------
-- 4. 订单表
-- -----------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
    `id`           BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_no`     VARCHAR(32)   NOT NULL COMMENT '订单编号',
    `user_id`      BIGINT        NOT NULL COMMENT '下单用户ID',
    `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '订单总金额',
    `status`       VARCHAR(20)   NOT NULL DEFAULT 'PENDING' COMMENT '状态: PENDING/PAID/PREPARING/DELIVERED/COMPLETED/CANCELLED',
    `address`      VARCHAR(255)  DEFAULT NULL COMMENT '配送地址',
    `remark`       VARCHAR(500)  DEFAULT NULL COMMENT '备注',
    `pay_time`     DATETIME      DEFAULT NULL COMMENT '支付时间',
    `complete_time` DATETIME     DEFAULT NULL COMMENT '完成时间',
    `create_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- -----------------------------------------------------------
-- 5. 订单明细表
-- -----------------------------------------------------------
DROP TABLE IF EXISTS `order_item`;
CREATE TABLE `order_item` (
    `id`         BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_id`   BIGINT        NOT NULL COMMENT '订单ID',
    `dish_id`    BIGINT        NOT NULL COMMENT '菜品ID',
    `dish_name`  VARCHAR(100)  NOT NULL COMMENT '菜品名称(快照)',
    `price`      DECIMAL(8,2)  NOT NULL COMMENT '下单时价格',
    `quantity`   INT           NOT NULL DEFAULT 1 COMMENT '数量',
    PRIMARY KEY (`id`),
    KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';

-- =============================================
-- 初始化示例数据
-- =============================================

-- 管理员账号 (密码 admin123 的 MD5: 0192023a7bbd73250516f069df18b500)
INSERT INTO `user` (`username`, `password`, `role`, `nickname`) VALUES
('admin', '0192023a7bbd73250516f069df18b500', 'ADMIN', '系统管理员'),
('user01', '0192023a7bbd73250516f069df18b500', 'USER', '小明'),
('user02', '0192023a7bbd73250516f069df18b500', 'USER', '小红');

-- 用户健康档案
INSERT INTO `user_health` (`user_id`, `gender`, `age`, `height`, `weight`, `target_weight`, `activity_level`, `diet_goal`, `bmi`) VALUES
(2, '男', 25, 175.00, 72.00, 68.00, 'MODERATE', 'LOSE_WEIGHT', 23.51),
(3, '女', 23, 162.00, 58.00, 55.00, 'LOW', 'KEEP', 22.14);

-- 菜品数据
INSERT INTO `dish` (`name`, `category`, `description`, `price`, `calories`, `protein`, `fat`, `carbohydrate`, `fiber`, `sale_count`) VALUES
('鸡胸肉藜麦沙拉', '沙拉', '精选鸡胸肉搭配藜麦、牛油果、圣女果，高蛋白低脂', 38.00, 320, 35.00, 8.00, 28.00, 6.00, 156),
('三文鱼时蔬碗', '主食', '烤三文鱼配芦笋、西兰花、糙米饭', 48.00, 450, 40.00, 15.00, 35.00, 5.00, 98),
('低卡牛肉卷饼', '主食', '黑麦饼皮包裹牛肉片、生菜、番茄，低脂美味', 32.00, 380, 28.00, 12.00, 42.00, 7.00, 210),
('牛油果鸡蛋三明治', '主食', '全麦面包配牛油果、水煮蛋、菠菜', 28.00, 290, 18.00, 14.00, 30.00, 5.00, 178),
('希腊酸奶碗', '沙拉', '无糖希腊酸奶搭配蓝莓、坚果、蜂蜜', 25.00, 220, 15.00, 8.00, 28.00, 4.00, 145),
('番茄蛋花汤', '汤品', '清淡番茄蛋花汤，热量低饱腹', 12.00, 80, 5.00, 3.00, 10.00, 2.00, 89),
('南瓜小米粥', '汤品', '养胃南瓜小米粥', 15.00, 120, 4.00, 2.00, 22.00, 3.00, 67),
('鲜榨橙汁', '饮品', '100%鲜榨无添加', 18.00, 110, 2.00, 0.50, 25.00, 4.00, 132),
('黑咖啡', '饮品', '美式黑咖啡，零热量', 15.00, 5, 0.30, 0.00, 1.00, 0.00, 189),
('蔬菜蛋白棒', '小食', '高蛋白蔬菜能量棒，运动前后补充', 16.00, 180, 12.00, 5.00, 20.00, 3.00, 76);

-- 模拟订单数据
INSERT INTO `orders` (`order_no`, `user_id`, `total_amount`, `status`, `create_time`) VALUES
('OL20261101001', 2, 86.00, 'COMPLETED', '2026-11-01 10:23:00'),
('OL20261101002', 3, 53.00, 'COMPLETED', '2026-11-01 12:15:00'),
('OL20261102001', 2, 66.00, 'COMPLETED', '2026-11-02 09:40:00'),
('OL20261103001', 2, 114.00, 'DELIVERED', '2026-11-03 11:00:00'),
('OL20261103002', 3, 43.00, 'PREPARING', '2026-11-03 11:30:00'),
('OL20261104001', 2, 38.00, 'PAID', '2026-11-04 08:20:00'),
('OL20261104002', 3, 73.00, 'COMPLETED', '2026-11-04 13:45:00'),
('OL20261105001', 2, 48.00, 'PENDING', '2026-11-05 10:10:00'),
('OL20261105002', 3, 32.00, 'PENDING', '2026-11-05 10:30:00');

INSERT INTO `order_item` (`order_id`, `dish_id`, `dish_name`, `price`, `quantity`) VALUES
(1, 1, '鸡胸肉藜麦沙拉', 38.00, 1), (1, 2, '三文鱼时蔬碗', 48.00, 1),
(2, 5, '希腊酸奶碗', 25.00, 1), (2, 8, '鲜榨橙汁', 18.00, 1), (2, 10, '蔬菜蛋白棒', 16.00, 1),
(3, 3, '低卡牛肉卷饼', 32.00, 1), (3, 4, '牛油果鸡蛋三明治', 28.00, 1), (3, 9, '黑咖啡', 15.00, 1),
(4, 1, '鸡胸肉藜麦沙拉', 38.00, 2), (4, 6, '番茄蛋花汤', 12.00, 1), (4, 8, '鲜榨橙汁', 18.00, 1),
(5, 5, '希腊酸奶碗', 25.00, 1), (5, 10, '蔬菜蛋白棒', 16.00, 1),
(6, 1, '鸡胸肉藜麦沙拉', 38.00, 1),
(7, 4, '牛油果鸡蛋三明治', 28.00, 1), (7, 9, '黑咖啡', 15.00, 1), (7, 5, '希腊酸奶碗', 25.00, 1),
(8, 2, '三文鱼时蔬碗', 48.00, 1),
(9, 3, '低卡牛肉卷饼', 32.00, 1);

-- 执行提示
SELECT '数据库初始化完成！' AS message;
SELECT COUNT(*) AS user_count FROM user;
SELECT COUNT(*) AS dish_count FROM dish;
SELECT COUNT(*) AS order_count FROM orders;
