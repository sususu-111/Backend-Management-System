<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { getUserAPI, delUserAPI, addUserAPI, editUserAPI } from '../api/user'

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

// 关闭表单弹框
const handleCancel = () => {
  dialogVisible.value = false
  // 重置表单信息
  userForm.value.resetFields()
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
        handleCancel()
        ElMessage.success(action.value === 'add' ? '添加成功' : '修改成功')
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

onMounted(() => {
  getUserData()
})
</script>

<template>
  <!-- 头部——搜索框 -->
  <div class="user-header">
    <el-button type="primary" @click="handleAdd">新增</el-button>
    <el-form :inline="true" :model="formInline">
      <el-form-item>
        <el-input
          placeholder="请输入要搜索的用户名"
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
          <el-button type="primary" size="small" @click="handleEdit(scope.row)"
            >编辑</el-button
          >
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
</template>

<style lang="less" scoped>
.user-header {
  display: flex;
  justify-content: space-between;
  .el-form-item {
    margin-right: 10px;
  }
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
.select-clearn {
  display: flex;
}
</style>
