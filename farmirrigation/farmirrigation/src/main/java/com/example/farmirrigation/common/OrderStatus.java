package com.example.farmirrigation.common;

/**
 * 工单状态枚举 + 状态机流转校验
 */
public enum OrderStatus {

    PENDING_AUDIT,    // 待审核
    PENDING_REPAIR,   // 待维修
    REPAIRED,         // 已维修
    CLOSED;           // 已结案

    /**
     * 是否可由「待审核」推进至「待维修」（运维派单）
     */
    public static boolean canAssign(String from) {
        return PENDING_AUDIT.name().equals(from);
    }

    /**
     * 是否可由「待维修」推进至「已维修」（维修人员提交维修）
     */
    public static boolean canRepair(String from) {
        return PENDING_REPAIR.name().equals(from);
    }

    /**
     * 是否可由「已维修」推进至「已结案」（运维确认结案）
     */
    public static boolean canClose(String from) {
        return REPAIRED.name().equals(from);
    }
}
