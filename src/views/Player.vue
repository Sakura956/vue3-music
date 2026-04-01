//歌曲的播放页面，需要携带歌曲的id获取歌曲的播放地址
<template>
    <div class="player-page">
        <div class="player-inner">
            <div class="player-main">
                <!-- 左侧封面与基本信息 -->
                <div class="player-left">
                    <div class="cover-wrap">
                        <div class="cover-disc">
                            <img class="cover-img" :src="songCover" alt="封面">
                        </div>
                    </div>
                    <div class="song-meta">
                        <h2 class="song-title">{{ songTitle }}</h2>
                        <p class="song-artist">{{ songArtist }}</p>
                        <p class="song-album">{{ songAlbum }}</p>
                    </div>
                </div>
                <!-- 右侧歌词 -->
                <div class="player-right">
                    <div class="lyrics-card">
                        <h3 class="lyrics-title">歌词</h3>
                        <!--
                            lyrics-content：作为一个独立滚动容器，后面会通过脚本拿到它的 DOM 引用，
                            在当前歌词行变更时，让容器内部滚动，使当前行保持在视口中间附近
                        -->
                        <div class="lyrics-content" ref="lyricsContentRef">
                            <template v-if="lyrics.length">
                                <!--另外通过 :ref 收集每一行的 DOM 引用，用于实现自动滚动到当前行-->
                                <p class="lyrics-line"
                                   v-for="(line, index) in lyrics"
                                   :key="index"
                                   :class="{ 'lyrics-line--highlight': index === activeLyricIndex }"
                                   :ref="(el) => setLyricLineRef(el, index)"
                                >
                                    {{ line.text }}
                                </p>
                            </template>
                            <p class="lyrics-line" v-else>暂无歌词</p>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 底部控制区 -->
            <div class="player-controls">
                <div class="controls-main">
                    <button class="btn-circle btn-large" @click="handleTogglePlay">{{ isPlaying ? '⏸️' : '▶️'}}</button>
                </div>
                <div class="progress-wrap">
                    <span class="time-label">{{ formatDuration(currentTime) }}</span>
                    <div class="progress-bar" @click="handleProgressClick">
                        <!-- currentTime / duration表示播放到百分之多少，0～1 之间的比例，
                         * 100以后加%是换成 CSS 宽度百分比，让已播放部分在整条进度条里占对应宽度
                         若还没有有效时长（duration 为 0 / NaN），就不做除法，宽度设为 0%，避免除零或乱显示 -->
                        <div class="progress-inner"
                            :style="{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }">
                        </div>
                    </div>
                    <span class="time-label">{{ formatDuration(duration) }}</span>
                </div>
                <audio class="audio-hidden" ref="audioRef" :src="audioUrl" v-if="audioUrl"
                    @loadedmetadata="handleLoadedMetadata" @timeupdate="handleTimeUpdate"
                    @ended="handleAudioEnded"></audio>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick, type ComponentPublicInstance } from 'vue';
import { useRoute } from 'vue-router';
import api from '@/api';
const route = useRoute()
//1.歌曲基本信息（歌名，作者，专辑，封面）
// 接口原始返回数据类型
interface RawSongItem {
    id: number;
    name: string;
    ar?: { name: string }[];  // 歌手数组
    artists?: { name: string }[];
    dt?: number;//时长
    duration?: number;
    al?: { name: string; picUrl?: string };    // 专辑（含封面）
    album?: { name: string; picUrl?: string };
}
// 接口返回整体类型
interface ApiResponseSong {
    songs: RawSongItem[];
}

//接收路由传递的歌曲id
const songId = computed(() => {
    return route.query.id
})

const songTitle = ref('正在播放的歌曲')
const songArtist = ref('歌曲作者')
const songAlbum = ref('歌曲专辑')
const songCover = ref()

//获取歌曲详细信息
async function fetchSongDetail() {
    const id = songId.value
    if (!id) return
    try {
        const res = await api.get("/song/detail", { ids: id }) as unknown as ApiResponseSong
        // console.log('获取的歌曲信息',res);
        const detail = (res.songs || [])[0]
        if (detail) {
            songTitle.value = detail.name || '未知歌曲'
            songArtist.value = (detail.ar || detail.artists || []).map((a) => a.name).join('/') || '未知歌手'
            songAlbum.value = (detail.al || detail.album)?.name || '未知专辑'
            songCover.value = (detail.al || detail.album)?.picUrl
        }
    } catch (error) {
        console.log('获取歌曲播放失败', error);
    }
}

//2.歌词部分

interface ParsedLyricLine {
    // 该句歌词出现的时间点（单位：秒，基于 audio.currentTime）
    time: number;
    // 该时间点对应要显示的歌词文本
    text: string;
}

// 接口返回整体类型
interface ApiResponseLyrics {
    lrc?: {
        lyric: string;
    }
}
// 歌词：数组中每个元素是一句“带时间戳和内容的歌词”
const lyrics = ref<ParsedLyricLine[]>([])

// 当前应该高亮显示的歌词下标
// -1 表示当前时间还没有命中任何一条歌词（例如歌曲刚开始或没有歌词的情况）
const activeLyricIndex = ref<number>(-1)

//获取歌词
async function fetchLyric() {
    const id = songId.value
    if (!id) return
    try {
        const res = await api.get("/lyric", { id }) as unknown as ApiResponseLyrics
        //  console.log('获取的歌词数据',res);
        const raw = res.lrc?.lyric || ''//这个歌词前面有时间，需要自己解析
        // 解析歌词：从原始字符串生成「按时间排序」的 ParsedLyricLine 数组
        lyrics.value = parseLyric(raw)
        // 歌词重新加载时，将当前高亮行重置为 -1，等待后续根据播放时间重新计算
        activeLyricIndex.value = -1
    } catch (error) {
        console.log('获取歌词失败', error)
    }
}
// 解析歌词：将带有 [mm:ss.xx] 时间标签的原始字符串解析
// 返回一个按照时间升序排序的 ParsedLyricLine 数组
function parseLyric(rawLyric = ''): ParsedLyricLine[] {
    if (!rawLyric.trim()) return []

    // 1. 按行拆分并做基础清洗
    const lines = rawLyric.split('\n').map((line) => line.trim()).filter((line) => line.length > 0)

    const parsed: ParsedLyricLine[] = []
    // 匹配形如：[mm:ss]、[mm:ss.xx]、[mm:ss.xxx] 的时间标签
    const timeTagReg = /\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?]/g

    for (const line of lines) {
        // 为了支持一行多个时间戳（例如 [00:01.00][00:03.00]同一句）
        // 需要先收集所有时间，再去掉标签获得纯文本
        let match: RegExpExecArray | null
        const timeStamps: number[] = []

        // 使用 exec 循环匹配本行中所有时间标签
        while ((match = timeTagReg.exec(line)) !== null) {
            const minutes = Number(match[1])
            const seconds = Number(match[2])
            const millis = match[3] ? Number(match[3]) : 0
            // 将 [mm:ss.xxx] 换算成“秒”的浮点数，方便和 audio.currentTime 对比
            const totalSeconds = minutes * 60 + seconds + millis / 1000
            timeStamps.push(totalSeconds)
        }

        // 去掉所有时间标签后，才是需要展示的歌词文本
        const text = line.replace(timeTagReg, '').trim()

        // 空文本就没必要渲染成一行歌词了，直接跳过
        if (!text || timeStamps.length === 0) continue

        // 一个时间标签就插入一条记录，这样后续按 time 排序时能正确按时间推进
        for (const t of timeStamps) {
            parsed.push({
                time: t,
                text
            })
        }
    }

    // 统一按时间从小到大排序，保证 later 计算当前行时逻辑简单可靠
    parsed.sort((a, b) => a.time - b.time)
    return parsed
}

//3.音乐控制台
// 接口返回整体类型
interface ApiResponseSongUrl {
    data: { url: string }[]
}
//音乐播放地址
const audioUrl = ref('')

const currentTime = ref(0)//当前播放时间
const duration = ref(0)//歌曲时长
const isPlaying = ref(false)

//获取音乐播放地址
async function fetchSongUrl() {
    const id = songId.value
    if (!id) return
    try {
        const res = await api.get("/song/url", { id }) as unknown as ApiResponseSongUrl
        const item = (res.data || [])[0]
        audioUrl.value = item?.url || ''
        //初始化一下数据
        currentTime.value = 0
        duration.value = 0
        isPlaying.value = false
    } catch (error) {
        console.log('获取音乐地址失败', error)
    }
}
//获取audio标签
const audioRef = ref<HTMLAudioElement | null>(null)
//加载歌曲元数据，音频URL 加载成功触发
function handleLoadedMetadata() {
    const audio = audioRef.value
    if (!audio) return
    //拿到音频总时长
    duration.value = audio.duration || 0
    // 初始化现在时长
    currentTime.value = audio.currentTime || 0
}
//获得的时间是时间戳，要进行转化,专门适配 audio 的 秒 → 00:00
function formatDuration(seconds: number) {
    if (!seconds || isNaN(seconds)) return "00:00"
    //audio.duration 单位是 秒
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

//按钮播放音乐事件
function handleTogglePlay() {
    const audio = audioRef.value
    if (!audio || !audioUrl.value) return
    if (audio.paused) {
        //暂停状态下点击就播放
        audio.play().then(() => {
            isPlaying.value = true
        })
    } else {
        audio.pause()
        isPlaying.value = false
    }
}
// 根据给定的时间点，在已解析的歌词中找到“当前应该高亮的歌词行索引”
// 规则：取所有 time <= targetTime 的行中，time 最大的那一行；如果没有满足条件的，则返回 -1
function computeActiveLyricIndex(targetTime: number): number {
    if (!lyrics.value.length) return -1

    // 简单线性扫描即可：歌词数量通常不大，逻辑更直观
    let index = -1
    for (let i = 0; i < lyrics.value.length; i += 1) {
        // 通过中间变量消除“可能为 undefined” 的类型告警
        const line = lyrics.value[i]
        if (!line) continue

        if (line.time <= targetTime) {
            index = i
        } else {
            // 因为歌词数组已按 time 升序排序，一旦 time 超过 targetTime，后续都不需要再看
            break
        }
    }
    return index
}

// 播放时间更新事件，播放中不断触发，让时间与歌词高亮保持同步
function handleTimeUpdate() {
    const audio = audioRef.value
    if (!audio) return

    // 使显示的现在时长与播放器的现在时长同步
    currentTime.value = audio.currentTime
    if (audio.duration) {
        duration.value = audio.duration
    }

    // 基于最新的 currentTime 计算当前应高亮的歌词行
    const nextIndex = computeActiveLyricIndex(currentTime.value)
    // 只有在索引实际发生变化时才更新，避免每一帧触发滚动等开销
    if (nextIndex !== activeLyricIndex.value) {
        activeLyricIndex.value = nextIndex
    }
}
//歌曲播放结束事件，播放结束的瞬间触发
function handleAudioEnded() {
    isPlaying.value = false
}

//点击进度条实现跳转播放事件
function handleProgressClick(event: MouseEvent) {
    //实际绑定 @click 的元素，即整条 .progress-bar，不是内层小条。
    const bar = event.currentTarget as HTMLDivElement
    // 得到这条进度条在视口里的位置和宽度（left、width 等）
    const rect = bar.getBoundingClientRect()
    // 鼠标点击位置相对条左边缘的水平距离 ÷ 条的总宽度 → 得到 0～1 的 ratio
    //鼠标点击的 X 坐标（屏幕位置）-进度条最左边的 X 坐标= 鼠标点在进度条内部的多少像素位置
    //除以 rect.width（总宽度）→ 得到 0 ~ 1 之间的比例
    const ratio = (event.clientX - rect.left) / rect.width
    // 用「整首歌秒数 × 比例」得到要跳转到的 目标时间 newTime（秒）
    const newTime = duration.value * ratio
    //拿到音频播放器对象
    const audio = audioRef.value
    if (!audio) return
    // 设置 HTML5 <audio> 的当前时间，播放器真正跳转到那一秒
    audio.currentTime = newTime
    // 同步 Vue 里的 currentTime，界面上的时间和进度条会马上跟上timeupdate 也会继续更新
    currentTime.value = newTime

    // 用户拖动进度条后，立即根据新的时间点重新计算高亮行，
    const nextIndex = computeActiveLyricIndex(newTime)
    if (nextIndex !== activeLyricIndex.value) {
        activeLyricIndex.value = nextIndex
    }
}

//歌词自动滚动相关
// 歌词外层滚动容器 DOM 引用
const lyricsContentRef = ref<HTMLDivElement | null>(null)
// 每一行歌词 <p> 元素的 DOM 引用数组，下标和 lyrics 中的索引一一对应
const lyricLineRefs = ref<(HTMLParagraphElement | null)[]>([])

// 在模板中用 :ref 调用，用来收集 / 更新每一行歌词的 DOM 引用
// 这里 el 的实际类型在运行时会是原生 DOM 元素，但为了兼容 Vue 3 模板推导，
// 签名需要同时接受组件实例类型 ComponentPublicInstance
function setLyricLineRef(el: Element | ComponentPublicInstance | null, index: number): void {
    // 仅关心原生 <p> 元素，组件实例在这里直接忽略（但当前模板不会传入组件实例）
    const paragraph = (el as Element | null) as HTMLParagraphElement | null
    lyricLineRefs.value[index] = paragraph
}

// 当 activeLyricIndex 变化时，将对应行平滑滚动到容器的可视区域中间附近
function scrollToActiveLyric(): void {
    // 没有可用的容器或当前索引无效时直接退出
    if (activeLyricIndex.value < 0) return

    const container = lyricsContentRef.value
    const targetLine = lyricLineRefs.value[activeLyricIndex.value]

    if (!container || !targetLine) return

    // 等待本轮 DOM 更新完成后再执行滚动，避免 ref 还未就绪
    void nextTick(() => {
        // 使用原生 scrollIntoView 即可让当前行滚动到容器中间区域
        // 这里选择 smooth 以获得更自然的跟随效果
        targetLine.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        })
    })
}

// 监听当前歌词行索引和播放状态：
// 仅在“正在播放且索引变化”时触发自动滚动，避免暂停状态下频繁打扰用户手动滚动的位置
watch(
    () => ({
        index: activeLyricIndex.value,
        playing: isPlaying.value
    }),
    (state) => {
        if (state.playing && state.index >= 0) {
            scrollToActiveLyric()
        }
    }
)

onMounted(() => {
    fetchSongDetail()//获取歌曲信息
    fetchLyric()//获取歌词
    fetchSongUrl()//获取歌曲播放地址
})
</script>

<style scoped>
.player-page {
    min-height: calc(100vh - 90px);
    background: radial-gradient(circle at top left, #2b2b2b, #000);
    color: #f5f5f5;
    display: flex;
    justify-content: center;
    padding: 40px 0;
    box-sizing: border-box;
}

.player-inner {
    width: 100%;
    max-width: 1200px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 32px;
}

.player-main {
    width: 100%;
    display: flex;
    gap: 32px;
}

.player-left {
    width: 320px;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.cover-wrap {
    width: 260px;
    height: 260px;
    border-radius: 50%;
    background: radial-gradient(circle, #444, #111);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7);
}

.cover-disc {
    width: 220px;
    height: 220px;
    border-radius: 50%;
    overflow: hidden;
}

.cover-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.song-meta {
    margin-top: 20px;
    text-align: center;
}

.song-title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
}

.song-artist,
.song-album {
    margin: 6px 0 0;
    font-size: 13px;
    color: #cfcfcf;
}

.player-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.lyrics-card {
    width: 100%;
    max-height: 520px;
    padding: 18px 24px;
    border-radius: 16px;
    background: transparent;
    box-shadow: none;
    box-sizing: border-box;
}

.lyrics-title {
    margin: 0 0 16px;
    font-size: 18px;
    color: #fff;
    text-align: center;
    letter-spacing: 1px;
}

.lyrics-content {
    max-height: 460px;
    overflow-y: auto;
    overflow-x: hidden;
    padding-right: 0;
}

.lyrics-line {
    margin: 6px 0;
    font-size: 16px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.65);
    text-align: center;
    transition: color 0.2s ease, transform 0.2s ease;
    white-space: normal;
}

.lyrics-line--highlight {
    color: #ffffff;
    font-size: 18px;
    font-weight: 600;
    transform: scale(1.02);
}

.lyrics-content::-webkit-scrollbar {
    width: 0;
    height: 0;
}

.lyrics-content {
    scrollbar-width: none;
    scrollbar-color: transparent transparent;
}

.player-controls {
    width: 100%;
    padding: 16px 24px 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.audio-hidden {
    display: none;
}

.controls-main {
    display: flex;
    align-items: center;
    gap: 24px;
}

.btn-circle {
    border-radius: 50%;
    border: none;
    cursor: pointer;
    background: #fff;
    color: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
}

.btn-large {
    width: 56px;
    height: 56px;
    font-size: 22px;
}

.btn-small {
    width: 40px;
    height: 40px;
    font-size: 18px;
}

.btn-circle:hover {
    transform: translateY(-1px);
}

.progress-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
}

.time-label {
    font-size: 12px;
    color: #c0c0c0;
}

.progress-bar {
    flex: 1;
    height: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.2);
    overflow: hidden;
}

.progress-inner {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #ff4b2b, #ff416c);
}

.controls-extra {
    display: none;
}

.extra-left,
.extra-right {
    display: none;
}

.btn-text {
    display: none;
}

.btn-text:hover {
    color: #fff;
}

@media (max-width: 960px) {
    .player-inner {
        flex-direction: column;
    }

    .player-main {
        flex-direction: column;
        align-items: center;
    }

    .player-left {
        width: auto;
    }
}
</style>