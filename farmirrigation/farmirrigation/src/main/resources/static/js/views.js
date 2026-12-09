/* =========================================================
 * views.js —— 各业务页面 Vue 组件
 * 注册到 window.__components，由 app.html 入口统一注册到 app
 * ========================================================= */

// Vue3 CDN 模式：组件定义收集，入口 createApp 后统一注册
window.__components = window.__components || [];
const register = (name, def) => window.__components.push([name, def]);

// ---------- 公共：状态映射 ----------
const ORDER_STATUS_TEXT = {
  PENDING_AUDIT: '待审核', PENDING_REPAIR: '待维修', REPAIRED: '已维修', CLOSED: '已结案'
};
const ORDER_STATUS_TAG = {
  PENDING_AUDIT: 'warning', PENDING_REPAIR: 'danger', REPAIRED: 'primary', CLOSED: 'success'
};
const DEVICE_STATUS_TEXT = { NORMAL: '正常', FAULT: '故障', SCRAPPED: '报废' };
const DEVICE_STATUS_TAG = { NORMAL: 'success', FAULT: 'danger', SCRAPPED: 'info' };
const TASK_STATUS_TEXT = { PENDING: '待执行', DONE: '已完成', CANCEL: '已取消' };
const TASK_STATUS_TAG = { PENDING: 'warning', DONE: 'success', CANCEL: 'info' };

// 简易分页参数工厂
function newPage() { return { current: 1, size: 10, total: 0 }; }

/* =================== 1. 首页/看板 =================== */
register('home-view', {
  props: ['user'],
  data() {
    return { notices: [], overview: {}, loading: false };
  },
  template: `
  <div>
    <el-row :gutter="16" style="margin-bottom:16px">
      <el-col :span="8">
        <div class="stat-card"><div class="num">{{ user.realName }}</div><div class="lbl">当前登录用户</div></div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card"><div class="num">{{ roleName }}</div><div class="lbl">角色权限</div></div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card"><div class="num">{{ today }}</div><div class="lbl">今日日期</div></div>
      </el-col>
    </el-row>
    <el-card header="系统公告">
      <div v-for="n in notices" :key="n.id" style="padding:8px 0;border-bottom:1px dashed #eee">
        <b>{{ n.title }}</b>　<span style="color:#999">{{ n.createTime }}</span>
        <p style="color:#666;margin:6px 0 0;white-space:pre-wrap">{{ n.content }}</p>
      </div>
      <div v-if="!notices.length" style="color:#999;text-align:center;padding:14px">暂无公告</div>
    </el-card>
  </div>`,
  computed: {
    roleName() {
      return { ADMIN: '管理员', OPS: '运维', INSPECTOR: '巡检员' }[this.user.role] || this.user.role;
    },
    today() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    }
  },
  mounted() {
    API.noticeList().then(r => { this.notices = (r.data || []); });
  }
});

/* =================== 2. 设备档案管理 =================== */
register('device-view', {
  data() {
    return {
      list: [], page: newPage(), query: { deviceCode:'', deviceName:'', deviceType:'' },
      dialog: false, form: {}, isEdit: false,
      types: ['水泵','阀门','管道','渠道','喷头','闸门'],
      statusList: [{v:'NORMAL',t:'正常'},{v:'FAULT',t:'故障'},{v:'SCRAPPED',t:'报废'}]
    };
  },
  computed: {
    isAdmin() {
      const u = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return u.role === 'ADMIN';
    }
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.deviceCode" placeholder="设备编号" clearable style="width:160px"></el-input>
      <el-input v-model="query.deviceName" placeholder="设备名称" clearable style="width:180px"></el-input>
      <el-select v-model="query.deviceType" placeholder="设备类型" clearable style="width:140px">
        <el-option v-for="t in types" :key="t" :label="t" :value="t"></el-option>
      </el-select>
      <el-button type="primary" icon="search" @click="load">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
      <el-button type="success" icon="plus" @click="openAdd">新增设备</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="deviceCode" label="设备编号" width="120"></el-table-column>
      <el-table-column prop="deviceName" label="设备名称"></el-table-column>
      <el-table-column prop="deviceType" label="类型" width="90"></el-table-column>
      <el-table-column prop="location" label="安装位置"></el-table-column>
      <el-table-column prop="installDate" label="安装日期" width="120"></el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="s">
          <el-tag :type="statusTag(s.row.status)">{{ statusText(s.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="s">
          <div style="display:flex;gap:6px">
            <el-button size="small" @click="openEdit(s.row)">编辑</el-button>
            <el-button v-if="isAdmin" size="small" type="danger" @click="del(s.row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,sizes,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size" :page-sizes="[10,20,50]"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog :title="isEdit?'编辑设备':'新增设备'" v-model="dialog" width="560px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="设备编号"><el-input v-model="form.deviceCode"></el-input></el-form-item>
        <el-form-item label="设备名称"><el-input v-model="form.deviceName"></el-input></el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="form.deviceType" placeholder="请选择" style="width:100%">
            <el-option v-for="t in types" :key="t" :label="t" :value="t"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="安装位置"><el-input v-model="form.location"></el-input></el-form-item>
        <el-form-item label="安装日期"><el-date-picker v-model="form.installDate" type="date" value-format="yyyy-MM-dd" style="width:100%"></el-date-picker></el-form-item>
        <el-form-item label="设备状态">
          <el-select v-model="form.status" style="width:100%">
            <el-option v-for="s in statusList" :key="s.v" :label="s.t" :value="s.v"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    statusText(s){ return DEVICE_STATUS_TEXT[s] || s; },
    statusTag(s){ return DEVICE_STATUS_TAG[s] || ''; },
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.devicePage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    resetQuery() { this.query = { deviceCode:'', deviceName:'', deviceType:'' }; this.page.current=1; this.load(); },
    openAdd() { this.form = { status:'NORMAL' }; this.isEdit=false; this.dialog=true; },
    openEdit(row) { this.form = Object.assign({}, row); this.isEdit=true; this.dialog=true; },
    async save() {
      if (this.isEdit) await API.deviceUpdate(this.form);
      else await API.deviceSave(this.form);
      this.$message.success('保存成功');
      this.dialog=false; this.load();
    },
    del(row) {
      this.$confirm('确认删除该设备？', '提示', { type:'warning' }).then(async () => {
        await API.deviceDel(row.id);
        this.$message.success('删除成功'); this.load();
      }).catch(()=>{});
    }
  },
  mounted() { this.load(); }
});

/* =================== 3. 巡检任务管理 =================== */
register('task-view', {
  props: ['user'],
  data() {
    return {
      list: [], page: newPage(), query: { taskName:'', status:'' },
      dialog: false, form: {}, isEdit: false,
      devices: [], inspectors: [],
      statusList: [{v:'PENDING',t:'待执行'},{v:'DONE',t:'已完成'},{v:'CANCEL',t:'已取消'}]
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.taskName" placeholder="任务名称" clearable style="width:200px"></el-input>
      <el-select v-model="query.status" placeholder="状态" clearable style="width:120px">
        <el-option v-for="s in statusList" :key="s.v" :label="s.t" :value="s.v"></el-option>
      </el-select>
      <el-button type="primary" icon="search" @click="load">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
      <el-button v-if="user.role!=='INSPECTOR'" type="success" icon="plus" @click="openAdd">分配任务</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="taskName" label="任务名称"></el-table-column>
      <el-table-column label="设备ID" width="80"><template #default="s">{{ deviceName(s.row.deviceId) }}</template></el-table-column>
      <el-table-column label="巡检员" width="100"><template #default="s">{{ inspectorName(s.row.inspectorId) }}</template></el-table-column>
      <el-table-column prop="planDate" label="计划日期" width="120"></el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="s"><el-tag :type="taskTag(s.row.status)">{{ taskText(s.row.status) }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="remark" label="备注"></el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="s">
          <div style="display:flex;gap:6px">
            <el-button v-if="user.role!=='INSPECTOR'" size="small" @click="openEdit(s.row)">编辑</el-button>
            <el-button v-if="user.role!=='INSPECTOR'" size="small" type="danger" @click="del(s.row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,sizes,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size" :page-sizes="[10,20,50]"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog :title="isEdit?'编辑任务':'分配巡检任务'" v-model="dialog" width="560px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="任务名称"><el-input v-model="form.taskName"></el-input></el-form-item>
        <el-form-item label="设备">
          <el-select v-model="form.deviceId" placeholder="选择设备" style="width:100%">
            <el-option v-for="d in devices" :key="d.id" :label="d.deviceCode+' '+d.deviceName" :value="d.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="巡检员">
          <el-select v-model="form.inspectorId" placeholder="选择巡检员" filterable style="width:100%">
            <el-option v-for="u in inspectors" :key="u.id" :label="u.realName" :value="u.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="计划日期"><el-date-picker v-model="form.planDate" type="date" value-format="yyyy-MM-dd" style="width:100%"></el-date-picker></el-form-item>
        <el-form-item label="备注"><el-input type="textarea" v-model="form.remark"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    taskText(s){ return TASK_STATUS_TEXT[s] || s; },
    taskTag(s){ return TASK_STATUS_TAG[s] || ''; },
    deviceName(id){ const d=this.devices.find(x=>x.id===id); return d?d.deviceCode:''; },
    inspectorName(id){ const u=this.inspectors.find(x=>x.id===id); return u?u.realName:''; },
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.taskPage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    resetQuery() { this.query = { taskName:'', status:'' }; this.page.current=1; this.load(); },
    openAdd() { this.form = { status:'PENDING' }; this.isEdit=false; this.dialog=true; },
    openEdit(row) { this.form = Object.assign({}, row); this.isEdit=true; this.dialog=true; },
    async save() {
      if (!this.form.taskName) { this.$message.warning('请填写任务名称'); return; }
      if (!this.form.deviceId) { this.$message.warning('请选择巡检设备'); return; }
      if (!this.form.inspectorId) { this.$message.warning('请选择巡检员'); return; }
      if (this.isEdit) await API.taskUpdate(this.form);
      else await API.taskSave(this.form);
      this.$message.success('保存成功');
      this.dialog=false; this.load();
    },
    del(row) {
      this.$confirm('确认删除该任务？','提示',{type:'warning'}).then(async () => {
        await API.taskDel(row.id);
        this.$message.success('删除成功'); this.load();
      }).catch(()=>{});
    }
  },
  async mounted() {
    this.load();
    const dr = await API.deviceList(); this.devices = dr.data || [];
    // 取巡检员列表（普通用户可访问的下拉接口，不能走管理员专用的 /user/page）
    const ur = await API.userSelectable('INSPECTOR');
    this.inspectors = ur.data || [];
  }
});

/* =================== 4. 巡检填报 =================== */
register('record-view', {
  props: ['user'],
  data() {
    return {
      list: [], page: newPage(),
      dialog: false, form: {}, devices: [], tasks: []
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-button type="success" icon="edit" @click="openFill">巡检打卡填报</el-button>
      <el-button icon="refresh" @click="load">刷新</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="id" label="ID" width="60"></el-table-column>
      <el-table-column label="巡检任务" width="200">
        <template #default="s">
          <span v-if="s.row.taskNameText">{{ s.row.taskNameText }}</span>
          <span v-else-if="s.row.taskId">{{ taskName(s.row.taskId) }}</span>
          <span v-else style="color:#ccc">-</span>
        </template>
      </el-table-column>
      <el-table-column label="设备" width="200">
        <template #default="s">
          <span v-if="s.row.deviceNameText">{{ s.row.deviceNameText }}</span>
          <span v-else-if="s.row.deviceId">{{ deviceName(s.row.deviceId) }}</span>
          <span v-else style="color:#ccc">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="checkTime" label="巡检时间" width="170"></el-table-column>
      <el-table-column label="是否正常" width="90">
        <template #default="s">
          <el-tag :type="s.row.isNormal?'success':'danger'">{{ s.row.isNormal?'正常':'异常' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="现场照片" width="110">
        <template #default="s">
          <div v-if="parsePhotos(s.row.photoPath).length">
            <el-image :src="parsePhotos(s.row.photoPath)[0]" style="width:60px;height:60px" fit="cover"
                      :preview-src-list="parsePhotos(s.row.photoPath)" :initial-index="0"></el-image>
            <div v-if="parsePhotos(s.row.photoPath).length>1" style="color:#909399;font-size:11px">+{{ parsePhotos(s.row.photoPath).length-1 }}张</div>
          </div>
          <span v-else style="color:#ccc">无</span>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="巡检说明"></el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog title="巡检打卡填报" v-model="dialog" width="600px">
      <el-form :model="form" label-width="110px">
        <el-form-item label="巡检任务">
          <el-select v-model="form.taskKey" placeholder="下拉选择或直接输入新任务名"
                     filterable allow-create default-first-option style="width:100%">
            <el-option v-for="t in tasks" :key="t.id" :label="t.taskName+' ('+t.planDate+')'" :value="t.id"></el-option>
          </el-select>
          <div v-if="typeof form.taskKey === 'string' && form.taskKey" style="font-size:12px;color:#67c23a;margin-top:2px">✓ 自由输入：{{ form.taskKey }}</div>
        </el-form-item>
        <el-form-item label="设备">
          <el-select v-model="form.deviceKey" placeholder="下拉选择或直接输入新设备名"
                     filterable allow-create default-first-option style="width:100%">
            <el-option v-for="d in devices" :key="d.id" :label="d.deviceCode+' '+d.deviceName" :value="d.id"></el-option>
          </el-select>
          <div v-if="typeof form.deviceKey === 'string' && form.deviceKey" style="font-size:12px;color:#67c23a;margin-top:2px">✓ 自由输入：{{ form.deviceKey }}</div>
        </el-form-item>
        <el-form-item label="是否正常">
          <el-radio-group v-model="form.isNormal">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="0">异常</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="现场照片">
          <el-button size="small" type="primary" icon="camera" @click="$refs.recFile.click()">选择照片（可多张）</el-button>
          <input ref="recFile" type="file" accept="image/*" multiple style="display:none" @change="onFileSelected" />
          <span style="margin-left:8px;color:#909399;font-size:12px">已选 {{ (form.photoPaths||[]).length }} 张</span>
          <div v-if="(form.photoPaths||[]).length" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">
            <div v-for="(p,i) in form.photoPaths" :key="i" style="position:relative">
              <el-image :src="p" style="width:80px;height:60px;border:1px solid #ddd;border-radius:3px" fit="cover"
                        :preview-src-list="form.photoPaths" :initial-index="i"></el-image>
              <div style="position:absolute;top:1px;right:1px;background:rgba(0,0,0,.5);border-radius:2px;cursor:pointer;font-size:12px;color:#fff;padding:0 3px" @click.stop="removeFormPhoto(i)">×</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="巡检说明"><el-input type="textarea" v-model="form.remark"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="submit">提交打卡</el-button>
      </span>
    </el-dialog>
  </div>`,
  computed: {},
  methods: {
    parsePhotos(s) { if(!s) return []; return s.split(',').filter(x=>x.trim()); },
    taskName(id) { const t = (this.tasks||[]).find(x=>x.id===id); return t?t.taskName:'任务#'+id; },
    deviceName(id) { const d = (this.devices||[]).find(x=>x.id===id); return d?(d.deviceCode+' '+d.deviceName):'设备#'+id; },
    async load() {
      const p = { current: this.page.current, size: this.page.size };
      const r = await API.recordPage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
      // 打开列表就顺便加载 devices/tasks 以便渲染名称
      try { const dr = await API.deviceList(); this.devices = dr.data || []; } catch {}
      try { const tr = await API.taskPage({ current:1, size:200 }); this.tasks = (tr.data&&tr.data.records)||[]; } catch {}
    },
    async openFill() {
      this.form = { isNormal:1, photoPaths: [], taskKey: null, deviceKey: null };
      this.dialog = true;
      const dr = await API.deviceList(); this.devices = dr.data || [];
      const tr = await API.taskPage({ current:1, size:200, status:'PENDING' });
      this.tasks = (tr.data && tr.data.records) || [];
    },
    async onFileSelected(e) {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const tooBig = files.find(f => f.size > 10*1024*1024);
      if (tooBig) { this.$message.error('单张不能超过 10MB'); return; }
      this.form.photoPaths = this.form.photoPaths || []
      const token = localStorage.getItem('token') || '';
      let ok = 0;
      for (const file of files) {
        try {
          const fd = new FormData();
          fd.append('file', file);
          const resp = await axios.post('/api/file/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data', 'Authorization': 'Bearer ' + token }
          });
          if (resp.data.code === 200) { this.form.photoPaths.push(resp.data.data.path); ok++; }
        } catch {}
      }
      e.target.value = '';
      if (ok) this.$message.success(`上传成功 ${ok} 张`);
      else this.$message.error('上传失败');
    },
    removeFormPhoto(i) { this.form.photoPaths.splice(i, 1); },
    async submit() {
      // 根据 typeof 区分：el-select allow-create → 选已有是数字，新输入是字符串
      const payload = Object.assign({}, this.form);
      payload.photoPath = (this.form.photoPaths || []).join(',');
      delete payload.photoPaths;
      delete payload.taskKey;
      delete payload.deviceKey;

      if (typeof this.form.taskKey === 'number') payload.taskId = this.form.taskKey;
      else if (typeof this.form.taskKey === 'string' && this.form.taskKey.trim()) payload.taskNameText = this.form.taskKey.trim();

      if (typeof this.form.deviceKey === 'number') payload.deviceId = this.form.deviceKey;
      else if (typeof this.form.deviceKey === 'string' && this.form.deviceKey.trim()) payload.deviceNameText = this.form.deviceKey.trim();

      if (payload.taskId == null && !payload.taskNameText) { this.$message.warning('请选择或填写巡检任务'); return; }
      if (payload.deviceId == null && !payload.deviceNameText) { this.$message.warning('请选择或填写设备'); return; }

      await API.recordSubmit(payload);
      this.$message.success('巡检打卡成功');
      this.dialog=false; this.load();
    }
  },
  mounted() { this.load(); }
});

/* =================== 5. 工单流转 =================== */
register('order-view', {
  props: ['user'],
  data() {
    return {
      list: [], page: newPage(), query: { status:'' },
      dialog: false, form: {},
      assignDialog: false, assignForm: {},
      closeDialog: false, closeForm: {},
      devices: [], repairmen: []
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-select v-model="query.status" placeholder="工单状态" clearable style="width:140px" @change="load">
        <el-option label="待审核" value="PENDING_AUDIT"></el-option>
        <el-option label="待维修" value="PENDING_REPAIR"></el-option>
        <el-option label="已维修" value="REPAIRED"></el-option>
        <el-option label="已结案" value="CLOSED"></el-option>
      </el-select>
      <el-button icon="refresh" @click="load">刷新</el-button>
      <el-button type="warning" icon="warning" @click="openReport">报修上报</el-button>
    </div>
    <el-table :data="list" border stripe size="default" :row-class-name="rowClass">
      <el-table-column prop="orderCode" label="工单号" width="150"></el-table-column>
      <el-table-column prop="deviceId" label="设备ID" width="80"></el-table-column>
      <el-table-column prop="reporterId" label="报修人" width="80"></el-table-column>
      <el-table-column prop="faultDesc" label="故障描述" show-overflow-tooltip></el-table-column>
      <el-table-column label="状态" width="160">
        <template #default="s">
          <el-tag :type="orderTag(s.row.status)">{{ orderText(s.row.status) }}</el-tag>
          <el-tag v-if="isOverdue(s.row)" type="danger" size="small" style="margin-left:4px">超时</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="repairmanId" label="维修人" width="80"></el-table-column>
      <el-table-column prop="updateTime" label="更新时间" width="170"></el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="s">
          <el-button v-if="s.row.status==='PENDING_AUDIT' && user.role!=='INSPECTOR'" size="small" type="primary" @click="openAssign(s.row)">派单</el-button>
          <el-button v-if="s.row.status==='REPAIRED' && user.role==='OPS'" size="small" type="success" @click="openClose(s.row)">结案</el-button>
          <span v-if="s.row.status==='CLOSED'" style="color:#999">已结案</span>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <!-- 报修上报 -->
    <el-dialog title="故障报修上报" v-model="dialog" width="560px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="故障设备">
          <el-select v-model="form.deviceKey" placeholder="下拉选择或直接输入新设备名"
                     filterable allow-create default-first-option style="width:100%">
            <el-option v-for="d in devices" :key="d.id" :label="d.deviceCode+' '+d.deviceName" :value="d.id"></el-option>
          </el-select>
          <div v-if="typeof form.deviceKey === 'string' && form.deviceKey" style="font-size:12px;color:#67c23a;margin-top:2px">✓ 自由输入：{{ form.deviceKey }}</div>
        </el-form-item>
        <el-form-item label="故障描述"><el-input type="textarea" v-model="form.faultDesc"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="submitReport">提交报修</el-button>
      </span>
    </el-dialog>

    <!-- 派单 -->
    <el-dialog title="派单 - 指派维修人员" v-model="assignDialog" width="500px">
      <el-form :model="assignForm" label-width="100px">
        <el-form-item label="维修人员">
          <el-select v-model="assignForm.repairmanId" placeholder="选择维修人员" filterable style="width:100%">
            <el-option v-for="u in repairmen" :key="u.id" :label="u.realName" :value="u.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="派单备注"><el-input type="textarea" v-model="assignForm.assignRemark"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="assignDialog=false">取消</el-button>
        <el-button type="primary" @click="submitAssign">确认派单</el-button>
      </span>
    </el-dialog>

    <!-- 结案 -->
    <el-dialog title="确认结案" v-model="closeDialog" width="500px">
      <el-form :model="closeForm" label-width="100px">
        <el-form-item label="审核备注"><el-input type="textarea" v-model="closeForm.auditRemark"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="closeDialog=false">取消</el-button>
        <el-button type="success" @click="submitClose">确认结案</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    orderText(s){ return ORDER_STATUS_TEXT[s] || s; },
    orderTag(s){ return ORDER_STATUS_TAG[s] || ''; },
    /** 未完结工单超过时限：待审核 24h、待维修 48h 视为超时 */
    isOverdue(row) {
      if (row.status !== 'PENDING_AUDIT' && row.status !== 'PENDING_REPAIR') return false;
      const base = row.createTime || row.updateTime;
      if (!base) return false;
      const t = new Date(String(base).replace(' ', 'T')).getTime();
      if (isNaN(t)) return false;
      const limitHour = row.status === 'PENDING_AUDIT' ? 24 : 48;
      return (Date.now() - t) / 3600000 > limitHour;
    },
    rowClass({ row }) { return this.isOverdue(row) ? 'overdue-row' : ''; },
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.orderPage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    async openReport() {
      this.form = {};
      this.dialog = true;
      const dr = await API.deviceList(); this.devices = dr.data || [];
    },
    async submitReport() {
      // typeof 判断：选已有是数字，新输入是字符串
      let deviceId = null, deviceNameText = null;
      if (typeof this.form.deviceKey === 'number') deviceId = this.form.deviceKey;
      else if (typeof this.form.deviceKey === 'string' && this.form.deviceKey.trim()) deviceNameText = this.form.deviceKey.trim();

      if (deviceId == null && !deviceNameText) { this.$message.warning('请选择或填写故障设备'); return; }
      if (!this.form.faultDesc) { this.$message.warning('请填写故障描述'); return; }

      const payload = { deviceId, deviceNameText, faultDesc: this.form.faultDesc };
      await API.orderReport(payload);
      this.$message.success('报修工单已提交');
      this.dialog=false; this.load();
    },
    async openAssign(row) {
      this.assignForm = { orderId: row.id };
      this.assignDialog = true;
      // 维修人员候选：取运维 OPS 列表（普通用户可访问的下拉接口）
      const ur = await API.userSelectable('OPS');
      this.repairmen = ur.data || [];
    },
    async submitAssign() {
      if (!this.assignForm.repairmanId) { this.$message.warning('请选择维修人员'); return; }
      await API.orderAssign(this.assignForm.orderId, this.assignForm.repairmanId, this.assignForm.assignRemark);
      this.$message.success('派单成功');
      this.assignDialog=false; this.load();
    },
    openClose(row) {
      this.closeForm = { orderId: row.id };
      this.closeDialog = true;
    },
    async submitClose() {
      const orderId = this.closeForm.orderId;
      await API.orderClose(orderId, this.closeForm.auditRemark);
      this.$message.success('工单已结案');
      this.closeDialog = false;
      this.load();
      this.sinkKnowledge(orderId);
    },
    /** 结案后一键把维修方案沉淀到故障知识库 */
    async sinkKnowledge(orderId) {
      try {
        await this.$confirm('是否将本次维修方案沉淀到故障知识库？后续同类故障可直接检索复用。', '知识沉淀', {
          type: 'info', confirmButtonText: '沉淀到知识库', cancelButtonText: '不用了'
        });
      } catch (e) { return; }
      let faultType = '';
      try {
        const p = await this.$prompt('请输入故障类型（用于知识库分类）', '知识沉淀', {
          inputValue: '', inputPlaceholder: '例如：管道渗漏',
          inputValidator: v => (v && v.trim() ? true : '请填写故障类型'),
          confirmButtonText: '保存', cancelButtonText: '取消'
        });
        faultType = p.value.trim();
      } catch (e) { return; }
      const order = this.list.find(o => o.id === orderId) || {};
      let rec = null;
      try {
        const r = await API.repairPage({ current: 1, size: 20, orderId });
        rec = (r.data && r.data.records && r.data.records[0]) || null;
      } catch (e) { /* 无维修记录时仍沉淀基础信息 */ }
      await API.knowledgeSave({
        faultType,
        faultSymptom: order.faultDesc || '',
        faultCause: '',
        repairPlan: rec ? rec.repairDesc : '按现场实际情况维修',
        replaceParts: rec ? (rec.material || '') : '',
        deviceType: ''
      });
      this.$message.success('已沉淀到故障知识库');
    }
  },
  mounted() { this.load(); }
});

/* =================== 6. 维修登记 =================== */
register('repair-view', {
  props: ['user'],
  data() {
    return {
      list: [], page: newPage(), query: { orderId:'' },
      dialog: false, form: {}
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.orderId" placeholder="工单ID" clearable style="width:140px"></el-input>
      <el-button type="primary" icon="search" @click="load">查询</el-button>
      <el-button icon="refresh" @click="load">刷新</el-button>
      <el-button type="success" icon="s-tools" @click="openFill">维修登记</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="id" label="ID" width="60"></el-table-column>
      <el-table-column prop="orderId" label="工单ID" width="80"></el-table-column>
      <el-table-column prop="repairmanId" label="维修人" width="80"></el-table-column>
      <el-table-column prop="material" label="耗材"></el-table-column>
      <el-table-column prop="workHours" label="工时(h)" width="90"></el-table-column>
      <el-table-column prop="repairDesc" label="维修说明" show-overflow-tooltip></el-table-column>
      <el-table-column prop="finishTime" label="完成时间" width="170"></el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog title="维修登记" v-model="dialog" width="560px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="工单ID"><el-input v-model="form.orderId" placeholder="待维修工单ID"></el-input></el-form-item>
        <el-form-item label="使用耗材"><el-input v-model="form.material"></el-input></el-form-item>
        <el-form-item label="工时(小时)"><el-input-number v-model="form.workHours" :min="0" :step="0.5"></el-input-number></el-form-item>
        <el-form-item label="维修说明"><el-input type="textarea" v-model="form.repairDesc"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="submit">提交登记</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.repairPage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    openFill() { this.form = { workHours: 1 }; this.dialog = true; },
    async submit() {
      if (!this.form.orderId) { this.$message.warning('请填写工单ID'); return; }
      if (!this.form.repairDesc) { this.$message.warning('请填写维修说明'); return; }
      await API.repairSubmit({
        orderId: this.form.orderId,
        material: this.form.material,
        workHours: this.form.workHours,
        repairDesc: this.form.repairDesc
      });
      this.$message.success('维修登记成功，工单状态已更新');
      this.dialog=false; this.load();
    }
  },
  mounted() { this.load(); }
});

/* =================== 7. 统计看板 =================== */
register('stats-view', {
  data() {
    return { overview: {}, predict: null, trend: { months: [], counts: [], total: 0 }, chart: null };
  },
  template: `
  <div>
    <el-row :gutter="16">
      <el-col :span="8">
        <div class="chart-box">
          <h3 style="margin:0 0 12px">设备类型分布</h3>
          <el-table :data="overview.deviceByType || []" size="small" border>
            <el-table-column prop="name" label="类型"></el-table-column>
            <el-table-column prop="cnt" label="数量"></el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-box">
          <h3 style="margin:0 0 12px">巡检任务状态</h3>
          <el-table :data="overview.taskByStatus || []" size="small" border>
            <el-table-column label="状态">
              <template #default="s">{{ taskText(s.row.name) }}</template>
            </el-table-column>
            <el-table-column prop="cnt" label="数量"></el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-box">
          <h3 style="margin:0 0 12px">工单状态分布</h3>
          <el-table :data="overview.orderByStatus || []" size="small" border>
            <el-table-column label="状态">
              <template #default="s">{{ orderText(s.row.name) }}</template>
            </el-table-column>
            <el-table-column prop="cnt" label="数量"></el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <!-- 故障趋势曲线 -->
    <div class="chart-box" style="margin-top:16px">
      <h3 style="margin:0 0 12px">故障趋势曲线（近 6 个月工单数）</h3>
      <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px">
        <span style="color:#909399;font-size:13px">近 6 个月累计</span>
        <span style="font-size:22px;font-weight:600;color:#2d8c5a">{{ trend.total || 0 }}</span>
        <span style="color:#909399;font-size:13px">条工单</span>
      </div>
      <div id="trendChart" style="height:260px"></div>
    </div>

    <!-- AI 故障预测 -->
    <div class="chart-box" style="margin-top:16px">
      <h3 style="margin:0 0 12px">AI 故障预测（指数分布可靠度模型 R(t)=e⁻ᵗ/ᴹᵀᴮᶠ）</h3>
      <div v-if="predict">
        <el-row :gutter="10" style="margin-bottom:12px">
          <el-col :span="6">
            <el-statistic title="监控设备总数" :value="predict.summary.totalDevices" suffix="台"></el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="高风险" :value="predict.summary.highRiskCount" suffix="台" :value-style="{color:'#f56c6c'}"></el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="中风险" :value="predict.summary.mediumRiskCount" suffix="台" :value-style="{color:'#e6a23c'}"></el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="低风险" :value="predict.summary.lowRiskCount" suffix="台" :value-style="{color:'#67c23a'}"></el-statistic>
          </el-col>
        </el-row>
        <el-alert v-if="predict.summary.urgentCount>0" type="error"
          :title="'有 '+predict.summary.urgentCount+' 台设备已过建议维保日期，请立即安排维护！'" show-icon :closable="false" style="margin-bottom:10px"></el-alert>
        <el-table :data="predict.predictions" border stripe size="small">
          <el-table-column prop="deviceCode" label="编号" width="100"></el-table-column>
          <el-table-column prop="deviceName" label="设备名称" width="160"></el-table-column>
          <el-table-column prop="deviceType" label="类型" width="80"></el-table-column>
          <el-table-column prop="area" label="片区" width="80"></el-table-column>
          <el-table-column label="风险等级" width="90">
            <template #default="s">
              <el-tag v-if="s.row.riskLevel==='high'" type="danger" size="small">高风险</el-tag>
              <el-tag v-else-if="s.row.riskLevel==='medium'" type="warning" size="small">中风险</el-tag>
              <el-tag v-else type="success" size="small">低风险</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="风险分" width="100">
            <template #default="s">
              <el-progress :percentage="s.row.riskScore" :stroke-width="10"
                :color="s.row.riskLevel==='high'?'#f56c6c':s.row.riskLevel==='medium'?'#e6a23c':'#67c23a'"></el-progress>
            </template>
          </el-table-column>
          <el-table-column label="故障概率" width="90">
            <template #default="s">{{ s.row.faultProbPct }}%</template>
          </el-table-column>
          <el-table-column prop="mtbfDays" label="MTBF(天)" width="80"></el-table-column>
          <el-table-column prop="faultCount" label="历史故障" width="80"></el-table-column>
          <el-table-column label="上次故障" width="110">
            <template #default="s">{{ s.row.lastFaultDate === '无历史' ? '—' : s.row.lastFaultDate }}</template>
          </el-table-column>
          <el-table-column label="下次预计故障" width="130">
            <template #default="s">{{ s.row.nextFaultDate }}</template>
          </el-table-column>
          <el-table-column label="建议维保日期" width="140">
            <template #default="s">
              <span :style="{color: s.row.urgent ? '#f56c6c' : '', fontWeight: s.row.urgent ? 'bold' : ''}">{{ s.row.suggestMaintenance }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-empty v-else description="预测数据加载中..."></el-empty>
    </div>
  </div>`,
  methods: {
    orderText(s){ return ORDER_STATUS_TEXT[s] || s; },
    taskText(s){ return TASK_STATUS_TEXT[s] || s; },
    async load() {
      const r = await API.statsOverview();
      this.overview = r.data || {};
      try {
        const t = await API.statsTrend();
        this.trend = t.data || this.trend;
        this.$nextTick(this.renderTrend);
      } catch(e) { console.error('trend load fail', e); }
      try {
        const p = await API.statsPredict();
        this.predict = p.data;
      } catch(e) { console.error('predict load fail', e); }
    },
    renderTrend() {
      const el = document.getElementById('trendChart');
      if (!el || !window.echarts) return;
      if (this.chart) this.chart.dispose();
      this.chart = echarts.init(el);
      this.chart.setOption({
        grid: { left: 44, right: 24, top: 30, bottom: 32 },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category', boundaryGap: false, data: this.trend.months,
          axisLine: { lineStyle: { color: '#dcdfe6' } }, axisLabel: { color: '#909399' }
        },
        yAxis: {
          type: 'value', minInterval: 1,
          splitLine: { lineStyle: { color: '#eef1f4' } }, axisLabel: { color: '#909399' }
        },
        series: [{
          name: '工单数', type: 'line', smooth: true, symbolSize: 7,
          data: this.trend.counts,
          itemStyle: { color: '#2d8c5a' },
          label: { show: true, position: 'top', color: '#2d8c5a' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(66,195,123,.35)' },
              { offset: 1, color: 'rgba(66,195,123,0)' }
            ])
          }
        }]
      });
    }
  },
  mounted() { this.load(); }
});

/* =================== 8. 用户管理 =================== */
register('user-view', {
  data() {
    return {
      list: [], page: newPage(), query: { username:'', role:'' },
      dialog: false, form: {}, isEdit: false,
      roles: [{v:'ADMIN',t:'管理员'},{v:'OPS',t:'运维'},{v:'INSPECTOR',t:'巡检员'}]
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.username" placeholder="账号" clearable style="width:160px"></el-input>
      <el-select v-model="query.role" placeholder="角色" clearable style="width:140px">
        <el-option v-for="r in roles" :key="r.v" :label="r.t" :value="r.v"></el-option>
      </el-select>
      <el-button type="primary" icon="search" @click="load">查询</el-button>
      <el-button type="success" icon="plus" @click="openAdd">新增用户</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="id" label="ID" width="60"></el-table-column>
      <el-table-column prop="username" label="账号" width="140"></el-table-column>
      <el-table-column prop="realName" label="姓名" width="120"></el-table-column>
      <el-table-column prop="phone" label="手机号" width="140"></el-table-column>
      <el-table-column label="角色" width="100">
        <template #default="s">{{ roleText(s.row.role) }}</template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="170"></el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="s">
          <div style="display:flex;gap:6px">
            <el-button size="small" @click="openEdit(s.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="del(s.row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog :title="isEdit?'编辑用户':'新增用户'" v-model="dialog" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="账号"><el-input v-model="form.username" :disabled="isEdit"></el-input></el-form-item>
        <el-form-item label="姓名"><el-input v-model="form.realName"></el-input></el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phone"></el-input></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" style="width:100%">
            <el-option v-for="r in roles" :key="r.v" :label="r.t" :value="r.v"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="isEdit?'重置密码':'密码'">
          <el-input v-model="form.password" :placeholder="isEdit?'留空则不修改':'请输入密码'" show-password></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    roleText(r){ return { ADMIN:'管理员', OPS:'运维', INSPECTOR:'巡检员' }[r] || r; },
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.userPage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    resetQuery() { this.query = { username:'', role:'' }; this.page.current=1; this.load(); },
    openAdd() { this.form = { role:'INSPECTOR' }; this.isEdit=false; this.dialog=true; },
    openEdit(row) { this.form = Object.assign({}, row, { password:'' }); this.isEdit=true; this.dialog=true; },
    async save() {
      if (this.isEdit) await API.userUpdate(this.form);
      else await API.userSave(this.form);
      this.$message.success('保存成功');
      this.dialog=false; this.load();
    },
    del(row) {
      this.$confirm('确认删除该用户？','提示',{type:'warning'}).then(async () => {
        await API.userDel(row.id);
        this.$message.success('删除成功'); this.load();
      }).catch(()=>{});
    }
  },
  mounted() { this.load(); }
});

/* =================== 9. 公告管理 =================== */
register('notice-view', {
  props: ['user'],
  data() {
    return {
      list: [], page: newPage(), query: { title:'' },
      dialog: false, form: {}, isEdit: false,
      canEdit: false
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.title" placeholder="标题" clearable style="width:220px"></el-input>
      <el-button type="primary" icon="search" @click="load">查询</el-button>
      <el-button v-if="canEdit" type="success" icon="plus" @click="openAdd">发布公告</el-button>
    </div>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="id" label="ID" width="60"></el-table-column>
      <el-table-column prop="title" label="标题"></el-table-column>
      <el-table-column prop="content" label="内容" show-overflow-tooltip></el-table-column>
      <el-table-column prop="createTime" label="发布时间" width="170"></el-table-column>
      <el-table-column v-if="canEdit" label="操作" width="160">
        <template #default="s">
          <div style="display:flex;gap:6px">
            <el-button size="small" @click="openEdit(s.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="del(s.row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination background layout="total,prev,pager,next" :total="page.total"
        v-model:current-page="page.current" v-model:page-size="page.size"
        @current-change="load" @size-change="load"></el-pagination>
    </div>

    <el-dialog :title="isEdit?'编辑公告':'发布公告'" v-model="dialog" width="600px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title"></el-input></el-form-item>
        <el-form-item label="内容"><el-input type="textarea" :rows="6" v-model="form.content"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    async load() {
      const p = { current: this.page.current, size: this.page.size, ...this.query };
      const r = await API.noticePage(p);
      this.list = r.data.records || [];
      this.page.total = r.data.total || 0;
    },
    openAdd() { this.form = {}; this.isEdit=false; this.dialog=true; },
    openEdit(row) { this.form = Object.assign({}, row); this.isEdit=true; this.dialog=true; },
    async save() {
      if (this.isEdit) await API.noticeUpdate(this.form);
      else await API.noticeSave(this.form);
      this.$message.success('保存成功');
      this.dialog=false; this.load();
    },
    del(row) {
      this.$confirm('确认删除该公告？','提示',{type:'warning'}).then(async () => {
        await API.noticeDel(row.id);
        this.$message.success('删除成功'); this.load();
      }).catch(()=>{});
    }
  },
  mounted() { this.canEdit = (this.user && this.user.role === 'ADMIN'); this.load(); }
});

/* =================== 新增特色模块 =================== */
/* =================== 10. AI 照片异常识别 =================== */
register('ai-recognize-view', {
  data() {
    return {
      photoPaths: [], remark: '', recognizeResult: null,
      records: [], loading: false, uploading: false
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar"><h3 style="margin:0">AI 巡检照片异常识别</h3></div>
    <el-card header="照片识别" style="margin-bottom:16px">
      <el-form :inline="false">
        <el-form-item label="现场照片">
          <el-button icon="upload2" @click="$refs.aiFile.click()" :loading="uploading">
            {{ uploading ? '上传中...' : '选择照片（可多张）' }}
          </el-button>
          <input ref="aiFile" type="file" accept="image/*" multiple style="display:none" @change="onFileSelected" />
          <span style="margin-left:10px;color:#909399;font-size:12px">已选 {{ photoPaths.length }} 张</span>
        </el-form-item>
        <!-- 多图网格预览 -->
        <el-form-item v-if="photoPaths.length>0">
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <div v-for="(p,i) in photoPaths" :key="i" style="position:relative">
              <el-image :src="p" style="width:120px;height:90px;border:1px solid #ddd;border-radius:4px" fit="cover"
                        :preview-src-list="photoPaths" :initial-index="i"></el-image>
              <div style="position:absolute;top:2px;right:2px;background:rgba(0,0,0,.5);border-radius:3px;cursor:pointer" @click.stop="removePhoto(i)">
                <i class="el-icon-close" style="color:#fff;font-size:12px;padding:2px 4px"></i>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="巡检说明">
          <el-input v-model="remark" placeholder="如：渗漏、锈蚀、裂纹等关键词可提升识别准确率" style="width:320px"></el-input>
          <el-button type="primary" icon="magic-stick" @click="doRecognize" :loading="loading" style="margin-left:10px">AI 识别</el-button>
        </el-form-item>
      </el-form>
      <div v-if="recognizeResult" style="margin-top:14px;padding:14px;background:#f6ffed;border:1px solid #b3e59d;border-radius:4px">
        <div style="display:flex;justify-content:space-between">
          <div><b>AI 识别结果</b> <el-tag :type="recognizeResult.isNormal?'success':'danger'" size="small">{{ recognizeResult.faultType }}</el-tag></div>
          <div style="color:#909399;font-size:13px">引擎：{{ recognizeResult.aiEngine }}</div>
        </div>
        <p style="margin:10px 0;color:#303133">{{ recognizeResult.faultDesc }}</p>
        <el-progress :percentage="Math.round(recognizeResult.confidence*100)" :color="recognizeResult.isNormal?'#67c23a':'#f56c6c'"></el-progress>
        <div style="margin-top:10px;color:#909399;font-size:12px">置信度：{{ (recognizeResult.confidence*100).toFixed(1) }}%</div>
      </div>
    </el-card>
    <el-card header="历史 AI 识别记录">
      <el-table :data="records" size="small" border>
        <el-table-column label="图片" width="110">
          <template #default="s">
            <div v-if="parsePhotos(s.row.photoPath).length">
              <el-image :src="parsePhotos(s.row.photoPath)[0]" style="width:60px;height:60px" fit="cover"
                        :preview-src-list="parsePhotos(s.row.photoPath)" :initial-index="0"></el-image>
              <div v-if="parsePhotos(s.row.photoPath).length>1" style="color:#909399;font-size:11px">+{{ parsePhotos(s.row.photoPath).length-1 }} 张</div>
            </div>
            <span v-else style="color:#ccc">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="faultType" label="故障类型" width="120"></el-table-column>
        <el-table-column prop="faultDesc" label="AI 描述" show-overflow-tooltip></el-table-column>
        <el-table-column label="置信度" width="120">
          <template #default="s">{{ (s.row.confidence*100).toFixed(1) }}%</template>
        </el-table-column>
        <el-table-column prop="recognizeTime" label="识别时间" width="170"></el-table-column>
      </el-table>
    </el-card>
  </div>`,
  methods: {
    parsePhotos(s) { if(!s) return []; return s.split(',').filter(x=>x.trim()); },
    async onFileSelected(e) {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const tooBig = files.find(f => f.size > 10*1024*1024);
      if (tooBig) { this.$message.error('单张图片不能超过 10MB'); return; }
      this.uploading = true;
      const token = localStorage.getItem('token') || '';
      let okCount = 0, failCount = 0;
      for (const file of files) {
        try {
          const fd = new FormData();
          fd.append('file', file);
          const resp = await axios.post('/api/file/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data', 'Authorization': 'Bearer ' + token }
          });
          if (resp.data.code === 200) {
            this.photoPaths.push(resp.data.data.path);
            okCount++;
          } else { failCount++; }
        } catch { failCount++; }
      }
      this.uploading = false;
      e.target.value = '';
      this.recognizeResult = null;
      if (okCount) this.$message.success(`成功上传 ${okCount} 张${failCount? '，失败 '+failCount+' 张':''}`);
      else this.$message.error('上传失败');
    },
    async removePhoto(i) {
      const p = this.photoPaths[i];
      if(!p) return;
      try { await API.deleteUpload(p); } catch(e){}
      this.photoPaths.splice(i, 1);
    },
    async doRecognize(){
      if(!this.photoPaths.length){ this.$message.warning('请先上传至少 1 张照片'); return; }
      this.loading = true;
      try {
        // 多图用逗号拼接，AI 后端只取第一张做识别（规则引擎模拟）
        const pathStr = this.photoPaths.join(',');
        const r = await API.aiRecognize(pathStr, this.remark, null);
        this.recognizeResult = r.data;
        this.$message.success('AI 识别完成');
        this.loadRecords();
      } finally { this.loading = false; }
    },
    async loadRecords(){ const r = await API.aiRecords(); this.records = r.data || []; }
  },
  mounted(){ this.loadRecords(); }
});

/* =================== 11. 故障知识库（模拟 RAG 检索） =================== */
register('knowledge-view', {
  data() {
    return { keyword: '', list: [], loading: false, dialog: false, form: {}, isEdit: false };
  },
  computed: {
    isAdmin() {
      const u = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return u.role === 'ADMIN';
    }
  },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <h3 style="margin:0">故障案例知识库</h3>
      <el-input v-model="keyword" placeholder="输入故障关键词（如 渗漏/锈蚀）" clearable style="width:260px" @keyup.enter="search"></el-input>
      <el-button type="primary" icon="search" @click="search" :loading="loading">智能检索</el-button>
      <el-button icon="refresh" @click="reset">全部案例</el-button>
      <el-button v-if="isAdmin" type="success" icon="plus" @click="openAdd">新增案例</el-button>
    </div>
    <el-alert v-if="keyword" :title="'关键词「' + keyword + '」 检索到 ' + list.length + ' 条相关案例'" type="success" show-icon :closable="false" style="margin-bottom:12px"></el-alert>
    <el-table :data="list" border stripe size="default">
      <el-table-column prop="faultType" label="故障类型" width="110"></el-table-column>
      <el-table-column prop="faultSymptom" label="故障现象" show-overflow-tooltip></el-table-column>
      <el-table-column prop="faultCause" label="故障原因" show-overflow-tooltip></el-table-column>
      <el-table-column prop="repairPlan" label="维修方案" show-overflow-tooltip></el-table-column>
      <el-table-column prop="replaceParts" label="更换配件" show-overflow-tooltip></el-table-column>
      <el-table-column prop="deviceType" label="适用设备" width="100"></el-table-column>
      <el-table-column label="命中" width="70"><template #default="s"><el-tag size="small" type="info">{{ s.row.hitCount || 0 }}</el-tag></template></el-table-column>
      <el-table-column v-if="isAdmin" label="操作" width="140">
        <template #default="s">
          <div style="display:flex;gap:6px">
            <el-button size="small" @click="openEdit(s.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="del(s.row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog :title="isEdit?'编辑案例':'新增案例'" v-model="dialog" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="故障类型"><el-input v-model="form.faultType" placeholder="如 管道渗漏"></el-input></el-form-item>
        <el-form-item label="故障现象"><el-input type="textarea" v-model="form.faultSymptom" placeholder="关键词用逗号分隔效果更佳"></el-input></el-form-item>
        <el-form-item label="故障原因"><el-input type="textarea" v-model="form.faultCause"></el-input></el-form-item>
        <el-form-item label="维修方案"><el-input type="textarea" v-model="form.repairPlan"></el-input></el-form-item>
        <el-form-item label="更换配件"><el-input v-model="form.replaceParts"></el-input></el-form-item>
        <el-form-item label="适用设备"><el-input v-model="form.deviceType" placeholder="如 管道/水泵/阀门"></el-input></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    async search(){ this.loading=true; try { const r = await API.knowledgeSearch(this.keyword); this.list = r.data || []; } finally { this.loading=false; } },
    async reset(){ this.keyword=''; const r = await API.knowledgeList(); this.list = r.data || []; },
    openAdd(){ this.form={}; this.isEdit=false; this.dialog=true; },
    openEdit(row){ this.form=Object.assign({},row); this.isEdit=true; this.dialog=true; },
    async save(){
      this.isEdit ? await API.knowledgeUpdate(this.form) : await API.knowledgeSave(this.form);
      this.$message.success('保存成功'); this.dialog=false; this.reset();
    },
    del(row){ this.$confirm('确认删除？','提示',{type:'warning'}).then(async()=>{ await API.knowledgeDel(row.id); this.$message.success('已删除'); this.reset(); }).catch(()=>{}); }
  },
  mounted(){ this.reset(); }
});

/* =================== 12. 农时联动维保提醒 =================== */
register('farming-view', {
  data() {
    return {
      list: [], areas: [],
      checkArea: '', checkDate: '', checkResult: null,
      dialog: false, form: {}, isEdit: false
    };
  },
  computed: {
    isAdmin() {
      const u = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return u.role === 'ADMIN';
    }
  },
  template: `
  <div class="page-card">
    <div class="toolbar"><h3 style="margin:0">农时联动维保提醒</h3></div>
    <el-card header="农忙窗口检查" style="margin-bottom:16px">
      <el-form :inline="true">
        <el-form-item label="片区">
          <el-select v-model="checkArea" placeholder="选择或输入片区地址" filterable allow-create default-first-option clearable style="width:220px" @change="onAreaChange">
            <el-option v-for="a in areas" :key="a" :label="a" :value="a"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="检查日期">
          <el-date-picker v-model="checkDate" type="date" value-format="yyyy-MM-dd" style="width:150px"></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="search" @click="doCheck">检查是否农忙</el-button>
          <el-button icon="time" @click="doSuggest">获取建议维保日期</el-button>
        </el-form-item>
      </el-form>
      <div v-if="checkResult" :style="{marginTop:'12px',padding:'12px',borderRadius:'4px',border:'1px solid',background:checkResult.isBusy?'#fef0f0':'#f0f9eb',borderColor:checkResult.isBusy?'#fbc4c4':'#b3e59d'}">
        <div><b>{{ checkResult.isBusy ? '当前处于农忙窗口期' : '当前非农忙期，适合安排维保' }}</b></div>
        <div style="color:#606266;marginTop:'6px'">{{ checkResult.busyInfo || '无农忙记录，可自由安排维保' }}</div>
        <div v-if="checkResult.isBusy && checkResult.suggestDate" style="marginTop:'6px';color:#2d8c5a">→ 建议维保日期：{{ checkResult.suggestDate }}</div>
      </div>
    </el-card>
    <el-card header="农时记录管理">
      <div class="toolbar"><el-button v-if="isAdmin" type="success" icon="plus" @click="openAdd">新增农时记录</el-button></div>
      <el-table :data="list" border stripe size="default">
        <el-table-column prop="cropName" label="作物" width="100"></el-table-column>
        <el-table-column prop="area" label="片区" width="120"></el-table-column>
        <el-table-column prop="irrigationCycle" label="灌溉周期说明"></el-table-column>
        <el-table-column prop="busyStart" label="农忙开始" width="120"></el-table-column>
        <el-table-column prop="busyEnd" label="农忙结束" width="120"></el-table-column>
        <el-table-column v-if="isAdmin" label="操作" width="140">
          <template #default="s">
            <div style="display:flex;gap:6px">
              <el-button size="small" @click="openEdit(s.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="del(s.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog :title="isEdit?'编辑农时':'新增农时记录'" v-model="dialog" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="作物名称"><el-input v-model="form.cropName" placeholder="如 冬小麦/玉米"></el-input></el-form-item>
        <el-form-item label="片区">
          <el-select v-model="form.area" filterable allow-create default-first-option placeholder="选择或输入片区" style="width:100%" @change="onAreaChange">
            <el-option v-for="a in areas" :key="a" :label="a" :value="a"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="灌溉周期"><el-input v-model="form.irrigationCycle" placeholder="如 春灌2次"></el-input></el-form-item>
        <el-form-item label="农忙开始"><el-date-picker v-model="form.busyStart" type="date" value-format="yyyy-MM-dd" style="width:100%"></el-date-picker></el-form-item>
        <el-form-item label="农忙结束"><el-date-picker v-model="form.busyEnd" type="date" value-format="yyyy-MM-dd" style="width:100%"></el-date-picker></el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </el-dialog>
  </div>`,
  methods: {
    async loadAreas(){ const r = await API.farmingAreas(); this.areas = r.data || []; },
    onAreaChange(val){ if(val && this.areas.indexOf(val)===-1){ this.areas.push(val); } },
    async doCheck(){ const r = await API.farmingCheck(this.checkArea, this.checkDate); this.checkResult = r.data; },
    async doSuggest(){ const r = await API.farmingSuggest(this.checkArea, this.checkDate); this.checkResult = { isBusy: false, suggestDate: r.data.suggestedDate, busyInfo: '建议维保日期已计算' }; },
    async load(){ const r = await API.farmingList(); this.list = r.data || []; },
    openAdd(){ this.form={}; this.isEdit=false; this.dialog=true; },
    openEdit(row){ this.form=Object.assign({},row); this.isEdit=true; this.dialog=true; },
    async save(){ this.isEdit ? await API.farmingUpdate(this.form) : await API.farmingSave(this.form); this.$message.success('保存成功'); this.dialog=false; this.load(); this.loadAreas(); },
    del(row){ this.$confirm('确认删除？','提示',{type:'warning'}).then(async()=>{ await API.farmingDel(row.id); this.$message.success('已删除'); this.load(); }).catch(()=>{}); }
  },
  mounted(){ this.load(); this.loadAreas(); this.checkDate = new Date().toISOString().slice(0,10); this.doCheck(); }
});

/* =================== 13. 片区故障热力图（ECharts） =================== */
register('heatmap-view', {
  data() { return { data: {}, chart: null }; },
  template: `
  <div class="page-card">
    <div class="toolbar">
      <h3 style="margin:0">片区故障热力图可视化</h3>
      <el-button icon="refresh" @click="load">刷新数据</el-button>
    </div>
    <el-row :gutter="16">
      <el-col :span="14">
        <div id="heatmapChart" style="width:100%;height:460px;background:#fff;border-radius:4px"></div>
      </el-col>
      <el-col :span="10">
        <el-card header="片区故障统计">
          <el-table :data="data.points || []" size="small" border>
            <el-table-column prop="area" label="片区" width="80"></el-table-column>
            <el-table-column prop="faultCnt" label="故障设备" width="90"></el-table-column>
            <el-table-column prop="orderCnt" label="工单数" width="80"></el-table-column>
            <el-table-column prop="total" label="合计" width="70"></el-table-column>
          </el-table>
        </el-card>
        <el-card header="故障设备分布" style="marginTop:'12px'">
          <el-table :data="data.faultByArea || []" size="small" border>
            <el-table-column prop="name" label="片区"></el-table-column>
            <el-table-column prop="cnt" label="故障数量"></el-table-column>
          </el-table>
        </el-card>
        <el-card header="工单片区分布" style="marginTop:'12px'">
          <el-table :data="data.orderByArea || []" size="small" border>
            <el-table-column prop="name" label="片区"></el-table-column>
            <el-table-column prop="cnt" label="工单数量"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>`,
  methods: {
    async load(){
      const r = await API.statsHeatmap();
      this.data = r.data || {};
      this.$nextTick(()=>{ if(this.chart) this.chart.dispose(); this.render(); });
    },
    render(){
      this.chart = echarts.init(document.getElementById('heatmapChart'));
      const points = this.data.points || [];
      const cells = this.data.cells || [];
      const xLabels = this.data.xAxis || [];
      const yLabels = this.data.yAxis || [];
      const maxVal = Math.max(1, ...cells.map(c=>c[2]||0));
      const option = {
        title: { text: '乡镇片区故障热力分布', left: 'center', textStyle: { fontSize: 16 } },
        tooltip: {
          formatter: p => {
            const area = xLabels[p.data[0]] || '';
            const metric = yLabels[p.data[1]] || '';
            const pt = points.find(x=>x.x===p.data[0]);
            let extra = '';
            if (pt) extra = '<br/>故障设备：'+pt.faultCnt+'　工单：'+pt.orderCnt;
            return '<b>'+area+'</b><br/>'+metric+'：<b>'+p.data[2]+'</b>'+extra;
          }
        },
        grid: { top: 70, bottom: 90, left: 90, right: 40 },
        xAxis: { type: 'category', data: xLabels, splitArea: { show: true }, name: '片区',
          axisLabel: { fontSize: 13, fontWeight: 600 } },
        yAxis: { type: 'category', data: yLabels, splitArea: { show: true },
          axisLabel: { fontSize: 13 } },
        visualMap: { min: 0, max: maxVal, calculable: true, orient: 'horizontal', left: 'center', bottom: 0,
          inRange: { color: ['#e0f3db','#a8ddb5','#7bccc4','#4eb3d3','#2b8cbe','#08589e'] } },
        series: [{ name: '故障热力', type: 'heatmap', data: cells,
          label: { show: true, formatter: p => p.data[2], color: '#1a1a1a', fontSize: 14, fontWeight: 600 },
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,.4)' } } }]
      };
      this.chart.setOption(option);
    }
  },
  mounted(){ this.load(); window.addEventListener('resize', ()=>{ if(this.chart) this.chart.resize(); }); }
});

/* =================== 14. 智能巡检路线推荐（AI 贪心最近邻 + 区域聚类）=================== */
register('route-view', {
  data() {
    return {
      area: '', start: '', loading: false, result: null,
      areaOptions: [{ value: '', label: '全部片区' }]
    };
  },
  template: `
  <div class="page-card">
    <div class="toolbar"><h3 style="margin:0">智能巡检路线推荐（AI 贪心最近邻 + 区域聚类）</h3></div>
    <el-card header="AI 路线规划" style="margin-bottom:16px">
      <el-form :inline="true">
        <el-form-item label="巡检片区">
          <el-select v-model="area" placeholder="选择或输入片区" style="width:160px" clearable filterable allow-create default-first-option>
            <el-option v-for="a in areaOptions" :key="a.value" :label="a.label" :value="a.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="起点位置（可选）">
          <el-input v-model="start" placeholder="如：1组泵站" style="width:180px" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="position" @click="plan" :loading="loading">AI 规划最优路线</el-button>
          <el-button v-if="result" icon="refresh-left" @click="reset">重新规划</el-button>
        </el-form-item>
      </el-form>
      <div v-if="result" style="margin-top:10px">
        <el-alert :title="'算法：' + result.algorithm + '，' + result.hint" type="info" :closable="false" style="margin-bottom:10px"></el-alert>
        <el-row :gutter="10">
          <el-col :span="6"><el-statistic title="巡检点数量" :value="result.deviceCount" suffix="台"></el-statistic></el-col>
          <el-col :span="6"><el-statistic title="预估步行距离" :value="result.totalDistance" suffix="米"></el-statistic></el-col>
          <el-col :span="6"><el-statistic title="巡检用时" :value="result.checkMinutes" suffix="分钟"></el-statistic></el-col>
          <el-col :span="6"><el-statistic title="总预计用时" :value="result.totalMinutes" suffix="分钟" :value-style="{color:'#67c23a'}"></el-statistic></el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 地图可视化：关键是 position:relative + overflow:hidden 防止溢出覆盖菜单 -->
    <el-card v-if="result" header="路线地图（模拟坐标）" style="margin-bottom:16px">
      <div ref="map" style="position:relative;width:100%;height:320px;border:1px solid #ebeef5;border-radius:4px;background:#fafbfc;overflow:hidden"></div>
    </el-card>

    <!-- 路线步骤 -->
    <el-card v-if="result" header="推荐巡检顺序">
      <el-timeline>
        <el-timeline-item v-for="(s,i) in result.steps" :key="s.deviceId"
          :timestamp="s.location" :placement="'top'"
          :color="i===0?'#67c23a':i===result.steps.length-1?'#f56c6c':'#409eff'"
          :size="'large'">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <b style="font-size:15px">{{ s.seq }}. {{ s.deviceCode }} {{ s.deviceName }}</b>
              <el-tag size="small" style="margin-left:6px">{{ s.area }}</el-tag>
              <el-tag v-if="s.status==='FAULT'" type="danger" size="small" style="margin-left:4px">⚠ 故障</el-tag>
              <el-tag v-else-if="s.status==='NORMAL'" type="success" size="small" style="margin-left:4px">正常</el-tag>
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
      <div style="margin-top:12px;text-align:center;color:#909399;font-size:13px">
        点击"开始巡检"后，系统自动标记第一个巡检点为当前位置
      </div>
    </el-card>
  </div>`,
  methods: {
    async loadAreas() {
      try {
        const r = await API.deviceList();
        const devices = r.data || [];
        const set = new Set();
        devices.forEach(d => { if (d.area) set.add(d.area.trim()); });
        this.areaOptions = [{ value: '', label: '全部片区' }];
        set.forEach(a => this.areaOptions.push({ value: a, label: a }));
      } catch (e) { /* 忽略 */ }
    },
    reset() {
      this.result = null;
      this.area = '';
      this.start = '';
    },
    async plan() {
      this.loading = true;
      try {
        const r = await API.routeSuggest(this.area, this.start);
        this.result = r.data;
        this.$nextTick(() => this.drawMap());
        this.$message.success('AI 路线规划完成');
      } catch (e) {
        this.$message.error('路线规划失败：' + (e.response?.data?.msg || e.message));
      } finally { this.loading = false; }
    },
    drawMap() {
      const steps = this.result.steps;
      const map = this.$refs.map;
      if (!map || !steps.length) return;
      map.innerHTML = '';

      // 从 steps 里提取唯一片区名，动态分配色块位置（2 列网格）
      const areaNames = [...new Set(steps.map(s => s.area).filter(Boolean))];
      const palette = [
        'rgba(103,194,58,0.1)', 'rgba(64,158,255,0.1)', 'rgba(230,162,60,0.12)',
        'rgba(245,108,108,0.1)', 'rgba(144,147,153,0.1)', 'rgba(64,201,198,0.1)'
      ];
      areaNames.forEach((name, idx) => {
        const col = idx % 2, row = Math.floor(idx / 2);
        const box = document.createElement('div');
        box.style.cssText = `position:absolute;left:${col*50+5}%;top:${row*50+5}%;width:40%;height:40%;background:${palette[idx % palette.length]};border:1px dashed #ccc;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#666;font-size:14px;font-weight:bold`;
        box.textContent = name;
        map.appendChild(box);
      });

      // 设备坐标：按片区分组，组内按序号均匀分布
      const areaGroups = {};
      steps.forEach(s => {
        const a = s.area || '未分区';
        if (!areaGroups[a]) areaGroups[a] = [];
        areaGroups[a].push(s);
      });
      const coords = {};
      Object.entries(areaGroups).forEach(([area, devs]) => {
        const aIdx = areaNames.indexOf(area);
        const col = aIdx % 2, row = Math.floor(aIdx / 2);
        const baseX = col * 50 + 10, baseY = row * 50 + 10;
        devs.forEach((d, i) => {
          const subCol = i % 2, subRow = Math.floor(i / 2);
          coords[d.deviceId] = [baseX + subCol * 20 + 5, baseY + subRow * 15 + 5];
        });
      });

      // SVG 连线
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.position = 'absolute';
      svg.style.left = '0'; svg.style.top = '0';
      svg.style.pointerEvents = 'none';
      let points = '';
      steps.forEach(s => {
        const c = coords[s.deviceId] || [50, 50];
        points += `${c[0]}%,${c[1]}% `;
      });
      const poly = document.createElementNS(svgNS, 'polyline');
      poly.setAttribute('points', points.trim());
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', '#409eff');
      poly.setAttribute('stroke-width', '2');
      poly.setAttribute('stroke-dasharray', '6,4');
      svg.appendChild(poly);
      map.appendChild(svg);

      // 设备圆点 + 序号 + 标签
      steps.forEach((s, i) => {
        const c = coords[s.deviceId] || [50, 50];
        const dot = document.createElement('div');
        dot.style.cssText = `position:absolute;left:calc(${c[0]}% - 14px);top:calc(${c[1]}% - 14px);width:28px;height:28px;border-radius:50%;background:${i===0?'#67c23a':i===steps.length-1?'#f56c6c':'#409eff'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;box-shadow:0 2px 6px rgba(0,0,0,.3);z-index:2`;
        dot.textContent = i + 1;
        dot.title = s.deviceCode + ' ' + s.deviceName + ' · ' + s.area;
        map.appendChild(dot);

        const label = document.createElement('div');
        label.style.cssText = `position:absolute;left:${c[0]}%;top:calc(${c[1]}% + 16px);transform:translateX(-50%);font-size:11px;color:#303133;background:rgba(255,255,255,.85);padding:1px 4px;border-radius:2px;white-space:nowrap;z-index:2`;
        label.textContent = s.deviceCode;
        map.appendChild(label);
      });
    }
  },
  mounted() { this.loadAreas(); }
});

/* =========================================================
 * AI 巡检助手：右下角悬浮球 + 对话式填报
 * 仅巡检员挂载。底层复用现有接口：
 *   /api/device/list  /api/file/upload  /api/ai/recognize
 *   /api/record       /api/order/report
 * 不新增后端接口，前端把“填表”拆成“一问一答”。
 * ========================================================= */
register('ai-assistant', {
  props: { user: { type: Object, default: () => ({}) } },
  data() {
    return {
      open: false,
      messages: [],
      typing: false,
      busy: false,
      step: '',
      devices: [],
      devicePick: null,
      current: null,
      photoUrl: '',
      aiResult: null,
      draft: '',
      pendingFault: '',
      pos: { x: null, y: null },
      dragMoved: false
    };
  },
  template: `
    <div class="ai-assist" :style="assistStyle">
      <div class="ai-fab" :class="{ 'ai-fab--pulse': !open }" @mousedown="onDragStart" @click="toggle">
        <img src="/img/ai-avatar.svg" alt="AI" style="width:72%;height:72%;object-fit:contain;display:block">
        <span class="ai-fab-tag">AI</span>
      </div>

      <transition name="ai-pop">
        <div class="ai-panel" v-show="open">
          <div class="ai-hd">
            <div class="ai-hd-l">
              <div class="ai-ava"><img src="/img/ai-avatar.svg" alt="AI" style="width:72%;height:72%;object-fit:contain;display:block"></div>
              <div>
                <div class="ai-title">AI 巡检助手</div>
                <div class="ai-status"><i class="ai-dot"></i>在线 · 本地识别引擎</div>
              </div>
            </div>
            <div class="ai-hd-r">
              <el-button type="text" icon="refresh" @click="reset">重来</el-button>
              <el-button type="text" icon="close" @click="open=false"></el-button>
            </div>
          </div>

          <div class="ai-body" ref="body">
            <div v-for="(m, i) in messages" :key="i" class="ai-row" :class="m.role">
              <div class="ai-ava-sm" v-if="m.role==='ai'"><img src="/img/ai-avatar.svg" alt="AI" style="width:72%;height:72%;object-fit:contain;display:block"></div>
              <div class="ai-bub" :class="'ai-bub--' + m.role">
                <el-image v-if="m.type==='image'" :src="m.text" :preview-src-list="[m.text]"
                          fit="cover" style="width:150px;height:110px;border-radius:6px;display:block"></el-image>
                <span v-else>{{ m.text }}</span>
              </div>
            </div>
            <div v-if="typing" class="ai-row ai">
              <div class="ai-ava-sm"><img src="/img/ai-avatar.svg" alt="AI" style="width:72%;height:72%;object-fit:contain;display:block"></div>
              <div class="ai-bub ai-bub--ai ai-typing"><i></i><i></i><i></i></div>
            </div>
          </div>

          <div class="ai-foot">
            <template v-if="step==='photo'">
              <el-button type="primary" size="small" icon="camera" :loading="busy"
                         @click="$refs.file.click()">拍照 / 选图</el-button>
              <el-button size="small" @click="skipPhoto">跳过照片</el-button>
            </template>
            <template v-else-if="step==='judge'">
              <el-button type="success" size="small" @click="judge(true)">运行正常，打卡</el-button>
              <el-button type="danger" size="small" @click="judge(false)">发现异常，报修</el-button>
            </template>
            <template v-else-if="step==='done'">
              <el-button type="primary" size="small" @click="reset">再填一条</el-button>
            </template>
            <template v-else>
              <div style="display:flex;gap:8px;width:100%;margin-bottom:8px">
                <el-select v-model="devicePick" size="small" filterable allow-create default-first-option
                           placeholder="选择或直接输入设备名" class="ai-grow" style="flex:1"
                           @change="onDeviceChange">
                  <el-option v-for="d in devices" :key="d.id"
                             :label="d.deviceName + (d.area ? ' · ' + d.area : '')" :value="d.id"></el-option>
                </el-select>
                <el-button type="primary" size="small" :disabled="devicePick===null || devicePick===''"
                           @click="confirmDevice">开始填报</el-button>
              </div>
            </template>
            <div style="display:flex;gap:8px;width:100%">
              <el-input v-model="draft" size="small" clearable
                        placeholder="也可以直接说：查待审核工单 / 怎么修渗漏 / 报修 管道漏水"
                        @keyup.enter="send"></el-input>
              <el-button type="primary" size="small" :disabled="!draft || !draft.trim()"
                         @click="send">发送</el-button>
            </div>
          </div>

          <input ref="file" type="file" accept="image/*" style="display:none" @change="onFile">
        </div>
      </transition>
    </div>`,
  computed: {
    assistStyle() {
      if (this.pos.x === null) return { right: '24px', bottom: '24px' };
      return { left: this.pos.x + 'px', top: this.pos.y + 'px', right: 'auto', bottom: 'auto' };
    }
  },
  methods: {
    onDragStart(e) {
      e.preventDefault();
      const el = this.$el;
      const rect = el.getBoundingClientRect();
      this.dragMoved = false;
      const startX = e.clientX, startY = e.clientY;
      const offX = startX - rect.left, offY = startY - rect.top;
      const onMove = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) this.dragMoved = true;
        let x = ev.clientX - offX, y = ev.clientY - offY;
        x = Math.max(0, Math.min(x, window.innerWidth - rect.width));
        y = Math.max(0, Math.min(y, window.innerHeight - rect.height));
        this.pos = { x, y };
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    },
    toggle() {
      if (this.dragMoved) { this.dragMoved = false; return; }
      this.open = !this.open;
      if (this.open && this.messages.length === 0) this.greet();
    },
    greet() {
      const name = (this.user && this.user.realName) || '';
      const isOps = this.user && this.user.role === 'OPS';
      this.loadDevices();
      if (isOps) {
        this.push('ai', '您好，' + name + '。我可以帮您查待审核工单、查维修方案，也可以直接报修，或者说出设备名开始巡检填报。');
        this.step = '';
      } else {
        this.push('ai', '您好，' + name + '。今天要填报哪台设备的巡检记录？可以在下面选，也可以直接输入设备名。');
        this.step = 'device';
      }
    },
    loadDevices() {
      API.deviceList().then(res => { this.devices = res.data || []; }).catch(() => {});
    },
    onDeviceChange(v) {
      if (v !== null && v !== '') this.confirmDevice();
    },
    confirmDevice() {
      const v = this.devicePick;
      const picked = this.devices.find(d => d.id === v);
      if (picked) {
        this.current = { id: picked.id, name: picked.deviceName, code: picked.deviceCode, area: picked.area };
      } else {
        this.current = { id: null, name: String(v).trim(), code: '', area: '' };
      }
      this.push('user', this.current.name);
      this.push('ai', '收到：' + this.current.name + '。请拍一张设备现场照片，我先做一次异常核验。');
      this.step = 'photo';
    },
    onFile(e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      this.busy = true;
      API.upload(file).then(res => {
        this.photoUrl = res.data.path;
        this.busy = false;
        this.push('user', this.photoUrl, 'image');
        this.think('照片已收到，正在识别设备外观…', 1200, () => this.doRecognize());
      }).catch(() => {
        this.busy = false;
        this.push('ai', '照片上传失败，请重试，或点“跳过照片”直接手工填报。');
      });
    },
    doRecognize() {
      this.typing = true;
      this.scrollBottom();
      API.aiRecognize(this.photoUrl, this.current ? (this.current.name || '') : '', null).then(res => {
        this.typing = false;
        this.aiResult = res.data;
        const conf = Math.round((res.data.confidence || 0) * 100);
        if (res.data.isNormal) {
          this.push('ai', '识别完成：外观未见明显异常（置信度 ' + conf + '%）。请确认设备运行状态。');
        } else {
          this.push('ai', '识别完成：疑似【' + res.data.faultType + '】——' + (res.data.faultDesc || '') +
                     '，置信度 ' + conf + '%。请确认设备运行状态。');
        }
        this.step = 'judge';
      }).catch(() => {
        this.typing = false;
        this.push('ai', '识别服务暂时不可用，可直接确认运行状态，不影响填报。');
        this.step = 'judge';
      });
    },
    skipPhoto() {
      this.photoUrl = '';
      this.aiResult = null;
      this.push('user', '跳过照片');
      this.push('ai', '好的，照片可以后补。请确认设备运行状态。');
      this.step = 'judge';
    },
    judge(normal, silent) {
      if (this.busy) return;
      if (!silent) this.push('user', normal ? '运行正常，打卡' : '发现异常，帮我报修');
      const remark = this.pendingFault
        ? ('报修描述：' + this.pendingFault)
        : (this.aiResult
          ? ('AI识别：' + this.aiResult.faultType + '；' + (this.aiResult.faultDesc || ''))
          : 'AI助手快捷填报');
      const faultDesc = this.pendingFault
        ? this.pendingFault
        : (this.aiResult
          ? (this.aiResult.faultType + '：' + (this.aiResult.faultDesc || ''))
          : '');
      const record = {
        deviceId: this.current.id,
        deviceNameText: this.current.id ? null : this.current.name,
        taskNameText: 'AI助手自助巡检',
        isNormal: normal ? 1 : 0,
        photoPath: this.photoUrl,
        remark: remark
      };
      this.busy = true;
      API.recordSubmit(record).then(() => {
        if (normal) {
          this.busy = false;
          this.push('ai', '已完成巡检打卡，设备状态记为正常，台账已同步到管理端。辛苦了。');
          this.step = 'done';
          return null;
        }
        const order = {
          deviceId: this.current.id,
          deviceNameText: this.current.id ? null : this.current.name,
          faultDesc: faultDesc || '巡检发现设备异常，请尽快处理'
        };
        return API.orderReport(order).then(r => {
          this.busy = false;
          const code = (r.data && r.data.orderCode) || '';
          this.push('ai', '已完成巡检打卡并提交报修工单' + (code ? '（单号 ' + code + '）' : '') +
                     '，当前状态：待审核，运维端会尽快派单。');
          this.step = 'done';
        });
      }).catch(err => {
        this.busy = false;
        this.push('ai', '提交失败：' + ((err && err.message) || '未知错误') + '。可点右上角“重来”再试。');
      });
    },
    /* ---------- 自由输入：按意图路由，不接大模型 ---------- */
    send() {
      const text = (this.draft || '').trim();
      if (!text || this.busy) return;
      this.draft = '';
      this.push('user', text);
      this.respond(text);
    },
    respond(text) {
      // 1) 报修：支持“报修 管道漏水”这类短指令
      const repair = text.match(/^(?:我要|帮我|请)?报修[：:，,\s]*(.*)$/);
      if (repair) {
        const desc = (repair[1] || '').trim() || '巡检发现设备异常';
        this.pendingFault = desc;
        if (this.current) {
          this.push('ai', '好的，已记录：“' + desc + '”。正在按这条描述提交报修…');
          this.judge(false, true);
        } else {
          this.push('ai', '好的，先确认是哪台设备？可以选，也可以直接把设备名告诉我。');
          this.step = 'device';
        }
        return;
      }
      // 2) 维修方案 / 知识库检索
      if (/(怎么修|维修方案|处理方法|如何处理|如何维修|维修办法|知识库|方案)/.test(text)) {
        const kw = text.replace(/(怎么修|维修方案|处理方法|如何处理|如何维修|维修办法|知识库|方案|的|呢|吗|？|\?)/g, '').trim() || '渗漏';
        this.typing = true;
        this.scrollBottom();
        API.knowledgeSearch(kw).then(res => {
          this.typing = false;
          const all = res.data || [];
          if (!all.length) {
            this.push('ai', '没有找到和“' + kw + '”匹配的历史案例。可以先上报一条报修，结案时再沉淀成新案例。');
            return;
          }
          let out = '找到 ' + all.length + ' 条历史案例，参考：';
          all.slice(0, 2).forEach((k, i) => {
            out += '\n' + (i + 1) + '. 【' + k.faultType + '】' + (k.faultSymptom || '');
            out += '\n   原因：' + (k.faultCause || '—');
            out += '\n   方案：' + (k.repairPlan || '—');
            if (k.replaceParts) out += '\n   配件：' + k.replaceParts;
          });
          this.push('ai', out);
        }).catch(() => {
          this.typing = false;
          this.push('ai', '知识库检索失败，请稍后再试。');
        });
        return;
      }
      // 3) 工单情况
      if (/(工单|待审核|待维修|报修单|维修进度)/.test(text)) {
        this.typing = true;
        this.scrollBottom();
        API.orderPage({ page: 1, size: 200 }).then(res => {
          this.typing = false;
          const rows = (res.data && (res.data.records || res.data.list)) || [];
          const cnt = s => rows.filter(o => o.status === s).length;
          this.push('ai', '当前工单共 ' + rows.length + ' 条：待审核 ' + cnt('PENDING_AUDIT') +
            ' 条，待维修 ' + cnt('PENDING_REPAIR') + ' 条，已维修 ' + cnt('REPAIRED') +
            ' 条，已结案 ' + cnt('CLOSED') + ' 条。');
        }).catch(() => {
          this.typing = false;
          this.push('ai', '工单查询失败，请稍后再试。');
        });
        return;
      }
      // 4) 巡检任务概况
      if (/(巡检任务|任务|待巡检)/.test(text)) {
        this.typing = true;
        this.scrollBottom();
        API.taskPage({ page: 1, size: 200 }).then(res => {
          this.typing = false;
          const rows = (res.data && (res.data.records || res.data.list)) || [];
          const done = rows.filter(t => t.status === 'DONE').length;
          this.push('ai', '共 ' + rows.length + ' 条巡检任务，已完成 ' + done + ' 条，其余可在“我的巡检任务”里看明细。');
        }).catch(() => {
          this.typing = false;
          this.push('ai', '任务查询失败，请稍后再试。');
        });
        return;
      }
      // 5) 设备阶段：把输入当成设备名
      if (this.step === 'device') {
        this.devicePick = text;
        this.confirmDevice();
        return;
      }
      // 6) 兜底
      this.push('ai', '这句话我还没学会。可以这样说：“查待审核工单”“怎么修渗漏”“报修 管道漏水”，或者直接说设备名开始巡检。');
    },
    think(text, delay, cb) {
      this.typing = true;
      this.scrollBottom();
      setTimeout(() => {
        this.typing = false;
        this.push('ai', text);
        if (cb) cb();
      }, delay);
    },
    push(role, text, type) {
      this.messages.push({ role: role, type: type || 'text', text: text });
      this.scrollBottom();
    },
    scrollBottom() {
      this.$nextTick(() => {
        const el = this.$refs.body;
        if (el) el.scrollTop = el.scrollHeight;
      });
    },
    reset() {
      this.messages = [];
      this.aiResult = null;
      this.photoUrl = '';
      this.devicePick = null;
      this.current = null;
      this.step = '';
      this.typing = false;
      this.busy = false;
      this.draft = '';
      this.pendingFault = '';
      this.greet();
    }
  }
});
