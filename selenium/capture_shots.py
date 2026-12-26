"""在 Selenium Grid 上创建会话并抓取控制台截图，用于实验报告。"""
import json
import time
import urllib.request

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

GRID = "http://localhost:4444"
SHOT_DIR = "/workspace/实验截图"


def post(url, payload):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.load(resp)


def delete(url):
    req = urllib.request.Request(url, method="DELETE")
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.load(resp)


def local_browser():
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--window-size=1440,960")
    # 显式指定驱动，避免 Selenium Manager 联网卡住
    return webdriver.Chrome(service=Service("/usr/local/bin/chromedriver"), options=options)


def shot(driver, path, wait=4):
    time.sleep(wait)
    driver.save_screenshot(path)
    print("saved:", path)


# 1. 在 Grid 上创建远程会话，并保持存活
caps = {
    "capabilities": {
        "alwaysMatch": {
            "browserName": "chrome",
            "goog:chromeOptions": {"args": ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"]},
        }
    }
}
session = post(f"{GRID}/session", caps)["value"]
sid = session["sessionId"]
print("grid session_id:", sid)
print("browserVersion:", session["capabilities"]["browserVersion"])

driver = local_browser()
try:
    # 2. 控制台概览页
    driver.get(f"{GRID}/ui/")
    shot(driver, f"{SHOT_DIR}/01-grid-overview.png", wait=6)

    # 3. 会话列表（存在活跃会话）
    driver.get(f"{GRID}/ui/sessions")
    shot(driver, f"{SHOT_DIR}/02-grid-sessions-active.png", wait=6)

    # 4. 节点详情
    driver.get(f"{GRID}/ui/nodes")
    shot(driver, f"{SHOT_DIR}/03-grid-nodes.png", wait=6)

    # 5. 结束会话，再截会话列表
    delete(f"{GRID}/session/{sid}")
    print("session closed")
    driver.get(f"{GRID}/ui/sessions")
    shot(driver, f"{SHOT_DIR}/04-grid-sessions-closed.png", wait=6)
finally:
    driver.quit()
