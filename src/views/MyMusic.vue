<template>
    <div class="mymusic-page">
        <div class="mymusic-inner">
            <h2 class="title">我的音乐</h2>
            <!-- 判断用户是否登录 -->
            <div class="login-hint" v-if="!userStore.isLogin">
                <p class="hint-text">您还未登录，请先登录</p>
                <button class="hint-btn" type="button" @click="handleGoLogin">去登录</button>
            </div>
            <div v-else>
                <p class="subtitle">我的歌单</p>
                <div class="tip" v-if="!playlists.length">暂无歌单</div>
                <ul class="playlist-list" v-else>
                    <li class="playlist-item" v-for="item in playlists" :key="item.id"
                        @click="handleOpenPlayList(item.id)">
                        <div class="cover">
                            <img :src="item.cover" alt="封面图片">
                        </div>
                        <div class="info">
                            <p class="name">{{ item.name }}</p>
                            <p class="count">共{{ item.trackCount }}首</p>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUserStore } from '@/stores/user';
const userStore = useUserStore()
import { useRouter } from 'vue-router';
const router = useRouter()
import api from '@/api';

interface PlayListsItem {
    id: number;//id
    name: string;//标题
    cover: string;//封面
    trackCount: number//数量
}
// 接口原始返回数据类型
interface RawPlaylistsItem {
  playlist:{
    id:number,
    name:string,
    cover:string,
    trackCount:number
  }[]
}
//存放用户的歌单
const playlists = ref<PlayListsItem[]>([])

async function fetchUserPlaylists(id: any) {
    if (!id) return
    try {
        const res = await api.get('/user/playlist', { uid: id }) as unknown as RawPlaylistsItem
        // console.log('获取的歌单接口数据',res);
        playlists.value = res.playlist?.map((item:any) => ({
            id: item.id,
            name: item.name,
            cover: item.coverImgUrl,
            trackCount: item.trackCount
        }))

    } catch (error) {
        console.log('获取用户歌单失败', error)
    }
}

//用户未登录，点击事件跳转登录页面
function handleGoLogin() {
    router.push('/login')
}
function handleOpenPlayList(id: number) {
    if (!id) return
    router.push({
        name: 'musiclist',
        query: { id }
    })
}

onMounted(() => {
    fetchUserPlaylists(userStore.user?.id)
})
</script>

<style scoped>
.mymusic-page {
    min-height: calc(100vh - 90px);
    padding: 24px 32px;
    box-sizing: border-box;
}

.mymusic-inner {
    max-width: 1200px;
    margin: 0 auto;
}

.title {
    margin: 0 0 16px;
    font-size: 20px;
    font-weight: 600;
}

.subtitle {
    margin: 0 0 12px;
    font-size: 16px;
    color: #333;
}

.login-hint {
    margin-top: 24px;
    padding: 24px 28px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.hint-text {
    margin: 0 0 12px;
    font-size: 14px;
    color: #555;
}

.hint-btn {
    padding: 6px 16px;
    border-radius: 16px;
    border: none;
    background: #c20c0c;
    color: #fff;
    font-size: 14px;
    cursor: pointer;
}

.hint-btn:hover {
    background: #a00a0a;
}

.tip {
    margin-top: 16px;
    font-size: 14px;
    color: #777;
}

.playlist-list {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
}

.playlist-item {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    overflow: hidden;
}

.cover {
    width: 100%;
    aspect-ratio: 1/1;
    overflow: hidden;
}

.cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.info {
    padding: 8px 10px 10px;
}

.name {
    margin: 0 0 4px;
    font-size: 14px;
    color: #333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.count {
    margin: 0;
    font-size: 12px;
    color: #999;
}
</style>