import "./assets/css/reset.css"//全局默认样式
import { createApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'//引入pinia
import router from './router'//引入router
const app = createApp(App)

app.use(createPinia())
app.use(router)
app.mount('#app')
