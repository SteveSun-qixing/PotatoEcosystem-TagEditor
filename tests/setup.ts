/**
 * 测试环境配置文件
 * 设置全局 Mock 和测试工具
 */
import { vi, afterEach } from 'vitest';

// Mock @chips/core
vi.mock('@chips/core', () => ({
  Core: {
    request: vi.fn().mockResolvedValue({ success: true, data: {} }),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

// Mock @chips/foundation
vi.mock('@chips/foundation', () => ({
  UIControls: {
    Chip: () => null,
    Button: () => null,
    Input: () => null,
  },
  WindowManager: {
    create: vi.fn().mockResolvedValue({ windowId: 'test-window' }),
    close: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
  },
  I18nSystem: {
    t: vi.fn((key: string) => key),
    setLocale: vi.fn(),
  },
  ConfigManager: {
    get: vi.fn().mockResolvedValue({}),
    set: vi.fn().mockResolvedValue(undefined),
  },
  LogSystem: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

// 全局测试工具
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// 清理函数
afterEach(() => {
  vi.clearAllMocks();
});
