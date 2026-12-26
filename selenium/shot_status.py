import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

o = Options()
o.add_argument("--headless=new"); o.add_argument("--no-sandbox")
o.add_argument("--disable-dev-shm-usage"); o.add_argument("--window-size=1440,1200")
d = webdriver.Chrome(service=Service("/usr/local/bin/chromedriver"), options=o)
try:
    d.get("http://localhost:4444/status")
    time.sleep(3)
    d.save_screenshot("/workspace/实验截图/03-grid-status-json.png")
    print("ok")
finally:
    d.quit()
