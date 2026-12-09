package com.example.farmirrigation.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 首次启动自动初始化数据库：
 * 1) 若 farm_irrigation 库不存在 → 自动创建；
 * 2) 若 sys_user 表不存在 → 自动执行 schema.sql 建表 + data.sql 导入初始数据。
 * 已存在则跳过，不会覆盖用户数据。这样无需手动运行「初始化数据库.bat」。
 * 若 MySQL 未启动导致初始化失败，仅记录日志，不阻断应用启动，
 * 登录时会由 GlobalExceptionHandler 给出清晰提示。
 */
@Slf4j
@Component
public class DataInitializer implements ApplicationRunner {

    private static final Pattern DB_NAME_PATTERN = Pattern.compile("jdbc:mysql://[^/]+/([^?]+)");

    private final DataSource dataSource;

    @Value("${spring.datasource.url}")
    private String url;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    public DataInitializer(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            ensureDatabaseExists();
            if (tableExists()) {
                log.info("数据库 farm_irrigation 已初始化，跳过自动建表。");
                return;
            }
            log.warn("未检测到 sys_user 表，开始自动导入 schema.sql + data.sql ...");
            try (Connection conn = dataSource.getConnection()) {
                ResourceDatabasePopulator populator = new ResourceDatabasePopulator();
                populator.setSqlScriptEncoding("UTF-8");
                populator.setContinueOnError(false);
                populator.addScript(new ClassPathResource("schema.sql"));
                populator.addScript(new ClassPathResource("data.sql"));
                populator.populate(conn);
            }
            log.info("========================================");
            log.info("  数据库自动初始化完成（建表 + 初始数据）");
            log.info("========================================");
        } catch (Exception e) {
            // 不阻断启动，登录时会给出清晰错误
            log.error("自动初始化数据库失败：{}。请确认 MySQL 已启动（端口 3307，root/123456），或手动运行「初始化数据库.bat」",
                    e.getMessage());
        }
    }

    /** 连接到 MySQL 服务端（不指定库），确保 farm_irrigation 库存在 */
    private void ensureDatabaseExists() throws Exception {
        String dbName = dbName();
        String serverUrl = serverUrl();
        try (Connection conn = DriverManager.getConnection(serverUrl, username, password);
             Statement st = conn.createStatement()) {
            st.executeUpdate("CREATE DATABASE IF NOT EXISTS `" + dbName
                    + "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
        }
    }

    /** 检查 farm_irrigation 库中是否已存在 sys_user 表 */
    private boolean tableExists() throws Exception {
        String dbName = dbName();
        try (Connection conn = dataSource.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(
                     "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES "
                             + "WHERE TABLE_SCHEMA = '" + dbName + "' AND UPPER(TABLE_NAME) = 'SYS_USER'")) {
            return rs.next() && rs.getInt(1) > 0;
        }
    }

    /** 从 jdbc url 中解析数据库名，如 jdbc:mysql://localhost:3307/farm_irrigation?... → farm_irrigation */
    private String dbName() {
        Matcher m = DB_NAME_PATTERN.matcher(url);
        return m.find() ? m.group(1) : "farm_irrigation";
    }

    /** 生成不指定库的服务端连接 url，用于建库 */
    private String serverUrl() {
        return url.replaceFirst("jdbc:mysql://([^/]+)/[^?]*", "jdbc:mysql://$1/");
    }
}
