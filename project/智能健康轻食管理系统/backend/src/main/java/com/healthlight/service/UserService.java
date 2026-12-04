package com.healthlight.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.healthlight.dto.LoginDTO;
import com.healthlight.entity.User;
import java.util.Map;

public interface UserService extends IService<User> {

    /** 登录 */
    Map<String, Object> login(LoginDTO dto);

    /** 注册 */
    User register(LoginDTO dto);

    /** 根据用户名查询 */
    User getByUsername(String username);
}
