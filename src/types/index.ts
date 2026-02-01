/**
 * 薯片标签编辑器 - 类型定义导出索引
 */

// 标签类型
export {
  TagType,
  type Tag,
  type SimpleTag,
  type KeyValueTag,
  type AnyTag,
  createSimpleTag,
  createKeyValueTag,
  isSimpleTag,
  isKeyValueTag,
  getTagDisplay,
  isTagEqual,
} from './tag';

// 推荐类型
export {
  RecommendationSource,
  type RecommendedTag,
  type RecommendedSimpleTag,
  type RecommendedKeyValueTag,
  type RecommendationConfig,
  DEFAULT_RECOMMENDATION_CONFIG,
  getSourceIcon,
  getSourceNameKey,
} from './recommendation';

// 文件类型
export {
  type FileInfo,
  FileCategory,
  FILE_EXTENSION_MAP,
  FILE_CATEGORY_ICONS,
  getFileExtension,
  getFileCategory,
  getFileIcon,
  getCategoryNameKey,
} from './file';

// 编辑器类型
export {
  EditorMode,
  type EditorState,
  type PartialTag,
  type TagEditorOptions,
  type AutocompleteSuggestion,
  createInitialState,
  hasStateChanges,
} from './editor';

// 批量操作类型
export {
  BatchOperationType,
  type BatchResult,
  type BatchFailure,
  type BatchProgress,
  type BatchOptions,
  type TransactionState,
  type TransactionOperation,
  DEFAULT_BATCH_OPTIONS,
  createBatchResult,
  calculateProgress,
} from './batch';

// 验证类型
export {
  type ValidationResult,
  type ValidationDetails,
  type ValidationRule,
  ValidationErrorCode,
  ILLEGAL_FILENAME_CHARS,
  ILLEGAL_FILENAME_CHAR_LIST,
  MAX_FILENAME_LENGTH,
  MAX_TAG_LENGTH,
  MAX_TAG_KEY_LENGTH,
  validResult,
  invalidResult,
  findIllegalChars,
} from './validation';

// 配置类型
export {
  type DisplayConfig,
  type BehaviorConfig,
  type TagEditorConfig,
  DEFAULT_DISPLAY_CONFIG,
  DEFAULT_BEHAVIOR_CONFIG,
  DEFAULT_CONFIG,
  mergeConfig,
  validateConfig,
} from './config';
