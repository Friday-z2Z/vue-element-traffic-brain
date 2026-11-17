# 大屏 AI 开发规范

> 适用范围：`src/views/screen/` 下所有大屏页面与组件。
> 目标：让 AI 产出的代码与现有代码"像同一个人写的"——**可扩展、样式统一、高度复用、布局一致**。
> 优先级：**配置 > 模板，复用 > 新建，变量 > 字面量**。

---

## 0. 总原则

| 原则 | 含义 |
| --- | --- |
| 配置驱动 | 新增页面/视图/面板优先改配置表，不改模板 |
| 复用优先 | 已有通用组件、视图、数据不得重复实现 |
| 变量优先 | 颜色、间距、尺寸走全局变量 / CSS 变量，不写魔法数字 |
| 高度链路完整 | 全屏布局自上而下 `height:100%`，中间层必须 `min-height:0` |
| 视图缓存 | 含 ECharts / WebGL / 图表的视图必须放进 `keep-alive` |

---

## 1. 组件化（支持扩展）

### 1.1 通用组件目录与导出

通用组件统一放在 `src/views/screen/components/`，每个组件一个目录：

```
src/views/screen/components/
├── index.js              # 集中具名导出
├── Panel/       index.vue + index.scss
├── Dialog/      index.vue + index.scss
├── Header/      index.vue + index.scss
├── SecondMenu/  index.vue + index.scss
└── Segmenter/   index.vue（样式内联，历史遗留；新组件一律拆 scss）
```

`index.js` 集中导出，业务侧**只能**从这里引入：

```js
// src/views/screen/components/index.js
import ScreenPanel from './Panel'
import ScreenDialog from './Dialog'
import ScreenSecondMenu from './SecondMenu'
// ...
export { ScreenPanel, ScreenDialog, ScreenSecondMenu }
```

```js
// 业务代码
import { ScreenPanel } from '@/views/screen/components'
```

**新增通用组件**：建目录 → `index.vue + index.scss` → `index.vue` 末尾 `@import './index.scss'` → 在 `components/index.js` 补一行导出。组件名统一 `ScreenXxx` 前缀。

### 1.2 组件内部结构

```vue
<template>...</template>
<script>
export default {
    name: 'ScreenXxx',
    props: { /* 明确类型与默认值 */ }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
```

- 模板只负责结构与 `v-for`，**不放业务数据与写死清单**。
- 可配置项一律设计为 `props`，主题相关走 CSS 变量（见 2.4）。
- 事件统一 `$emit('input'/'change'/'view-supervise')` 等语义名。

### 1.3 三种扩展入口（改配置，不动模板）

1. **新增二级页面**：改 `pages/page-one/tabs.js`

   ```js
   export const tabs = [{ key, label, component }, ...]
   export const defaultTab = 'project-online'
   ```

2. **新增业务视图**：改 `FacilityOverview/views/index.js` 注册表

   ```js
   const registry = {
       'road-mileage': RoadMileage,
       'road-facility': RoadFacility,
       'port-facility': RoadFacility   // 跨类复用直接指向同一组件
   }
   export const resolveView = (category, module) =>
       registry[`${category}-${module}`] || Placeholder
   ```

3. **新增面板**：改 `ProjectOnline/panels.js`

   ```js
   export const leftPanels = [
       { key, title, extra, component, fill, grow, autoHeight }
   ]
   ```

   模板仅 `v-for` 渲染，补内容不需要改模板。

### 1.4 视图与图表缓存

```vue
<keep-alive>
    <component :is="currentView" />
</keep-alive>
```

- 含 ECharts GL / 3D 饼图的视图必须缓存，否则切换时反复初始化导致卡顿。
- 图表组件在 `activated()` 中 `this.$nextTick(() => chart.resize())` 修正缓存后尺寸。

---

## 2. 样式统一规范

### 2.1 全局变量（无需重复 import）

`vue.config.js` 已通过 `sass.prependData` 全局注入：

```scss
@import '@/styles/custom-variable.scss';
@import '@/styles/element-variables.scss';
@import '@/styles/screen-variables.scss';
```

- 主色：`$--color-primary`（`#2C87FF`）；大屏辅助色、边框派生色、`@mixin screen-project-card-hover` 等在 `screen-variables.scss`。
- 工具类（`.color-primary` / `.bg-color-success` 等）在 `styles/color.scss`。
- **禁止**在组件里硬编码主题色、重复定义这些变量。

### 2.2 scoped + 独立 scss

- 所有页面/组件样式 `<style lang="scss" scoped>` + `@import './index.scss'`。
- 样式文件与视图同名同目录（`index.vue` / `index.scss`），便于定位。

### 2.3 BEM 命名与状态类

```scss
.port-mileage {
    &__section { ... }          // 元素
    &__section--overview { ... }// 修饰
    &__top-badge {
        &.is-orange { ... }     // 状态开关
    }
}
```

- 元素用 `&__`，修饰用 `&--`，状态用 `.is-xxx` / `.active`。
- 状态类只做样式切换，不在模板里写内联样式判断。

### 2.4 CSS 变量主题定制（避免穿透 scoped）

通用组件把可配置项注入 CSS 变量，调用方在组件或父级覆盖即可：

```scss
// 组件内用 fallback
border-radius: var(--panel-radius, 4px);
font-size: var(--panel-title-size, 24px);
```

`ScreenPanel` 支持：`--panel-bg / --panel-border / --panel-radius / --panel-text / --panel-title-size / --panel-title-height / --panel-title-offset-top / --panel-title-offset-x / --panel-title-max-width`；`accent` → `--panel-accent`，`bodyPadding` → `--panel-body-padding`。

**新增可定制项时**：props 注入 CSS 变量 + `var(--x, 默认值)` 使用，不要求调用方 `::v-deep`。

### 2.5 常用尺寸阶梯（保持同列一致）

| 项 | 参考值 |
| --- | --- |
| 模块标题 / 菱形 icon | 17px / 9px，间距 9px |
| 标签 chip | 高 26px、字号 13px、圆角 6px |
| 卡片圆角 / 内边距 | 12px / `12px 16px 14px` |
| 模块间距 | 12px（紧凑处 8~10px） |
| 表格行高 / 表头 | 30~40px / 14px 加粗 |
| 列表项间距 | 用 `gap` 控制（见 4.7） |

> 同一列 / 同一视图内必须统一；跨视图需要统一时改全局约定，不要局部特例。

---

## 3. 复用

### 3.1 复用清单（优先取用，不得重写）

| 需求 | 现成能力 |
| --- | --- |
| 面板外框 / 标题条 / 工具栏 / 折叠 | `ScreenPanel` |
| 弹窗 | `ScreenDialog` |
| 二级菜单 | `ScreenSecondMenu` |
| 分段筛选胶囊 | `ScreenSegmenter` / `OverviewSegmenter` |
| 3D 饼图 | `Pie3DChart`（支持 `distance` prop 适配不同容器） |
| 空态 | `Empty`（`auto` 自适应） |

### 3.2 数据与视图分离

- 视图的静态数据抽到同目录 `xxx.js`，`index.vue` 顶部具名 import。
- 跨视图共享数据从公共模块引入（如 `overview.js` 的 `mileageByRoute`、`portMileage.js` 的 `portTop5`）。
- 派生数据用 `computed`，不在模板里做复杂运算。

### 3.3 跨类复用直接指向同一组件

功能相同的视图（如"港航-设施设备"="公路-设施设备"）在 registry 里指向同一组件，**不复制文件**：

```js
'port-facility': RoadFacility
```

### 3.4 复用决策顺序

1. 能否用现有通用组件 + props / CSS 变量满足？
2. 能否通过配置表（tabs / registry / panels）接入？
3. 能否复用已有视图 / 数据模块？
4. 以上都不行，才新建组件，并补进导出与注册表。

---

## 4. 布局统一

### 4.1 全屏基础

```scss
html, body, #app { height: 100%; overflow: hidden; }
.page-one {
    height: 100%;
    display: flex;
    flex-direction: column;
    &-content { flex: 1; min-height: 0; position: relative; }
}
```

### 4.2 左右列骨架

```scss
$side-width: 500px;
$side-gap: 20px;
$panel-gap: 12px;

.project-online {
    height: 100%;
    display: flex;
    justify-content: space-between;
    gap: $side-gap;
    box-sizing: border-box;
    &-side {
        flex: 0 0 $side-width;
        width: $side-width;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: $panel-gap;
    }
}
```

- 侧列宽度、间距一律用 SCSS 变量，禁止散写 500px / 20px。
- 折叠：列 `margin-left/right: -$side-width; opacity:0; pointer-events:none` + `transition`；把手绝对定位、切图背景、`.is-collapsed` 切换。

### 4.3 面板高度策略（`ScreenPanel`）

| 场景 | 写法 | 效果 |
| --- | --- | --- |
| 默认与同列齐平 | `fill`（默认） | `flex:1; min-height:0` 占满列高 |
| 内容多、需要更高 | `fill` + `grow: 1.4` | 按权重多分高度 |
| 高度完全由内容决定 | `autoHeight` | `flex:0 0 auto`，不参与列高分配、不被压缩 |

- 面板内部若要有伸缩区，只让**一个**子元素用 `flex:1 1 auto` 吸收剩余高度，其余 `flex:0 0 auto`。
- 不要用 `max-height` 去"卡"图表容器来腾空间——会锁死高度导致调柱体/内容无效；应调整面板 `grow` 或列的宽度分配。

### 4.4 flex 高度链路

- 从根到内容每一层都要有确定高度或 `flex` 基准；中间层写 `min-height: 0`，否则内容会撑破容器。
- 头部 / 工具栏 / 底部固定区必须 `flex: 0 0 auto`，否则在列高紧张时被 flex 压缩、标题高度跳动。

### 4.5 已踩过的坑（AI 必须规避）

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 列表项间距怎么调都不变 | 父容器 `justify-content: space-between` 吃掉了 `margin-bottom` | 改用 `flex-start` + `gap` |
| 柱体调高但容器不动 | 容器有 `max-height` 上限 | 去掉上限，让容器吸收剩余高度 |
| 切换 tab 标题高度跳变 | 面板 header 未设 `flex:0 0 auto`，被 flex 压缩 | 固定区加 `flex:0 0 auto` |
| 内容溢出面板 | `fill` 模式下高度由列分配，不随内容 | 需要按内容定高时用 `autoHeight` |
| 切换视图卡顿 | 图表反复初始化 | `keep-alive` + `activated()` resize |
| 两个页面左右侧高度不一致 | 一页面板 `fill`、另一页未开 | 同列面板 `fill` 策略保持一致 |

---

## 5. AI 交付检查清单

- [ ] 新页面/视图/面板是否通过配置表接入，而非改模板？
- [ ] 是否优先复用了 `ScreenXxx` 组件与已有视图/数据？
- [ ] 颜色、间距、字号是否走变量并与同列一致？
- [ ] 命名是否符合 BEM + `is-` 状态类？
- [ ] 是否 `scoped` + `@import './index.scss'`？
- [ ] 全屏链路 `height:100%` / `min-height:0` 是否完整？
- [ ] 面板高度策略（fill / grow / autoHeight）是否选对？
- [ ] 图表是否放进 `keep-alive` 并在 `activated()` resize？
- [ ] 滚动/伸缩是否只由一个 `flex:1 1 auto` 区承担？
- [ ] 是否规避了 4.5 中的已知反模式？
