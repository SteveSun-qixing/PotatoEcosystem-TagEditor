/**
 * 薯片标签编辑器 - 多语言钩子
 */
import { ref, computed } from 'vue';
import zhCN from '@/i18n/zh-CN.json';
import enUS from '@/i18n/en-US.json';

/**
 * 支持的语言
 */
export type Locale = 'zh-CN' | 'en-US';

/**
 * 语言消息映射
 */
const messages: Record<Locale, Record<string, unknown>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

/**
 * 当前语言
 */
const currentLocale = ref<Locale>('zh-CN');

/**
 * 根据路径获取嵌套对象的值
 * @param obj 对象
 * @param path 路径，如 'tageditor.button.confirm'
 * @returns 值或 undefined
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

/**
 * 替换字符串中的插值参数
 * @param str 字符串
 * @param params 参数对象
 * @returns 替换后的字符串
 */
function interpolate(str: string, params?: Record<string, unknown>): string {
  if (!params) return str;

  return str.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

/**
 * 多语言钩子
 * @returns 多语言工具函数和状态
 *
 * @example
 * ```typescript
 * const { t, locale, setLocale } = useI18n();
 *
 * // 获取翻译
 * const text = t('tageditor.button.confirm'); // "确定"
 *
 * // 带参数的翻译
 * const text2 = t('tageditor.label.fileCount', { count: 3 }); // "3 个文件拥有此标签"
 *
 * // 切换语言
 * setLocale('en-US');
 * ```
 */
export function useI18n() {
  /**
   * 翻译函数
   * @param key 多语言键，如 'tageditor.button.confirm'
   * @param params 插值参数，如 { count: 3 }
   * @returns 翻译后的文本
   */
  function t(key: string, params?: Record<string, unknown>): string {
    const locale = currentLocale.value;
    const messageObj = messages[locale];

    if (!messageObj) {
      console.warn(`[i18n] Locale "${locale}" not found`);
      return key;
    }

    const value = getNestedValue(messageObj, key);

    if (value === undefined) {
      console.warn(`[i18n] Key "${key}" not found in locale "${locale}"`);
      return key;
    }

    if (typeof value !== 'string') {
      console.warn(`[i18n] Key "${key}" is not a string`);
      return key;
    }

    return interpolate(value, params);
  }

  /**
   * 切换语言
   * @param locale 目标语言
   */
  function setLocale(locale: Locale): void {
    if (!messages[locale]) {
      console.warn(`[i18n] Locale "${locale}" not supported`);
      return;
    }
    currentLocale.value = locale;
  }

  /**
   * 获取所有支持的语言
   */
  function getAvailableLocales(): Locale[] {
    return Object.keys(messages) as Locale[];
  }

  return {
    /** 翻译函数 */
    t,
    /** 当前语言（计算属性） */
    locale: computed(() => currentLocale.value),
    /** 设置语言 */
    setLocale,
    /** 获取支持的语言列表 */
    getAvailableLocales,
  };
}
