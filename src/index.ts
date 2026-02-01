/**
 * 薯片标签编辑器 - 库导出入口
 * @packageDocumentation
 */

// 导出主组件
export { default as TagEditorApp } from './components/TagEditorApp.vue';

// 导出公开 API
export { openTagEditor } from './api';

// 导出类型
export * from './types';

// 导出核心类（供高级用户使用）
export { TagManager } from './core/TagManager';
export { RouterClient, routerClient } from './core/RouterClient';
export { RecommendationEngine } from './core/RecommendationEngine';
export { BatchOperationManager } from './core/BatchOperationManager';
