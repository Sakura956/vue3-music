# Vue Music

这是一个个人前端练习项目，基于 Vue3 + TypeScript + Pinia + Vue Router + Axios ，实现了网易云音乐 PC 端的核心交互与页面布局。项目仅用于学习、练手、个人作品展示，无任何商业用途。本项目仅为前端实现，后端 API 服务来自开源项目：<https://github.com/neteasecloudmusicapienhanced/api-enhanced>

## 项目介绍

Vue Music 是一个模仿网易云音乐 PC 端的前端项目，旨在通过实践掌握 Vue 3 的核心特性和前端开发的最佳实践。项目实现了音乐播放、歌曲列表、搜索、歌手页面等核心功能，提供了良好的用户体验和界面设计。

## 项目特色

- **现代化技术栈**：使用 Vue 3 + TypeScript + Pinia + Vue Router + Axios 构建
- **响应式设计**：适配不同屏幕尺寸，提供良好的移动端体验
- **优雅的界面**：模仿网易云音乐的设计风格，注重用户体验
- **完整的功能**：实现了音乐播放、歌曲列表、搜索、歌手页面等核心功能
- **良好的代码结构**：采用模块化设计，代码组织清晰

## 项目功能

- **音乐播放**：支持歌曲播放、暂停、进度条控制
- **歌曲列表**：展示歌曲列表，支持点击播放
- **搜索功能**：支持搜索歌曲、歌手、专辑
- **歌手页面**：展示歌手信息和热门歌曲
- **个人中心**：展示用户信息和收藏的歌曲
- **登录功能**：支持用户登录（二维码登录）

## 技术栈

- **前端框架**：Vue 3
- **类型系统**：TypeScript
- **状态管理**：Pinia
- **路由管理**：Vue Router
- **网络请求**：Axios
- **构建工具**：Vite

## 项目启动

### 环境要求

- Node.js ^20.19.0 || >=22.12.0
- npm

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

<br />

## 项目结构

```
├── public/             # 静态资源
├── src/
│   ├── api/            # API 接口封装
│   ├── assets/         # 静态资源
│   │   ├── css/        # 样式文件
│   │   └── imgs/       # 图片资源
│   ├── router/         # 路由配置
│   ├── stores/         # Pinia 状态管理
│   ├── views/          # 页面组件
│   │   ├── Login.vue   # 登录页面
│   │   ├── MusicHall.vue # 音乐大厅
│   │   ├── MusicList.vue # 歌曲列表
│   │   ├── MyMusic.vue # 我的音乐
│   │   ├── Player.vue  # 播放器页面
│   │   ├── Search.vue  # 搜索页面
│   │   └── SingerSong.vue # 歌手页面
│   ├── App.vue         # 根组件
│   └── main.ts         # 入口文件
├── .gitignore          # Git 忽略文件
├── README.md           # 项目说明
├── package.json        # 项目配置
└── vite.config.ts      # Vite 配置
```

## 注意事项

1. 本项目仅用于学习和个人作品展示，无任何商业用途
2. 后端 API 服务来自开源项目，可能存在稳定性问题
3. 项目中的音乐资源版权归原作者所有

