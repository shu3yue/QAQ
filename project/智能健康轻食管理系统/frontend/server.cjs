const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, 'dist'));
const port = Number(process.env.PORT || 5173);
// 后端地址可通过环境变量覆盖，默认本机 8080
const API_TARGET = process.env.API_TARGET || 'http://127.0.0.1:8080';
const apiTarget = new URL(API_TARGET);
// 兜底：任何未捕获异常只记日志，不让进程退出
process.on('uncaughtException', (e) => {
  try { fs.appendFileSync(path.join(__dirname, 'server-error.log'), new Date().toISOString() + ' ' + (e.stack || e.message) + '\n'); } catch (_) {}
});
process.on('unhandledRejection', (e) => {
  try { fs.appendFileSync(path.join(__dirname, 'server-error.log'), new Date().toISOString() + ' rejection ' + (e && e.stack || e) + '\n'); } catch (_) {}
});
const mime = {
  '.html':'text/html;charset=utf-8',
  '.js':'application/javascript;charset=utf-8',
  '.css':'text/css;charset=utf-8',
  '.json':'application/json;charset=utf-8',
  '.svg':'image/svg+xml',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.ico':'image/x-icon',
  '.woff':'font/woff',
  '.woff2':'font/woff2'
};
const server = http.createServer((req, res) => {
  // /api 开头的请求反向代理到 Spring Boot，避免前端写死后端地址
  if ((req.url || '').startsWith('/api')) {
    const headers = { ...req.headers, host: apiTarget.host };
    const proxyReq = http.request({
      hostname: apiTarget.hostname,
      port: apiTarget.port || 80,
      path: req.url,
      method: req.method,
      headers
    }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    });
    proxyReq.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json;charset=utf-8' });
      res.end(JSON.stringify({ code: 502, message: '后端未启动，请先在 IDEA 中运行 HealthLightApplication（端口 8080）' }));
    });
    req.pipe(proxyReq);
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (_) {
    res.writeHead(400); return res.end('Bad Request');
  }
  if (urlPath === '/') urlPath = '/index.html';
  let filePath = path.join(root, urlPath);
  // 防目录穿越
  const normalized = path.normalize(filePath);
  if (!normalized.startsWith(path.normalize(root))) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.stat(filePath, (err, stat) => {
    // SPA fallback: 找不到或目录 → index.html
    if (err || stat.isDirectory()) {
      filePath = path.join(root, 'index.html');
    }
    fs.readFile(filePath, (e, data) => {
      if (e) { res.writeHead(404); return res.end('Not found: ' + filePath); }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });
});
server.listen(port, '0.0.0.0', () => {
  console.log('✅ 前端已启动：http://localhost:' + port);
  console.log('   静态目录 -> ' + root);
  console.log('   接口代理 /api -> ' + API_TARGET);
});
