package com.healthlight.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.healthlight.entity.UserHealth;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserHealthMapper extends BaseMapper<UserHealth> {
}
