<template>
    <div class="musiclist-page">
        <div class="musiclist-inner">
            <h2 class="title">{{ singerName }}</h2>
            <!-- 添加加载提示 -->
            <div class="tip" v-if="loading">歌曲加载中-请稍后...</div>
            <div class="tip" v-else-if="!songsList.length">暂无歌曲</div>
            <ul class="song-list" v-else>
                <li class="song-item" v-for="(song, index) in songsList" :key="song.id"
                    @click="handlePlaySong(song.id)">
                    <span class="song-index">{{ index + 1 }}</span>
                    <div class="song-main">
                        <span class="song-name">{{ song.name }}</span>
                        <span class="song-artist">{{ song.artist }}</span>
                    </div>
                    <div class="song-extra">
                        <span class="song-album">{{ song.album }}</span>
                        <span class="song-duration">{{ formatDuration(song.durationMs) }}</span>
                    </div>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute,useRouter } from 'vue-router';
import api from '@/api';
const router =useRouter()
const route = useRoute()

interface SongItem {
    id: number;//id
    name: string;//歌名
    artist: string;//作者
    durationMs: number//时长
    album: string;//专辑
}
// 接口原始返回数据类型
interface RawSongItem {
    id: number;
    name: string;
    ar?: { name: string }[];
    artists?: { name: string }[];
    dt?: number;
    duration?: number;
    al?: { name: string };
    album?: { name: string };
}
// 接口返回整体类型
interface ApiResponseSong {
    songs:RawSongItem[]
}

//接收路由传递的歌手id
const singerId = computed(() => {
    return route.query.id
})
//歌单名字
const singerName = computed(() => {
    return route.query.name
})
//歌曲列表
const songsList = ref<SongItem[]>([])

//跳转时会有一段空白期，设置文字提示
const loading = ref(false)

//获取歌单数据
async function fetchSingerSong() {
    const id = singerId.value
    if (!id) return
    loading.value = true
    try {
        const res = await api.get("/artist/songs", { id,limit:100 }) as unknown as ApiResponseSong
        // console.log('获取歌手歌曲数据',res)
         const songs = res.songs
         if (songs) {
            songsList.value = songs.map((t) => ({
                id: t.id,
                name: t.name,
                // 获取的ar是一个数组，里面的每个元素是一个对象，一个对象代表一个歌手
                artist: (t.ar || t.artists || []).map((a: any) => a.name).join('/'),
                durationMs: t.dt || t.duration || 0,
                album: (t.al || t.album)?.name || ''
            }))
         }
    } catch (error) {
        console.log("获取歌手歌曲失败", error)
    } finally {
        loading.value = false
    }
}
//获得的时间是时间戳，要进行转化
function formatDuration(ms: number) {
    if (!ms) return "00:00"
    const totalSec = Math.floor(ms / 1000)
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
//点击歌曲实现跳转到歌曲播放页面
function handlePlaySong(id:number) {
    if (!id) return
    router.push({
        name: 'player',
        query: { id }
    })
}
onMounted(() => {
    fetchSingerSong()

})
</script>

<style scoped>
.musiclist-page {
    min-height: calc(100vh - 90px);
    padding: 24px 32px;
    box-sizing: border-box;
}

.musiclist-inner {
    max-width: 1200px;
    margin: 0 auto;
}

.title {
    margin: 0 0 16px;
    font-size: 20px;
    font-weight: 600;
}

.tip {
    margin-top: 16px;
    font-size: 14px;
    color: #777;
}

.song-list {
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.song-item {
    display: flex;
    align-items: center;
    padding: 8px 16px;
    border-bottom: 1px solid #f2f2f2;
    cursor: pointer;
    font-size: 13px;
}

.song-item:last-of-type {
    border-bottom: none;
}

.song-item:hover {
    background: #fafafa;
}

.song-index {
    width: 32px;
    text-align: right;
    margin-right: 12px;
    color: #999;
    flex-shrink: 0;
}

.song-main {
    display: flex;
    flex-direction: column;
    max-width: 50%;
}

.song-name {
    font-size: 14px;
    color: #333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.song-artist {
    margin-top: 2px;
    color: #999;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.song-extra {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-left: auto;
    max-width: 40%;
}

.song-album {
    color: #666;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.song-duration {
    color: #999;
    flex-shrink: 0;
}
</style>