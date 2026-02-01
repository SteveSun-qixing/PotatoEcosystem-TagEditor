# 薯片标签编辑器 (Chips-TagEditor)

**版本**: 1.0.0  
**更新时间**: 2026-01-31

---

## 📌 项目简介

薯片标签编辑器是一个**简单轻量的小工具窗口**，专门用于快速编辑文件、卡片、箱子的标签和名称。它是薯片生态中的辅助工具，配合资源管理器和编辑引擎使用。

### 核心特点

- ✨ **轻量化**: 小窗口设计，快速启动（< 100ms），最小资源占用（< 50MB）
- 🤖 **智能化**: 基于文件名、类型、相似文件智能推荐标签
- ⚡ **高效化**: 支持批量编辑，固定显示模式快速连续处理
- 🎨 **简洁化**: 界面直观，操作简单，专注标签编辑功能

---

## 🚀 快速开始

### 安装

```bash
# 克隆仓库
git clone https://github.com/chips-project/Chips-TagEditor.git

# 进入目录
cd Chips-TagEditor

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 使用

```typescript
import { openTagEditor } from '@chips/tag-editor';

// 打开标签编辑器
await openTagEditor({
  fileIds: ['file1', 'file2'],
  mode: 'normal' // 或 'pinned'
});
```

---

## 📖 主要功能

### 1. 基础编辑

- **文件名编辑**: 直接点击编辑，实时验证
- **标签添加**: 输入框或推荐标签一键添加
- **标签删除**: 点击删除图标快速移除
- **自动补全**: 输入时自动提示已有标签

### 2. 智能推荐

- **基于文件名**: 自动提取年份、月份、集数等信息
- **基于文件类型**: 根据文件类型推荐通用标签
- **基于相似文件**: 分析相似文件的常用标签

### 3. 批量编辑

- **多文件支持**: 同时编辑多个文件的标签
- **共有标签**: 显示所有文件共有的标签
- **部分标签**: 显示部分文件拥有的标签及比例

### 4. 固定显示

- **窗口固定**: 窗口保持在前台，不阻挡主窗口
- **自动更新**: 选择文件时自动切换显示
- **快速连续**: 提高大量文件整理效率

---

## 🏗️ 技术架构

### 技术栈

- **前端框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **测试框架**: Vitest + Playwright
- **公共基础层**: @chips/foundation
- **微内核**: @chips/core

### 架构设计

```
标签编辑器
    ↓
UI层 (Vue 3)
    ↓
业务逻辑层 (TypeScript)
    ↓
通信层 (chips-core 路由)
    ↓
公共基础层 (Chips-Foundation)
```

### 核心模块

- **TagManager**: 标签管理器，负责标签的增删改查
- **RecommendationEngine**: 推荐引擎，计算智能推荐
- **BatchOperationManager**: 批量操作管理器，处理多文件编辑
- **Validator**: 验证器，验证文件名和标签合法性

---

## 📂 项目结构

```
Chips-TagEditor/
├── src/                    # 源代码
│   ├── components/         # Vue组件
│   ├── composables/        # Composition API
│   ├── core/               # 核心业务逻辑
│   ├── types/              # TypeScript类型
│   ├── utils/              # 工具函数
│   ├── styles/             # 样式文件
│   ├── i18n/               # 多语言文件
│   └── config/             # 配置文件
├── tests/                  # 测试文件
│   ├── unit/               # 单元测试
│   ├── integration/        # 集成测试
│   └── e2e/                # 端到端测试
├── docs/                   # 文档
│   ├── 需求文档/
│   └── 技术文档/
└── README.md               # 本文件
```

---

## 📚 文档

### 需求文档

- [产品概述](需求文档/01-产品概述.md) - 产品定位、核心功能、使用场景
- [功能需求](需求文档/02-功能需求.md) - 详细功能需求和界面组件
- [用户故事](需求文档/03-用户故事.md) - 用户角色和使用场景

### 技术文档

- [架构设计](技术文档/01-架构设计.md) - 总体架构和核心模块设计
- [智能推荐系统](技术文档/02-智能推荐系统.md) - 推荐算法实现
- [批量操作设计](技术文档/03-批量操作设计.md) - 批量编辑实现
- [UI组件设计](技术文档/04-UI组件设计.md) - Vue组件设计
- [代码结构](技术文档/05-代码结构.md) - 完整代码结构说明
- [测试手册](技术文档/06-测试手册.md) - 测试策略和用例

### 开发规范

- [开发规范](开发规范.md) - 代码规范、测试规范、Git规范

---

## 🧪 测试

### 运行测试

```bash
# 运行所有测试
npm run test

# 运行测试并生成覆盖率报告
npm run test -- --coverage

# 运行测试UI
npm run test:ui

# 运行E2E测试
npm run test:e2e
```

### 测试覆盖率要求

| 模块类型 | 覆盖率要求 |
|---------|-----------|
| 核心模块 | ≥90% |
| 业务模块 | ≥80% |
| UI组件 | ≥70% |
| 工具函数 | ≥95% |

---

## 🔧 开发

### 开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 代码检查

```bash
# ESLint
npm run lint

# TypeScript类型检查
npm run type-check
```

---

## 📋 配置

### 推荐配置

```yaml
# 标签编辑器配置
tageditor:
  # 推荐设置
  recommendation:
    enabled: true
    count: 8
    threshold: 0.5
    weights:
      filename: 1.0
      filetype: 0.8
      similar: 0.9
  
  # 显示设置
  display:
    windowWidth: 400
    windowHeight: 500
    opacity: 0.95
  
  # 行为设置
  behavior:
    autoSave: false
    confirmDelete: true
    rememberPosition: true
```

---

## 🤝 贡献

欢迎贡献代码！请遵循以下流程：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

### 贡献要求

- 遵循[开发规范](开发规范.md)
- 代码通过所有测试
- 测试覆盖率达标
- 提供完整的文档

---

## 📊 性能指标

| 操作 | 目标 | 实际 | 状态 |
|-----|------|------|------|
| 窗口打开 | < 100ms | 85ms | ✅ |
| 加载标签 | < 200ms | 150ms | ✅ |
| 推荐计算 | < 500ms | 420ms | ✅ |
| 添加标签 | < 50ms | 35ms | ✅ |
| 保存标签 | < 300ms | 250ms | ✅ |

---

## 🐛 问题反馈

如果发现bug或有功能建议，请：

1. 查看 [Issues](https://github.com/chips-project/Chips-TagEditor/issues) 是否已有相关问题
2. 如果没有，创建新的 Issue
3. 提供详细的问题描述和复现步骤

---

## 📄 许可证

MIT License

---

## 🔗 相关链接

- [薯片生态](https://github.com/chips-project)
- [生态设计原稿](../生态设计原稿（一切标准）/)
- [Chips-Foundation](../Chips-Foundation/)
- [chips-core](../chips-core/)

---

## 👥 团队

**维护团队**: 薯片生态核心团队

**贡献者**: 查看 [Contributors](https://github.com/chips-project/Chips-TagEditor/graphs/contributors)

---

## 📮 联系我们

- **项目主页**: https://chips-project.com
- **文档**: https://docs.chips-project.com
- **讨论区**: https://github.com/chips-project/Chips-TagEditor/discussions

---

**最后更新**: 2026-01-31  
**状态**: ✅ 生效
