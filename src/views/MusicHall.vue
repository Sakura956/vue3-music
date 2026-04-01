//首页，包括推荐歌单，推荐音乐，歌手排行
<template>
  <div class="hall-wrapper">
    <!-- 版心效果 -->
    <div class="hall-inner">
      <!-- 推荐歌单 -->
      <h2 class="section-title">推荐歌单</h2>
      <ul class="playlist-list">
        <!-- li里面添加点击事件实现跳转到对应歌单歌曲列表 -->
        <li class="playlist-item" v-for="item in playLists" :key="item.id" @click="handlePlaylistClick(item.id)">
          <div class="cover-wrapper">
            <img :src="item.cover" :alt="item.title">
          </div>
          <div class="info">
            <p class="title">{{ item.title }}</p>
            <p class="desc">{{ item.desc }}</p>
          </div>
        </li>
      </ul>
      <!-- 推荐新音乐 -->
      <h2 class="section-title section-title--sub">推荐新音乐</h2>
      <ul class="song-list">
        <li class="song-item" v-for="song in newSongs" :key="song.id" >
          <div class="song-cover">
            <img :src="song.cover" :alt="song.name" @click="handlePlayerClick(song.id)">
          </div>
          <div class="song-info">
            <p class="song-name">{{ song.name }}</p>
            <p class="song-artist">{{ song.artist }}</p>
          </div>
        </li>
      </ul>
      <!-- 歌手轮播图榜单 -->
       <h2 class="section-title section-title--sub section-title--singer">歌手榜单</h2>
       <div class="singer-carousel" v-if="singerSlides.length">
        <div class="singer-carousel-track">
          <!-- 循环所有页，只让页码等于 currentSingerSlide 的那一页显示 -->
          <div class="singer-slide" v-for="(slide,index) in singerSlides" :key="index" v-show="index===currentSingerSlide">
            <ul class="singer-list">
              <li class="singer-item" v-for="singer in slide" :key="singer.id">
                <div class="singer-avatar">
                  <img :src="singer.avatar" :alt="singer.name" @click="handleSingerClick(singer.id,singer.name)">
                </div>
                <span class="singer-name">{{ singer.rank }} {{ singer.name }}</span>
              </li>
            </ul>
          </div>
        </div>
        <!-- 左右按钮 -->
         <div class="singer-carousel-controls" v-if="singerSlides.length>1">
          <button class="singer-arrow" @click="prevSingerSlide">←</button>
          <button class="singer-arrow" @click="nextSingerSlide">→</button>
         </div>
       </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/api';

const router = useRouter()

//1.推荐歌单
interface PlayListItem {
  id: number;//id
  title: string;//标题
  desc: string;//描述，有些没有
  cover: string;//封面
}
// 接口原始返回数据类型
interface RawPlaylistItem {
  id: number;
  name: string;
  copywriter?: string;
  picUrl: string;
}
// 接口返回整体类型
interface ApiResponsePlay {
  result: RawPlaylistItem[];
}
const playLists = ref<PlayListItem[]>([])
async function fetchPlayLists() {
  try {
    //使用断言规定数据类型
    const res = await api.get("/personalized", { limit: 5 }) as unknown as ApiResponsePlay
    // console.log('获取的歌单数据',res);
    playLists.value = res.result.map((item) => ({
      id: item.id,
      title: item.name,
      desc: item.copywriter || '',
      cover: item.picUrl
    }))
  } catch (error) {
    console.log('获取推荐歌单失败', error)
  }
}
//点击歌单跳转，携带id属性找到定义歌单详细内容
function handlePlaylistClick(id:number){
  if(!id) return
  router.push({
    name:'musiclist',
    query:{id}
  })
}


//2.推荐新音乐
interface NewSongsItem {
  id: number;//id
  name: string;//歌名
  cover: string;//封面
  artist: string//作者
}
// 接口原始返回数据类型
interface RawNewSongsItem {
  id: number;
  name: string;
  song: {
    artists: Array<{ name: string }>;
  };//song 是一个对象，里面有一个 artists 数组，数组里的每一项都是一个拥有 name 字符串属性的歌手对象。歌手数组：[ {名字}, {名字}, {名字} ]
  picUrl: string;
}
// 接口返回整体类型
interface ApiResponseSong {
  result: RawNewSongsItem[];
}
const newSongs = ref<NewSongsItem[]>([])
async function fetchNewSongs() {
  try {
    const res = await api.get("/personalized/newsong") as unknown as ApiResponseSong
    // console.log('获取的推荐音乐数据',res);
    newSongs.value = res.result.map((item) => ({
      id: item.id,
      name: item.name,
      cover: item.picUrl,
      artist: item.song?.artists?.map((a) => a.name).join("/") || ''
    }))
  } catch (error) {
    console.log('获取推荐新音乐失败', error)
  }
}
//点击封面，跳转对应播放
function handlePlayerClick(id:number){
  if(!id) return
  router.push({
    name:'player',
    query:{ id }
  })
}

//3.歌手榜单
interface SongerItem {
  id: number;//id
  name: string;//名字
  rank: number;//排名
  avatar: string//头像
}
// 接口原始返回数据类型
interface RawSongerItem {
  id:number
  name:string
  index:number
  picUrl:string
}
// 接口返回整体类型
interface ApiResponseSonger {
  artists: RawSongerItem[];
}
const singerRank = ref<SongerItem[]>([])
async function fetchSingerRank() {
  try {
    const res = await api.get("/top/artists", { limit: 20 }) as unknown as ApiResponseSonger
    // console.log('获取的歌手数据',res);
    singerRank.value = res.artists.map((artist, index) => ({
      id: artist.id,
      name: artist.name,
      rank: index + 1,
      avatar: artist.picUrl
    }))
  } catch (error) {
    console.log('获取歌手榜单失败', error)
  }
}
//轮播图效果思想：把一长串歌手列表 → 按每 5 个一组 → 切成多页 → 只显示当前页
//当前正在显示第几页
const currentSingerSlide = ref(0)
//每页显示 5 个歌手
const SINGER_SIZE = 5
//处理每个轮播图的数据
const singerSlides = computed(() => {
  //list是每一页的5条数据
  const list = singerRank.value || []
  //所有轮播图的页数的数据
  const slides = []
  for (let i = 0; i < list.length; i += SINGER_SIZE) {
    slides.push(list.slice(i, i + SINGER_SIZE))//把每5个歌手放一个数组（每页5个）里面加到slides数组（一个元素就是一页）里
  }
  return slides
})
//左右切换按钮事件
function prevSingerSlide() {
  if (!singerSlides.value.length) return
  //页数减1
  currentSingerSlide.value = (currentSingerSlide.value - 1 + singerSlides.value.length) % singerSlides.value.length
}
function nextSingerSlide() {
  if (!singerSlides.value.length) return
  //页数加1
  currentSingerSlide.value = (currentSingerSlide.value + 1) % singerSlides.value.length
}
//通过歌手id和名字，跳转搜索页面实现歌手歌曲展示
function handleSingerClick(id:number,name:string){
  if(!id || !name) return
  router.push({
    name:'singersong',
    query:{id,name}
  })
}
onMounted(() => {
  //挂载之后渲染出页面
  fetchPlayLists()
  fetchNewSongs()
  fetchSingerRank()
})
</script>

<style scoped>
.hall-wrapper {
  display: flex;
  justify-content: center;
}

.hall-inner {
  width: 100%;
  max-width: 1200px;
}

.section-title {
  margin: 0 0 16px;
  margin-top: 40px;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.section-title--sub {
  margin-top: 40px;
}

.section-title--singer {
  margin-top: 68px;
  font-size: 22px;
  text-align: center;
}

.playlist-list {
  display: flex;
  gap: 20px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.playlist-item {
  flex: 1;
  max-width: 220px;
  cursor: pointer;
}

.cover-wrapper {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 4px;
  overflow: hidden;
  background: #eee;
  cursor: pointer;
}

.cover-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.cover-wrapper:hover img {
  transform: scale(1.06);
}

.info {
  margin-top: 8px;
}

.title {
  font-size: 14px;
  color: #333;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.desc {
  font-size: 12px;
  color: #999;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px 40px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.song-item {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.song-cover {
  width: 82px;
  height: 82px;
  border-radius: 4px;
  overflow: hidden;
  background: #eee;
  flex-shrink: 0;
  cursor: pointer;
}

.song-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.song-cover:hover img {
  transform: scale(1.2);
}

.song-info {
  flex: 1;
}

.song-name {
  font-size: 14px;
  color: #333;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-artist {
  font-size: 12px;
  color: #999;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.singer-list {
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  justify-content: space-between;
}

.singer-item {
  width: 20%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.singer-item:hover {
  transform: translateY(-4px);
}

.singer-avatar {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  overflow: hidden;
  background: #eee;
  flex-shrink: 0;
}

.singer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.singer-name {
  font-size: 16px;
  color: #333;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.singer-carousel {
  margin-top: 12px;
  position: relative;
}

.singer-carousel-track {
  position: relative;
  min-height: 200px;
}

.singer-slide {
  width: 100%;
}

.singer-carousel-controls {
  position: absolute;
  inset: 0;
  margin: 0;
  pointer-events: none;
}

.singer-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: #f2f2f2;
  cursor: pointer;
  font-size: 22px;
  line-height: 1;
  pointer-events: auto;
}

.singer-arrow:first-of-type {
  left: -30px;
}

.singer-arrow:last-of-type {
  right: -30px;
}

.singer-arrow:hover {
  background: #e5e5e5;
}
</style>
