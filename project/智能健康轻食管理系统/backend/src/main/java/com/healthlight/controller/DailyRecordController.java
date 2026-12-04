package com.healthlight.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.healthlight.common.Result;
import com.healthlight.entity.DailyRecord;
import com.healthlight.entity.Dish;
import com.healthlight.mapper.DailyRecordMapper;
import com.healthlight.mapper.DishMapper;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

/**
 * 每日饮食记录 + 热量追踪
 */
@RestController
@RequestMapping("/record")
public class DailyRecordController {

    @Resource
    private DailyRecordMapper recordMapper;
    @Resource
    private DishMapper dishMapper;

    /** 添加一条饮食记录（选菜品） */
    @PostMapping("/add")
    public Result<String> add(@RequestBody Map<String, Object> body, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        Long dishId = Long.valueOf(body.get("dishId").toString());
        String mealType = (String) body.getOrDefault("mealType", "LUNCH");
        int quantity = Integer.parseInt(body.getOrDefault("quantity", 1).toString());
        String dateStr = (String) body.getOrDefault("recordDate", LocalDate.now().toString());

        Dish dish = dishMapper.selectById(dishId);
        if (dish == null) return Result.error("菜品不存在");

        DailyRecord r = new DailyRecord();
        r.setUserId(userId);
        r.setDishId(dishId);
        r.setDishName(dish.getName());
        r.setMealType(mealType);
        r.setQuantity(quantity);
        r.setCalories(dish.getCalories() * quantity);
        r.setProtein(dish.getProtein().multiply(BigDecimal.valueOf(quantity)));
        r.setFat(dish.getFat().multiply(BigDecimal.valueOf(quantity)));
        r.setCarbohydrate(dish.getCarbohydrate().multiply(BigDecimal.valueOf(quantity)));
        r.setRecordDate(LocalDate.parse(dateStr));
        recordMapper.insert(r);
        return Result.success("记录成功", null);
    }

    /** 按日期查记录（含分组统计） */
    @GetMapping("/list")
    public Result<Map<String, Object>> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        if (date == null) date = LocalDate.now();

        QueryWrapper<DailyRecord> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).eq("record_date", date).orderByAsc("meal_type", "create_time");
        List<DailyRecord> records = recordMapper.selectList(qw);

        // 按餐次分组
        Map<String, List<DailyRecord>> grouped = new LinkedHashMap<>();
        grouped.put("BREAKFAST", new ArrayList<>());
        grouped.put("LUNCH", new ArrayList<>());
        grouped.put("DINNER", new ArrayList<>());
        grouped.put("SNACK", new ArrayList<>());
        for (DailyRecord r : records) {
            grouped.getOrDefault(r.getMealType(), new ArrayList<>()).add(r);
        }

        // 汇总
        Map<String, Object> summary = new HashMap<>();
        int totalCal = records.stream().mapToInt(DailyRecord::getCalories).sum();
        double totalPro = records.stream().mapToDouble(r -> r.getProtein() != null ? r.getProtein().doubleValue() : 0).sum();
        double totalFat = records.stream().mapToDouble(r -> r.getFat() != null ? r.getFat().doubleValue() : 0).sum();
        double totalCarb = records.stream().mapToDouble(r -> r.getCarbohydrate() != null ? r.getCarbohydrate().doubleValue() : 0).sum();
        summary.put("totalCalories", totalCal);
        summary.put("totalProtein", Math.round(totalPro * 10) / 10.0);
        summary.put("totalFat", Math.round(totalFat * 10) / 10.0);
        summary.put("totalCarbohydrate", Math.round(totalCarb * 10) / 10.0);
        // 与 2000 kcal 推荐目标对比
        summary.put("targetCalories", 2000);
        summary.put("percent", Math.min(100, Math.round(totalCal * 100.0 / 2000)));

        Map<String, Object> result = new HashMap<>();
        result.put("date", date.toString());
        result.put("grouped", grouped);
        result.put("summary", summary);
        return Result.success("ok", result);
    }

    /** 删除一条记录 */
    @PostMapping("/delete")
    public Result<String> delete(@RequestBody Map<String, Long> body, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        Long id = body.get("id");
        QueryWrapper<DailyRecord> qw = new QueryWrapper<>();
        qw.eq("id", id).eq("user_id", userId);
        recordMapper.delete(qw);
        return Result.success("已删除", null);
    }

    /** 最近 N 天热量趋势（给首页图表用） */
    @GetMapping("/trend")
    public Result<List<Map<String, Object>>> trend(
            @RequestParam(defaultValue = "7") int days, HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(days - 1);

        QueryWrapper<DailyRecord> qw = new QueryWrapper<>();
        qw.eq("user_id", userId).between("record_date", start, end);
        List<DailyRecord> all = recordMapper.selectList(qw);

        // 按日期聚合
        Map<LocalDate, Integer> calMap = new LinkedHashMap<>();
        for (int i = 0; i < days; i++) calMap.put(start.plusDays(i), 0);
        for (DailyRecord r : all) {
            calMap.merge(r.getRecordDate(), r.getCalories(), Integer::sum);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        calMap.forEach((d, cal) -> {
            Map<String, Object> m = new HashMap<>();
            m.put("date", d.toString());
            m.put("calories", cal);
            result.add(m);
        });
        return Result.success("ok", result);
    }
}
