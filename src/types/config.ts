/**
 * 薯片标签编辑器 - 配置类型定义
 */
import { DEFAULT_RECOMMENDATION_CONFIG, type RecommendationConfig } from './recommendation';

/**
 * 显示配置
 */
export interface DisplayConfig {
  /** 窗口宽度 */
  windowWidth: number;
  /** 窗口高度 */
  windowHeight: number;
  /** 固定模式透明度 (0-1) */
  opacity: number;
  /** 标签样式 */
  tagStyle: 'chip' | 'pill' | 'badge';
  /** 是否显示文件图标 */
  showFileIcon: boolean;
  /** 是否显示推荐置信度 */
  showConfidence: boolean;
}

/**
 * 行为配置
 */
export interface BehaviorConfig {
  /** 是否自动保存（固定模式） */
  autoSave: boolean;
  /** 删除时是否需要确认（多文件模式） */
  confirmDelete: boolean;
  /** 是否记住窗口位置 */
  rememberPosition: boolean;
  /** 标签排序方式 */
  sortTags: 'time' | 'alpha';
  /** 自动补全延迟（毫秒） */
  autocompleteDelay: number;
  /** 推荐刷新延迟（毫秒） */
  recommendationDelay: number;
}

/**
 * 标签编辑器完整配置
 */
export interface TagEditorConfig {
  /** 推荐配置 */
  recommendation: RecommendationConfig;
  /** 显示配置 */
  display: DisplayConfig;
  /** 行为配置 */
  behavior: BehaviorConfig;
}

/**
 * 默认显示配置
 */
export const DEFAULT_DISPLAY_CONFIG: DisplayConfig = {
  windowWidth: 400,
  windowHeight: 500,
  opacity: 0.95,
  tagStyle: 'chip',
  showFileIcon: true,
  showConfidence: false,
};

/**
 * 默认行为配置
 */
export const DEFAULT_BEHAVIOR_CONFIG: BehaviorConfig = {
  autoSave: false,
  confirmDelete: true,
  rememberPosition: true,
  sortTags: 'time',
  autocompleteDelay: 150,
  recommendationDelay: 300,
};

/**
 * 默认完整配置
 */
export const DEFAULT_CONFIG: TagEditorConfig = {
  recommendation: DEFAULT_RECOMMENDATION_CONFIG,
  display: DEFAULT_DISPLAY_CONFIG,
  behavior: DEFAULT_BEHAVIOR_CONFIG,
};

/**
 * 深度合并配置
 * @param base 基础配置
 * @param override 覆盖配置
 * @returns 合并后的配置
 */
export function mergeConfig(
  base: TagEditorConfig,
  override: Partial<TagEditorConfig>
): TagEditorConfig {
  return {
    recommendation: { ...base.recommendation, ...override.recommendation },
    display: { ...base.display, ...override.display },
    behavior: { ...base.behavior, ...override.behavior },
  };
}

/**
 * 验证配置值
 * @param config 配置对象
 * @returns 是否有效
 */
export function validateConfig(config: Partial<TagEditorConfig>): boolean {
  if (config.display) {
    const { opacity, windowWidth, windowHeight } = config.display;
    if (opacity !== undefined && (opacity < 0.5 || opacity > 1)) {
      return false;
    }
    if (windowWidth !== undefined && windowWidth < 200) {
      return false;
    }
    if (windowHeight !== undefined && windowHeight < 200) {
      return false;
    }
  }

  if (config.behavior) {
    const { autocompleteDelay, recommendationDelay } = config.behavior;
    if (autocompleteDelay !== undefined && autocompleteDelay < 0) {
      return false;
    }
    if (recommendationDelay !== undefined && recommendationDelay < 0) {
      return false;
    }
  }

  return true;
}
