/**
 * 薯片标签编辑器 - 标签管理器
 * @description 负责标签的增删改查操作
 */
import { RouterClient, routerClient, RouterError } from './RouterClient';
import { TagCache, tagCache } from './TagCache';
import { logger } from './Logger';
import type { Tag, BatchResult, isTagEqual } from '@/types';
import { createSimpleTag, createKeyValueTag, TagType } from '@/types';

/**
 * 标签管理器配置选项
 */
export interface TagManagerOptions {
  /** 缓存过期时间（毫秒） */
  cacheTTL?: number;
  /** 是否启用缓存 */
  enableCache?: boolean;
  /** 最大缓存数量 */
  maxCacheSize?: number;
}

/**
 * 获取标签选项
 */
export interface GetFileTagsOptions {
  /** 是否强制刷新缓存 */
  forceRefresh?: boolean;
}

/**
 * 标签变更监听器
 */
export type TagChangeListener = (event: TagChangeEvent) => void;

/**
 * 标签变更事件
 */
export interface TagChangeEvent {
  /** 事件类型 */
  type: 'add' | 'remove' | 'update';
  /** 文件ID */
  fileId: string;
  /** 相关标签 */
  tag?: Tag;
  /** 标签ID（删除时使用） */
  tagId?: string;
  /** 变更列表（批量更新时使用） */
  changes?: { added: Tag[]; removed: Tag[] };
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<TagManagerOptions> = {
  cacheTTL: 5 * 60 * 1000, // 5分钟
  enableCache: true,
  maxCacheSize: 100,
};

/**
 * 标签管理器类
 * @description 封装标签操作，提供缓存支持和事件通知
 *
 * @example
 * ```typescript
 * const manager = new TagManager();
 *
 * // 获取标签
 * const tags = await manager.getFileTags('file123');
 *
 * // 添加新标签
 * const newTag = await manager.addNewTag('file123', '旅行');
 *
 * // 监听变更
 * manager.onChange((event) => {
 *   console.log('Tag changed:', event);
 * });
 * ```
 */
export class TagManager {
  private readonly routerClient: RouterClient;
  private readonly cache: TagCache;
  private readonly options: Required<TagManagerOptions>;
  private readonly log = logger.child('tag-manager');
  private readonly listeners: Set<TagChangeListener> = new Set();

  /**
   * 创建标签管理器实例
   * @param options 配置选项
   * @param client 路由客户端（可选，用于测试注入）
   * @param cacheInstance 缓存实例（可选，用于测试注入）
   */
  constructor(
    options: TagManagerOptions = {},
    client: RouterClient = routerClient,
    cacheInstance?: TagCache
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.routerClient = client;
    this.cache = cacheInstance || new TagCache({
      maxSize: this.options.maxCacheSize,
      defaultTTL: this.options.cacheTTL,
    });
  }

  /**
   * 获取文件标签
   * @param fileId 文件ID
   * @param options 获取选项
   * @returns 标签列表
   *
   * @example
   * ```typescript
   * // 正常获取（使用缓存）
   * const tags = await manager.getFileTags('file123');
   *
   * // 强制刷新
   * const freshTags = await manager.getFileTags('file123', { forceRefresh: true });
   * ```
   */
  async getFileTags(fileId: string, options: GetFileTagsOptions = {}): Promise<Tag[]> {
    const { forceRefresh = false } = options;
    const endTimer = this.log.time(`getFileTags:${fileId}`);

    try {
      // 检查缓存
      if (!forceRefresh && this.options.enableCache) {
        const cached = this.cache.get(fileId);
        if (cached) {
          this.log.debug('Cache hit', { fileId });
          endTimer();
          return cached;
        }
      }

      // 从内核获取
      const tags = await this.routerClient.getFileTags(fileId);

      // 更新缓存
      if (this.options.enableCache) {
        this.cache.set(fileId, tags);
      }

      endTimer();
      return tags;
    } catch (error) {
      this.log.error('Failed to get file tags', { fileId, error });
      endTimer();
      throw error;
    }
  }

  /**
   * 添加标签
   * @param fileId 文件ID
   * @param tag 标签对象
   * @throws {RouterError} 请求失败时
   */
  async addTag(fileId: string, tag: Tag): Promise<void> {
    this.log.info('Adding tag', { fileId, tagId: tag.id, tagDisplay: tag.display });

    try {
      await this.routerClient.addTag(fileId, tag);

      // 更新缓存
      if (this.options.enableCache) {
        this.cache.addTag(fileId, tag);
      }

      // 触发变更事件
      this.emitChange({ type: 'add', fileId, tag });
    } catch (error) {
      this.log.error('Failed to add tag', { fileId, tagId: tag.id, error });
      throw error;
    }
  }

  /**
   * 创建并添加新标签
   * @param fileId 文件ID
   * @param value 标签值
   * @param type 标签类型，默认自动识别
   * @returns 创建的标签对象
   *
   * @example
   * ```typescript
   * // 创建简单标签
   * const tag1 = await manager.addNewTag('file123', '旅行');
   *
   * // 创建键值对标签
   * const tag2 = await manager.addNewTag('file123', '月份：三月');
   *
   * // 强制创建简单标签
   * const tag3 = await manager.addNewTag('file123', '测试', 'simple');
   * ```
   */
  async addNewTag(
    fileId: string,
    value: string,
    type?: 'simple' | 'keyvalue'
  ): Promise<Tag> {
    // 解析标签
    let tag: Tag;

    if (type === 'keyvalue' || (!type && this.isKeyValueFormat(value))) {
      const { key, val } = this.parseKeyValue(value);
      tag = createKeyValueTag(key, val);
    } else {
      tag = createSimpleTag(value);
    }

    // 添加标签
    await this.addTag(fileId, tag);

    return tag;
  }

  /**
   * 删除标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   * @throws {RouterError} 请求失败时
   */
  async removeTag(fileId: string, tagId: string): Promise<void> {
    this.log.info('Removing tag', { fileId, tagId });

    try {
      await this.routerClient.removeTag(fileId, tagId);

      // 更新缓存
      if (this.options.enableCache) {
        this.cache.removeTag(fileId, tagId);
      }

      // 触发变更事件
      this.emitChange({ type: 'remove', fileId, tagId });
    } catch (error) {
      this.log.error('Failed to remove tag', { fileId, tagId, error });
      throw error;
    }
  }

  /**
   * 更新文件的所有标签
   * @param fileId 文件ID
   * @param newTags 新的标签列表
   * @returns 添加和删除的标签
   *
   * @description
   * 比较新旧标签列表，自动添加/删除差异部分。
   * 比较基于标签内容而非 ID，即相同内容的标签视为同一标签。
   */
  async updateTags(
    fileId: string,
    newTags: Tag[]
  ): Promise<{ added: Tag[]; removed: Tag[] }> {
    this.log.info('Updating tags', { fileId, newCount: newTags.length });

    const currentTags = await this.getFileTags(fileId);

    // 使用内容比较计算差异
    const toAdd = newTags.filter(
      newTag => !currentTags.some(curTag => this.isTagContentEqual(newTag, curTag))
    );
    const toRemove = currentTags.filter(
      curTag => !newTags.some(newTag => this.isTagContentEqual(curTag, newTag))
    );

    // 执行添加（不触发单独的事件）
    for (const tag of toAdd) {
      await this.routerClient.addTag(fileId, tag);
    }

    // 执行删除（不触发单独的事件）
    for (const tag of toRemove) {
      await this.routerClient.removeTag(fileId, tag.id);
    }

    // 更新缓存为最新状态
    if (this.options.enableCache) {
      this.cache.set(fileId, newTags);
    }

    // 触发批量更新事件
    if (toAdd.length > 0 || toRemove.length > 0) {
      this.emitChange({
        type: 'update',
        fileId,
        changes: { added: toAdd, removed: toRemove },
      });
    }

    this.log.info('Tags updated', {
      fileId,
      added: toAdd.length,
      removed: toRemove.length,
    });

    return { added: toAdd, removed: toRemove };
  }

  /**
   * 批量添加标签到多个文件
   * @param fileIds 文件ID列表
   * @param tag 标签对象
   * @returns 批量操作结果
   */
  async batchAddTag(fileIds: string[], tag: Tag): Promise<BatchResult> {
    this.log.info('Batch adding tag', { fileCount: fileIds.length, tagId: tag.id });

    const result = await this.routerClient.batchAddTag(fileIds, tag);

    // 更新成功的文件缓存
    if (this.options.enableCache) {
      for (const fileId of result.success) {
        this.cache.addTag(fileId, tag);
      }
    }

    return result;
  }

  /**
   * 批量删除标签
   * @param fileIds 文件ID列表
   * @param tagId 标签ID
   * @returns 批量操作结果
   */
  async batchRemoveTag(fileIds: string[], tagId: string): Promise<BatchResult> {
    this.log.info('Batch removing tag', { fileCount: fileIds.length, tagId });

    const result = await this.routerClient.batchRemoveTag(fileIds, tagId);

    // 更新成功的文件缓存
    if (this.options.enableCache) {
      for (const fileId of result.success) {
        this.cache.removeTag(fileId, tagId);
      }
    }

    return result;
  }

  /**
   * 搜索标签
   * @param query 搜索关键词
   * @param limit 返回数量限制
   * @returns 匹配的标签列表
   */
  async searchTags(query: string, limit: number = 20): Promise<Tag[]> {
    return this.routerClient.searchTags(query, limit);
  }

  /**
   * 监听标签变更
   * @param listener 监听器函数
   * @returns 取消监听的函数
   */
  onChange(listener: TagChangeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * 清空缓存
   * @param fileId 可选，指定文件ID则只清除该文件的缓存
   */
  clearCache(fileId?: string): void {
    if (fileId) {
      this.cache.delete(fileId);
      this.log.debug('Cache cleared for file', { fileId });
    } else {
      this.cache.clear();
      this.log.debug('All cache cleared');
    }
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats() {
    return this.cache.getStats();
  }

  /**
   * 检查是否为键值对格式
   * @internal
   */
  private isKeyValueFormat(value: string): boolean {
    // 支持中英文冒号
    return /[:：]/.test(value);
  }

  /**
   * 解析键值对
   * @internal
   */
  private parseKeyValue(value: string): { key: string; val: string } {
    // 支持中英文冒号
    const match = value.match(/^(.+?)[:：](.+)$/);
    if (match) {
      return {
        key: match[1].trim(),
        val: match[2].trim(),
      };
    }
    return { key: value, val: '' };
  }

  /**
   * 比较两个标签内容是否相等
   * @internal
   */
  private isTagContentEqual(a: Tag, b: Tag): boolean {
    if (a.type !== b.type) return false;

    if (a.type === TagType.Simple && b.type === TagType.Simple) {
      return (a as { value: string }).value === (b as { value: string }).value;
    }

    if (a.type === TagType.KeyValue && b.type === TagType.KeyValue) {
      const aKV = a as { key: string; value: string };
      const bKV = b as { key: string; value: string };
      return aKV.key === bKV.key && aKV.value === bKV.value;
    }

    return a.display === b.display;
  }

  /**
   * 触发变更事件
   * @internal
   */
  private emitChange(event: TagChangeEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (error) {
        this.log.error('Error in tag change listener', { error });
      }
    }
  }
}
