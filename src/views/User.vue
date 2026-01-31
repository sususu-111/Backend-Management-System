<script setup>
import { ref, reactive, onMounted, nextTick, watch } from 'vue'
import { getUserAPI, delUserAPI, addUserAPI, editUserAPI } from '../api/user'
import { debounce } from '@/utils/debounce'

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
  if (userList.value.length === 0) {
    ElMessage({ message: '暂无用户数据', type: 'info' })
  }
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
const handleSearch = debounce(() => {
  config.name = formInline.keyWords
  config.page = 1
  getUserData()
}, 300)

// 监听搜索框变化
watch(
  () => formInline.keyWords,
  debounce((newObj) => {
    config.name = formInline.keyWords
    getUserData()
  }, 300),
)

// 分页相关
const pageChange = (page) => {
  config.page = page
  getUserData()
}

// 存储删除用户相关状态
const deleteState = reactive({
  deletedUser: null, // 被删除的用户
  originalList: [], // 删除前的用户列表
  timer: null, // 撤销计时器
  timeout: 3000, // 撤销时间限制（3秒）
  manualClose: true, // 是否禁用撤销删除操作标志
})

// 回收站相关数据
const recycleList = reactive({
  user: null, // 当前选中的用户
  userList: [], // 回收站用户列表
  isShow: false, // 是否显示回收站页面
})

// 删除用户
const delUser = async (val, type) => {
  // type不传默认为false 执行批量删除操作
  if (type) {
    // 执行删除操作
    await delUserAPI({ id: val.id })

    // 超时后重置删除状态
    cleanupDeleteState()
    // 将批量删除的用户信息添加进回收站
    recycleList.userList.push(val)
    // 并将recycleList.userList存储到本地
    localStorage.setItem('recycleList', JSON.stringify(recycleList.userList))

    // 删除成功后，重置到第一页并获取数据
    config.page = 1
    getUserData()
  } else {
    ElMessageBox.confirm(`确定要删除用户 '${val.name}' 吗？`, 'Warning', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(async () => {
      // 保存删除前的状态
      deleteState.deletedUser = { ...val }
      deleteState.originalList = [...userList.value]

      // 存储删除前的用户数据 可用于回收站操作
      recycleList.user = deleteState.deletedUser

      // 执行删除操作
      await delUserAPI({ id: val.id })

      // 显示可撤销的提示消息
      ElMessage({
        message: `用户 '${val.name}' 已被删除, ${deleteState.timeout / 1000} 秒内点击撤销按钮进行回退`,
        type: 'success',
        duration: deleteState.timeout,
      })

      // 开启撤销删除按钮
      deleteState.manualClose = false

      // 设置撤销计时器
      deleteState.timer = setTimeout(() => {
        // 超时后重置删除状态
        cleanupDeleteState()
        // 将删除的用户信息添加进回收站
        recycleList.userList.push(recycleList.user)
        // 并将recycleList.userList存储到本地
        localStorage.setItem(
          'recycleList',
          JSON.stringify(recycleList.userList),
        )
      }, deleteState.timeout)

      // 删除成功后，重置到第一页并获取数据
      config.page = 1
      getUserData()
    })
  }
}

// 撤销删除操作
const undoDelete = async () => {
  if (!deleteState.deletedUser) {
    ElMessage.warning('撤销操作超时')
    return
  }

  try {
    // 清除撤销计时器
    if (deleteState.timer) {
      clearTimeout(deleteState.timer)
      deleteState.timer = null
    }

    // 恢复用户数据
    await addUserAPI(deleteState.deletedUser)

    ElMessage.success(`已撤销对用户 '${deleteState.deletedUser.name}' 的删除 `)

    // 重置删除状态
    cleanupDeleteState()
    // 清空存储删除前的用户数据 不添加进回收站
    recycleList.user = null
    recycleList.isAdd = false

    // 刷新数据
    getUserData()
  } catch (error) {
    ElMessage.error('撤销删除失败，请重试')
  }
}

// 重置删除状态方法
const cleanupDeleteState = () => {
  deleteState.deletedUser = null
  deleteState.originalList = []
  deleteState.manualClose = true
}

// 从回收站中恢复用户数据
const handleRecover = async (val) => {
  console.log(val)
  ElMessageBox.confirm(`确定要恢复用户 '${val.name}' 吗？`, 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    // 执行恢复操作(添加用户)
    await addUserAPI(val)

    // 从回收站中删除用户数据
    const index = recycleList.userList.indexOf(val)
    if (index !== -1) {
      recycleList.userList.splice(index, 1)
    }

    // 显示成功消息
    ElMessage.success(`用户 '${val.name}' 数据已恢复`)

    // 重新刷新数据
    getUserData()
  })
}

// 从回收站中永久删除用户数据
const handleDelUser = (val) => {
  ElMessageBox.confirm(
    `确定要永久删除用户 '${val.name}' 这一条数据吗？`,
    'Warning',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    },
  ).then(() => {
    // 执行删除操作

    // 从回收站中删除用户数据
    const index = recycleList.userList.indexOf(val)
    if (index !== -1) {
      recycleList.userList.splice(index, 1)
    }

    // 显示成功消息
    ElMessage.success(`用户 "${val.name}" 已永久删除`)
  })
}

// 控制新增用户弹窗显示/隐藏
const dialogVisible = ref(false)
// 控制弹框标题名称
const action = ref('add')
// 用户表单信息
const formUser = reactive({})
// 表单校验规则
const rules = reactive({
  name: [{ required: true, message: '姓名未填写', trigger: 'blur' }],
  age: [
    { required: true, message: '年龄未填写', trigger: 'blur' },
    { type: 'number', message: '年龄必须是数字' },
  ],
  sex: [{ required: true, message: '性别未选择', trigger: 'change' }],
  birth: [{ required: true, message: '出生日期未填写' }],
  addr: [{ required: true, message: '地址未填写' }],
})
// 用户表单实例对象
const userForm = ref(null)

// 关闭表单/回收站弹框
const handleCancel = () => {
  recycleList.isShow = false
  dialogVisible.value = false
  // 重置表单信息 使用可选链操作符避免空指针异常
  userForm.value?.resetFields()
}

// 提交表单信息(添加/编辑用户)
const onSubmit = () => {
  // 进行表单校验规则判断
  userForm.value.validate(async (validate) => {
    if (validate) {
      // 空数据接收接口返回结果
      let res = null
      // 判断是新增还是编辑
      if (action.value === 'add') {
        res = await addUserAPI(formUser)
      } else {
        res = await editUserAPI(formUser)
      }
      // 接口调用成功时更新数据并关闭表单
      if (res) {
        ElMessage.success(
          action.value === 'add'
            ? `添加用户 '${formUser.name}' 成功`
            : `修改用户 '${formUser.name}' 成功`,
        )
        handleCancel()
        getUserData()
      }
    } else {
      ElMessage.error('请输入正确的内容')
    }
  })
}

// 编辑用户信息功能
const handleEdit = (val) => {
  action.value = 'edit'
  dialogVisible.value = true
  // 解决DOM渲染问题
  nextTick(() => {
    Object.assign(formUser, { ...val })
  })
}

// 打开对话框弹窗
const handleAdd = () => {
  action.value = 'add'
  dialogVisible.value = true
}

// 表格序号
const indexMethod = (index) => {
  return (config.page - 1) * 10 + index + 1
}

// 批量操作相关数据
const batchOperation = reactive({
  selectedUsers: [], // 选中的用户
  isShow: false, // 是否展示复选框按钮及全选框
})

// 批量操作用户数据
const showBatchOperation = (val) => {
  ElMessageBox.confirm(
    `确定要批量删除选中的这 ${val.length} 条数据吗？`,
    'Warning',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    },
  ).then(() => {
    // 执行删除操作
    val.forEach((item) => {
      delUser(item, true)
    })
    // 清空选中的用户
    batchOperation.selectedUsers = []
    // 退出批量操作模式
    batchOperation.isShow = false

    ElMessage.success(`已成功删除 ${val.length} 条数据`)
  })
}

// 取消批量操作
const handleCancelBatch = () => {
  // 隐藏复选框按钮及全选框
  batchOperation.isShow = false
  // 清空选中的用户
  batchOperation.selectedUsers = []
}

// 一键清空回收站数据
const handleClearRecycle = () => {
  ElMessageBox.confirm('确定要清空回收站中的所有数据吗？', 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
  }).then(() => {
    // 清空回收站数据
    recycleList.userList = []
    // 显示成功消息
    ElMessage.success('回收站数据已清空')
    // 同时更新本地存储（模拟向服务器发送请求）
    localStorage.setItem('recycleList', JSON.stringify(recycleList.userList))
    // 关闭回收站窗口
    recycleList.isShow = false
  })
}

onMounted(() => {
  getUserData()
  // 从本地存储（模拟从服务器）获取回收站数据
  recycleList.userList = JSON.parse(localStorage.getItem('recycleList')) || []
})
</script>

<template>
  <!-- 头部——搜索框 -->
  <div class="user-header">
    <div class="left">
      <!-- 新增用户按钮 -->
      <el-button
        v-show="!batchOperation.isShow"
        type="primary"
        @click="handleAdd"
        class="addBtn"
      >
        新增
      </el-button>
      <!-- 批量操作按钮 -->
      <el-button
        v-show="!batchOperation.isShow"
        type="danger"
        @click="batchOperation.isShow = true"
      >
        批量操作
      </el-button>
      <!-- 回收站 -->
      <el-badge
        v-show="!batchOperation.isShow"
        :value="recycleList.userList.length"
      >
        <el-button
          type="info"
          @click="recycleList.isShow = true"
          class="handleRecycle"
        >
          回收站
        </el-button>
      </el-badge>
      <!-- 批量操作——删除/取消选中用户按钮 -->
      <el-button
        v-show="batchOperation.isShow"
        type="danger"
        @click="showBatchOperation(batchOperation.selectedUsers)"
        :disabled="batchOperation.selectedUsers.length === 0"
      >
        删除选中用户({{ batchOperation.selectedUsers.length }})
      </el-button>
      <el-button @click="handleCancelBatch" v-show="batchOperation.isShow">
        取消
      </el-button>
    </div>
    <div class="right">
      <!-- 撤销删除按钮 -->
      <el-button
        v-show="!batchOperation.isShow"
        type="warning"
        @click="undoDelete"
        class="undoDelBtn"
        :disabled="deleteState.manualClose"
      >
        撤销删除
      </el-button>
      <!-- 搜索框 -->
      <el-form :inline="true" :model="formInline" class="search-form">
        <el-form-item>
          <el-input
            placeholder="请输入要搜索的用户名"
            v-model="formInline.keyWords"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
  <!-- 中部——用户列表 -->
  <div class="table">
    <el-table :data="userList" style="width: 100%">
      <!-- 复选框列 -->
      <el-table-column
        v-if="batchOperation.isShow"
        align="center"
        fixed="left"
        width="55"
        label="全选"
      >
        <template #default="scope">
          <el-checkbox-group v-model="batchOperation.selectedUsers">
            <el-checkbox :value="scope.row" />
          </el-checkbox-group>
        </template>
      </el-table-column>
      <!-- 序号 -->
      <el-table-column
        align="center"
        type="index"
        :index="indexMethod"
        label="序号"
        :width="80"
      />
      <!-- 用户信息列-->
      <el-table-column
        v-for="item in tableLabel"
        align="center"
        :key="item.prop"
        :prop="item.prop"
        :label="item.label"
        :width="item.width ? item.width : 125"
      />
      <!-- 操作列 -->
      <el-table-column label="操作" align="center" fixed="right">
        <template #default="scope">
          <el-button
            v-show="!batchOperation.isShow"
            type="primary"
            size="small"
            @click="handleEdit(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            v-show="!batchOperation.isShow"
            type="danger"
            size="small"
            @click="delUser(scope.row)"
            :disabled="!deleteState.manualClose"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
  <!-- 分页器 -->
  <el-pagination
    class="pager"
    background
    layout="prev, pager, next,slot"
    :total="config.total"
    @current-change="pageChange"
  >
    <template #default>
      <span>共 {{ config.total }} 条数据</span>
    </template>
  </el-pagination>
  <!-- 新增/编辑用户弹框 -->
  <el-dialog
    v-model="dialogVisible"
    :title="action === 'add' ? '新增用户' : '编辑用户'"
    width="35%"
    :before-close="handleCancel"
  >
    <!--需要注意的是设置了:inline="true"，
		会对el-select的样式造成影响，我们通过给他设置一个class=select-clearn
		在css进行处理-->
    <el-form :inline="true" :model="formUser" :rules="rules" ref="userForm">
      <el-row>
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="formUser.name" placeholder="请输入姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="年龄" prop="age">
            <el-input v-model.number="formUser.age" placeholder="请输入年龄" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item class="select-clearn" label="性别" prop="sex">
            <el-select v-model="formUser.sex" placeholder="请选择">
              <el-option label="男" :value="1" />
              <el-option label="女" :value="0" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出生日期" prop="birth">
            <el-date-picker
              v-model="formUser.birth"
              type="date"
              placeholder="请输入"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-form-item label="地址" prop="addr">
          <el-input v-model="formUser.addr" placeholder="请输入地址" />
        </el-form-item>
      </el-row>
      <el-row style="justify-content: flex-end">
        <el-form-item>
          <el-button type="primary" @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="onSubmit">确定</el-button>
        </el-form-item>
      </el-row>
    </el-form>
  </el-dialog>
  <!-- 回收站用户列表 -->
  <el-dialog
    v-model="recycleList.isShow"
    title="回收站数据列表"
    :before-close="handleCancel"
  >
    <el-button
      type="danger"
      @click="handleClearRecycle"
      :disabled="recycleList.userList.length === 0"
    >
      一键清空
    </el-button>
    <el-table :data="recycleList.userList" style="width: 100%" height="500px">
      <el-table-column
        align="center"
        fixed="left"
        type="index"
        :index="indexMethod"
        label="序号"
        :width="80"
      />
      <el-table-column
        v-for="item in tableLabel"
        align="center"
        :key="item.prop"
        :prop="item.prop"
        :label="item.label"
        :width="100"
      />
      <el-table-column label="操作" align="center" fixed="right">
        <template #default="scope">
          <!-- 恢复用户数据按钮 -->
          <el-button
            type="primary"
            size="small"
            @click="handleRecover(scope.row)"
          >
            恢复
          </el-button>
          <!-- 永久删除用户数据按钮 -->
          <el-button
            type="danger"
            size="small"
            @click="handleDelUser(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<style lang="less" scoped>
.user-header {
  display: flex;
  justify-content: space-between;
  .el-form-item {
    margin-right: 10px;
  }
  .right {
    display: flex;
    justify-content: flex-end;
    .undoDelBtn {
      margin-right: 10px;
    }
  }
  .handleRecycle {
    margin-left: 10px;
  }
}
.table {
  height: 480px;
  .el-table {
    width: 100%;
    height: 480px;
  }
}
.select-clearn {
  display: flex;
}
.pager {
  margin-top: 5px;
  justify-content: flex-end;
  right: 10px;
}
</style>
