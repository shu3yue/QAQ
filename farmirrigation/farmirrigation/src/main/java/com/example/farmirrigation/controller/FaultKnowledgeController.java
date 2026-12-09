package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.FaultKnowledge;
import com.example.farmirrigation.service.FaultKnowledgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 故障案例知识库推荐
 * 上报故障时调用 /api/knowledge/search?keyword=渗漏 自动推送历史维修方案
 */
@RestController
@RequestMapping("/api/knowledge")
@RequiredArgsConstructor
public class FaultKnowledgeController {

    private final FaultKnowledgeService service;

    @GetMapping("/list")
    public Result<List<FaultKnowledge>> list() {
        return Result.ok(service.list(new LambdaQueryWrapper<FaultKnowledge>().eq(FaultKnowledge::getDeleted, 0)), "查询成功");
    }

    @GetMapping("/search")
    public Result<List<FaultKnowledge>> search(@RequestParam(required = false) String keyword) {
        List<FaultKnowledge> list = service.searchBySymptom(keyword);
        return Result.ok(list, "检索成功，共命中 " + list.size() + " 条案例");
    }

    @PostMapping
    public Result<FaultKnowledge> save(@RequestBody FaultKnowledge entity) {
        UserContext.requireRole("ADMIN", "OPS");
        service.save(entity);
        return Result.ok(entity, "保存成功");
    }

    @PutMapping
    public Result<FaultKnowledge> update(@RequestBody FaultKnowledge entity) {
        UserContext.requireRole("ADMIN");
        service.updateById(entity);
        return Result.ok(entity, "更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<Void> del(@PathVariable Long id) {
        UserContext.requireRole("ADMIN");
        service.removeById(id);
        return Result.ok(null, "删除成功");
    }
}
