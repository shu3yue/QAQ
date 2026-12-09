package com.example.farmirrigation.controller;

import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * 文件上传/删除接口
 *  - 上传：图片存本地 upload 目录，返回 /upload/yyyyMMdd/uuid.ext
 *  - 删除：前端传相对路径 /upload/xxx/uuid.ext → 删磁盘文件
 */
@RestController
@RequestMapping("/api/file")
@RequiredArgsConstructor
public class FileController {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @PostMapping("/upload")
    public Result<Map<String, Object>> upload(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException("请选择要上传的文件");
        }
        String original = file.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf("."));
        }
        // 按日期分目录：upload/yyyyMMdd/uuid.ext
        String dayDir = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        File dir = new File(uploadDir + File.separator + dayDir);
        if (!dir.exists() && !dir.mkdirs()) {
            throw new BizException("创建上传目录失败：" + dir.getAbsolutePath());
        }
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
        File dest = new File(dir, fileName);
        try {
            file.transferTo(dest);
        } catch (IOException e) {
            throw new BizException("文件保存失败：" + e.getMessage());
        }
        // 返回可访问的相对路径（与 Spring Boot 静态资源映射 /upload/** 对齐）
        String relPath = "/upload/" + dayDir + "/" + fileName;
        Map<String, Object> data = new HashMap<>();
        data.put("path", relPath);
        data.put("url", relPath);
        data.put("fileName", original);
        return Result.ok(data, "上传成功");
    }

    /**
     * 删除文件 —— 前端传相对路径 /upload/20261110/uuid.jpg
     * 同时清理磁盘
     */
    @DeleteMapping("/delete")
    public Result<?> delete(@RequestParam("path") String relPath) {
        if (relPath == null || !relPath.startsWith("/upload/")) {
            throw new BizException("非法的文件路径");
        }
        // 去掉开头的 /upload/，剩下的就是相对 uploadDir 的子路径
        String sub = relPath.substring("/upload/".length()).replace("/", File.separator);
        File target = new File(uploadDir, sub);
        if (target.exists()) {
            target.delete();
            // 目录空了也清理
            File parent = target.getParentFile();
            if (parent != null && parent.exists() && parent.list() != null && parent.list().length == 0) {
                parent.delete();
            }
            return Result.ok("删除成功");
        }
        return Result.ok("文件不存在，跳过");
    }
}
