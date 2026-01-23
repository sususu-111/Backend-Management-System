import Mock from 'mockjs'
import homeAPI from './mockData/home'

// 正则表达式精确匹配接口路径
Mock.mock(/api\/home\/getTableData/, 'get', homeAPI.getTableData())
