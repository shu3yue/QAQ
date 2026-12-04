package com.healthlight.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.healthlight.common.Result;
import com.healthlight.entity.Dish;
import com.healthlight.entity.UserFavorite;
import com.healthlight.mapper.DishMapper;
import com.healthlight.mapper.UserFavoriteMapper;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 用户收藏菜品
 */
@RestController
@RequestMapping("/favorite")
public class FavoriteController {

    @Resource
    private UserFavoriteMapper favoriteMapper;
    @Resource
    private DishMapper dishMapper;

    /** 添加收藏 */
    @PostMapping("/add")
    public Result<String> add(@RequestBody Map<String, Long> body, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        Long dishId = body.get("dishId");
        if (dishId == null) return Result.error("dishId 不能为空");

        QueryWrapper<UserFavorite> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).eq("dish_id", dishId);
        if (favoriteMapper.selectOne(qw) != null) {
            return Result.error("已收藏过");
        }
        UserFavorite f = new UserFavorite();
        f.setUserId(userId);
        f.setDishId(dishId);
        favoriteMapper.insert(f);
        return Result.success("收藏成功", null);
    }

    /** 取消收藏 */
    @PostMapping("/remove")
    public Result<String> remove(@RequestBody Map<String, Long> body, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        Long dishId = body.get("dishId");
        QueryWrapper<UserFavorite> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).eq("dish_id", dishId);
        favoriteMapper.delete(qw);
        return Result.success("已取消收藏", null);
    }

    /** 收藏列表（返回菜品详情） */
    @GetMapping("/list")
    public Result<List<Dish>> list(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        QueryWrapper<UserFavorite> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).orderByDesc("create_time");
        List<UserFavorite> favs = favoriteMapper.selectList(qw);

        List<Dish> dishes = new ArrayList<>();
        for (UserFavorite fav : favs) {
            Dish d = dishMapper.selectById(fav.getDishId());
            if (d != null) dishes.add(d);
        }
        return Result.success("ok", dishes);
    }

    /** 检查是否已收藏某菜品 */
    @GetMapping("/check")
    public Result<Boolean> check(@RequestParam Long dishId, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        QueryWrapper<UserFavorite> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).eq("dish_id", dishId);
        return Result.success("ok", favoriteMapper.selectCount(qw) > 0);
    }

    /** 收藏数量 */
    @GetMapping("/count")
    public Result<Long> count(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        QueryWrapper<UserFavorite> qw = new QueryWrapper<>();
        qw.eq("user_id", userId);
        return Result.success("ok", favoriteMapper.selectCount(qw));
    }
}
