/**
 * 薯片标签编辑器 - 标签缓存
 * @description 实现 TTL 过期和 LRU 淘汰策略的缓存系统
 */
import type { Tag } from '@/types';
import { logger } from './Logger';

/**
 * 缓存条目接口
 */
export interface CacheEntry<T> {
  /** 缓存数据 */
  data: T;
  /** 创建时间戳 */
  timestamp: number;
  /** 过期时间（毫秒） */
  ttl: number;
  /** 最后访问时间（用于 LRU） */
  lastAccess: number;
}

/**
 * 缓存配置选项
 */
export interface CacheOptions {
  /** 最大缓存数量 */
  maxSize?: number;
  /** 默认过期时间（毫秒） */
  defaultTTL?: number;
}

/**
 * 缓存统计信息
 */
export interface CacheStats {
  /** 缓存条目数量 */
  size: number;
  /** 缓存命中次数 */
  hits: number;
  /** 缓存未命中次数 */
  misses: number;
  /** 缓存命中率 (0-1) */
  hitRate: number;
  /** LRU 淘汰次数 */
  evictions: number;
}

/**
 * 默认缓存配置
 */
const DEFAULT_CACHE_OPTIONS: Required<CacheOptions> = {
  maxSize: 100,
  defaultTTL: 5 * 60 * 1000, // 5分钟
};

/**
 * 标签缓存类
 * @description 提供带 TTL 过期和 LRU 淘汰策略的标签缓存
 *
 * @example
 * ```typescript
 * const cache = new TagCache({ maxSize: 50, defaultTTL: 60000 });
 *
 * // 设置缓存
 * cache.set('file1', [tag1, tag2]);
 *
 * // 获取缓存
 * const tags = cache.get('file1');
 *
 * // 检查缓存
 * if (cache.has('file1')) {
 *   // 使用缓存
 * }
 * ```
 */
export class TagCache {
  private readonly cache: Map<string, CacheEntry<Tag[]>>;
  private readonly options: Required<CacheOptions>;
  private readonly log = logger.child('tag-cache');

  // 统计信息
  private _hits = 0;
  private _misses = 0;
  private _evictions = 0;

  /**
   * 创建标签缓存实例
   * @param options 缓存配置选项
   */
  constructor(options: CacheOptions = {}) {
    this.cache = new Map();
    this.options = { ...DEFAULT_CACHE_OPTIONS, ...options };
  }

  /**
   * 获取缓存
   * @param fileId 文件ID
   * @returns 标签列表，如果缓存不存在或已过期则返回 null
   */
  get(fileId: string): Tag[] | null {
    const entry = this.cache.get(fileId);

    // 缓存不存在
    if (!entry) {
      this._misses++;
      return null;
    }

    // 检查是否过期
    if (this.isExpired(entry)) {
      this.cache.delete(fileId);
      this._misses++;
      this.log.debug('Cache expired', { fileId });
      return null;
    }

    // 更新最后访问时间（LRU）
    entry.lastAccess = Date.now();

    this._hits++;
    return entry.data;
  }

  /**
   * 设置缓存
   * @param fileId 文件ID
   * @param tags 标签列表
   * @param ttl 可选的过期时间（毫秒），默认使用配置的 defaultTTL
   */
  set(fileId: string, tags: Tag[], ttl?: number): void {
    // 检查是否需要淘汰
    if (this.cache.size >= this.options.maxSize && !this.cache.has(fileId)) {
      this.evictLRU();
    }

    const now = Date.now();
    const entry: CacheEntry<Tag[]> = {
      data: [...tags], // 创建副本，避免外部修改影响缓存
      timestamp: now,
      ttl: ttl ?? this.options.defaultTTL,
      lastAccess: now,
    };

    this.cache.set(fileId, entry);
    this.log.debug('Cache set', { fileId, tagCount: tags.length });
  }

  /**
   * 删除缓存
   * @param fileId 文件ID
   * @returns 是否成功删除
   */
  delete(fileId: string): boolean {
    const result = this.cache.delete(fileId);
    if (result) {
      this.log.debug('Cache deleted', { fileId });
    }
    return result;
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    this.log.debug('Cache cleared', { previousSize: size });
  }

  /**
   * 检查缓存是否存在且有效
   * @param fileId 文件ID
   * @returns 是否存在有效缓存
   */
  has(fileId: string): boolean {
    const entry = this.cache.get(fileId);
    if (!entry) {
      return false;
    }
    if (this.isExpired(entry)) {
      this.cache.delete(fileId);
      return false;
    }
    return true;
  }

  /**
   * 使缓存失效
   * @param pattern 可选的匹配模式（字符串前缀或正则表达式）
   *
   * @example
   * ```typescript
   * // 清除所有缓存
   * cache.invalidate();
   *
   * // 清除以 'file_' 开头的缓存
   * cache.invalidate('file_');
   *
   * // 使用正则表达式匹配
   * cache.invalidate(/^folder_\d+$/);
   * ```
   */
  invalidate(pattern?: string | RegExp): void {
    if (!pattern) {
      this.clear();
      return;
    }

    const keysToDelete: string[] = [];

    for (const key of this.cache.keys()) {
      if (typeof pattern === 'string') {
        if (key.startsWith(pattern)) {
          keysToDelete.push(key);
        }
      } else if (pattern.test(key)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      this.cache.delete(key);
    }

    this.log.debug('Cache invalidated', { pattern: String(pattern), count: keysToDelete.length });
  }

  /**
   * 获取缓存统计信息
   * @returns 统计信息对象
   */
  getStats(): CacheStats {
    const total = this._hits + this._misses;
    return {
      size: this.cache.size,
      hits: this._hits,
      misses: this._misses,
      hitRate: total > 0 ? this._hits / total : 0,
      evictions: this._evictions,
    };
  }

  /**
   * 重置统计信息
   */
  resetStats(): void {
    this._hits = 0;
    this._misses = 0;
    this._evictions = 0;
    this.log.debug('Cache stats reset');
  }

  /**
   * 清理所有过期条目
   * @returns 清理的条目数量
   */
  cleanup(): number {
    const keysToDelete: string[] = [];

    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      this.cache.delete(key);
    }

    if (keysToDelete.length > 0) {
      this.log.debug('Cache cleanup', { expiredCount: keysToDelete.length });
    }

    return keysToDelete.length;
  }

  /**
   * 获取缓存大小
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * 获取所有缓存键
   */
  get keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * 更新缓存中的特定标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   * @param updater 更新函数
   */
  updateTag(fileId: string, tagId: string, updater: (tag: Tag) => Tag): boolean {
    const entry = this.cache.get(fileId);
    if (!entry || this.isExpired(entry)) {
      return false;
    }

    const tagIndex = entry.data.findIndex(t => t.id === tagId);
    if (tagIndex === -1) {
      return false;
    }

    entry.data[tagIndex] = updater(entry.data[tagIndex]);
    entry.lastAccess = Date.now();
    return true;
  }

  /**
   * 向缓存添加标签
   * @param fileId 文件ID
   * @param tag 标签
   */
  addTag(fileId: string, tag: Tag): boolean {
    const entry = this.cache.get(fileId);
    if (!entry || this.isExpired(entry)) {
      return false;
    }

    // 检查是否已存在
    if (entry.data.some(t => t.id === tag.id)) {
      return false;
    }

    entry.data.push({ ...tag });
    entry.lastAccess = Date.now();
    return true;
  }

  /**
   * 从缓存删除标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   */
  removeTag(fileId: string, tagId: string): boolean {
    const entry = this.cache.get(fileId);
    if (!entry || this.isExpired(entry)) {
      return false;
    }

    const initialLength = entry.data.length;
    entry.data = entry.data.filter(t => t.id !== tagId);
    entry.lastAccess = Date.now();

    return entry.data.length < initialLength;
  }

  /**
   * 检查条目是否过期
   * @internal
   */
  private isExpired(entry: CacheEntry<Tag[]>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  /**
   * LRU 淘汰策略
   * @internal
   */
  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestAccess = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccess < oldestAccess) {
        oldestAccess = entry.lastAccess;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
      this._evictions++;
      this.log.debug('Cache LRU eviction', { evictedKey: oldestKey });
    }
  }
}

/**
 * 默认标签缓存实例
 */
export const tagCache = new TagCache();
