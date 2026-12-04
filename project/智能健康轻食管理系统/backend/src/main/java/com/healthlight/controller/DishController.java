package com.healthlight.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.healthlight.common.Result;
import com.healthlight.entity.Dish;
import com.healthlight.service.DishService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 菜品管理
 */
@RestController
@RequestMapping("/dish")
public class DishController {

    @Autowired
    private DishService dishService;

    /** 管理端 - 分页查询菜品 */
    @GetMapping("/admin/page")
    public Result<Page<Dish>> adminPage(@RequestParam(defaultValue = "1") int page,
                                         @RequestParam(defaultValue = "10") int size,
                                         @RequestParam(required = false) String keyword,
                                         @RequestParam(required = false) String category) {
        Page<Dish> result = dishService.pageList(page, size, keyword, category);
        return Result.success(result);
    }

    /** 用户端 - 上架菜品列表 */
    @GetMapping("/list")
    public Result<List<Dish>> listOnSale() {
        List<Dish> list = dishService.listOnSale();
        return Result.success(list);
    }

    /** 菜品详情 */
    @GetMapping("/detail/{id}")
    public Result<Dish> detail(@PathVariable Long id) {
        Dish dish = dishService.getById(id);
        return Result.success(dish);
    }

    /** 管理端 - 新增菜品 */
    @PostMapping("/admin")
    public Result<Dish> add(@RequestBody Dish dish) {
        dish.setSaleCount(0);
        if (dish.getStatus() == null) dish.setStatus(1);
        dishService.save(dish);
        return Result.success("新增成功", dish);
    }

    /** 管理端 - 更新菜品 */
    @PutMapping("/admin")
    public Result<Dish> update(@RequestBody Dish dish) {
        dishService.updateById(dish);
        return Result.success("更新成功", dish);
    }

    /** 管理端 - 删除菜品 */
    @DeleteMapping("/admin/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        dishService.removeById(id);
        return Result.success("删除成功", null);
    }

    /** 管理端 - 菜品销量排行 */
    @GetMapping("/admin/top-sale")
    public Result<List<Map<String, Object>>> topSale(@RequestParam(defaultValue = "10") int limit) {
        return Result.success(dishService.topSale(limit));
    }
}
