/**
 * 薯片标签编辑器 - 验证器
 * @description 提供文件名验证、标签验证、重复检测功能
 */
import {
  type ValidationResult,
  type Tag,
  TagType,
  isSimpleTag,
  isKeyValueTag,
  ValidationErrorCode,
  ILLEGAL_FILENAME_CHARS,
  ILLEGAL_FILENAME_CHAR_LIST,
  MAX_FILENAME_LENGTH,
  MAX_TAG_LENGTH,
  MAX_TAG_KEY_LENGTH,
  validResult,
  invalidResult,
  findIllegalChars,
} from '@/types';

/**
 * 验证器类
 * @description 提供文件名、标签等内容的验证功能
 *
 * @example
 * ```typescript
 * const validator = new Validator();
 *
 * // 验证文件名
 * const fileResult = validator.validateFileName('test.card');
 *
 * // 验证标签
 * const tagResult = validator.validateTag('旅行');
 *
 * // 检测重复
 * const isDup = validator.isDuplicate(newTag, existingTags);
 * ```
 */
export class Validator {
  /**
   * 验证文件名
   * @param fileName 文件名
   * @returns 验证结果
   *
   * @description
   * 检查以下规则：
   * - 文件名不能为空
   * - 不能包含非法字符: / \ : * ? " < > |
   * - 长度不能超过 255 个字符
   */
  validateFileName(fileName: string): ValidationResult {
    // 检查是否为空
    if (!fileName || fileName.trim() === '') {
      return invalidResult(
        'i18n.tageditor.error.filename_empty',
        ValidationErrorCode.FileNameEmpty
      );
    }

    const trimmed = fileName.trim();

    // 检查非法字符
    const illegalChars = findIllegalChars(trimmed);
    if (illegalChars.length > 0) {
      // 找出非法字符的位置
      const positions: number[] = [];
      for (const char of illegalChars) {
        let pos = trimmed.indexOf(char);
        while (pos !== -1) {
          positions.push(pos);
          pos = trimmed.indexOf(char, pos + 1);
        }
      }
      positions.sort((a, b) => a - b);

      return invalidResult(
        'i18n.tageditor.error.filename_illegal_chars',
        ValidationErrorCode.FileNameIllegalChars,
        {
          illegalChars,
          positions,
          suggestion: this.sanitizeFileName(trimmed),
        }
      );
    }

    // 检查长度
    if (trimmed.length > MAX_FILENAME_LENGTH) {
      return invalidResult(
        'i18n.tageditor.error.filename_too_long',
        ValidationErrorCode.FileNameTooLong,
        {
          length: trimmed.length,
          maxLength: MAX_FILENAME_LENGTH,
        }
      );
    }

    return validResult();
  }

  /**
   * 移除文件名中的非法字符
   * @param fileName 原文件名
   * @returns 清理后的文件名
   */
  sanitizeFileName(fileName: string): string {
    return fileName.replace(ILLEGAL_FILENAME_CHARS, '').trim();
  }

  /**
   * 验证标签
   * @param input 标签输入（字符串或标签对象）
   * @returns 验证结果
   *
   * @description
   * 检查以下规则：
   * - 标签不能为空
   * - 标签长度不能超过 50 个字符
   * - 键值对标签的键不能超过 20 个字符
   */
  validateTag(input: string | Tag): ValidationResult {
    // 字符串输入
    if (typeof input === 'string') {
      return this.validateTagString(input);
    }

    // 标签对象
    return this.validateTagObject(input);
  }

  /**
   * 验证标签字符串
   * @internal
   */
  private validateTagString(input: string): ValidationResult {
    // 检查是否为空
    if (!input || input.trim() === '') {
      return invalidResult(
        'i18n.tageditor.error.tag_empty',
        ValidationErrorCode.TagEmpty
      );
    }

    const trimmed = input.trim();

    // 检查是否为键值对格式
    if (this.isKeyValueFormat(trimmed)) {
      const { key, value } = this.parseKeyValue(trimmed);

      // 验证键
      if (!key) {
        return invalidResult(
          'i18n.tageditor.error.tag_key_empty',
          ValidationErrorCode.TagInvalidFormat
        );
      }

      if (key.length > MAX_TAG_KEY_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_key_too_long',
          ValidationErrorCode.TagTooLong,
          { keyLength: key.length, maxKeyLength: MAX_TAG_KEY_LENGTH }
        );
      }

      // 验证值
      if (!value) {
        return invalidResult(
          'i18n.tageditor.error.tag_value_empty',
          ValidationErrorCode.TagInvalidFormat
        );
      }

      if (value.length > MAX_TAG_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_value_too_long',
          ValidationErrorCode.TagTooLong,
          { valueLength: value.length, maxLength: MAX_TAG_LENGTH }
        );
      }
    } else {
      // 简单标签长度检查
      if (trimmed.length > MAX_TAG_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_too_long',
          ValidationErrorCode.TagTooLong,
          { length: trimmed.length, maxLength: MAX_TAG_LENGTH }
        );
      }
    }

    return validResult();
  }

  /**
   * 验证标签对象
   * @internal
   */
  private validateTagObject(tag: Tag): ValidationResult {
    if (isSimpleTag(tag)) {
      // 检查简单标签的值
      if (!tag.value || tag.value.trim() === '') {
        return invalidResult(
          'i18n.tageditor.error.tag_empty',
          ValidationErrorCode.TagEmpty
        );
      }

      if (tag.value.length > MAX_TAG_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_too_long',
          ValidationErrorCode.TagTooLong,
          { length: tag.value.length, maxLength: MAX_TAG_LENGTH }
        );
      }
    } else if (isKeyValueTag(tag)) {
      // 检查键值对标签的键
      if (!tag.key || tag.key.trim() === '') {
        return invalidResult(
          'i18n.tageditor.error.tag_key_empty',
          ValidationErrorCode.TagInvalidFormat
        );
      }

      if (tag.key.length > MAX_TAG_KEY_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_key_too_long',
          ValidationErrorCode.TagTooLong,
          { keyLength: tag.key.length, maxKeyLength: MAX_TAG_KEY_LENGTH }
        );
      }

      // 检查值
      if (!tag.value || tag.value.trim() === '') {
        return invalidResult(
          'i18n.tageditor.error.tag_value_empty',
          ValidationErrorCode.TagInvalidFormat
        );
      }

      if (tag.value.length > MAX_TAG_LENGTH) {
        return invalidResult(
          'i18n.tageditor.error.tag_value_too_long',
          ValidationErrorCode.TagTooLong,
          { valueLength: tag.value.length, maxLength: MAX_TAG_LENGTH }
        );
      }
    }

    return validResult();
  }

  /**
   * 解析标签输入
   * @param input 标签输入字符串
   * @returns 标签对象，解析失败返回 null
   *
   * @description
   * 自动识别简单标签或键值对标签。
   * - 简单标签: "旅行"
   * - 键值对标签: "月份：三月" 或 "月份:三月"
   */
  parseTagInput(input: string): { type: TagType; value: string; key?: string } | null {
    if (!input || input.trim() === '') {
      return null;
    }

    const trimmed = input.trim();

    // 检查是否为键值对格式
    if (this.isKeyValueFormat(trimmed)) {
      const { key, value } = this.parseKeyValue(trimmed);
      if (key && value) {
        return {
          type: TagType.KeyValue,
          key,
          value,
        };
      }
    }

    // 简单标签
    return {
      type: TagType.Simple,
      value: trimmed,
    };
  }

  /**
   * 检查标签是否重复
   * @param tag 要检查的标签
   * @param existingTags 现有标签列表
   * @returns 验证结果
   *
   * @description
   * - 对于简单标签，比较 value
   * - 对于键值对标签，比较 key 和 value
   */
  checkDuplicate(tag: Tag, existingTags: Tag[]): ValidationResult {
    if (this.isDuplicate(tag, existingTags)) {
      return invalidResult(
        'i18n.tageditor.error.tag_duplicate',
        ValidationErrorCode.TagDuplicate,
        {
          duplicateTag: tag.display,
        }
      );
    }
    return validResult();
  }

  /**
   * 检查是否存在相同的标签
   * @param tag 要检查的标签
   * @param existingTags 现有标签列表
   * @returns 是否重复
   */
  isDuplicate(tag: Tag, existingTags: Tag[]): boolean {
    return existingTags.some(existing => this.isTagEqual(tag, existing));
  }

  /**
   * 查找重复标签
   * @param tag 要检查的标签
   * @param existingTags 现有标签列表
   * @returns 重复的标签，未找到返回 null
   */
  findDuplicate(tag: Tag, existingTags: Tag[]): Tag | null {
    return existingTags.find(existing => this.isTagEqual(tag, existing)) ?? null;
  }

  /**
   * 批量验证标签输入
   * @param inputs 标签输入列表
   * @param existingTags 现有标签列表
   * @returns 验证结果列表
   */
  validateBatch(
    inputs: string[],
    existingTags: Tag[] = []
  ): Array<{ input: string; result: ValidationResult }> {
    const results: Array<{ input: string; result: ValidationResult }> = [];
    const tempTags: Array<{ type: TagType; value: string; key?: string }> = [];

    for (const input of inputs) {
      // 基础验证
      const validationResult = this.validateTag(input);
      if (!validationResult.valid) {
        results.push({ input, result: validationResult });
        continue;
      }

      // 解析标签
      const parsed = this.parseTagInput(input);
      if (!parsed) {
        results.push({
          input,
          result: invalidResult(
            'i18n.tageditor.error.tag_invalid_format',
            ValidationErrorCode.TagInvalidFormat
          ),
        });
        continue;
      }

      // 检查与现有标签重复
      const isDupWithExisting = existingTags.some(existing =>
        this.isTagInputEqualToTag(parsed, existing)
      );

      if (isDupWithExisting) {
        results.push({
          input,
          result: invalidResult(
            'i18n.tageditor.error.tag_duplicate',
            ValidationErrorCode.TagDuplicate
          ),
        });
        continue;
      }

      // 检查与批量中其他标签重复
      const isDupWithBatch = tempTags.some(temp =>
        this.isTagInputEqual(parsed, temp)
      );

      if (isDupWithBatch) {
        results.push({
          input,
          result: invalidResult(
            'i18n.tageditor.error.tag_duplicate_in_batch',
            ValidationErrorCode.TagDuplicate
          ),
        });
        continue;
      }

      // 通过验证
      tempTags.push(parsed);
      results.push({ input, result: validResult() });
    }

    return results;
  }

  /**
   * 检查是否为键值对格式
   * @internal
   */
  private isKeyValueFormat(value: string): boolean {
    return /[:：]/.test(value);
  }

  /**
   * 解析键值对
   * @internal
   */
  private parseKeyValue(value: string): { key: string; value: string } {
    const match = value.match(/^(.+?)[:：](.+)$/);
    if (match) {
      return {
        key: match[1].trim(),
        value: match[2].trim(),
      };
    }
    return { key: '', value: '' };
  }

  /**
   * 比较两个标签是否相等
   * @internal
   */
  private isTagEqual(a: Tag, b: Tag): boolean {
    if (a.type !== b.type) return false;

    if (isSimpleTag(a) && isSimpleTag(b)) {
      return a.value.toLowerCase() === b.value.toLowerCase();
    }

    if (isKeyValueTag(a) && isKeyValueTag(b)) {
      return (
        a.key.toLowerCase() === b.key.toLowerCase() &&
        a.value.toLowerCase() === b.value.toLowerCase()
      );
    }

    return false;
  }

  /**
   * 比较解析后的标签与标签对象是否相等
   * @internal
   */
  private isTagInputEqualToTag(
    parsed: { type: TagType; value: string; key?: string },
    tag: Tag
  ): boolean {
    if (parsed.type !== tag.type) return false;

    if (parsed.type === TagType.Simple && isSimpleTag(tag)) {
      return parsed.value.toLowerCase() === tag.value.toLowerCase();
    }

    if (parsed.type === TagType.KeyValue && isKeyValueTag(tag)) {
      return (
        (parsed.key?.toLowerCase() ?? '') === tag.key.toLowerCase() &&
        parsed.value.toLowerCase() === tag.value.toLowerCase()
      );
    }

    return false;
  }

  /**
   * 比较两个解析后的标签是否相等
   * @internal
   */
  private isTagInputEqual(
    a: { type: TagType; value: string; key?: string },
    b: { type: TagType; value: string; key?: string }
  ): boolean {
    if (a.type !== b.type) return false;

    if (a.type === TagType.Simple) {
      return a.value.toLowerCase() === b.value.toLowerCase();
    }

    if (a.type === TagType.KeyValue) {
      return (
        (a.key?.toLowerCase() ?? '') === (b.key?.toLowerCase() ?? '') &&
        a.value.toLowerCase() === b.value.toLowerCase()
      );
    }

    return false;
  }
}

/**
 * 默认验证器实例
 */
export const validator = new Validator();
