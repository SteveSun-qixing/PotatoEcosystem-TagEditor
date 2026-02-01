/**
 * 薯片标签编辑器 - ID 生成器
 * @description 生成 10 位 62 进制唯一 ID
 */

/**
 * 62进制字符集
 */
const CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * 字符集长度
 */
const BASE = CHARSET.length; // 62

/**
 * ID 长度
 */
const ID_LENGTH = 10;

/**
 * 将数字转换为 62 进制字符串
 * @param num 数字
 * @param length 目标长度
 * @returns 62 进制字符串
 */
function toBase62(num: number, length: number): string {
  let result = '';
  while (num > 0) {
    result = CHARSET[num % BASE] + result;
    num = Math.floor(num / BASE);
  }
  return result.padStart(length, '0');
}

/**
 * 生成随机字符串
 * @param length 长度
 * @returns 随机字符串
 */
function randomString(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += CHARSET[Math.floor(Math.random() * BASE)];
  }
  return result;
}

/**
 * 生成 10 位 62 进制 ID
 * @description 前 6 位: 时间戳编码，后 4 位: 随机字符
 * @returns 10 位 ID 字符串
 *
 * @example
 * ```typescript
 * const id = generateId(); // 例如 "0BZ4k9xYQm"
 * ```
 */
export function generateId(): string {
  // 使用毫秒时间戳的后几位，确保在合理范围内
  const timestamp = Date.now() % (BASE ** 6);
  const timePart = toBase62(timestamp, 6);
  const randomPart = randomString(4);
  return timePart + randomPart;
}

/**
 * 验证 ID 格式是否有效
 * @param id ID 字符串
 * @returns 是否有效
 *
 * @example
 * ```typescript
 * isValidId('0BZ4k9xYQm'); // true
 * isValidId('invalid'); // false
 * isValidId('0BZ4k9xYQ!'); // false (包含非法字符)
 * ```
 */
export function isValidId(id: string): boolean {
  if (!id || id.length !== ID_LENGTH) {
    return false;
  }
  for (const char of id) {
    if (!CHARSET.includes(char)) {
      return false;
    }
  }
  return true;
}

/**
 * 解析 ID 中的时间戳（近似）
 * @param id ID 字符串
 * @returns 时间戳或 null
 *
 * @description
 * 由于时间戳只保留了后几位，所以只能得到近似的相对时间
 */
export function parseIdTimestamp(id: string): number | null {
  if (!isValidId(id)) {
    return null;
  }

  const timePart = id.substring(0, 6);
  let timestamp = 0;

  for (const char of timePart) {
    const index = CHARSET.indexOf(char);
    if (index === -1) return null;
    timestamp = timestamp * BASE + index;
  }

  return timestamp;
}

/**
 * 生成批量 ID
 * @param count 数量
 * @returns ID 数组
 */
export function generateIds(count: number): string[] {
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    ids.push(generateId());
  }
  return ids;
}
