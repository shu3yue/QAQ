"""通过 Selenium Grid 远程执行浏览器会话的最小验证脚本。"""
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

options = Options()
# 容器内需要无头模式 + 关闭沙箱
options.add_argument("--headless=new")
options.add_argument("--no-sandbox")
options.add_argument("--disable-dev-shm-usage")
options.add_argument("--window-size=1280,900")

driver = webdriver.Remote(command_executor="http://localhost:4444", options=options)
try:
    print("session_id:", driver.session_id)
    driver.get("http://localhost:4444/ui")
    print("title:", driver.title)
    print("url:", driver.current_url)
finally:
    driver.quit()
print("会话已关闭")
