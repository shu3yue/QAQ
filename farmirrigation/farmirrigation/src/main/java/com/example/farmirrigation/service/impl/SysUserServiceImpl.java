package com.example.farmirrigation.service.impl;

import cn.hutool.crypto.SecureUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.JwtUtil;
import com.example.farmirrigation.entity.SysUser;
import com.example.farmirrigation.mapper.SysUserMapper;
import com.example.farmirrigation.service.SysUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SysUserServiceImpl extends ServiceImpl<SysUserMapper, SysUser> implements SysUserService {

    private final JwtUtil jwtUtil;

    @Override
    public Map<String, Object> login(String username, String password) {
        SysUser user = this.getOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username));
        if (user == null) {
            throw new BizException("账号不存在");
        }
        // MD5 校验
        String md5 = SecureUtil.md5(password);
        if (!md5.equals(user.getPassword())) {
            throw new BizException("密码错误");
        }
        String token = jwtUtil.generate(user.getId(), user.getUsername(), user.getRole());
        Map<String, Object> info = new HashMap<>();
        info.put("id", user.getId());
        info.put("username", user.getUsername());
        info.put("realName", user.getRealName());
        info.put("role", user.getRole());
        info.put("token", token);
        return info;
    }
}
