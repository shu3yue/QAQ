package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.entity.InspectRecord;
import com.example.farmirrigation.mapper.InspectRecordMapper;
import com.example.farmirrigation.service.InspectRecordService;
import org.springframework.stereotype.Service;

@Service
public class InspectRecordServiceImpl extends ServiceImpl<InspectRecordMapper, InspectRecord> implements InspectRecordService {
}
