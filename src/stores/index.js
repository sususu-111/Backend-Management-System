import { defineStore } from 'pinia'
import { ref } from 'vue'

function initState() {
  return {
    // 左侧菜单栏是否折叠
    isCollapse: false,
    tags: [
      {
        path: '/home',
        name: 'home',
        label: '首页',
        icon: 'home',
      },
    ],
    currentMenu: null,
  }
}
export const useAllDataStore = defineStore('allData', () => {
  const state = ref(initState())

  // tag标签的展示
  function selectMenu(val) {
    if (val.name === 'home') {
      state.value.currentMenu = null
    } else {
      // 当前页面不是首页的情况
      // 判断val是否在tags中，不在则推入数组
      let index = state.value.tags.findIndex((item) => item.name === val.name)
      index === -1 ? state.value.tags.push(val) : ''
    }
  }

  // tag标签的关闭
  function updateTags(tag) {
    let index = state.value.tags.findIndex((item) => item.name === tag.name)
    state.value.tags.splice(index, 1)
  }

  return { state, selectMenu, updateTags }
})
