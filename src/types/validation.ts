/**
 * 薯片标签编辑器 - 验证类型定义
 */

/**
 * 验证结果
 */
export interface ValidationResult {
  /** 是否验证通过 */
  valid: boolean;
  /** 错误信息（验证失败时） */
  error?: string;
  /** 错误代码 */
  code?: ValidationErrorCode;
  /** 详细信息 */
  details?: ValidationDetails;
}

/**
 * 验证详细信息
 */
export interface ValidationDetails {
  /** 非法字符列表 */
  illegalChars?: string[];
  /** 非法字符位置 */
  positions?: number[];
  /** 建议的替代值 */
  suggestion?: string;
  /** 其他自定义信息 */
  [key: string]: unknown;
}

/**
 * 验证错误代码
 */
export enum ValidationErrorCode {
  /** 文件名为空 */
  FileNameEmpty = 'FILENAME_EMPTY',
  /** 文件名包含非法字符 */
  FileNameIllegalChars = 'FILENAME_ILLEGAL_CHARS',
  /** 文件名过长 */
  FileNameTooLong = 'FILENAME_TOO_LONG',
  /** 标签为空 */
  TagEmpty = 'TAG_EMPTY',
  /** 标签过长 */
  TagTooLong = 'TAG_TOO_LONG',
  /** 标签重复 */
  TagDuplicate = 'TAG_DUPLICATE',
  /** 无效的标签格式 */
  TagInvalidFormat = 'TAG_INVALID_FORMAT',
}

/**
 * 验证规则
 */
export interface ValidationRule {
  /** 规则名称 */
  name: string;
  /** 验证函数 */
  validate: (value: unknown) => ValidationResult;
  /** 错误消息（多语言键） */
  messageKey: string;
}

/**
 * 文件名非法字符正则
 */
export const ILLEGAL_FILENAME_CHARS = /[/\\:*?"<>|]/g;

/**
 * 文件名非法字符列表
 */
export const ILLEGAL_FILENAME_CHAR_LIST = ['/', '\\', ':', '*', '?', '"', '<', '>', '|'];

/**
 * 文件名最大长度
 */
export const MAX_FILENAME_LENGTH = 255;

/**
 * 标签最大长度
 */
export const MAX_TAG_LENGTH = 50;

/**
 * 标签键最大长度
 */
export const MAX_TAG_KEY_LENGTH = 20;

/**
 * 创建验证成功结果
 * @returns 成功的验证结果
 */
export function validResult(): ValidationResult {
  return { valid: true };
}

/**
 * 创建验证失败结果
 * @param error 错误消息
 * @param code 错误代码
 * @param details 详细信息
 * @returns 失败的验证结果
 */
export function invalidResult(
  error: string,
  code?: ValidationErrorCode,
  details?: ValidationDetails
): ValidationResult {
  return {
    valid: false,
    error,
    code,
    details,
  };
}

/**
 * 检查字符串是否包含非法文件名字符
 * @param str 要检查的字符串
 * @returns 非法字符列表
 */
export function findIllegalChars(str: string): string[] {
  const found: string[] = [];
  for (const char of ILLEGAL_FILENAME_CHAR_LIST) {
    if (str.includes(char)) {
      found.push(char);
    }
  }
  return found;
}
