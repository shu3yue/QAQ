package com.healthlight;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 智能健康轻食管理系统 - 启动类
 */
@SpringBootApplication
@MapperScan("com.healthlight.mapper")
public class HealthLightApplication {

    public static void main(String[] args) {
        SpringApplication.run(HealthLightApplication.class, args);
        System.out.println("========================================");
        System.out.println("  智能健康轻食管理系统启动成功!");
        System.out.println("  后端地址: http://localhost:8086/api");
        System.out.println("========================================");
    }
}
