/**
 * 薯片标签编辑器 - 批量操作类型定义
 */
import type { Tag, AnyTag } from './tag';

/**
 * 批量操作类型
 */
export enum BatchOperationType {
  /** 批量添加标签 */
  Add = 'add',
  /** 批量删除标签 */
  Remove = 'remove',
  /** 批量更新标签 */
  Update = 'update',
}

/**
 * 批量操作结果
 */
export interface BatchResult {
  /** 成功的文件ID列表 */
  success: string[];
  /** 失败的记录 */
  failed: BatchFailure[];
  /** 总处理数 */
  total: number;
  /** 操作类型 */
  operation: BatchOperationType | string;
}

/**
 * 批量操作失败记录
 */
export interface BatchFailure {
  /** 文件ID */
  fileId: string;
  /** 错误信息 */
  error: string;
  /** 错误代码 */
  code?: string;
}

/**
 * 批量操作进度
 */
export interface BatchProgress {
  /** 当前处理的索引 */
  current: number;
  /** 总数 */
  total: number;
  /** 百分比 (0-100) */
  percentage: number;
  /** 当前处理的文件ID */
  currentFileId?: string;
}

/**
 * 批量操作选项
 */
export interface BatchOptions {
  /** 是否在失败时继续 */
  continueOnError?: boolean;
  /** 是否显示进度 */
  showProgress?: boolean;
  /** 批量大小（每批处理的文件数） */
  batchSize?: number;
  /** 操作间隔（毫秒） */
  interval?: number;
}

/**
 * 默认批量操作选项
 */
export const DEFAULT_BATCH_OPTIONS: Required<BatchOptions> = {
  continueOnError: true,
  showProgress: true,
  batchSize: 10,
  interval: 0,
};

/**
 * 事务状态
 */
export interface TransactionState {
  /** 事务ID */
  id: string;
  /** 操作记录（用于回滚） */
  operations: TransactionOperation[];
  /** 是否已提交 */
  committed: boolean;
  /** 是否已回滚 */
  rolledBack: boolean;
}

/**
 * 事务操作记录
 */
export interface TransactionOperation {
  /** 操作类型 */
  type: BatchOperationType;
  /** 文件ID */
  fileId: string;
  /** 标签数据 */
  tag: AnyTag;
  /** 原始状态（用于回滚） */
  originalState?: AnyTag | null;
}

/**
 * 创建批量操作结果
 * @param operation 操作类型
 * @param total 总数
 * @returns 结果对象
 */
export function createBatchResult(
  operation: BatchOperationType,
  total: number
): BatchResult {
  return {
    success: [],
    failed: [],
    total,
    operation,
  };
}

/**
 * 计算批量操作进度
 * @param current 当前索引
 * @param total 总数
 * @param currentFileId 当前文件ID
 * @returns 进度对象
 */
export function calculateProgress(
  current: number,
  total: number,
  currentFileId?: string
): BatchProgress {
  return {
    current,
    total,
    percentage: total > 0 ? Math.round((current / total) * 100) : 0,
    currentFileId,
  };
}
