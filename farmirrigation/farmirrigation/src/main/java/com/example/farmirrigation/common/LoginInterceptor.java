package com.example.farmirrigation.common;

import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * 登录拦截器：校验 Authorization 头中的 token 并设置 UserContext
 */
@Component
@RequiredArgsConstructor
public class LoginInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse resp, Object handler) {
        String auth = req.getHeader("Authorization");
        // 兼容前端 "Bearer xxx" 写法
        if (auth != null && auth.startsWith("Bearer ")) {
            auth = auth.substring(7);
        }
        if (auth == null || auth.isBlank()) {
            throw new BizException(401, "未登录或登录已失效");
        }
        Claims claims = jwtUtil.parse(auth);
        if (claims == null) {
            throw new BizException(401, "登录已失效，请重新登录");
        }
        Long userId = Long.valueOf(claims.getSubject());
        String username = (String) claims.get("username");
        String role = (String) claims.get("role");
        UserContext.set(new UserContext.CurrentUser(userId, username, null, role));
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest req, HttpServletResponse resp, Object handler, Exception ex) {
        UserContext.clear();
    }
}
