/* =========================================================
 * api.js —— axios 封装 + token 拦截器
 * 所有 API 调用统一挂到 window.API 上，便于各页面调用
 * ========================================================= */
(function () {
  const http = axios.create({ baseURL: '/', timeout: 30000 });

  // 请求拦截器：自动带 token
  http.interceptors.request.use(cfg => {
    const token = localStorage.getItem('token');
    if (token) cfg.headers['Authorization'] = 'Bearer ' + token;
    return cfg;
  });

  // 响应拦截器：统一处理 code != 200 与 401
  http.interceptors.response.use(
    resp => {
      const d = resp.data;
      if (d && typeof d === 'object' && 'code' in d) {
        if (d.code === 200) return d;
        // 后端统一返回 http 200 + code 401 表示登录失效，这里补一次跳转
        if (d.code === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          ElementPlus.ElNotification.error({ title: '登录失效', message: d.msg || '请重新登录' });
          setTimeout(() => { location.href = 'index.html'; }, 800);
          return Promise.reject(new Error(d.msg || '登录失效'));
        }
        // 业务错误
        ElementPlus && ElementPlus.ElNotification && ElementPlus.ElNotification.error({ title: '错误', message: d.msg });
        return Promise.reject(new Error(d.msg || '业务异常'));
      }
      return d;
    },
    err => {
      const status = err.response && err.response.status;
      const msg = err.response && err.response.data && err.response.data.msg;
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        ElementPlus.ElNotification.error({ title: '登录失效', message: '请重新登录' });
        setTimeout(() => { location.href = 'index.html'; }, 800);
      } else {
        ElementPlus.ElNotification.error({ title: '请求失败', message: msg || err.message });
      }
      return Promise.reject(err);
    }
  );

  // 把常用 RESTful 调用封一层
  const API = {
    // 通用分页
    page: (url, params) => http.get(url, { params }),
    get: (url, params) => http.get(url, { params }),
    post: (url, body, isForm) => {
      if (isForm) return http.post(url, body, { headers: { 'Content-Type': 'multipart/form-data' } });
      return http.post(url, body);
    },
    postForm: (url, params) => http.post(url, null, { params }),
    put: (url, body) => http.put(url, body),
    del: (url) => http.delete(url),

    // 业务 API
    login: (username, password) => {
      const fd = new FormData();
      fd.append('username', username);
      fd.append('password', password);
      return http.post('/api/login', fd);
    },
    me: () => http.get('/api/user/me'),
    // 用户管理
    userPage: (p) => http.get('/api/user/page', { params: p }),
    userSelectable: (role) => http.get('/api/user/selectable', { params: { role } }),
    userSave: (u) => http.post('/api/user', u),
    userUpdate: (u) => http.put('/api/user', u),
    userDel: (id) => http.delete('/api/user/' + id),
    // 设备
    devicePage: (p) => http.get('/api/device/page', { params: p }),
    deviceList: () => http.get('/api/device/list'),
    deviceSave: (d) => http.post('/api/device', d),
    deviceUpdate: (d) => http.put('/api/device', d),
    deviceDel: (id) => http.delete('/api/device/' + id),
    // 任务
    taskPage: (p) => http.get('/api/task/page', { params: p }),
    taskSave: (t) => http.post('/api/task', t),
    taskUpdate: (t) => http.put('/api/task', t),
    taskDel: (id) => http.delete('/api/task/' + id),
    // 巡检记录
    recordSubmit: (r) => http.post('/api/record', r),
    recordPage: (p) => http.get('/api/record/page', { params: p }),
    // 工单
    orderPage: (p) => http.get('/api/order/page', { params: p }),
    orderReport: (o) => http.post('/api/order/report', o),
    orderAssign: (orderId, repairmanId, assignRemark) =>
      http.post('/api/order/assign', null, { params: { orderId, repairmanId, assignRemark } }),
    orderClose: (orderId, auditRemark) =>
      http.post('/api/order/close', null, { params: { orderId, auditRemark } }),
    orderGet: (id) => http.get('/api/order/' + id),
    // 维修
    repairSubmit: (p) => http.post('/api/repair', null, { params: p }),
    repairPage: (p) => http.get('/api/repair/page', { params: p }),
    // 公告
    noticePage: (p) => http.get('/api/notice/page', { params: p }),
    noticeList: () => http.get('/api/notice/list'),
    noticeSave: (n) => http.post('/api/notice', n),
    noticeUpdate: (n) => http.put('/api/notice', n),
    noticeDel: (id) => http.delete('/api/notice/' + id),
    // 统计
    statsOverview: () => http.get('/api/stats/overview'),
    statsHeatmap: () => http.get('/api/stats/heatmap'),
    statsPredict: () => http.get('/api/stats/predict'),
    statsTrend: () => http.get('/api/stats/trend'),
    // 智能巡检路线
    routeSuggest: (area, start) => http.get('/api/route/suggest', { params: { area, start } }),
    // AI 识别
    aiRecognize: (photoPath, remark, inspectRecordId) =>
      http.post('/api/ai/recognize', { photoPath, remark, inspectRecordId }),
    aiRecords: () => http.get('/api/ai/records'),
    // 故障知识库
    knowledgeList: () => http.get('/api/knowledge/list'),
    knowledgeSearch: (keyword) => http.get('/api/knowledge/search', { params: { keyword } }),
    knowledgeSave: (k) => http.post('/api/knowledge', k),
    knowledgeUpdate: (k) => http.put('/api/knowledge', k),
    knowledgeDel: (id) => http.delete('/api/knowledge/' + id),
    // 农时
    farmingAreas: () => http.get('/api/farming/areas'),
    farmingList: () => http.get('/api/farming/list'),
    farmingCheck: (area, date) => http.get('/api/farming/check', { params: { area, date } }),
    farmingSuggest: (area, preferred) => http.get('/api/farming/suggest', { params: { area, preferred } }),
    farmingSave: (f) => http.post('/api/farming', f),
    farmingUpdate: (f) => http.put('/api/farming', f),
    farmingDel: (id) => http.delete('/api/farming/' + id),
    // 文件上传
    upload: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return http.post('/api/file/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    deleteUpload: (path) => http.delete('/api/file/delete', { params: { path } })
  };

  window.API = API;
  window.http = http;
})();
