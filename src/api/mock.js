import Mock from 'mockjs'
import homeAPI from './mockData/homeData'
import userAPI from './mockData/userData'

// 正则表达式精确匹配接口路径
Mock.mock(/api\/home\/getTableData/, 'get', homeAPI.getTableData)
Mock.mock(/api\/home\/getCountData/, 'get', homeAPI.getCountData)
Mock.mock(/api\/home\/getChartData/, 'get', homeAPI.getChartData)

Mock.mock(/api\/user\/getUserData/, 'get', userAPI.getUserList)
