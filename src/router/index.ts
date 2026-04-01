import { createRouter, createWebHistory } from 'vue-router'
import MusicHall from '@/views/MusicHall.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'musichall',
      component: MusicHall,
    },
    {
      path: '/mymusic',
      name: 'mymusic',
      //使用路由懒加载，提高效率
      component: ()=>import("../views/MyMusic.vue"),
    },
    {
      path: '/login',
      name: 'login',
      component: ()=>import("../views/Login.vue"),
    },
    {
      path: '/player',
      name: 'player',
      component: ()=>import("../views/Player.vue"),
    },
    {
      path: '/search',
      name: 'search',
      component: ()=>import("../views/Search.vue"),
    },
    {
      path: '/musiclist',
      name: 'musiclist',
      component: ()=>import("../views/MusicList.vue"),
    },
    {
      path: '/singersong',
      name: 'singersong',
      component: ()=>import("../views/SingerSong.vue"),
    }
  ],
})

export default router
