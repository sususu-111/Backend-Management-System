import requset from './request'

/**
 * mock为false用的是mockData里的模拟数据
 * 这是需要取main.js中引入mock.js  import '@/api/mock.js'
 */
/**
 * mock为true用的是apifox里的接口的模拟数据
 * 无需用到mockData中的数据也不需要引入mock.js
 */

// 获取首页统计数据
export function getTableAPI() {
  return requset({
    url: '/home/getTableData',
    method: 'GET',
    mock: true,
  })
}
