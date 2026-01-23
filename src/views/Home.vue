<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'

// 获取用户图片路径
const getImageUrl = (user: string) => {
  return new URL(`../assets/images/${user}.png`, import.meta.url).href
}

// 表格数据
const tableData = ref([])
const tableLabel = ref({})

// 模拟获取表格数据
axios({
  method: 'get',
  url: '/api/home/getTableData',
}).then((res) => {
  if (res.data.code === 200) {
    tableData.value = res.data.data.tableData
    tableLabel.value = res.data.data.tableLabel
    console.log(tableData.value, tableLabel.value)
  }
})
</script>

<template>
  <el-row class="home" :gutter="20">
    <el-col :span="8" style="margin-top: 20px">
      <!-- 用户信息卡片 -->
      <el-card shadow="hover">
        <div class="user">
          <img :src="getImageUrl('user')" class="user-img" />
          <div class="user-info">
            <p class="user-info-name">Admin</p>
            <p class="user-info-role">超级管理员</p>
          </div>
        </div>
        <div class="login-info">
          <p>上次登陆时间:<span>2026-1-1</span></p>
          <p>上次登陆地点:<span>北京</span></p>
        </div>
      </el-card>
      <!-- 其他信息卡片 -->
      <el-card shadow="hover" class="user-table">
        <el-table :data="tableData" border>
          <el-table-column
            v-for="(item, key) in tableLabel"
            :key="item"
            :prop="key"
            :label="item"
          ></el-table-column>
        </el-table>
      </el-card>
    </el-col>
  </el-row>
</template>

<style lang="less" scoped>
.home {
  height: 100%;
  overflow: hidden;
  .user,
  .user-img {
    display: flex;
    align-items: center;
    border-bottom: 1px solid #ccc;
    margin-bottom: 20px;
    img {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      margin-right: 40px;
    }
    .user-info {
      p {
        line-height: 40px;
      }
      .user-info-name {
        font-size: 35px;
        margin-bottom: 10px;
      }
      .user-info-role {
        font-size: 18px;
        color: #666;
      }
    }
  }
  .login-info {
    p {
      line-height: 30px;
      font-size: 14px;
      color: #999;
      span {
        margin-left: 30px;
        color: #666;
      }
    }
  }
  .user-table {
    margin-top: 20px;
  }
}
</style>
