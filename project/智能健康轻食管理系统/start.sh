#!/usr/bin/env bash
cd "$(dirname "$0")"

echo "=========================================="
echo "  智能健康轻食管理系统"
echo "=========================================="
echo

JAVA_EXE="runtime/bin/java"
if [ ! -x "$JAVA_EXE" ]; then
  if command -v java >/dev/null 2>&1; then
    JAVA_EXE="java"
  else
    echo "[错误] 未找到 Java 运行环境。"
    echo "请安装 JDK 8 及以上版本，或使用 Windows 版自带的 runtime 目录。"
    exit 1
  fi
fi

# 检查 Java 版本（本项目的 Spring Boot 2.7 需要 Java 8 ~ 21）
JAVA_VERSION_LINE="$("$JAVA_EXE" -version 2>&1 | head -n 1)"
JAVA_MAJOR="$(printf '%s' "$JAVA_VERSION_LINE" | sed -E 's/.*version "([0-9]+)\.([0-9]+).*/\1 \2/' | awk '{ if ($1 == 1) print $2; else print $1 }')"
if [ -n "$JAVA_MAJOR" ] && [ "$JAVA_MAJOR" -gt 21 ]; then
  echo "[错误] 检测到 Java $JAVA_MAJOR，本项目需要 Java 8 ~ 21。"
  echo "请安装 JDK 8/11/17 后，将 JAVA_HOME 指向该版本再运行本脚本。"
  exit 1
fi

echo "正在启动服务，请稍候..."
echo "访问地址：http://localhost:8080"
echo "按 Ctrl+C 停止服务。"
echo

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 4; xdg-open http://localhost:8080 >/dev/null 2>&1) &
elif command -v open >/dev/null 2>&1; then
  (sleep 4; open http://localhost:8080 >/dev/null 2>&1) &
fi

exec "$JAVA_EXE" -jar health-light.jar
