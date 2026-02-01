/**
 * 薯片标签编辑器 - 文件类型定义
 */

/**
 * 文件信息接口
 */
export interface FileInfo {
  /** 文件ID (10位62进制) */
  id: string;
  /** 文件名 */
  name: string;
  /** 文件类型 (MIME 类型) */
  type: string;
  /** 文件图标 */
  icon: string;
  /** 文件路径（可选） */
  path?: string;
  /** 文件大小（字节，可选） */
  size?: number;
  /** 修改时间（可选） */
  modifiedAt?: number;
}

/**
 * 文件类型分类
 */
export enum FileCategory {
  Video = 'video',
  Audio = 'audio',
  Image = 'image',
  Document = 'document',
  Card = 'card',
  Box = 'box',
  Other = 'other',
}

/**
 * 文件扩展名到分类的映射
 */
export const FILE_EXTENSION_MAP: Record<string, FileCategory> = {
  // 视频
  mp4: FileCategory.Video,
  mkv: FileCategory.Video,
  avi: FileCategory.Video,
  mov: FileCategory.Video,
  wmv: FileCategory.Video,
  flv: FileCategory.Video,
  webm: FileCategory.Video,
  m4v: FileCategory.Video,

  // 音频
  mp3: FileCategory.Audio,
  flac: FileCategory.Audio,
  wav: FileCategory.Audio,
  aac: FileCategory.Audio,
  m4a: FileCategory.Audio,
  ogg: FileCategory.Audio,
  wma: FileCategory.Audio,

  // 图片
  jpg: FileCategory.Image,
  jpeg: FileCategory.Image,
  png: FileCategory.Image,
  gif: FileCategory.Image,
  bmp: FileCategory.Image,
  webp: FileCategory.Image,
  svg: FileCategory.Image,
  ico: FileCategory.Image,

  // 文档
  pdf: FileCategory.Document,
  doc: FileCategory.Document,
  docx: FileCategory.Document,
  txt: FileCategory.Document,
  md: FileCategory.Document,
  rtf: FileCategory.Document,
  xls: FileCategory.Document,
  xlsx: FileCategory.Document,
  ppt: FileCategory.Document,
  pptx: FileCategory.Document,

  // 薯片文件
  card: FileCategory.Card,
  box: FileCategory.Box,
};

/**
 * 文件分类图标映射
 */
export const FILE_CATEGORY_ICONS: Record<FileCategory, string> = {
  [FileCategory.Video]: '🎬',
  [FileCategory.Audio]: '🎵',
  [FileCategory.Image]: '🖼️',
  [FileCategory.Document]: '📄',
  [FileCategory.Card]: '🃏',
  [FileCategory.Box]: '📦',
  [FileCategory.Other]: '📁',
};

/**
 * 获取文件扩展名
 * @param fileName 文件名
 * @returns 扩展名（小写）
 */
export function getFileExtension(fileName: string): string {
  const match = fileName.match(/\.([^.]+)$/);
  return match ? match[1].toLowerCase() : '';
}

/**
 * 获取文件分类
 * @param fileName 文件名
 * @returns 文件分类
 */
export function getFileCategory(fileName: string): FileCategory {
  const ext = getFileExtension(fileName);
  return FILE_EXTENSION_MAP[ext] || FileCategory.Other;
}

/**
 * 获取文件图标
 * @param fileName 文件名
 * @returns 图标字符
 */
export function getFileIcon(fileName: string): string {
  const category = getFileCategory(fileName);
  return FILE_CATEGORY_ICONS[category];
}

/**
 * 获取分类显示名称键
 * @param category 文件分类
 * @returns 多语言键
 */
export function getCategoryNameKey(category: FileCategory): string {
  const keys: Record<FileCategory, string> = {
    [FileCategory.Video]: 'tageditor.fileCategory.video',
    [FileCategory.Audio]: 'tageditor.fileCategory.audio',
    [FileCategory.Image]: 'tageditor.fileCategory.image',
    [FileCategory.Document]: 'tageditor.fileCategory.document',
    [FileCategory.Card]: 'tageditor.fileCategory.card',
    [FileCategory.Box]: 'tageditor.fileCategory.box',
    [FileCategory.Other]: 'tageditor.fileCategory.other',
  };
  return keys[category];
}
