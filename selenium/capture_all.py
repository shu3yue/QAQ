"""重建环境后一次性抓取实验报告所需的 Grid 控制台截图。"""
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


def shot(path, wait=7):
    time.sleep(wait)
    driver.save_screenshot(path)
    print("saved:", path)


try:
    driver.get(f"{GRID}/ui/")
    shot(f"{SHOT_DIR}/01-grid-overview.png")

    driver.get(f"{GRID}/ui/#/sessions")
    shot(f"{SHOT_DIR}/02-grid-sessions-active.png")

    driver.get(f"{GRID}/status")
    shot(f"{SHOT_DIR}/03-grid-status-json.png", wait=4)

    delete(f"{GRID}/session/{sid}")
    print("session closed")

    driver.get(f"{GRID}/ui/#/sessions")
    shot(f"{SHOT_DIR}/04-grid-sessions-closed.png")
finally:
    driver.quit()
