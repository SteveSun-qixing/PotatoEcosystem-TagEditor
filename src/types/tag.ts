/**
 * 薯片标签编辑器 - 标签类型定义
 */
import { generateId } from '@/utils/id-generator';

/**
 * 标签类型枚举
 */
export enum TagType {
  /** 简单标签 */
  Simple = 'simple',
  /** 键值对标签 */
  KeyValue = 'keyvalue',
}

/**
 * 标签基础接口
 */
export interface Tag {
  /** 标签唯一ID (10位62进制) */
  id: string;
  /** 标签类型 */
  type: TagType;
  /** 显示文本 */
  display: string;
  /** 创建时间戳 */
  createdAt: number;
}

/**
 * 简单标签
 * @example { id: 'abc123', type: 'simple', value: '旅行', display: '旅行' }
 */
export interface SimpleTag extends Tag {
  type: TagType.Simple;
  /** 标签值 */
  value: string;
}

/**
 * 键值对标签
 * @example { id: 'def456', type: 'keyvalue', key: '月份', value: '三月', display: '月份：三月' }
 */
export interface KeyValueTag extends Tag {
  type: TagType.KeyValue;
  /** 键 */
  key: string;
  /** 值 */
  value: string;
}

/**
 * 联合标签类型
 */
export type AnyTag = SimpleTag | KeyValueTag;

/**
 * 创建简单标签
 * @param value 标签值
 * @param id 可选的ID
 * @returns 简单标签对象
 */
export function createSimpleTag(value: string, id?: string): SimpleTag {
  return {
    id: id || generateId(),
    type: TagType.Simple,
    value,
    display: value,
    createdAt: Date.now(),
  };
}

/**
 * 创建键值对标签
 * @param key 键
 * @param value 值
 * @param id 可选的ID
 * @returns 键值对标签对象
 */
export function createKeyValueTag(key: string, value: string, id?: string): KeyValueTag {
  return {
    id: id || generateId(),
    type: TagType.KeyValue,
    key,
    value,
    display: `${key}：${value}`,
    createdAt: Date.now(),
  };
}

/**
 * 判断是否为简单标签
 * @param tag 标签对象
 * @returns 类型守卫
 */
export function isSimpleTag(tag: Tag): tag is SimpleTag {
  return tag.type === TagType.Simple;
}

/**
 * 判断是否为键值对标签
 * @param tag 标签对象
 * @returns 类型守卫
 */
export function isKeyValueTag(tag: Tag): tag is KeyValueTag {
  return tag.type === TagType.KeyValue;
}

/**
 * 获取标签的显示文本
 * @param tag 标签对象
 * @returns 显示文本
 */
export function getTagDisplay(tag: Tag): string {
  if (isKeyValueTag(tag)) {
    return `${tag.key}：${tag.value}`;
  }
  if (isSimpleTag(tag)) {
    return tag.value;
  }
  return tag.display;
}

/**
 * 比较两个标签是否相等
 * @param a 标签A
 * @param b 标签B
 * @returns 是否相等
 */
export function isTagEqual(a: Tag, b: Tag): boolean {
  if (a.type !== b.type) return false;
  if (isSimpleTag(a) && isSimpleTag(b)) {
    return a.value === b.value;
  }
  if (isKeyValueTag(a) && isKeyValueTag(b)) {
    return a.key === b.key && a.value === b.value;
  }
  return a.id === b.id;
}
