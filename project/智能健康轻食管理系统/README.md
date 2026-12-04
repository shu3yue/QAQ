# 智能健康轻食管理系统

Spring Boot + Vue 3 前后端分离项目，已改造为**免安装、可移植**版本：
内置 H2 数据库、前端页面已打包进后端 jar，**不需要安装 MySQL、Node.js 或 IDEA**，拷贝整个文件夹即可在其他电脑运行。

---

## 一、快速启动

### Windows

**首次运行前必须先解除锁定**（压缩包从网络下载后，Windows 会拦截里面的 java.exe 和 jar）：

1. 右键下载的 **zip 压缩包** → 属性 → 常规 → 勾选 **“解除锁定”** → 确定
2. 再右键 → **全部解压缩**（不要直接在压缩包预览窗口里双击）
3. 进入解压后的文件夹，双击 **`start.bat`**

如果已经解压了，在解压后的文件夹里打开 PowerShell 执行：

```powershell
Get-ChildItem -Recurse | Unblock-File
```

然后重新双击 `start.bat`。等待几秒后浏览器会自动打开 <http://localhost:8086>。
关闭命令行窗口即停止服务。

> 项目自带 `runtime/`（Windows 64 位 JRE 8），无需另外安装 Java。

### macOS / Linux

```bash
./start.sh
```

> 若系统未安装 Java，请先安装 JDK 8 及以上版本。

启动成功后访问：<http://localhost:8086>

---

## 二、测试账号

| 角色 | 账号 | 密码 | 登录后进入 |
|------|------|------|-----------|
| 管理员 | admin | admin123 | 数据大屏 |
| 普通用户 | user01 | admin123 | 用户首页 |
| 普通用户 | user02 | admin123 | 用户首页 |

---

## 三、目录结构

```
智能健康轻食管理系统/
├── start.bat                  Windows 一键启动
├── start.sh                   macOS / Linux 一键启动
├── health-light.jar           完整应用（后端 + 前端页面），双击脚本即运行
├── runtime/                   Windows 64 位 JRE 8（免安装 Java）
├── data/                      内置数据库文件（首次启动自动生成，删除后恢复初始数据）
├── backend/                   后端源码（Spring Boot + MyBatis-Plus）
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/healthlight/
│       └── resources/
│           ├── application.yml
│           ├── db/            建表与初始数据脚本（首次启动自动执行）
│           └── static/        已构建的前端页面
├── frontend/                  前端源码（Vue 3 + Element Plus + ECharts）
│   ├── src/
│   ├── dist/                  前端构建产物
│   └── server.cjs             前端开发用静态服务器（可选）
├── sql/                       原 MySQL 脚本（仅作参考，运行已不需要）
├── 文档/                      论文、开题报告、答辩 PPT 与逐字稿
└── README.md
```

---

## 四、可移植性改造说明

| 原问题 | 改造后 |
|--------|--------|
| 依赖本机 MySQL，换电脑要装库、导数据 | 改用内置 H2 文件数据库，首次启动自动建表并导入 50 种菜品等演示数据 |
| 前后端分两个进程，需要 Node.js | 前端构建产物打入后端 jar，单进程单端口同时提供页面和 `/api` 接口 |
| 依赖 IDEA 运行后端 | 提供已打包的 `health-light.jar`，双击脚本即可运行 |
| 依赖本机 Java 环境 | Windows 版自带 `runtime/` JRE 8 |
| 接口写死 `localhost` | 前端统一使用相对路径 `/api`，本机、局域网访问均无需改代码 |

技术栈：Spring Boot 2.7.18、MyBatis-Plus 3.5.3、H2 2.1.214、JWT、Vue 3、Element Plus、ECharts、Vite 6。
服务端口统一为 **8086**。

---

## 五、数据说明

- 数据库文件位于 `data/health_light.mv.db`，随文件夹拷贝可保留数据。
- 想恢复到初始演示数据：先停止服务，删除 `data/` 文件夹，再重新启动即可。
- 首次启动日志中出现“内置数据库初始化完成”表示数据导入成功。

---

## 六、二次开发（可选）

需要修改代码时：

```bash
# 后端（需要 JDK 8 + Maven）
cd backend
mvn spring-boot:run

# 前端（需要 Node.js 18+）
cd frontend
npm install
npm run dev
```

开发模式下前端运行在 <http://localhost:5173>，通过 Vite 代理访问 8086 后端。
修改完成后重新执行 `npm run build`，把 `frontend/dist` 的内容复制到
`backend/src/main/resources/static/`，再执行 `mvn package` 即可生成新的 jar。

---

## 七、常见问题

**1. 双击 start.bat 后窗口闪退**
确认 `runtime` 文件夹和 `health-light.jar` 在根目录且完整；如被杀毒软件拦截，请添加信任后重试。

**2. 浏览器提示无法访问**
等待 5~10 秒再刷新；若仍失败，查看命令行窗口中的报错信息。

**3. 8086 端口被占用**
关闭占用 8086 端口的程序（常见为已启动的旧实例），或在 `backend/src/main/resources/application.yml` 中修改 `server.port` 后重新打包。

**4. 想换一台电脑使用**
把整个文件夹压缩后拷贝到新电脑，解压后双击 `start.bat` 即可，无需安装任何环境。
