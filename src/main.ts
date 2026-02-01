/**
 * 薯片标签编辑器 - 主入口文件
 * @description 应用初始化和挂载
 */
import { createApp } from 'vue';
import TagEditorApp from './components/TagEditorApp.vue';
import './styles/main.css';

const app = createApp(TagEditorApp);
app.mount('#app');
