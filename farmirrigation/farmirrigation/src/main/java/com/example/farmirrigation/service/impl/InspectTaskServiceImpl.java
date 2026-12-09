package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.entity.InspectTask;
import com.example.farmirrigation.mapper.InspectTaskMapper;
import com.example.farmirrigation.service.InspectTaskService;
import org.springframework.stereotype.Service;

@Service
public class InspectTaskServiceImpl extends ServiceImpl<InspectTaskMapper, InspectTask> implements InspectTaskService {
}
