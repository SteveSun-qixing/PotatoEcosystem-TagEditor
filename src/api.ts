/**
 * 薯片标签编辑器 - 公开 API
 */
import type { TagEditorOptions } from './types';
import { logger } from './core/Logger';

/**
 * 打开标签编辑器
 * @param options 编辑器打开选项
 * @returns Promise<void>
 *
 * @example
 * ```typescript
 * import { openTagEditor } from '@chips/tag-editor';
 *
 * await openTagEditor({
 *   fileIds: ['file-1', 'file-2'],
 *   mode: 'pinned'
 * });
 * ```
 */
export async function openTagEditor(options: TagEditorOptions): Promise<void> {
  logger.info('Opening tag editor', { options });

  // TODO: 实现窗口打开逻辑，将在 Phase 7 完成
  // 目前仅作为占位

  if (!options.fileIds || options.fileIds.length === 0) {
    throw new Error('At least one fileId is required');
  }

  logger.debug('Tag editor options validated', { fileCount: options.fileIds.length });
}
