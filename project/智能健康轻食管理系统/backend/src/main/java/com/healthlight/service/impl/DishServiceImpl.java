package com.healthlight.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.healthlight.entity.Dish;
import com.healthlight.mapper.DishMapper;
import com.healthlight.service.DishService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;

@Service
public class DishServiceImpl extends ServiceImpl<DishMapper, Dish> implements DishService {

    @Override
    public Page<Dish> pageList(int page, int size, String keyword, String category) {
        Page<Dish> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Dish> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(keyword)) {
            wrapper.like(Dish::getName, keyword);
        }
        if (StringUtils.hasText(category)) {
            wrapper.eq(Dish::getCategory, category);
        }
        wrapper.orderByDesc(Dish::getSaleCount);

        return this.page(pageParam, wrapper);
    }

    @Override
    public List<Dish> listOnSale() {
        LambdaQueryWrapper<Dish> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Dish::getStatus, 1);
        wrapper.orderByDesc(Dish::getSaleCount);
        return this.list(wrapper);
    }

    @Override
    public List<Map<String, Object>> topSale(int limit) {
        return baseMapper.selectTopSale(limit);
    }
}
