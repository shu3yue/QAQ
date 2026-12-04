package com.healthlight.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 用户实体
 */
@Data
@TableName("user")
public class User {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;

    private String password;

    /** 角色: USER / ADMIN */
    private String role;

    private String nickname;

    private String phone;

    private String email;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
