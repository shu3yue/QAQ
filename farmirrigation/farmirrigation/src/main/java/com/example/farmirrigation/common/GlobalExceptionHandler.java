package com.example.farmirrigation.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常捕获
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BizException.class)
    public Result<?> handleBiz(BizException e) {
        log.warn("业务异常: {}", e.getMessage());
        return Result.fail(e.getCode(), e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public Result<?> handleOther(Exception e) {
        log.error("系统异常", e);
        return Result.fail(500, "系统异常：" + resolveMessage(e));
    }

    /**
     * 解析对用户友好的错误信息。
     * 很多异常（如 MyBatisSystemException）顶层 message 为 null，
     * 直接拼接会得到“系统异常：null”，这里改为取最底层根因的 message，
     * 并对常见的数据库故障给出可操作的提示。
     */
    private String resolveMessage(Throwable e) {
        Throwable root = e;
        while (root.getCause() != null && root.getCause() != root) {
            root = root.getCause();
        }
        String rootMsg = root.getMessage();
        String rootCls = root.getClass().getName();

        // 1) 连不上数据库
        if (rootCls.contains("ConnectException")
                || rootCls.contains("CommunicationsException")
                || rootCls.contains("CannotGetJdbcConnectionException")
                || rootCls.contains("SQLTransientConnectionException")
                || (rootMsg != null && rootMsg.contains("Communications link failure"))) {
            return "无法连接数据库，请确认 MySQL 已启动（端口 3307）且账号密码正确（root / 123456）"
                    + "。底层错误：" + (rootMsg != null ? rootMsg : root.getClass().getSimpleName());
        }

        // 2) 表 / 库不存在
        if (rootCls.contains("BadSqlGrammar")
                || (rootMsg != null && (rootMsg.contains("doesn't exist") || rootMsg.contains("Unknown database")))) {
            return "数据库或表不存在，请先运行「初始化数据库.bat」导入 farm_irrigation 库表结构与初始数据"
                    + "（或重启应用，程序会自动建表）。底层错误：" + rootMsg;
        }

        // 3) 其他：优先根因 message，再退回异常类名，绝不再返回 null
        if (rootMsg != null && !rootMsg.isBlank()) {
            return rootMsg;
        }
        return e.getClass().getSimpleName();
    }
}
