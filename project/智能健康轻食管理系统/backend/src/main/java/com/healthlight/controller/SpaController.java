package com.healthlight.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * 前端单页应用路由回退：
 * Vue Router 使用 history 模式，刷新 /user/home 等地址时统一返回 index.html。
 */
@Controller
public class SpaController {

    @GetMapping({"/", "/login", "/register", "/user", "/user/**", "/admin", "/admin/**"})
    public String index() {
        return "forward:/index.html";
    }
}
