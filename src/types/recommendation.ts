/**
 * 薯片标签编辑器 - 推荐标签类型定义
 */
import type { Tag, SimpleTag, KeyValueTag, TagType } from './tag';

/**
 * 推荐来源枚举
 */
export enum RecommendationSource {
  /** 基于文件名推荐 */
  FileName = 'filename',
  /** 基于文件类型推荐 */
  FileType = 'filetype',
  /** 基于相似文件推荐 */
  SimilarFiles = 'similar',
}

/**
 * 推荐标签接口
 */
export interface RecommendedTag extends Tag {
  /** 置信度 (0-1) */
  confidence: number;
  /** 推荐来源 */
  source: RecommendationSource;
  /** 推荐原因（可选，用于显示给用户） */
  reason?: string;
}

/**
 * 推荐简单标签
 */
export interface RecommendedSimpleTag extends SimpleTag {
  type: TagType.Simple;
  confidence: number;
  source: RecommendationSource;
  reason?: string;
}

/**
 * 推荐键值对标签
 */
export interface RecommendedKeyValueTag extends KeyValueTag {
  type: TagType.KeyValue;
  confidence: number;
  source: RecommendationSource;
  reason?: string;
}

/**
 * 推荐配置
 */
export interface RecommendationConfig {
  /** 是否启用推荐 */
  enabled: boolean;
  /** 推荐数量 */
  count: number;
  /** 置信度阈值 (0-1) */
  threshold: number;
  /** 推荐来源权重 */
  weights: {
    filename: number;
    filetype: number;
    similar: number;
  };
  /** 是否显示推荐原因 */
  showReason: boolean;
  /** 缓存过期时间 (毫秒) */
  cacheTTL: number;
}

/**
 * 默认推荐配置
 */
export const DEFAULT_RECOMMENDATION_CONFIG: RecommendationConfig = {
  enabled: true,
  count: 8,
  threshold: 0.5,
  weights: {
    filename: 1.0,
    filetype: 0.8,
    similar: 0.9,
  },
  showReason: false,
  cacheTTL: 10 * 60 * 1000, // 10分钟
};

/**
 * 获取推荐来源图标
 * @param source 推荐来源
 * @returns 图标字符
 */
export function getSourceIcon(source: RecommendationSource): string {
  switch (source) {
    case RecommendationSource.FileName:
      return '📝';
    case RecommendationSource.FileType:
      return '📁';
    case RecommendationSource.SimilarFiles:
      return '📋';
    default:
      return '💡';
  }
}

/**
 * 获取推荐来源显示名称
 * @param source 推荐来源
 * @returns 显示名称键
 */
export function getSourceNameKey(source: RecommendationSource): string {
  switch (source) {
    case RecommendationSource.FileName:
      return 'tageditor.tooltip.source.filename';
    case RecommendationSource.FileType:
      return 'tageditor.tooltip.source.filetype';
    case RecommendationSource.SimilarFiles:
      return 'tageditor.tooltip.source.similar';
    default:
      return 'tageditor.tooltip.source.unknown';
  }
}
