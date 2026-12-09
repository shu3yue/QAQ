package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.FaultKnowledge;

import java.util.List;

public interface FaultKnowledgeService extends IService<FaultKnowledge> {
    /** 根据故障描述关键词检索历史案例（模拟RAG语义检索） */
    List<FaultKnowledge> searchBySymptom(String keyword);
}
