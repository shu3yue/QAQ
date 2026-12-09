package com.example.farmirrigation.common;

/**
 * 业务异常
 */
public class BizException extends RuntimeException {
    private int code = 500;

    public BizException(String msg) {
        super(msg);
    }

    public BizException(int code, String msg) {
        super(msg);
        this.code = code;
    }

    public int getCode() {
        return code;
    }
}
