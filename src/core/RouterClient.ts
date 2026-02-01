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
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<RouterClientOptions> = {
  timeout: 10000,
  retries: 2,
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
   * 发送请求到内核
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

    if (this.options.debug) {
      this.log.debug('Sending request', { target, action, params });
    }

    try {
      // TODO: 实际环境中使用 Core.request
      // const response = await Core.request(target, action, params);

      // 开发阶段模拟响应
      const response = await this.mockRequest<T>(target, action, params);

      const duration = performance.now() - startTime;
      if (this.options.debug) {
        this.log.debug('Request completed', { target, action, duration: `${duration.toFixed(2)}ms` });
      }

      return response;
    } catch (error) {
      const duration = performance.now() - startTime;
      this.log.error('Request failed', {
        target,
        action,
        error: error instanceof Error ? error.message : error,
        duration: `${duration.toFixed(2)}ms`,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        code: 'REQUEST_FAILED',
      };
    }
  }

  /**
   * 获取文件标签
   * @param fileId 文件ID
   * @returns 标签列表
   */
  async getFileTags(fileId: string): Promise<Tag[]> {
    const response = await this.request<Tag[]>('ResourceManager', 'getFileTags', { fileId });
    return response.data || [];
  }

  /**
   * 添加标签
   * @param fileId 文件ID
   * @param tag 标签对象
   */
  async addTag(fileId: string, tag: Tag): Promise<void> {
    const response = await this.request('ResourceManager', 'addTag', { fileId, tag });
    if (!response.success) {
      throw new Error(response.error || 'Failed to add tag');
    }
  }

  /**
   * 删除标签
   * @param fileId 文件ID
   * @param tagId 标签ID
   */
  async removeTag(fileId: string, tagId: string): Promise<void> {
    const response = await this.request('ResourceManager', 'removeTag', { fileId, tagId });
    if (!response.success) {
      throw new Error(response.error || 'Failed to remove tag');
    }
  }

  /**
   * 批量添加标签
   * @param fileIds 文件ID列表
   * @param tag 标签对象
   * @returns 批量操作结果
   */
  async batchAddTag(fileIds: string[], tag: Tag): Promise<BatchResult> {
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
    const response = await this.request<Tag[]>('ResourceManager', 'searchTags', { query, limit });
    return response.data || [];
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
