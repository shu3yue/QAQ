package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.Notice;
import com.example.farmirrigation.service.NoticeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/notice")
@RequiredArgsConstructor
public class NoticeController {

    private final NoticeService noticeService;

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) String title) {
        LambdaQueryWrapper<Notice> qw = new LambdaQueryWrapper<>();
        if (title != null && !title.isBlank()) qw.like(Notice::getTitle, title);
        qw.orderByDesc(Notice::getId);
        return Result.ok(noticeService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<?> list() {
        return Result.ok(noticeService.list(new LambdaQueryWrapper<Notice>()
                .orderByDesc(Notice::getId)
                .last("LIMIT 10")));
    }

    @PostMapping
    public Result<?> save(@RequestBody Notice notice) {
        // 公告仅 ADMIN 可发布
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new BizException(403, "仅管理员可发布公告");
        }
        notice.setPublisherId(UserContext.getId());
        notice.setCreateTime(LocalDateTime.now());
        noticeService.save(notice);
        return Result.ok("公告发布成功");
    }

    @PutMapping
    public Result<?> update(@RequestBody Notice notice) {
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new BizException(403, "仅管理员可修改公告");
        }
        noticeService.updateById(notice);
        return Result.ok("修改成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new BizException(403, "仅管理员可删除公告");
        }
        noticeService.removeById(id);
        return Result.ok("删除成功");
    }
}
