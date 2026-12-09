package com.example.farmirrigation;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.File;

@SpringBootApplication
@MapperScan("com.example.farmirrigation.mapper")
public class FarmirrigationApplication implements CommandLineRunner {

    @Value("${file.upload-dir}")
    private String uploadDir;

    public static void main(String[] args) {
        SpringApplication.run(FarmirrigationApplication.class, args);
    }

    @Override
    public void run(String... args) {
        File dir = new File(uploadDir);
        if (!dir.exists() && !dir.mkdirs()) {
            System.err.println("⚠️ 创建上传目录失败：" + dir.getAbsolutePath());
        } else {
            System.out.println("✅ 上传目录就绪：" + dir.getAbsolutePath());
        }
    }
}
