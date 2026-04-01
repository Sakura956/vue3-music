import { ref, computed } from "vue";
import { defineStore } from "pinia";

// 定义用户类型
interface UserInfo {
  id: number;
  nickname: string;
  avatar: string;
}

//本地存储的key
const STORAGE_KEY = 'nc_user'

export const useUserStore = defineStore('user', () => {
    const user =  ref<UserInfo | null>(null)
    //判断是否已经登录, !!的意思是把值转成布尔值
    const isLogin = computed(() => !!user.value)
    //状态管理要在pinai和本地都存储
    function setUser(payload:UserInfo) {
        if (!payload) return
        // 规范化：只保留需要的字段
        const normalized = {
            id: payload.id,
            nickname: payload.nickname,
            avatar: payload.avatar
        }
        // 存到 Pinia
        user.value = normalized
        //本地存储
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
    }

    //退出时要清除数据
    function clearUser(){
        user.value=null
        localStorage.removeItem(STORAGE_KEY)
    }
    //页面刷新时，从本地恢复登录状态
    function initFromLocal(){
        const raw = localStorage.getItem(STORAGE_KEY)
        if(!raw) return
        const parsed = JSON.parse(raw)
        if(parsed && parsed.id){
            user.value=parsed
        }
    }
    // 一创建仓库就执行
    initFromLocal()

    return{
        user,
        isLogin,
        setUser,
        clearUser
    }
})