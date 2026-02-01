/**
 * 薯片标签编辑器 - 标签管理器
 * @description 负责标签的增删改查操作
 */
import { RouterClient, routerClient } from './RouterClient';
import { logger } from './Logger';
import type { Tag } from '@/types';

/**
 * 标签管理器配置选项
 */
export interface TagManagerOptions {
  /** 缓存过期时间（毫秒） */
  cacheTTL?: number;
  /** 是否启用缓存 */
  enableCache?: boolean;
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<TagManagerOptions> = {
  cacheTTL: 5 * 60 * 1000, // 5分钟
  enableCache: true,
};

/**
 * 标签管理器类
 * @description 封装标签操作，提供缓存支持
 */
export class TagManager {
  private readonly routerClient: RouterClient;
  private readonly options: Required<TagManagerOptions>;
  private readonly log = logger.child('tag-manager');
  private readonly cache: Map<string, { tags: Tag[]; timestamp: number }> = new Map();

  /**
   * 创建标签管理器实例
   * @param options 配置选项
   * @param client 路由客户端（可选，用于测试注入）
   */
  constructor(options: TagManagerOptions = {}, client: RouterClient = routerClient) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.routerClient = client;
  }

  /**
   * 获取文件标签
   * @param fileId 文件ID
   * @param forceRefresh 是否强制刷新缓存
   * @returns 标签列表
   */
  async getFileTags(fileId: string, forceRefresh: boolean = false): Promise<Tag[]> {
    const endTimer = this.log.time(`getFileTags:${fileId}`);

    try {
      // 检查缓存
      if (!forceRefresh && this.options.enableCache) {
        const cached = this.getFromCache(fileId);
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
        this.setCache(fileId, tags);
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
   */
  async addTag(fileId: string, tag: Tag): Promise<void> {
    this.log.info('Adding tag', { fileId, tagId: tag.id });

    try {
      await this.routerClient.addTag(fileId, tag);

      // 更新缓存
      if (this.options.enableCache) {
        const cached = this.cache.get(fileId);
        if (cached) {
          cached.tags = [...cached.tags, tag];
          cached.timestamp = Date.now();
        }
      }
    } catch (error) {
      this.log.error('Failed to add tag', { fileId, tagId: tag.id, error });
      throw error;
    }
  }

  /**
   * 删除标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   */
  async removeTag(fileId: string, tagId: string): Promise<void> {
    this.log.info('Removing tag', { fileId, tagId });

    try {
      await this.routerClient.removeTag(fileId, tagId);

      // 更新缓存
      if (this.options.enableCache) {
        const cached = this.cache.get(fileId);
        if (cached) {
          cached.tags = cached.tags.filter(t => t.id !== tagId);
          cached.timestamp = Date.now();
        }
      }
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
   */
  async updateTags(
    fileId: string,
    newTags: Tag[]
  ): Promise<{ added: Tag[]; removed: Tag[] }> {
    this.log.info('Updating tags', { fileId, newCount: newTags.length });

    const currentTags = await this.getFileTags(fileId);

    // 计算差异
    const currentIds = new Set(currentTags.map(t => t.id));
    const newIds = new Set(newTags.map(t => t.id));

    const toAdd = newTags.filter(t => !currentIds.has(t.id));
    const toRemove = currentTags.filter(t => !newIds.has(t.id));

    // 执行添加
    for (const tag of toAdd) {
      await this.addTag(fileId, tag);
    }

    // 执行删除
    for (const tag of toRemove) {
      await this.removeTag(fileId, tag.id);
    }

    this.log.info('Tags updated', {
      fileId,
      added: toAdd.length,
      removed: toRemove.length,
    });

    return { added: toAdd, removed: toRemove };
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
   * 从缓存获取标签
   * @internal
   */
  private getFromCache(fileId: string): Tag[] | null {
    const cached = this.cache.get(fileId);
    if (!cached) return null;

    // 检查是否过期
    if (Date.now() - cached.timestamp > this.options.cacheTTL) {
      this.cache.delete(fileId);
      return null;
    }

    return cached.tags;
  }

  /**
   * 设置缓存
   * @internal
   */
  private setCache(fileId: string, tags: Tag[]): void {
    this.cache.set(fileId, {
      tags,
      timestamp: Date.now(),
    });
  }
}
