package com.healthlight.dto;

import lombok.Data;
import javax.validation.constraints.NotBlank;

/**
 * 登录/注册 DTO
 */
@Data
public class LoginDTO {

    @NotBlank(message = "用户名不能为空")
    private String username;

    @NotBlank(message = "密码不能为空")
    private String password;

    /** 注册时使用: USER / ADMIN */
    private String role;
}
