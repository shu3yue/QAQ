package com.example.farmirrigation.controller;

import cn.hutool.crypto.SecureUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.SysUser;
import com.example.farmirrigation.service.SysUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final SysUserService sysUserService;

    /**
     * 分页查询用户列表（仅 ADMIN）
     */
    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) String username,
                          @RequestParam(required = false) String role) {
        checkAdmin();
        LambdaQueryWrapper<SysUser> qw = new LambdaQueryWrapper<>();
        if (username != null && !username.isBlank()) {
            qw.like(SysUser::getUsername, username);
        }
        if (role != null && !role.isBlank()) {
            qw.eq(SysUser::getRole, role);
        }
        qw.orderByDesc(SysUser::getId);
        Page<SysUser> page = sysUserService.page(new Page<>(current, size), qw);
        // 清除密码返回
        page.getRecords().forEach(u -> u.setPassword(null));
        return Result.ok(page);
    }

    @GetMapping("/list")
    public Result<List<SysUser>> list() {
        checkAdmin();
        LambdaQueryWrapper<SysUser> qw = new LambdaQueryWrapper<>();
        qw.orderByAsc(SysUser::getId);
        List<SysUser> list = sysUserService.list(qw);
        list.forEach(u -> u.setPassword(null));
        return Result.ok(list);
    }

    /**
     * 下拉候选人（巡检员/维修员）—— 运维派单、任务分配时需要，不限定 ADMIN
     */
    @GetMapping("/selectable")
    public Result<List<SysUser>> selectable(@RequestParam(required = false) String role) {
        LambdaQueryWrapper<SysUser> qw = new LambdaQueryWrapper<SysUser>()
                .select(SysUser::getId, SysUser::getUsername, SysUser::getRealName, SysUser::getRole);
        if (role != null && !role.isBlank()) {
            qw.eq(SysUser::getRole, role);
        } else {
            qw.in(SysUser::getRole, "INSPECTOR", "OPS");
        }
        qw.orderByAsc(SysUser::getId);
        return Result.ok(sysUserService.list(qw));
    }

    /**
     * 新增（仅 ADMIN），密码 MD5
     */
    @PostMapping
    public Result<?> save(@RequestBody SysUser user) {
        checkAdmin();
        if (user.getUsername() == null || user.getUsername().isBlank()) {
            throw new BizException("账号不能为空");
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new BizException("密码不能为空");
        }
        user.setPassword(SecureUtil.md5(user.getPassword()));
        sysUserService.save(user);
        return Result.ok("新增成功");
    }

    /**
     * 修改：若 password 不为空才更新密码（仍做 MD5）
     */
    @PutMapping
    public Result<?> update(@RequestBody SysUser user) {
        checkAdmin();
        if (user.getId() == null) {
            throw new BizException("缺少用户ID");
        }
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            user.setPassword(SecureUtil.md5(user.getPassword()));
        } else {
            user.setPassword(null); // 不更新密码
        }
        sysUserService.updateById(user);
        return Result.ok("修改成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        checkAdmin();
        sysUserService.removeById(id);
        return Result.ok("删除成功");
    }

    /**
     * 当前登录用户信息
     */
    @GetMapping("/me")
    public Result<SysUser> me() {
        Long id = UserContext.getId();
        SysUser user = sysUserService.getById(id);
        if (user != null) {
            user.setPassword(null);
        }
        return Result.ok(user);
    }

    private void checkAdmin() {
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new BizException(403, "无权限，仅管理员可操作");
        }
    }
}
