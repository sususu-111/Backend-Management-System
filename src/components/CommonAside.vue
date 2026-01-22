<script setup lang="ts">
import { computed, ref } from 'vue'
// 侧边栏导航数据
const list = ref([
  {
    path: '/home',
    name: 'home',
    label: '首页',
    icon: 'house',
    url: 'Home',
  },
  {
    path: '/mall',
    name: 'mall',
    label: '商品管理',
    icon: 'video-play',
    url: 'Mall',
  },
  {
    path: '/user',
    name: 'user',
    label: '用户管理',
    icon: 'user',
    url: 'User',
  },
  {
    path: 'other',
    label: '其他',
    icon: 'location',
    children: [
      {
        path: '/page1',
        name: 'page1',
        label: '页面1',
        icon: 'setting',
        url: 'Page1',
      },
      {
        path: '/page2',
        name: 'page2',
        label: '页面2',
        icon: 'setting',
        url: 'Page2',
      },
    ],
  },
])
// 根据有无子菜单 筛选导航项
const noChildren = computed(() => list.value.filter((item) => !item.children))
const hasChildren = computed(() => list.value.filter((item) => item.children))
</script>

<template>
  <el-aside width="180px">
    <!-- 侧边栏导航菜单 -->
    <!-- 代办——可以使用el-tree来重构 -->
    <el-menu background-color="#545c64" text-color="#fff">
      <h3>后台管理系统</h3>
      <!-- 无子菜单导航项 -->
      <el-menu-item
        v-for="item in noChildren"
        :key="item.path"
        :index="item.path"
      >
        <component class="icon" :is="item.icon"></component>
        <span>{{ item.label }}</span>
      </el-menu-item>
      <!-- 有子菜单导航项 -->
      <el-sub-menu
        v-for="item in hasChildren"
        :key="item.path"
        :index="item.path"
      >
        <template #title>
          <component class="icon" :is="item.icon"></component>
          <span>{{ item.label }}</span>
        </template>
        <el-menu-item-group>
          <el-menu-item
            v-for="subitem in item.children"
            :key="subitem.path"
            :index="subitem.path"
          >
            <component class="icon" :is="subitem.icon"></component>
            <span>{{ subitem.label }}</span>
          </el-menu-item>
        </el-menu-item-group>
      </el-sub-menu>
    </el-menu>
  </el-aside>
</template>

<style lang="less" scoped>
.icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
}
.el-menu {
  height: 100%;
  border-right: none;
  h3 {
    color: #fff;
    text-align: center;
    line-height: 60px;
  }
}
.el-aside {
  height: 100%;
  background-color: #545c64;
}
</style>
