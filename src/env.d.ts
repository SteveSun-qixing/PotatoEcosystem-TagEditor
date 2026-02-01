/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

// 声明 @chips/core 模块（开发阶段使用，实际部署时会有真实模块）
declare module '@chips/core' {
  export const Core: {
    request: <T = unknown>(
      target: string,
      action: string,
      params?: Record<string, unknown>
    ) => Promise<{ success: boolean; data: T; error?: string }>;
    on: (event: string, handler: (...args: unknown[]) => void) => void;
    off: (event: string, handler: (...args: unknown[]) => void) => void;
  };
}

// 声明 @chips/foundation 模块
declare module '@chips/foundation' {
  export const UIControls: {
    Chip: unknown;
    Button: unknown;
    Input: unknown;
  };
  export const WindowManager: {
    create: (options: unknown) => Promise<{ windowId: string }>;
    close: (windowId: string) => Promise<void>;
    update: (windowId: string, options: unknown) => Promise<void>;
  };
  export const I18nSystem: {
    t: (key: string, params?: Record<string, unknown>) => string;
    setLocale: (locale: string) => void;
  };
  export const ConfigManager: {
    get: <T>(key: string) => Promise<T>;
    set: (key: string, value: unknown) => Promise<void>;
  };
  export const LogSystem: {
    debug: (message: string, data?: unknown) => void;
    info: (message: string, data?: unknown) => void;
    warn: (message: string, data?: unknown) => void;
    error: (message: string, data?: unknown) => void;
  };
}
