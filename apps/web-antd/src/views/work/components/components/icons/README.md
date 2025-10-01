# SVG 图标系统

这是一套基于 Vue 3 的 SVG 图标系统，提供了灵活的自定义选项和丰富的交互效果。

## 主要特性

- 自定义尺寸（支持数字和字符串格式）
- 自定义颜色
- 旋转动画（三种速度）
- 自定义样式和类名
- 点击事件处理
- 轻量级设计，无外部依赖

## 基本用法

### 导入图标

```vue
<script setup>
import { UserIcon } from './icons';
</script>

<template>
  <UserIcon width="24" height="24" />
</template>
```

### 自定义颜色

```vue
<UserIcon width="24" height="24" color="#1890ff" />
```

### 旋转效果

```vue
<UserIcon width="24" height="24" spin />
<UserIcon width="24" height="24" spin spin-speed="slow" />
<UserIcon width="24" height="24" spin spin-speed="fast" />
```

### 自定义样式

```vue
<UserIcon 
  width="24" 
  height="24" 
  :style="{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' }" 
/>
```

### 点击事件

```vue
<UserIcon 
  width="24" 
  height="24" 
  @click="handleClick" 
  class="clickable" 
/>
```

## 创建新图标

1. 在 `icons` 目录创建新的 `.vue` 文件
2. 使用 `SvgIcon` 组件作为基础
3. 将 SVG 路径数据放入 `<slot>` 位置
4. 在 `index.ts` 导出新图标

示例:

```vue
<template>
  <SvgIcon
    :width="width"
    :height="height"
    :color="color"
    :spin="spin"
    :spin-speed="spinSpeed"
    @click="onClick"
  >
    <!-- SVG 路径数据 -->
    <path d="..." />
  </SvgIcon>
</template>

<script setup>
import SvgIcon from '../SvgIcon.vue';
// ...其他代码
</script>
```

## 可用属性

| 属性名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| width | number \| string | '1em' | 图标宽度 |
| height | number \| string | '1em' | 图标高度 |
| color | string | 'currentColor' | 图标颜色 |
| spin | boolean | false | 是否旋转 |
| spinSpeed | 'fast' \| 'normal' \| 'slow' | 'normal' | 旋转速度 |
| className | string | '' | 自定义类名 |
| style | Record<string, string> | {} | 自定义样式 |

## 浏览器兼容性

支持所有现代浏览器，包括:
- Chrome 64+
- Firefox 63+
- Safari 12+
- Edge 79+ 
