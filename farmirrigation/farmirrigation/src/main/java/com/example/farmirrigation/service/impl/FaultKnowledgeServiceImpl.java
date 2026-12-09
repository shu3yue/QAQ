package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.entity.FaultKnowledge;
import com.example.farmirrigation.mapper.FaultKnowledgeMapper;
import com.example.farmirrigation.service.FaultKnowledgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * 故障案例知识库推荐服务
 * 基于关键词模糊匹配 + 命中次数加权排序，模拟 RAG 检索效果。
 * 真实生产环境可对接向量数据库 + Embedding 模型；
 * 本毕设版本用 MySQL LIKE 实现，效果足够演示。
 */
@Service
@RequiredArgsConstructor
public class FaultKnowledgeServiceImpl
        extends ServiceImpl<FaultKnowledgeMapper, FaultKnowledge>
        implements FaultKnowledgeService {

    @Override
    public List<FaultKnowledge> searchBySymptom(String keyword) {
        List<FaultKnowledge> all = this.list(new LambdaQueryWrapper<FaultKnowledge>().eq(FaultKnowledge::getDeleted, 0));
        if (!StringUtils.hasText(keyword)) {
            return all;
        }
        // 把关键词拆成单字/词组，全匹配累加命中度
        String[] tokens = keyword.replaceAll("[\\s,，。、；;!?？！]+", ",").split(",");
        List<FaultKnowledge> scored = new ArrayList<>();
        for (FaultKnowledge k : all) {
            int score = 0;
            String hay = (k.getFaultSymptom() + " " + k.getFaultType() + " " + k.getFaultCause() + " " + k.getRepairPlan());
            for (String t : tokens) {
                if (hay.contains(t)) score += t.length();
            }
            if (score > 0) {
                // 命中次数越高越相关
                k.setHitCount((k.getHitCount() == null ? 0 : k.getHitCount()) + 1);
                baseMapper.updateById(k);
                scored.add(k);
            }
        }
        scored.sort((a, b) -> {
            int sa = hitScore(a, tokens);
            int sb = hitScore(b, tokens);
            if (sa != sb) return sb - sa;
            return (b.getHitCount() == null ? 0 : b.getHitCount()) - (a.getHitCount() == null ? 0 : a.getHitCount());
        });
        return scored;
    }

    private int hitScore(FaultKnowledge k, String[] tokens) {
        int s = 0;
        String hay = (k.getFaultSymptom() + " " + k.getFaultType());
        for (String t : tokens) {
            if (hay.contains(t)) s += t.length();
        }
        return s;
    }
}
