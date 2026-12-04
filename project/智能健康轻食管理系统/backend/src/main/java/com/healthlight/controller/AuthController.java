package com.healthlight.controller;

import com.healthlight.common.Result;
import com.healthlight.dto.LoginDTO;
import com.healthlight.entity.User;
import com.healthlight.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;

/**
 * 认证控制器 - 登录/注册
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    /** 登录 */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Validated @RequestBody LoginDTO dto) {
        try {
            Map<String, Object> result = userService.login(dto);
            return Result.success("登录成功", result);
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /** 注册 */
    @PostMapping("/register")
    public Result<User> register(@Validated @RequestBody LoginDTO dto) {
        try {
            User user = userService.register(dto);
            user.setPassword(null); // 不返回密码
            return Result.success("注册成功", user);
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /** 获取当前用户信息 */
    @GetMapping("/me")
    public Result<User> me(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        User user = userService.getById(userId);
        if (user != null) {
            user.setPassword(null);
        }
        return Result.success(user);
    }
}
