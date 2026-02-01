/**
 * 薯片标签编辑器 - 配置管理器
 * @description 管理编辑器配置，对接内核配置服务
 */
import { RouterClient, routerClient } from './RouterClient';
import { logger } from './Logger';
import {
  type TagEditorConfig,
  type DisplayConfig,
  type BehaviorConfig,
  type RecommendationConfig,
  DEFAULT_CONFIG,
  mergeConfig,
  validateConfig,
} from '@/types';

/**
 * 配置变更监听器
 */
export type ConfigChangeListener = (config: TagEditorConfig) => void;

/**
 * 配置管理器选项
 */
export interface ConfigManagerOptions {
  /** 配置命名空间 */
  namespace?: string;
  /** 是否启用本地缓存 */
  enableCache?: boolean;
  /** 缓存过期时间（毫秒） */
  cacheTTL?: number;
}

/**
 * 默认配置管理器选项
 */
const DEFAULT_OPTIONS: Required<ConfigManagerOptions> = {
  namespace: 'tageditor',
  enableCache: true,
  cacheTTL: 10 * 60 * 1000, // 10分钟
};

/**
 * 配置管理器类
 * @description 提供配置的读取、写入、监听功能
 *
 * @example
 * ```typescript
 * const configManager = new ConfigManager();
 *
 * // 获取配置
 * const displayConfig = await configManager.get('display');
 *
 * // 设置配置
 * await configManager.set('display', { windowWidth: 500 });
 *
 * // 监听变更
 * configManager.onChange((config) => {
 *   console.log('Config changed:', config);
 * });
 * ```
 */
export class ConfigManager {
  private readonly routerClient: RouterClient;
  private readonly options: Required<ConfigManagerOptions>;
  private readonly log = logger.child('config-manager');
  private readonly listeners: Set<ConfigChangeListener> = new Set();

  // 本地配置缓存
  private localConfig: TagEditorConfig = { ...DEFAULT_CONFIG };
  private cacheTimestamp: number = 0;
  private isLoaded: boolean = false;

  /**
   * 创建配置管理器实例
   * @param options 配置选项
   * @param client 路由客户端（可选，用于测试注入）
   */
  constructor(options: ConfigManagerOptions = {}, client: RouterClient = routerClient) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.routerClient = client;
  }

  /**
   * 获取配置项
   * @param key 配置键
   * @returns 配置值
   *
   * @example
   * ```typescript
   * // 获取显示配置
   * const display = await configManager.get('display');
   *
   * // 获取行为配置
   * const behavior = await configManager.get('behavior');
   * ```
   */
  async get<K extends keyof TagEditorConfig>(key: K): Promise<TagEditorConfig[K]> {
    await this.ensureLoaded();
    return this.localConfig[key];
  }

  /**
   * 获取完整配置
   * @returns 完整配置对象
   */
  async getAll(): Promise<TagEditorConfig> {
    await this.ensureLoaded();
    return { ...this.localConfig };
  }

  /**
   * 设置配置项
   * @param key 配置键
   * @param value 配置值（部分值或完整值）
   *
   * @example
   * ```typescript
   * // 设置显示配置
   * await configManager.set('display', { windowWidth: 500 });
   *
   * // 设置推荐配置
   * await configManager.set('recommendation', { enabled: false });
   * ```
   */
  async set<K extends keyof TagEditorConfig>(
    key: K,
    value: Partial<TagEditorConfig[K]>
  ): Promise<void> {
    this.log.info('Setting config', { key });

    // 合并配置
    const currentValue = this.localConfig[key];
    const newValue = { ...currentValue, ...value };

    // 验证配置
    const tempConfig = { ...this.localConfig, [key]: newValue };
    if (!validateConfig(tempConfig)) {
      throw new Error('i18n.tageditor.error.invalid_config');
    }

    // 更新本地缓存
    this.localConfig[key] = newValue;

    // 同步到内核
    try {
      await this.routerClient.setConfig(
        `${this.options.namespace}.${key}`,
        newValue
      );
    } catch (error) {
      this.log.error('Failed to sync config to kernel', { key, error });
      // 即使同步失败，本地配置仍然生效
    }

    // 触发变更事件
    this.notifyListeners();
  }

  /**
   * 批量设置配置
   * @param config 部分配置对象
   */
  async setAll(config: Partial<TagEditorConfig>): Promise<void> {
    this.log.info('Setting all config');

    // 验证配置
    if (!validateConfig(config)) {
      throw new Error('i18n.tageditor.error.invalid_config');
    }

    // 合并配置
    const newConfig = mergeConfig(this.localConfig, config);
    this.localConfig = newConfig;

    // 同步到内核
    try {
      await this.routerClient.setConfig(this.options.namespace, newConfig);
    } catch (error) {
      this.log.error('Failed to sync config to kernel', { error });
    }

    // 触发变更事件
    this.notifyListeners();
  }

  /**
   * 重置为默认配置
   */
  async reset(): Promise<void> {
    this.log.info('Resetting config to default');

    this.localConfig = { ...DEFAULT_CONFIG };

    // 同步到内核
    try {
      await this.routerClient.setConfig(this.options.namespace, DEFAULT_CONFIG);
    } catch (error) {
      this.log.error('Failed to sync reset config to kernel', { error });
    }

    // 触发变更事件
    this.notifyListeners();
  }

  /**
   * 监听配置变化
   * @param callback 回调函数
   * @returns 取消监听的函数
   */
  onChange(callback: ConfigChangeListener): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * 强制重新加载配置
   */
  async reload(): Promise<void> {
    this.log.info('Reloading config');
    this.isLoaded = false;
    await this.loadFromKernel();
    this.notifyListeners();
  }

  /**
   * 获取显示配置的快捷方法
   */
  async getDisplayConfig(): Promise<DisplayConfig> {
    return this.get('display');
  }

  /**
   * 获取行为配置的快捷方法
   */
  async getBehaviorConfig(): Promise<BehaviorConfig> {
    return this.get('behavior');
  }

  /**
   * 获取推荐配置的快捷方法
   */
  async getRecommendationConfig(): Promise<RecommendationConfig> {
    return this.get('recommendation');
  }

  /**
   * 获取单个配置值
   * @param path 配置路径（点分隔）
   * @param defaultValue 默认值
   * @returns 配置值
   *
   * @example
   * ```typescript
   * const windowWidth = await configManager.getValue('display.windowWidth', 400);
   * const autoSave = await configManager.getValue('behavior.autoSave', false);
   * ```
   */
  async getValue<T>(path: string, defaultValue: T): Promise<T> {
    await this.ensureLoaded();

    const keys = path.split('.');
    let value: unknown = this.localConfig;

    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = (value as Record<string, unknown>)[key];
      } else {
        return defaultValue;
      }
    }

    return (value as T) ?? defaultValue;
  }

  /**
   * 确保配置已加载
   * @internal
   */
  private async ensureLoaded(): Promise<void> {
    // 检查缓存是否有效
    if (this.isLoaded && this.options.enableCache) {
      const cacheAge = Date.now() - this.cacheTimestamp;
      if (cacheAge < this.options.cacheTTL) {
        return;
      }
    }

    await this.loadFromKernel();
  }

  /**
   * 从内核加载配置
   * @internal
   */
  private async loadFromKernel(): Promise<void> {
    try {
      const kernelConfig = await this.routerClient.getConfig<Partial<TagEditorConfig>>(
        this.options.namespace
      );

      if (kernelConfig) {
        // 合并内核配置和默认配置
        this.localConfig = mergeConfig(DEFAULT_CONFIG, kernelConfig);
      }

      this.cacheTimestamp = Date.now();
      this.isLoaded = true;
      this.log.debug('Config loaded from kernel');
    } catch (error) {
      this.log.error('Failed to load config from kernel, using default', { error });
      // 加载失败时使用默认配置
      this.localConfig = { ...DEFAULT_CONFIG };
      this.isLoaded = true;
    }
  }

  /**
   * 通知所有监听器
   * @internal
   */
  private notifyListeners(): void {
    const configCopy = { ...this.localConfig };
    for (const listener of this.listeners) {
      try {
        listener(configCopy);
      } catch (error) {
        this.log.error('Error in config change listener', { error });
      }
    }
  }
}

/**
 * 默认配置管理器实例
 */
export const configManager = new ConfigManager();
