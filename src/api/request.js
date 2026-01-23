import axios from 'axios'

const requset = axios.create()

// 请求拦截器
requset.interceptors.request.use(
  function (config) {
    // 在发送请求之前做些什么
    return config
  },
  function (error) {
    // 对请求错误做些什么
    return Promise.reject(error)
  },
)

// 响应拦截器
requset.interceptors.response.use((res) => {
  const { data, code, msg } = res.data
  if (code === 200) {
    return data
  } else {
    ElMessage.error(msg || '请求失败，请稍后重试')
    return Promise.reject(msg || '请求失败，请稍后重试')
  }
})

export default requset
