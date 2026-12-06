package com.healthlight.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * 首次启动时初始化内置数据库（建表 + 初始数据）。
 * 数据保存在 data/health_light.mv.db，后续启动不会重复导入，也不会覆盖用户数据。
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private final DataSource dataSource;

    public DataInitializer(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (Connection connection = dataSource.getConnection()) {
            if (tableExists(connection)) {
                migrateDefaultPasswords(connection);
                return;
            }
            ResourceDatabasePopulator populator = new ResourceDatabasePopulator();
            populator.setSqlScriptEncoding("UTF-8");
            populator.addScript(new ClassPathResource("db/schema.sql"));
            populator.addScript(new ClassPathResource("db/data.sql"));
            populator.populate(connection);
            System.out.println("========================================");
            System.out.println("  内置数据库初始化完成（首次启动）");
            System.out.println("========================================");
        }
    }

    /**
     * 兼容旧数据：若默认账号仍在使用旧密码 admin123，则统一升级为 123456。
     * 已自行修改过密码的账号不会被覆盖。
     */
    private void migrateDefaultPasswords(Connection connection) throws Exception {
        String oldHash = "0192023a7bbd73250516f069df18b500"; // admin123
        String newHash = "e10adc3949ba59abbe56e057f20f883e"; // 123456
        try (PreparedStatement ps = connection.prepareStatement(
                "UPDATE `user` SET `password` = ? WHERE `username` IN ('admin', 'user01', 'user02') AND `password` = ?")) {
            ps.setString(1, newHash);
            ps.setString(2, oldHash);
            ps.executeUpdate();
        }
    }

    private boolean tableExists(Connection connection) throws Exception {
        try (Statement statement = connection.createStatement();
             ResultSet rs = statement.executeQuery(
                     "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE UPPER(TABLE_NAME) = 'USER'")) {
            return rs.next() && rs.getInt(1) > 0;
        }
    }
}
