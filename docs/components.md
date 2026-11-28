# 组件文档

所有可复用组件位于 `src/components/`，使用 Taro 组件和共置的 `*.module.scss`。组件通过 props 接收数据与回调，不直接发起 API 请求；页面与 Zustand 负责业务编排。

## 基础 UI（`components/ui`）

### Button

统一主按钮、次按钮、危险按钮和幽灵按钮，支持加载与禁用。

| Prop       | 类型                                      | 默认值    | 说明                   |
| ---------- | ----------------------------------------- | --------- | ---------------------- |
| `children` | `ReactNode`                               | 必填      | 按钮文案               |
| `variant`  | `primary \| secondary \| danger \| ghost` | `primary` | 视觉语义               |
| `size`     | `normal \| small`                         | `normal`  | 普通按钮占满父宽度     |
| `disabled` | `boolean`                                 | `false`   | 禁止操作               |
| `loading`  | `boolean`                                 | `false`   | 显示原生加载状态并禁用 |
| `onClick`  | `() => void`                              | —         | 点击回调               |

### Card

统一卡片容器。

| Prop        | 类型         | 说明                 |
| ----------- | ------------ | -------------------- |
| `children`  | `ReactNode`  | 卡片内容             |
| `className` | `string`     | 可选布局扩展类       |
| `onClick`   | `() => void` | 传入后显示可交互样式 |

### Modal

移动端底部弹窗，处理遮罩、标题、关闭和内容点击冒泡。

| Prop          | 类型         | 默认值 | 说明                      |
| ------------- | ------------ | ------ | ------------------------- |
| `open`        | `boolean`    | 必填   | 是否显示                  |
| `title`       | `string`     | 必填   | 标题                      |
| `children`    | `ReactNode`  | 必填   | 弹窗内容                  |
| `onClose`     | `() => void` | 必填   | 关闭回调                  |
| `dismissible` | `boolean`    | `true` | 是否允许遮罩/关闭按钮退出 |

### ConfirmDialog

基于 Modal 的二次确认弹窗，内置取消和危险确认按钮。

| Prop                     | 类型         | 默认值     |
| ------------------------ | ------------ | ---------- |
| `open`                   | `boolean`    | 必填       |
| `title` / `description`  | `string`     | 必填       |
| `confirmText`            | `string`     | `确认删除` |
| `loading`                | `boolean`    | `false`    |
| `onCancel` / `onConfirm` | `() => void` | 必填       |

### ThemeToggle

| Prop       | 类型            | 说明     |
| ---------- | --------------- | -------- |
| `theme`    | `light \| dark` | 当前主题 |
| `onToggle` | `() => void`    | 切换回调 |

## 表单组件（`components/form`）

### FormInput

将 Taro `Input.onInput` 的 `event.detail.value` 转换为字符串回调，统一标签、占位、错误样式。

| Prop              | 类型                      | 说明          |
| ----------------- | ------------------------- | ------------- |
| `label` / `value` | `string`                  | 标签与受控值  |
| `onChange`        | `(value: string) => void` | 值变化        |
| `onBlur`          | `() => void`              | RHF 失焦校验  |
| `error`           | `string`                  | 就近错误提示  |
| `placeholder`     | `string`                  | 占位文本      |
| `type`            | `text \| number`          | Taro 输入类型 |
| `maxLength`       | `number`                  | 最大输入长度  |

### AvatarField

组合 `UserAvatar` 与 `FormInput`，提供头像 URL 输入、实时预览和加载失败回退。`value`、`onChange`、`onBlur`、`error` 由 RHF 管理；空 URL 合法。

### GenderRadio

男/女分段单选，值为严格 `Gender`。初始 `unknown` 表示尚未选择，Zod 会在提交时要求明确选择男或女。

### BirthdayPicker

封装 Taro `Picker mode="date"`，范围为 `1900-01-01` 至本地今天，选择后通过 `onChange(value)` 回填 `YYYY-MM-DD` 并触发 RHF 校验。

创建/编辑业务表单使用 RHF `Controller` 连接上述组件，不展开 DOM 版 `register`。

## 反馈组件（`components/feedback`）

### Loading

| Prop      | 类型      | 默认值    | 说明                 |
| --------- | --------- | --------- | -------------------- |
| `text`    | `string`  | `加载中…` | 加载说明             |
| `compact` | `boolean` | `false`   | 是否使用行内紧凑布局 |

### EmptyState

| Prop          | 类型     | 默认值       |
| ------------- | -------- | ------------ |
| `title`       | `string` | `暂无用户`   |
| `description` | `string` | 创建用户提示 |

### ErrorMessage

| Prop      | 类型         | 默认值     | 说明                |
| --------- | ------------ | ---------- | ------------------- |
| `message` | `string`     | 必填       | 用户可读错误        |
| `title`   | `string`     | `加载失败` | 可改为提交/删除失败 |
| `onRetry` | `() => void` | —          | 传入后显示重试按钮  |
| `compact` | `boolean`    | `false`    | 是否紧凑显示        |

## 用户业务组件（`components/users`）

### SearchBar

受控搜索输入与清除操作。

```ts
interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}
```

### UserFilters

仅提供姓名 A–Z/Z–A 两种排序方式。回调只描述查询变化，不直接访问 store。

```ts
interface UserFiltersProps {
  sortBy: 'name'
  sortOrder: SortOrder
  onSortChange: (sortBy: 'name', sortOrder: SortOrder) => void
}
```

### UserAvatar

统一头像加载：URL 为空或 `Image.onError` 后切换到 `src/assets/icons/default-avatar.png`，URL 变化后重新尝试加载。

### UserCard

展示头像、姓名、带图标的性别、生日、带图标的电话和 Email。图标均为本地 PNG，不依赖远程图标库。

```ts
interface UserCardProps {
  user: UserRecord
  onClick: () => void
}
```

### UserList

统一处理首次加载、错误、无数据和无搜索结果，再渲染 `UserCard`。

```ts
interface UserListProps {
  users: UserRecord[]
  loading: boolean
  error: string | null
  hasActiveFilters: boolean
  onRetry: () => void
  onSelect: (user: UserRecord) => void
}
```

### LoadMore

无限滚动底部反馈，分别展示“加载中”“上拉加载更多”“没有更多了”；追加失败展示错误及重试按钮，重试仍请求同一页。

```ts
interface LoadMoreProps {
  hasMore: boolean
  loading: boolean
  error: string | null
  onRetry: () => void
}
```

### UserDetailModal

展示头像、姓名、性别、生日、电话和 Email，包含详情加载/错误、编辑入口，并组合 `ConfirmDialog` 完成删除确认。删除期间禁止关闭。

```ts
interface UserDetailModalProps {
  open: boolean
  user: UserRecord | null
  loading: boolean
  error: string | null
  deleting: boolean
  deleteError: string | null
  onClose: () => void
  onRetry: () => void
  onEdit: (user: UserRecord) => void
  onDelete: () => Promise<void>
}
```

### UserForm

创建与编辑共用，只渲染 name/avatar/gender/birthday/phone/email 六项资料。使用 `zodResolver(userSchema)`，失焦校验、失败后变更字段时重新校验；将服务端 `details` 映射到对应字段。

| Prop            | 类型                                        | 说明                     |
| --------------- | ------------------------------------------- | ------------------------ |
| `initialValues` | `UserFormValues`                            | 编辑时传入，变化后 reset |
| `submitLabel`   | `string`                                    | 创建用户/保存修改        |
| `onSubmit`      | `(values: UserFormValues) => Promise<void>` | 由页面调用 store action  |
| `onCancel`      | `() => void`                                | 返回目录                 |

## 使用约定

1. 新组件只承担一个职责，样式放在同名 CSS Module，不散落内联样式。
2. 颜色、背景和边框使用 `src/styles/theme.scss` 的变量，以支持暗色主题。
3. 业务组件通过回调通知页面，不直接路由、Toast 或请求。
4. 异步操作由父层提供 loading/error，组件明确渲染对应状态。
5. 单元测试 mock 位于 `tests/mocks/`；Taro 的 `Input`、`Picker` 事件适配应在组件边界完成。
