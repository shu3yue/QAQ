package com.healthlight.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.healthlight.entity.Dish;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface DishMapper extends BaseMapper<Dish> {

    /** 菜品销量排名 */
    @Select("SELECT id, name, sale_count FROM dish ORDER BY sale_count DESC LIMIT #{limit}")
    List<Map<String, Object>> selectTopSale(Integer limit);
}
