# 最美证件照 - 开发规范文档

## 一、项目开发流程

### 1.1 开发阶段划分
| 阶段 | 说明 | 输出物 |
|------|------|--------|
| 需求确认 | 沟通需求、确认范围 | 需求文档 |
| 技术方案 | 技术选型、架构设计 | 技术方案文档 |
| 第一阶段开发 | MVP 功能开发 | 可运行的 MVP 版本 |
| 测试验证 | 功能测试、兼容性测试 | 测试报告 |
| 迭代优化 | 功能完善、体验优化 | 优化版本 |

### 1.2 开发原则
- 小步快跑，分阶段交付
- 每完成一个功能模块即验证
- 保持代码简洁可读
- 注重用户体验

---

## 二、代码规范

### 2.1 文件命名规范
- 页面/组件文件夹：小写 + 连字符（如 `size-select`）
- Vue 文件：PascalCase？不，使用与文件夹同名（如 `index.vue`）
- 工具函数：小驼峰（如 `imageUtils.js`）
- 静态资源：小写 + 下划线（如 `icon_home.png`）

### 2.2 Vue 组件规范
- 使用 Vue 3 Composition API
- `<script setup>` 语法
- 组件名使用 PascalCase（多单词）
- Props 定义明确类型和默认值

```vue
<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['click'])
</script>
```

### 2.3 样式规范
- 使用 SCSS
- 类名使用 BEM 风格或短横线命名
- 颜色使用 CSS 变量统一管理
- 避免使用 ID 选择器

```scss
/* 推荐 */
.btn-primary {
  background: var(--primary-color);
}

/* 避免 */
#button1 { ... }
```

### 2.4 JavaScript 规范
- 使用 ES6+ 语法
- 优先使用 const，其次 let
- 箭头函数优先
- 异步使用 async/await
- 工具函数统一放在 utils 目录

---

## 三、Git 提交规范（如使用 Git）

### 3.1 提交信息格式
```
<type>: <subject>
```

### 3.2 类型说明
| 类型 | 说明 |
|------|------|
| feat | 新功能 |
| fix | 修复 bug |
| docs | 文档更新 |
| style | 代码格式调整 |
| refactor | 重构 |
| perf | 性能优化 |
| test | 测试相关 |
| chore | 构建/工具相关 |

---

## 四、目录使用规范

### 4.1 文档目录（docs/）
- `requirements.md` - 产品需求文档
- `technical-design.md` - 技术方案文档
- `development-spec.md` - 开发规范文档

### 4.2 开发日志（dev-log.md）
- 记录每日开发进展
- 记录待办事项
- 记录问题和解决方案

### 4.3 源代码目录（src/）
| 目录 | 用途 |
|------|------|
| pages/ | 页面文件 |
| components/ | 公共组件 |
| utils/ | 工具函数 |
| data/ | 配置数据 |
| static/ | 静态资源 |

---

## 五、开发日志规范

### 5.1 日志格式
```markdown
## YYYY-MM-DD

### 今日完成
- [x] 完成的事项 1
- [x] 完成的事项 2

### 进行中
- [ ] 正在进行的事项

### 待办
- [ ] 待办事项 1
- [ ] 待办事项 2

### 问题与笔记
- 记录遇到的问题和解决方案
```

---

## 六、测试规范

### 6.1 功能测试
- 每个功能开发完成后自测
- 覆盖正常流程和异常流程
- 多浏览器兼容性测试

### 6.2 验收标准
- 功能符合需求文档描述
- 界面无明显视觉问题
- 操作流畅无明显卡顿
- 错误提示友好明确
