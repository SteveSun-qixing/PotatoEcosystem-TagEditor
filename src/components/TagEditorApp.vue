<template>
  <div class="tag-editor" :class="{ 'tag-editor--pinned': isPinned }">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      {{ t('tageditor.message.loading') }}
    </div>

    <!-- 主内容 -->
    <template v-else>
      <!-- 标题区域 -->
      <header class="tag-editor__header">
        <h1 class="tag-editor__title">{{ t('tageditor.title') }}</h1>
      </header>

      <!-- 文件名区域 -->
      <section class="tag-editor__section">
        <h3 class="section-title">{{ t('tageditor.section.filename') }}</h3>
        <div class="filename-display">
          <span class="file-icon">{{ fileIcon }}</span>
          <span class="file-name">{{ fileName || t('tageditor.placeholder.filename') }}</span>
        </div>
      </section>

      <!-- 当前标签区域 -->
      <section class="tag-editor__section">
        <h3 class="section-title">{{ t('tageditor.section.tags') }}</h3>
        <div class="tags-list">
          <span
            v-for="tag in currentTags"
            :key="tag.id"
            class="tag-chip"
          >
            {{ tag.display }}
            <button
              class="tag-delete"
              :aria-label="t('tageditor.tooltip.deleteTag')"
              @click="removeTag(tag.id)"
            >
              ×
            </button>
          </span>
          <span v-if="currentTags.length === 0" class="empty-state">
            {{ t('tageditor.message.noTags') }}
          </span>
        </div>
      </section>

      <!-- 推荐标签区域 -->
      <section class="tag-editor__section">
        <h3 class="section-title">
          {{ t('tageditor.section.recommendations') }}
          <button class="btn-icon" @click="refreshRecommendations">
            🔄
          </button>
        </h3>
        <div class="recommendations-list">
          <button
            v-for="rec in recommendations"
            :key="rec.id"
            class="recommendation-btn"
            @click="addTag(rec)"
          >
            {{ rec.display }}
          </button>
          <span v-if="recommendations.length === 0" class="empty-state">
            {{ t('tageditor.message.noRecommendations') }}
          </span>
        </div>
      </section>

      <!-- 标签输入区域 -->
      <section class="tag-editor__section">
        <h3 class="section-title">{{ t('tageditor.section.input') }}</h3>
        <div class="tag-input-wrapper">
          <input
            v-model="inputValue"
            class="tag-input"
            :placeholder="t('tageditor.placeholder.tagInput')"
            @keydown.enter="handleAddTag"
          />
        </div>
      </section>

      <!-- 操作按钮区域 -->
      <footer class="tag-editor__footer">
        <button class="btn btn-secondary" @click="handleCancel">
          {{ t('tageditor.button.cancel') }}
        </button>
        <button
          class="btn btn-primary"
          :disabled="!hasChanges"
          @click="handleConfirm"
        >
          {{ t('tageditor.button.confirm') }}
        </button>
        <button
          class="btn btn-icon"
          :class="{ active: isPinned }"
          :title="isPinned ? t('tageditor.button.unpin') : t('tageditor.button.pin')"
          @click="togglePin"
        >
          📌
        </button>
      </footer>
    </template>

    <!-- 错误提示 -->
    <div v-if="error" class="error-toast">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useI18n } from '@/composables/useI18n';
import { createSimpleTag, type Tag, type AnyTag, type RecommendedTag } from '@/types';
import { logger } from '@/core/Logger';

/**
 * 组件属性
 */
interface Props {
  /** 文件ID列表 */
  fileIds?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  fileIds: () => [],
});

// 多语言
const { t } = useI18n();

// 状态
const isLoading = ref(false);
const isPinned = ref(false);
const error = ref<string | null>(null);
const fileName = ref('示例文件.card');
const fileIcon = ref('📄');
const currentTags = ref<AnyTag[]>([
  createSimpleTag('示例标签'),
  createSimpleTag('测试'),
]);
const recommendations = ref<RecommendedTag[]>([]);
const inputValue = ref('');
const originalTags = ref<AnyTag[]>([]);

// 计算属性
const hasChanges = computed(() => {
  if (currentTags.value.length !== originalTags.value.length) return true;
  const currentIds = new Set(currentTags.value.map(t => t.id));
  return !originalTags.value.every(t => currentIds.has(t.id));
});

// 方法
function addTag(tag: AnyTag | RecommendedTag) {
  if (!currentTags.value.some(t => t.id === tag.id)) {
    // 从推荐标签中提取基本标签属性
    const baseTag: AnyTag = {
      id: tag.id,
      type: tag.type,
      display: tag.display,
      createdAt: tag.createdAt,
      value: 'value' in tag ? tag.value : tag.display,
    } as AnyTag;
    
    currentTags.value = [...currentTags.value, baseTag];
    logger.info('Tag added', { tagId: tag.id });
  }
}

function removeTag(tagId: string) {
  currentTags.value = currentTags.value.filter(t => t.id !== tagId);
  logger.info('Tag removed', { tagId });
}

function handleAddTag() {
  const value = inputValue.value.trim();
  if (value) {
    const newTag = createSimpleTag(value);
    addTag(newTag);
    inputValue.value = '';
  }
}

function refreshRecommendations() {
  logger.info('Refreshing recommendations');
  // TODO: 实现推荐刷新
}

function togglePin() {
  isPinned.value = !isPinned.value;
  logger.info('Pin toggled', { isPinned: isPinned.value });
}

function handleConfirm() {
  logger.info('Confirming changes');
  originalTags.value = [...currentTags.value];
  // TODO: 保存更改
}

function handleCancel() {
  logger.info('Cancelling changes');
  currentTags.value = [...originalTags.value];
  // TODO: 关闭窗口
}

// 生命周期
onMounted(() => {
  logger.info('TagEditorApp mounted', { fileIds: props.fileIds });
  originalTags.value = [...currentTags.value];
});
</script>

<style scoped>
.tag-editor__header {
  margin-bottom: var(--tageditor-spacing-lg);
}

.tag-editor__title {
  font-size: var(--tageditor-font-size-lg);
  font-weight: 600;
  color: var(--tageditor-text);
  margin: 0;
}

.tag-editor__section {
  margin-bottom: var(--tageditor-spacing-lg);
}

.filename-display {
  display: flex;
  align-items: center;
  gap: var(--tageditor-spacing-sm);
  padding: var(--tageditor-spacing-sm) var(--tageditor-spacing-md);
  background-color: var(--tageditor-section-bg);
  border-radius: var(--tageditor-radius-sm);
}

.file-icon {
  font-size: 18px;
}

.file-name {
  flex: 1;
  font-size: var(--tageditor-font-size-md);
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tageditor-spacing-sm);
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--tageditor-spacing-xs);
  padding: var(--tageditor-spacing-xs) var(--tageditor-spacing-sm);
  background-color: var(--tageditor-chip-bg);
  color: var(--tageditor-chip-text);
  border-radius: var(--tageditor-radius-full);
  font-size: var(--tageditor-font-size-sm);
  transition: background-color var(--tageditor-transition-fast);
}

.tag-chip:hover {
  background-color: var(--tageditor-chip-bg-hover);
}

.tag-delete {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 14px;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity var(--tageditor-transition-fast);
}

.tag-delete:hover {
  opacity: 1;
}

.recommendations-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tageditor-spacing-sm);
}

.recommendation-btn {
  padding: var(--tageditor-spacing-xs) var(--tageditor-spacing-sm);
  background-color: var(--tageditor-rec-bg);
  color: var(--tageditor-rec-text);
  border: 1px solid var(--tageditor-rec-border);
  border-radius: var(--tageditor-radius-full);
  font-size: var(--tageditor-font-size-sm);
  cursor: pointer;
  transition: background-color var(--tageditor-transition-fast);
}

.recommendation-btn:hover {
  background-color: var(--tageditor-rec-bg-hover);
}

.tag-input-wrapper {
  width: 100%;
}

.tag-input {
  width: 100%;
  padding: var(--tageditor-spacing-sm) var(--tageditor-spacing-md);
  border: 1px solid var(--tageditor-border);
  border-radius: var(--tageditor-radius-sm);
  font-size: var(--tageditor-font-size-md);
  outline: none;
  transition: border-color var(--tageditor-transition-fast);
}

.tag-input:focus {
  border-color: var(--tageditor-border-focus);
}

.tag-input::placeholder {
  color: var(--tageditor-text-placeholder);
}

.tag-editor__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--tageditor-spacing-sm);
  padding-top: var(--tageditor-spacing-md);
  border-top: 1px solid var(--tageditor-border);
}

.btn {
  padding: var(--tageditor-spacing-sm) var(--tageditor-spacing-lg);
  border: none;
  border-radius: var(--tageditor-radius-sm);
  font-size: var(--tageditor-font-size-md);
  cursor: pointer;
  transition: background-color var(--tageditor-transition-fast);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: var(--tageditor-btn-primary-bg);
  color: var(--tageditor-btn-primary-text);
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--tageditor-btn-primary-hover);
}

.btn-secondary {
  background-color: var(--tageditor-btn-secondary-bg);
  color: var(--tageditor-btn-secondary-text);
}

.btn-secondary:hover:not(:disabled) {
  background-color: var(--tageditor-btn-secondary-hover);
}

.btn-icon {
  padding: var(--tageditor-spacing-sm);
  background: transparent;
  border: none;
  font-size: 16px;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity var(--tageditor-transition-fast);
}

.btn-icon:hover {
  opacity: 1;
}

.btn-icon.active {
  opacity: 1;
  color: var(--tageditor-btn-primary-bg);
}
</style>
