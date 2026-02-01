/**
 * 薯片标签编辑器 - 编辑器状态类型定义
 */
import type { Tag, AnyTag } from './tag';
import type { RecommendedTag } from './recommendation';
import type { FileInfo } from './file';

/**
 * 编辑器模式
 */
export enum EditorMode {
  /** 普通模式（确定/取消后关闭） */
  Normal = 'normal',
  /** 固定模式（窗口保持打开） */
  Pinned = 'pinned',
}

/**
 * 编辑器状态接口
 */
export interface EditorState {
  /** 当前文件列表 */
  files: FileInfo[];
  /** 是否为单文件模式 */
  isSingleFile: boolean;
  /** 当前标签（单文件模式或共有标签） */
  currentTags: AnyTag[];
  /** 部分标签（多文件模式） */
  partialTags: PartialTag[];
  /** 推荐标签 */
  recommendations: RecommendedTag[];
  /** 是否有未保存的修改 */
  hasChanges: boolean;
  /** 是否固定窗口 */
  isPinned: boolean;
  /** 编辑器模式 */
  mode: EditorMode;
  /** 是否正在加载 */
  isLoading: boolean;
  /** 是否正在保存 */
  isSaving: boolean;
  /** 错误信息 */
  error: string | null;
  /** 当前文件名（单文件模式） */
  fileName: string;
  /** 原始文件名（用于检测变更） */
  originalFileName: string;
  /** 原始标签（用于检测变更） */
  originalTags: AnyTag[];
}

/**
 * 部分标签（多文件模式下部分文件拥有的标签）
 */
export interface PartialTag extends Tag {
  /** 拥有该标签的文件数 */
  fileCount: number;
  /** 总文件数 */
  totalCount: number;
}

/**
 * 编辑器打开选项
 */
export interface TagEditorOptions {
  /** 要编辑的文件ID列表 */
  fileIds: string[];
  /** 编辑器模式 */
  mode?: EditorMode;
  /** 窗口位置 */
  position?: { x: number; y: number };
  /** 窗口大小 */
  size?: { width: number; height: number };
}

/**
 * 自动补全建议项
 */
export interface AutocompleteSuggestion {
  /** 建议的标签 */
  tag: AnyTag;
  /** 匹配度分数 (0-1) */
  score: number;
  /** 匹配类型 */
  matchType: 'exact' | 'prefix' | 'fuzzy' | 'pinyin';
  /** 使用频率 */
  frequency: number;
}

/**
 * 创建初始编辑器状态
 * @returns 初始状态对象
 */
export function createInitialState(): EditorState {
  return {
    files: [],
    isSingleFile: false,
    currentTags: [],
    partialTags: [],
    recommendations: [],
    hasChanges: false,
    isPinned: false,
    mode: EditorMode.Normal,
    isLoading: false,
    isSaving: false,
    error: null,
    fileName: '',
    originalFileName: '',
    originalTags: [],
  };
}

/**
 * 检查状态是否有变更
 * @param state 编辑器状态
 * @returns 是否有变更
 */
export function hasStateChanges(state: EditorState): boolean {
  // 检查文件名变更
  if (state.isSingleFile && state.fileName !== state.originalFileName) {
    return true;
  }

  // 检查标签变更
  if (state.currentTags.length !== state.originalTags.length) {
    return true;
  }

  const currentIds = new Set(state.currentTags.map(t => t.id));
  const originalIds = new Set(state.originalTags.map(t => t.id));

  for (const id of currentIds) {
    if (!originalIds.has(id)) return true;
  }
  for (const id of originalIds) {
    if (!currentIds.has(id)) return true;
  }

  return false;
}
