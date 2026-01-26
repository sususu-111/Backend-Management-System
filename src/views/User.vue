<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getUserAPI, delUserAPI } from '../api/user'

// 表单标题数据
const tableLabel = reactive([
  {
    prop: 'name',
    label: '姓名',
  },
  {
    prop: 'age',
    label: '年龄',
  },
  {
    prop: 'sexLabel',
    label: '性别',
  },
  {
    prop: 'birth',
    label: '出生日期',
    width: 200,
  },
  {
    prop: 'addr',
    label: '地址',
    width: 400,
  },
])
// 用户列表数据
const userList = ref([])

// 获取用户列表数据
const getUserData = async () => {
  const res = await getUserAPI(config)
  userList.value = res.list.map((item) => ({
    // 处理用户性别
    sexLabel: item.sex === 1 ? '男' : '女',
    ...item,
  }))
  config.total = res.count
}

// 搜索框数据
const formInline = reactive({
  keyWords: '',
})
// 搜索框及分页相关数据
const config = reactive({
  name: '',
  total: 0,
  page: 1,
})

// 搜索框查询处理函数
const handleSearch = () => {
  config.name = formInline.keyWords
  getUserData()
}

// 分页相关
const pageChange = (page) => {
  config.page = page
  getUserData()
}

// 删除用户
const delUser = (val) => {
  ElMessageBox.confirm('确定要删除该用户吗？', 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await delUserAPI({ id: val.id })
    ElMessage({ message: '删除成功', type: 'success' })
    // 删除成功再次获取用户列表数据
    await getUserData()
  })
}

onMounted(() => {
  getUserData()
})
</script>

<template>
  <!-- 头部——搜索框 -->
  <div class="user-header">
    <el-button type="primary">新增</el-button>
    <el-form :inline="true" :model="formInline">
      <el-form-item>
        <el-input
          placeholder="请输入用户名"
          v-model="formInline.keyWords"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </el-form-item>
    </el-form>
  </div>
  <!-- 中部——用户列表 -->
  <div class="table">
    <el-table :data="userList" style="width: 100%">
      <el-table-column
        fixed
        v-for="item in tableLabel"
        :key="item.prop"
        :prop="item.prop"
        :label="item.label"
        :width="item.width ? item.width : 125"
      />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small">编辑</el-button>
          <el-button type="danger" size="small" @click="delUser(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页器 -->
    <el-pagination
      class="pager"
      background
      layout="prev, pager, next"
      size="small"
      :total="config.total"
      @current-change="pageChange"
    />
  </div>
</template>

<style lang="less" scoped>
.user-header {
  display: flex;
  justify-content: space-between;
}
.table {
  position: relative;
  height: 520px;
  .pager {
    position: absolute;
    right: 10px;
    bottom: 30px;
  }
  .el-table {
    width: 100%;
    height: 500px;
  }
}
</style>
