<script setup>
import { addUserAPI } from '@/api/user'

// 定义props接收父组件传递的数据
const props = defineProps(['recycleList', 'tableLabel', 'indexMethod'])

// 定义emit事件触发父组件方法
const emit = defineEmits(['getUserData'])

// 从回收站中永久删除用户数据
const handleDelUser = (val) => {
  try{
  ElMessageBox.confirm(
    `确定要永久删除用户 '${val.name}' 这一条数据吗？`,
    'Warning',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    },
  ).then(() => {
    // 从回收站中删除用户数据
    const index = props.recycleList.userList.indexOf(val)
    if (index !== -1) {
      props.recycleList.userList.splice(index, 1)
      ElMessage.success(`用户 '${val.name}' 已永久删除`)
    } else {
      ElMessage.error(`用户 '${val.name}' 不存在`)
    }
  })
} catch (error) {
    ElMessage.error(error.message || '删除用户失败，请重试')
  }
}

// 从回收站中恢复用户数据
const handleRecover = async (val) => {
  try{
  ElMessageBox.confirm(`确定要恢复用户 '${val.name}' 吗？`, 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    // 执行恢复操作(添加用户)
    await addUserAPI(val)

    // 从回收站中删除用户数据
    const index = props.recycleList.userList.indexOf(val)
    if (index !== -1) {
      props.recycleList.userList.splice(index, 1)
      ElMessage.success(`用户 '${val.name}' 数据已恢复`)
      emit('getUserData')
    } else {
      ElMessage.error(`用户 '${val.name}' 不存在`)
    }
  })
} catch (error) {
    ElMessage.error(error.message || '恢复用户失败，请重试')
  }
}

// 一键清空回收站数据
const handleClearRecycle = () => {
  try{
  ElMessageBox.confirm('确定要清空回收站中的所有数据吗？', 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
  }).then(() => {
    // 清空回收站数据
    props.recycleList.userList = []
    // 显示成功消息
    ElMessage.success('回收站数据已清空')
    // 同时更新本地存储（模拟向服务器发送请求）
    localStorage.setItem(
      'recycleList',
      JSON.stringify(props.recycleList.userList),
    )
    // 关闭回收站窗口
    props.recycleList.isShow = false
  })
} catch (error) {
    ElMessage.error(error.message || '清空回收站失败，请重试')
  }
}

// 关闭回收站弹框
const handleCancel = () => {
  props.recycleList.isShow = false
}
</script>

<template>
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
        :width="65"
      />
      <el-table-column
        v-for="item in tableLabel"
        align="center"
        :key="item.prop"
        :prop="item.prop"
        :label="item.label"
        :width="item.width ? 125 : 65"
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