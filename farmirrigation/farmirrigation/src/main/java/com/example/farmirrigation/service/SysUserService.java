package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.SysUser;

import java.util.Map;

public interface SysUserService extends IService<SysUser> {

    /**
     * 登录校验，返回 token + 用户信息
     */
    Map<String, Object> login(String username, String password);
}
