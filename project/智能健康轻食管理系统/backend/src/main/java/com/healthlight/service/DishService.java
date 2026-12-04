package com.healthlight.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.healthlight.entity.Dish;
import java.util.List;
import java.util.Map;

public interface DishService extends IService<Dish> {

    /** 分页查询（管理端） */
    Page<Dish> pageList(int page, int size, String keyword, String category);

    /** 上架菜品列表（用户端） */
    List<Dish> listOnSale();

    /** 菜品销量排行 */
    List<Map<String, Object>> topSale(int limit);
}
