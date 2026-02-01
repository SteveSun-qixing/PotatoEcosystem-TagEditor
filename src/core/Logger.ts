/**
 * 薯片标签编辑器 - 日志管理器
 * @description 封装日志功能，对接内核日志服务
 */

/**
 * 日志级别枚举
 */
export enum LogLevel {
  Debug = 'debug',
  Info = 'info',
  Warn = 'warn',
  Error = 'error',
}

/**
 * 日志条目接口
 */
export interface LogEntry {
  level: LogLevel;
  message: string;
  data?: unknown;
  timestamp: number;
  module: string;
}

/**
 * 日志管理器类
 * @description 提供结构化日志功能，支持开发环境和生产环境
 */
export class Logger {
  private readonly module: string;
  private readonly isDev: boolean;

  /**
   * 创建日志管理器实例
   * @param module 模块名称，默认为 'tageditor'
   */
  constructor(module: string = 'tageditor') {
    this.module = module;
    this.isDev = import.meta.env?.DEV ?? true;
  }

  /**
   * 输出调试日志
   * @param message 日志消息
   * @param data 附加数据
   */
  debug(message: string, data?: unknown): void {
    this.log(LogLevel.Debug, message, data);
  }

  /**
   * 输出信息日志
   * @param message 日志消息
   * @param data 附加数据
   */
  info(message: string, data?: unknown): void {
    this.log(LogLevel.Info, message, data);
  }

  /**
   * 输出警告日志
   * @param message 日志消息
   * @param data 附加数据
   */
  warn(message: string, data?: unknown): void {
    this.log(LogLevel.Warn, message, data);
  }

  /**
   * 输出错误日志
   * @param message 日志消息
   * @param error 错误对象或附加数据
   */
  error(message: string, error?: Error | unknown): void {
    this.log(LogLevel.Error, message, error);
  }

  /**
   * 创建子日志器
   * @param subModule 子模块名称
   * @returns 新的日志器实例
   */
  child(subModule: string): Logger {
    return new Logger(`${this.module}:${subModule}`);
  }

  /**
   * 性能计时器
   * @param label 计时器标签
   * @returns 停止计时并输出耗时的函数
   */
  time(label: string): () => void {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      this.debug(`${label} completed`, { duration: `${duration.toFixed(2)}ms` });
    };
  }

  /**
   * 内部日志输出方法
   */
  private log(level: LogLevel, message: string, data?: unknown): void {
    const entry: LogEntry = {
      level,
      message,
      data,
      timestamp: Date.now(),
      module: this.module,
    };

    // 开发环境使用 console
    if (this.isDev) {
      this.consoleLog(entry);
    }

    // TODO: 生产环境对接内核 LogSystem
    // 将在实际集成时实现
  }

  /**
   * 控制台日志输出
   */
  private consoleLog(entry: LogEntry): void {
    const prefix = `[${entry.module}]`;
    const args: unknown[] = [prefix, entry.message];
    if (entry.data !== undefined) {
      args.push(entry.data);
    }

    switch (entry.level) {
      case LogLevel.Debug:
        console.debug(...args);
        break;
      case LogLevel.Info:
        console.info(...args);
        break;
      case LogLevel.Warn:
        console.warn(...args);
        break;
      case LogLevel.Error:
        console.error(...args);
        break;
    }
  }
}

/**
 * 默认日志器实例
 */
export const logger = new Logger();
