package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.entity.Device;
import com.example.farmirrigation.mapper.DeviceMapper;
import com.example.farmirrigation.service.DeviceService;
import org.springframework.stereotype.Service;

@Service
public class DeviceServiceImpl extends ServiceImpl<DeviceMapper, Device> implements DeviceService {
}
