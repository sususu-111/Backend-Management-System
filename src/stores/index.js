import { defineStore } from 'pinia'
import { ref } from 'vue'

function initState() {
    return {
    // 左侧菜单栏是否折叠
    isCollapse: false
    }
}
export const useAllDataStore = defineStore('allData', () => {
    const state = ref(initState())
    return { state }
})