# 标签编辑器 - API完整索引

**版本**: 1.0.0  
**更新时间**: 2026-01-31

---

## 公开API

### openTagEditor

打开标签编辑器窗口

```typescript
function openTagEditor(options: TagEditorOptions): Promise<void>

interface TagEditorOptions {
  fileIds: string[];           // 文件ID列表
  mode?: 'normal' | 'pinned';  // 显示模式
}
```

---

## 核心类API

### TagManager

#### getFileTags()
```typescript
async getFileTags(fileId: string): Promise<Tag[]>
```

#### addTag()
```typescript
async addTag(fileId: string, tag: Tag): Promise<void>
```

#### removeTag()
```typescript
async removeTag(fileId: string, tagId: string): Promise<void>
```

#### batchGetFileTags()
```typescript
async batchGetFileTags(fileIds: string[]): Promise<Map<string, Tag[]>>
```

---

### RecommendationEngine

#### recommend()
```typescript
async recommend(fileIds: string[]): Promise<RecommendedTag[]>
```

---

### BatchOperationManager

#### load()
```typescript
async load(): Promise<void>
```

#### batchAddTag()
```typescript
async batchAddTag(tag: Tag): Promise<BatchResult>
```

#### batchRemoveTag()
```typescript
async batchRemoveTag(tagKey: string): Promise<BatchResult>
```

---

## 相关文档

- [01-架构设计](01-架构设计.md)
- [需求文档/02-功能需求](../需求文档/02-功能需求.md)

---

**文档维护者**: 薯片生态团队  
**最后审核**: 2026-01-31  
**状态**: ✅ 生效
