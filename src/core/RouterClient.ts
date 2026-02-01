/**
 * 薯片标签编辑器 - 路由客户端
 * @description 封装内核通信，实现中心路由原则
 */
import { logger } from './Logger';
import type { Tag, FileInfo, BatchResult } from '@/types';

/**
 * 路由客户端配置选项
 */
export interface RouterClientOptions {
  /** 请求超时时间（毫秒） */
  timeout?: number;
  /** 失败重试次数 */
  retries?: number;
  /** 重试间隔（毫秒） */
  retryDelay?: number;
  /** 是否启用调试日志 */
  debug?: boolean;
}

/**
 * 路由响应接口
 */
export interface RouterResponse<T> {
  /** 是否成功 */
  success: boolean;
  /** 响应数据 */
  data?: T;
  /** 错误信息 */
  error?: string;
  /** 错误代码 */
  code?: string;
}

/**
 * 路由错误类
 * @description 路由请求失败时抛出的错误
 */
export class RouterError extends Error {
  /** 错误代码 */
  readonly code: string;
  /** 目标服务 */
  readonly target: string;
  /** 动作名称 */
  readonly action: string;
  /** 是否可重试 */
  readonly retryable: boolean;

  constructor(
    message: string,
    code: string,
    target: string,
    action: string,
    retryable: boolean = false
  ) {
    super(message);
    this.name = 'RouterError';
    this.code = code;
    this.target = target;
    this.action = action;
    this.retryable = retryable;
  }
}

/**
 * 错误代码枚举
 */
export enum RouterErrorCode {
  /** 请求超时 */
  Timeout = 'ROUTER_TIMEOUT',
  /** 网络错误 */
  NetworkError = 'ROUTER_NETWORK_ERROR',
  /** 服务不可用 */
  ServiceUnavailable = 'ROUTER_SERVICE_UNAVAILABLE',
  /** 请求被拒绝 */
  RequestRejected = 'ROUTER_REQUEST_REJECTED',
  /** 未知错误 */
  Unknown = 'ROUTER_UNKNOWN_ERROR',
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<RouterClientOptions> = {
  timeout: 10000,
  retries: 2,
  retryDelay: 500,
  debug: false,
};

/**
 * 路由客户端类
 * @description 所有外部通信的唯一出口，遵循中心路由原则
 */
export class RouterClient {
  private readonly options: Required<RouterClientOptions>;
  private readonly log = logger.child('router');

  /**
   * 创建路由客户端实例
   * @param options 配置选项
   */
  constructor(options: RouterClientOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * 发送请求到内核（带超时和重试）
   * @param target 目标服务
   * @param action 动作名称
   * @param params 请求参数
   * @returns 响应结果
   *
   * @example
   * ```typescript
   * const result = await routerClient.request('ResourceManager', 'getFileTags', { fileId: 'abc' });
   * ```
   */
  async request<T = unknown>(
    target: string,
    action: string,
    params?: Record<string, unknown>
  ): Promise<RouterResponse<T>> {
    const startTime = performance.now();
    let lastError: Error | null = null;

    if (this.options.debug) {
      this.log.debug('Sending request', { target, action, params });
    }

    // 重试循环
    for (let attempt = 0; attempt <= this.options.retries; attempt++) {
      try {
        // 带超时的请求
        const response = await this.requestWithTimeout<T>(target, action, params);

        const duration = performance.now() - startTime;
        if (this.options.debug) {
          this.log.debug('Request completed', {
            target,
            action,
            duration: `${duration.toFixed(2)}ms`,
            attempt: attempt + 1,
          });
        }

        return response;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // 判断是否应该重试
        const shouldRetry = this.shouldRetry(error, attempt);

        if (shouldRetry) {
          this.log.warn('Request failed, retrying', {
            target,
            action,
            attempt: attempt + 1,
            maxRetries: this.options.retries,
            error: lastError.message,
          });

          // 等待重试间隔
          await this.delay(this.options.retryDelay * (attempt + 1)); // 指数退避
        } else {
          break;
        }
      }
    }

    // 所有重试都失败
    const duration = performance.now() - startTime;
    this.log.error('Request failed after all retries', {
      target,
      action,
      error: lastError?.message,
      duration: `${duration.toFixed(2)}ms`,
    });

    return {
      success: false,
      error: lastError?.message || 'i18n.tageditor.error.request_failed',
      code: this.getErrorCode(lastError),
    };
  }

  /**
   * 带超时的请求
   * @internal
   */
  private async requestWithTimeout<T>(
    target: string,
    action: string,
    params?: Record<string, unknown>
  ): Promise<RouterResponse<T>> {
    return new Promise<RouterResponse<T>>((resolve, reject) => {
      // 超时计时器
      const timeoutId = setTimeout(() => {
        reject(
          new RouterError(
            'i18n.tageditor.error.request_timeout',
            RouterErrorCode.Timeout,
            target,
            action,
            true // 超时可重试
          )
        );
      }, this.options.timeout);

      // 执行实际请求
      this.executeRequest<T>(target, action, params)
        .then(response => {
          clearTimeout(timeoutId);
          resolve(response);
        })
        .catch(error => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  }

  /**
   * 执行实际请求
   * @internal
   */
  private async executeRequest<T>(
    target: string,
    action: string,
    params?: Record<string, unknown>
  ): Promise<RouterResponse<T>> {
    // TODO: 实际环境中使用 Core.request
    // const response = await Core.request({
    //   target,
    //   action,
    //   params,
    // });

    // 开发阶段模拟响应
    return await this.mockRequest<T>(target, action, params);
  }

  /**
   * 判断是否应该重试
   * @internal
   */
  private shouldRetry(error: unknown, attempt: number): boolean {
    // 已达最大重试次数
    if (attempt >= this.options.retries) {
      return false;
    }

    // 检查错误是否可重试
    if (error instanceof RouterError) {
      return error.retryable;
    }

    // 超时错误可重试
    if (error instanceof Error && error.message.includes('timeout')) {
      return true;
    }

    // 网络错误可重试
    if (error instanceof Error && error.message.includes('network')) {
      return true;
    }

    // 默认不重试
    return false;
  }

  /**
   * 获取错误代码
   * @internal
   */
  private getErrorCode(error: Error | null): string {
    if (!error) {
      return RouterErrorCode.Unknown;
    }

    if (error instanceof RouterError) {
      return error.code;
    }

    if (error.message.includes('timeout')) {
      return RouterErrorCode.Timeout;
    }

    if (error.message.includes('network')) {
      return RouterErrorCode.NetworkError;
    }

    return RouterErrorCode.Unknown;
  }

  /**
   * 延迟函数
   * @internal
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 获取文件标签
   * @param fileId 文件ID
   * @returns 标签列表
   * @throws {RouterError} 请求失败时
   */
  async getFileTags(fileId: string): Promise<Tag[]> {
    this.log.debug('Getting file tags', { fileId });
    const response = await this.request<Tag[]>('ResourceManager', 'getFileTags', { fileId });

    if (!response.success) {
      throw new RouterError(
        response.error || 'i18n.tageditor.error.get_tags_failed',
        response.code || RouterErrorCode.Unknown,
        'ResourceManager',
        'getFileTags',
        true
      );
    }

    return response.data || [];
  }

  /**
   * 添加标签
   * @param fileId 文件ID
   * @param tag 标签对象
   * @throws {RouterError} 请求失败时
   */
  async addTag(fileId: string, tag: Tag): Promise<void> {
    this.log.info('Adding tag', { fileId, tagId: tag.id, tagDisplay: tag.display });
    const response = await this.request('ResourceManager', 'addTag', { fileId, tag });

    if (!response.success) {
      throw new RouterError(
        response.error || 'i18n.tageditor.error.add_tag_failed',
        response.code || RouterErrorCode.Unknown,
        'ResourceManager',
        'addTag',
        false
      );
    }
  }

  /**
   * 删除标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   * @throws {RouterError} 请求失败时
   */
  async removeTag(fileId: string, tagId: string): Promise<void> {
    this.log.info('Removing tag', { fileId, tagId });
    const response = await this.request('ResourceManager', 'removeTag', { fileId, tagId });

    if (!response.success) {
      throw new RouterError(
        response.error || 'i18n.tageditor.error.remove_tag_failed',
        response.code || RouterErrorCode.Unknown,
        'ResourceManager',
        'removeTag',
        false
      );
    }
  }

  /**
   * 批量添加标签
   * @param fileIds 文件ID列表
   * @param tag 标签对象
   * @returns 批量操作结果
   */
  async batchAddTag(fileIds: string[], tag: Tag): Promise<BatchResult> {
    this.log.info('Batch adding tag', { fileCount: fileIds.length, tagId: tag.id });
    const response = await this.request<BatchResult>('ResourceManager', 'batchAddTag', {
      fileIds,
      tag,
    });

    return (
      response.data || {
        success: [],
        failed: [],
        total: fileIds.length,
        operation: 'add' as const,
      }
    );
  }

  /**
   * 批量删除标签
   * @param fileIds 文件ID列表
   * @param tagId 标签ID
   * @returns 批量操作结果
   */
  async batchRemoveTag(fileIds: string[], tagId: string): Promise<BatchResult> {
    this.log.info('Batch removing tag', { fileCount: fileIds.length, tagId });
    const response = await this.request<BatchResult>('ResourceManager', 'batchRemoveTag', {
      fileIds,
      tagId,
    });

    return (
      response.data || {
        success: [],
        failed: [],
        total: fileIds.length,
        operation: 'remove' as const,
      }
    );
  }

  /**
   * 获取文件信息
   * @param fileId 文件ID
   * @returns 文件信息
   */
  async getFileInfo(fileId: string): Promise<FileInfo | null> {
    this.log.debug('Getting file info', { fileId });
    const response = await this.request<FileInfo>('ResourceManager', 'getFileInfo', { fileId });
    return response.data || null;
  }

  /**
   * 获取相似文件
   * @param fileId 文件ID
   * @param limit 返回数量限制
   * @returns 相似文件列表
   */
  async getSimilarFiles(fileId: string, limit: number = 10): Promise<FileInfo[]> {
    this.log.debug('Getting similar files', { fileId, limit });
    const response = await this.request<FileInfo[]>('ResourceManager', 'getSimilarFiles', {
      fileId,
      limit,
    });
    return response.data || [];
  }

  /**
   * 搜索标签
   * @param query 搜索关键词
   * @param limit 返回数量限制
   * @returns 匹配的标签列表
   */
  async searchTags(query: string, limit: number = 20): Promise<Tag[]> {
    this.log.debug('Searching tags', { query, limit });
    const response = await this.request<Tag[]>('ResourceManager', 'searchTags', { query, limit });
    return response.data || [];
  }

  /**
   * 获取配置
   * @param key 配置键
   * @returns 配置值
   */
  async getConfig<T = unknown>(key: string): Promise<T | null> {
    this.log.debug('Getting config', { key });
    const response = await this.request<T>('ConfigManager', 'get', { key });
    return response.data ?? null;
  }

  /**
   * 设置配置
   * @param key 配置键
   * @param value 配置值
   */
  async setConfig<T = unknown>(key: string, value: T): Promise<void> {
    this.log.info('Setting config', { key });
    const response = await this.request('ConfigManager', 'set', { key, value });

    if (!response.success) {
      throw new RouterError(
        response.error || 'i18n.tageditor.error.set_config_failed',
        response.code || RouterErrorCode.Unknown,
        'ConfigManager',
        'set',
        false
      );
    }
  }

  /**
   * 开发阶段模拟请求
   * @internal
   */
  private async mockRequest<T>(
    target: string,
    action: string,
    _params?: Record<string, unknown>
  ): Promise<RouterResponse<T>> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));

    // 返回模拟数据
    return {
      success: true,
      data: this.getMockData<T>(target, action),
    };
  }

  /**
   * 获取模拟数据
   * @internal
   */
  private getMockData<T>(target: string, action: string): T {
    // 模拟数据映射
    const mockData: Record<string, Record<string, unknown>> = {
      ResourceManager: {
        getFileTags: [],
        getFileInfo: {
          id: 'mock-file-id',
          name: '示例文件.card',
          type: 'card',
          icon: '📄',
        },
        getSimilarFiles: [],
        searchTags: [],
      },
    };

    return (mockData[target]?.[action] ?? {}) as T;
  }
}

/**
 * 默认路由客户端实例
 */
export const routerClient = new RouterClient({ debug: true });
