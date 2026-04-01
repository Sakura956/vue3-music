<template>
    <div class="login-overlay" @click="handleOverlayClick">
        <div class="login-modal">
            <div class="login-header">
                <h2>扫码登录网易云音乐</h2>
                <p>使用网易云音乐APP扫码登录</p>
            </div>
            <div class="login-body">
                <div class="qrcode-box">
                    <div class="qrcode-placeholder">
                        <template v-if="qrImg">
                            <img :src="qrImg" alt="登录二维码">
                        </template>
                        <template v-else>
                            <span>二维码加载中...</span>
                        </template>
                    </div>
                    <p class="qrcode-tip">打开网易云音乐APP，扫一扫</p>
                </div>
                <ul class="login-features">
                    <li>同步收藏歌单、歌曲和播放记录</li>
                    <li>多端同步，随时随地畅听音乐</li>
                    <li>更安全的扫码登录方式</li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import api from '@/api';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
const userStore = useUserStore()
const router = useRouter()
//点击空白可以关闭二维码弹框
function handleOverlayClick(event: any) {
    if (event.target === event.currentTarget) {
        router.push('/')
    }
}
//存放二维码图片
const qrImg = ref('')
//获取二维码key
const loginKey = ref('')

async function fetchLoginKey() {
    try {
        const res = await api.get('/login/qr/key')
        loginKey.value = res.data?.unikey || ''
    } catch (error) {
        console.log('获取二维码key失败', error)
    }
}

//根据key获取二维码图片
async function fetchQrImage(key: string) {
    if (!key) return
    try {
        //获取照片，要带上必要参数key，还要有时间戳，ua，qrimg
        const res = await api.get('/login/qr/create', { key, timestamp: Date.now(), ua: 'pc', qrimg: true })
        qrImg.value = res.data?.qrimg || ''

    } catch (error) {
        console.log('获取二维码图片失败', error)
    }
}
//监听是否获取key，获取key执行二维码图片生成函数
watch(loginKey, (val) => {
    if (val) {
        fetchQrImage(val)
    }
})

//通过轮询二维码状态，判断用户是否扫码完成，成功则保存用户信息
//轮询定时器 二维码扫码定时器
// 接口原始返回数据类型
interface QrCheckResult {
  code: number
  message?: string
  cookie?: string
}
const qrCheckTimer = ref()// 用来存放定时器，方便以后关掉，避免重复、内存泄漏

function startQrCheck(key: string) {
    if (!key) return
    //先清掉旧定时器，避免重复
    if (qrCheckTimer.value) {
        clearInterval(qrCheckTimer.value)
    }
    // 开启定时器 → 每 3 秒执行一次
    qrCheckTimer.value = setInterval(async () => {
        try {
            //网络请求
            const res = await api.get("/login/qr/check", { key, timestamp: Date.now(), ua: 'pc' })as unknown as QrCheckResult
            //console.log('请求数据',res);
            //常见状态：轮询此接口可获取二维码扫码状态,800 为二维码过期,801 为等待扫码,802 为待确认,803 为授权登录成功(803 状态码下会返回 cookies)
            if (res.code === 803) {
                //登陆成功则关闭定时器
                clearInterval(qrCheckTimer.value)
                qrCheckTimer.value = null
                //授权登录成功之后，调用登录状态接口获取用户完整信息
                try {
                    const statusRes = await api.get("/login/status", { timestamp: Date.now(), ua: 'pc' })
                    const profile = statusRes.data?.profile
                    if (profile) {
                        // 把用户信息存入 Pinia + 本地存储
                        userStore.setUser({
                            id: profile.userId,
                            nickname: profile.nickname,
                            avatar: profile.avatarUrl
                        })
                    }
                } catch (error) {
                    console.log('获取登录状态失败', error)
                }
                //授权成功回到首页
                router.push('/')
            }
        } catch (error) {
            console.log('检查二维码登录失败', error)
        }
    }, 3000)
}

//二维码生成以后开始轮询
watch(qrImg, (val) => {
    if (val && loginKey.value) {
        startQrCheck(loginKey.value)
    }
})

onMounted(() => {
    fetchLoginKey()
})

onBeforeUnmount(() => {
    if (qrCheckTimer.value) {
        clearInterval(qrCheckTimer.value)
        qrCheckTimer.value = null
    }
})
</script>

<style scoped>
.login-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
}

.login-modal {
    width: 420px;
    padding: 24px 32px 32px;
    border-radius: 8px;
    background: #ffffff;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
    box-sizing: border-box;
}

.login-header h2 {
    margin: 0;
    font-size: 20px;
    color: #333;
}

.login-header p {
    margin: 8px 0 0;
    font-size: 13px;
    color: #666;
}

.login-body {
    margin-top: 20px;
    display: flex;
    gap: 20px;
}

.qrcode-box {
    text-align: center;
}

.qrcode-placeholder {
    width: 140px;
    height: 140px;
    border-radius: 4px;
    background: #f5f5f5;
    border: 1px solid #e1e1e1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #999;
    font-size: 14px;
}

.qrcode-placeholder img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.qrcode-tip {
    margin-top: 8px;
    font-size: 12px;
    color: #666;
}

.login-features {
    list-style: none;
    padding: 0;
    margin: 0;
    font-size: 13px;
    color: #555;
}

.login-features li+li {
    margin-top: 8px;
}
</style>