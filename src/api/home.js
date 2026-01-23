import requset from './request'

// 获取首页统计数据
export function getTableAPI() {
  return requset({
    url: '/api/home/getTableData',
  })
}
