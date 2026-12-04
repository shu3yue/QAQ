-- =============================================
-- 智能健康轻食管理系统 - 内置数据库表结构（H2）
-- 首次启动自动执行
-- =============================================

DROP TABLE IF EXISTS `daily_record`;
DROP TABLE IF EXISTS `user_favorite`;
DROP TABLE IF EXISTS `order_item`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `dish`;
DROP TABLE IF EXISTS `user_health`;
DROP TABLE IF EXISTS `user`;

-- 用户表
CREATE TABLE `user` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT,
    `username`    VARCHAR(50)  NOT NULL,
    `password`    VARCHAR(100) NOT NULL,
    `role`        VARCHAR(20)  NOT NULL DEFAULT 'USER',
    `nickname`    VARCHAR(50)  DEFAULT NULL,
    `phone`       VARCHAR(20)  DEFAULT NULL,
    `email`       VARCHAR(100) DEFAULT NULL,
    `create_time` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uk_username` UNIQUE (`username`)
);

-- 用户健康档案
CREATE TABLE `user_health` (
    `id`             BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`        BIGINT       NOT NULL,
    `gender`         VARCHAR(10)  DEFAULT NULL,
    `age`            INT          DEFAULT NULL,
    `height`         DECIMAL(5,2) DEFAULT NULL,
    `weight`         DECIMAL(5,2) DEFAULT NULL,
    `target_weight`  DECIMAL(5,2) DEFAULT NULL,
    `activity_level` VARCHAR(20)  DEFAULT 'MODERATE',
    `diet_goal`      VARCHAR(30)  DEFAULT 'KEEP',
    `bmi`            DECIMAL(5,2) DEFAULT NULL,
    `create_time`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uk_user_id` UNIQUE (`user_id`)
);

-- 菜品表
CREATE TABLE `dish` (
    `id`           BIGINT       NOT NULL AUTO_INCREMENT,
    `name`         VARCHAR(100) NOT NULL,
    `category`     VARCHAR(50)  DEFAULT '主食',
    `description`  TEXT         DEFAULT NULL,
    `image`        VARCHAR(255) DEFAULT NULL,
    `price`        DECIMAL(8,2) NOT NULL DEFAULT 0,
    `calories`     INT          DEFAULT 0,
    `protein`      DECIMAL(6,2) DEFAULT 0,
    `fat`          DECIMAL(6,2) DEFAULT 0,
    `carbohydrate` DECIMAL(6,2) DEFAULT 0,
    `fiber`        DECIMAL(6,2) DEFAULT 0,
    `sale_count`   INT          DEFAULT 0,
    `status`       TINYINT      DEFAULT 1,
    `create_time`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

-- 订单表
CREATE TABLE `orders` (
    `id`            BIGINT        NOT NULL AUTO_INCREMENT,
    `order_no`      VARCHAR(32)   NOT NULL,
    `user_id`       BIGINT        NOT NULL,
    `total_amount`  DECIMAL(10,2) NOT NULL DEFAULT 0,
    `status`        VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
    `address`       VARCHAR(255)  DEFAULT NULL,
    `remark`        VARCHAR(500)  DEFAULT NULL,
    `pay_time`      TIMESTAMP     DEFAULT NULL,
    `complete_time` TIMESTAMP     DEFAULT NULL,
    `create_time`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `update_time`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uk_order_no` UNIQUE (`order_no`)
);
CREATE INDEX `idx_orders_user_id` ON `orders` (`user_id`);
CREATE INDEX `idx_orders_status` ON `orders` (`status`);

-- 订单明细表
CREATE TABLE `order_item` (
    `id`        BIGINT       NOT NULL AUTO_INCREMENT,
    `order_id`  BIGINT       NOT NULL,
    `dish_id`   BIGINT       NOT NULL,
    `dish_name` VARCHAR(100) NOT NULL,
    `price`     DECIMAL(8,2) NOT NULL,
    `quantity`  INT          NOT NULL DEFAULT 1,
    PRIMARY KEY (`id`)
);
CREATE INDEX `idx_order_item_order_id` ON `order_item` (`order_id`);

-- 用户收藏
CREATE TABLE `user_favorite` (
    `id`          BIGINT    NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT    NOT NULL,
    `dish_id`     BIGINT    NOT NULL,
    `create_time` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `uk_user_dish` UNIQUE (`user_id`, `dish_id`)
);
CREATE INDEX `idx_favorite_user_id` ON `user_favorite` (`user_id`);

-- 每日饮食记录
CREATE TABLE `daily_record` (
    `id`           BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`      BIGINT       NOT NULL,
    `dish_id`      BIGINT       NOT NULL,
    `dish_name`    VARCHAR(100) NOT NULL,
    `meal_type`    VARCHAR(20)  NOT NULL,
    `quantity`     INT          NOT NULL DEFAULT 1,
    `calories`     INT          DEFAULT 0,
    `protein`      DECIMAL(6,2) DEFAULT 0,
    `fat`          DECIMAL(6,2) DEFAULT 0,
    `carbohydrate` DECIMAL(6,2) DEFAULT 0,
    `record_date`  DATE         NOT NULL,
    `create_time`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);
CREATE INDEX `idx_record_user_date` ON `daily_record` (`user_id`, `record_date`);
