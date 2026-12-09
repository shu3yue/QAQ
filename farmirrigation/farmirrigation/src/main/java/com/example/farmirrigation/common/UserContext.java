package com.example.farmirrigation.common;

/**
 * 当前登录用户上下文（ThreadLocal）
 */
public class UserContext {

    private static final ThreadLocal<CurrentUser> HOLDER = new ThreadLocal<>();

    public static void set(CurrentUser user) {
        HOLDER.set(user);
    }

    public static CurrentUser get() {
        return HOLDER.get();
    }

    public static Long getId() {
        CurrentUser u = get();
        return u == null ? null : u.getId();
    }

    public static String getRole() {
        CurrentUser u = get();
        return u == null ? null : u.getRole();
    }

    /** 校验当前用户角色，不匹配则抛出异常（由全局异常处理器转为 403） */
    public static void requireRole(String... roles) {
        String current = getRole();
        if (current == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "未登录");
        }
        for (String r : roles) {
            if (r.equals(current)) return;
        }
        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN, "无权限，仅" + String.join("/", roles) + "可操作");
    }

    public static void clear() {
        HOLDER.remove();
    }

    /**
     * 简易当前用户对象
     */
    public static class CurrentUser {
        private Long id;
        private String username;
        private String realName;
        private String role;

        public CurrentUser() {}

        public CurrentUser(Long id, String username, String realName, String role) {
            this.id = id;
            this.username = username;
            this.realName = realName;
            this.role = role;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getRealName() { return realName; }
        public void setRealName(String realName) { this.realName = realName; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }
}
