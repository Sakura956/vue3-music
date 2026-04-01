//封装网络请求
import axios from "axios"
//配置后端地址
const BASE_URL = "http://localhost:3000"
//创建实例对象
const instance = axios.create({
    baseURL: BASE_URL,
    //配置超时时间
    timeout: 10000,
    //跨域处理,允许携带凭证
    withCredentials: true
})

//请求拦截器：可以统一添加token
instance.interceptors.request.use(
    (config) => {
        //添加token
        const token = localStorage.getItem('token')
        //token存在，使请求头携带token
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

//响应拦截器：统一处理code/错误
instance.interceptors.response.use(
    (response) => {
        //后端返回如果是{code,data,message}
        return response.data
    },
    (error) => {
        //一般处理全局错误提示
        return Promise.reject(error)
    }
)

//封装 GET / POST
export function get(url:any, params = {}, config = {}) {
    return instance.get(url, { params, ...config })
}
export function post(url:any, params = {}, config = {}) {
    return instance.post(url, DataTransfer, config)
}

const api ={
    get,
    post
}
export default api