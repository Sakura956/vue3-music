<template>
    <div class="search-page">
        <div class="search-inner">
            <h2 class="title">搜索结果</h2>
            <p class="keyword" v-if="keyWord">关键字：{{ keyWord }}</p>
            <p class="keyword" v-else>暂无关键字</p>
            <div class="tip" v-if="loading">正在搜索中...</div>
            <div class="tip" v-else-if="keyWord && !searchSongList.length">未找到与“{{ keyWord }}”相关的歌曲</div>
            <ul class="song-list" v-else>
                <li class="song-item" v-for="song in searchSongList" :key="song.id" @click="handlePlay(song.id)">
                    <div class="song-main">
                        <span class="song-name">{{ song.name }}</span>
                        <span class="song-artist">{{ song.artist }}</span>
                    </div>
                    <div class="song-extra">
                        <span class="song-album">{{ song.album }}</span>
                        <span class="song-duration">{{ formatDuration(song.duration) }}</span>
                    </div>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import api from '@/api';
import { useRoute, useRouter } from 'vue-router';
const router = useRouter()
const route = useRoute()
//路由传递的搜索关键字
const keyWord = computed(() => {
    return (route.query.keyword || '').toString()
})
const loading = ref(false)

interface SearchSongListItem {
    id: number;//id
    name: string;//歌名
    artist: string;//作
    album: string//专辑
    duration: number;//时长
}
// 接口原始返回数据类型
interface RawSongItem {
    id: number;//id
    name: string;//歌名
    artists: { name: string }[];//作者
    album: { name: string }//专辑
    duration: number;//时长
}
// 接口返回整体类型
interface ApiResponseSong {
    result: {
        songs: RawSongItem[]
    };
}
//搜索歌曲列表
const searchSongList = ref<SearchSongListItem[]>([])

async function fetchSearchResult(keyword: string) {
    //每次搜索重置数据存储
    searchSongList.value = []
    if (!keyWord) return
    try {
        loading.value = true

        const res = await api.get('/search', { keywords: keyword, limit: 100 }) as unknown as ApiResponseSong
        // console.log('搜索返回数据', res)
        const songs = res.result?.songs || []
        searchSongList.value = songs.map((s) => ({
            id: s.id,
            name: s.name,
            artist: s.artists.map((a) => a.name).join('/'),
            album: s.album.name || '',
            duration: s.duration || 0
        }))
    } catch (error) {
        console.log('搜索失败', error)
    } finally {
        loading.value = false
    }
}
//点击歌曲，跳转播放
function handlePlay(id: number) {
    if (!id) return
    router.push({
        name: 'player',
        query: { id }
    })
}
//获得的时间是时间戳，要进行转化
function formatDuration(ms: number) {
    if (!ms) return "00:00"
    const totalSec = Math.floor(ms / 1000)
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
//监听搜索框关键字的变化，实时改变搜索内容
watch(
    () => keyWord.value,
    (val) => {
        fetchSearchResult(keyWord.value)
    }
)
onMounted(() => {
    fetchSearchResult(keyWord.value)
})
</script>

<style scoped>
.search-page {
    min-height: calc(100vh - 90px);
    padding: 24px 32px;
    box-sizing: border-box;
}

.search-inner {
    max-width: 1200px;
    margin: 0 auto;
}

.title {
    margin: 0 0 12px;
    font-size: 20px;
    font-weight: 600;
}

.keyword {
    margin: 0 0 16px;
    font-size: 14px;
    color: #666;
}

.tip {
    margin-top: 24px;
    font-size: 14px;
    color: #888;
}

.song-list {
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.song-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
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

.song-main {
    display: flex;
    flex-direction: column;
    max-width: 60%;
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
    max-width: 40%;
    justify-content: flex-end;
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