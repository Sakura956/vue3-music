<template>
  <div class="app">
    <header class="top-nav">
      <!-- top-nav-inner是版心居中样式 -->
      <div class="top-nav-inner">
        <div class="logo">
          <!-- hidefocus="true"隐藏焦点 -->
          <a hidefocus="true" href="/#">网易云音乐</a>
        </div>
        <nav class="nav-links">
          <RouterLink to="/" class="nav-link">音乐馆</RouterLink>
          <RouterLink to="/mymusic" class="nav-link">我的音乐</RouterLink>
        </nav>
        <!-- 搜索框和登录 -->
        <div class="nav-actions">
          <div class="search-box">
            <input type="text" class="search-input" placeholder="搜索歌曲/歌手/专辑" v-model="searchKeyWord"
              @keyup.enter="handleSearch">
          </div>
          <RouterLink v-if="!userStore.isLogin" to="/login" class="login-btn">登录</RouterLink>
          <div class="user-menu" v-else>
            <button class="user-avatar" type="button" @click="handleAvatarClick">
              <img :src="userStore.user?.avatar" alt="用户头像">
            </button>
            <div class="user-dropdown">
              <div class="user-dropdown-header">
                <span class="user-name">{{ userStore.user?.nickname || '我的账号' }}</span>
              </div>
              <button class="user-dropdown-item" type="button" @click="handleLogout">退出登录</button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <!-- 路由组件展示 -->
    <main class="main-view">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { ref } from 'vue';
import { useUserStore } from './stores/user';
const userStore = useUserStore()
const router = useRouter()
//点击事件：点击头像，跳转我的音乐
function handleAvatarClick() {
router.push({
  name:'mymusic'
})
}
//点击事件：退出登录功能
async function handleLogout() {
  userStore.clearUser()
  router.push('/')
}

//搜索功能前置
const searchKeyWord = ref('')//搜索内容的关键字
//按下回车跳转
function handleSearch() {
  const keyword = searchKeyWord.value.trim()//获得搜索框中的内容，去掉左右空格的
  if (!keyword) return
  router.push({
    name:'search',
    query:{keyword}
  })
}

</script>

<style>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fb;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, 'Noto Sans', sans-serif;
}

.top-nav {
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #242424;
  color: #333;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.top-nav-inner {
  width: 100%;
  /* 版心居中 */
  max-width: 1200px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.logo {
  background: url(./assets/imgs/topbar.png) no-repeat 0 9999px;
  float: left;
  width: 176px;
  height: 69px;
  background-position: 0 0;
}

.logo a {
  float: left;
  width: 157px;
  height: 100%;
  padding-right: 20px;
  text-indent: -9999px;
}

.nav-links {
  display: flex;
  gap: 24px;
  margin-left: 24px;
}

.nav-link {
  color: #e5e5e5;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 16px;
  border-radius: 18px;
  transition: all 0.2s;
}

.nav-link:hover {
  color: #fff;
  background: #c20c0c;
}

.nav-link.router-link-active {
  color: #fff;
  background: #c20c0c;
}

.nav-actions {
  display: flex;
  align-items: center;
  margin-left: auto;
}

.user-menu {
  position: relative;
}

.search-box {
  margin-right: 16px;
  display: flex;
  align-items: center;
}

.search-input {
  width: 180px;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px 16px 16px 16px;
  border: none;
  outline: none;
  background: #fff;
  font-size: 13px;
}

.search-input::placeholder {
  color: #999;
}

.search-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 0 16px 16px 0;
  border: none;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.search-btn:hover {
  background: #f0f0f0;
}

.login-btn {
  padding: 6px 16px;
  border-radius: 999px;
  border: 1px solid #c20c0c;
  color: #c20c0c;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
}

.login-btn:hover {
  background: #c20c0c;
  color: #ffffff;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  cursor: pointer;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 50%;
}

.user-dropdown {
  position: absolute;
  top: 36px;
  right: 0;
  min-width: 140px;
  padding: 8px 0;
  border-radius: 8px;
  background: #2d2d2d;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
  opacity: 0;
  pointer-events: none;
  transform: translateY(4px);
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.user-dropdown-header {
  padding: 4px 14px 6px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 4px;
}

.user-name {
  font-size: 12px;
  color: #f5f5f5;
}

.user-dropdown-item {
  width: 100%;
  padding: 6px 14px;
  border: none;
  background: transparent;
  color: #f5f5f5;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

.user-dropdown-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.user-menu:hover .user-dropdown {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.main-view {
  flex: 1;
}
</style>
