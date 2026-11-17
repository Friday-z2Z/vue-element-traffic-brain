# 大屏 AI 开发规范

> 适用范围：`src/views/screen/` 下所有大屏页面与组件。
> 目标：让 AI 产出的代码与现有代码"像同一个人写的"——**可扩展、样式统一、高度复用、布局一致**。
> 优先级：**复用 > 新建，令牌 > 字面量，mixin/工具类 > 手写声明，配置 > 模板**。

---

## 0. 总原则

| 原则 | 含义 |
| --- | --- |
| 配置驱动 | 新增页面/视图/面板优先改配置表，不改模板 |
| 分层用样式 | 全局公共类 → 公共 mixin/令牌 → 组件内 scoped，逐层取用，不越级复制 |
| 令牌优先 | 颜色、边框、间距走 `$screen-*` 令牌或 CSS 变量，不写魔法色值 |
| 布局收敛 | flex 声明用工具类或 mixin，不逐处手写四行范式 |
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
├── DualColumn/  index.vue + index.scss   # 左右双列 + 折叠把手
└── Segmenter/   index.vue（样式内联，历史遗留；新组件一律拆 scss）
```

业务侧**只能**从统一出口引入：

```js
import { ScreenPanel, ScreenDualColumn, ScreenDialog } from '@/views/screen/components'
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

3. **新增面板 / 详情视图**：改 `ProjectOnline/panels.js`；右列详情由 `rightDetailViews` 映射表驱动

   ```js
   export const leftPanels = [{ key, title, extra, component, fill, grow, autoHeight }]
   const rightDetailViews = { progress: InvestSupervise, quality: QualitySupervise, credit: CreditSupervise }
   ```

4. **多页签面板**：容器只负责页签切换，页签内容拆子组件并用映射表

   ```js
   const tabViews = { checkin: CheckinTab, test: TestTab, order: OrderTab, warning: WarningTab }
   ```

### 1.4 视图与图表缓存

```vue
<keep-alive>
    <component :is="currentView" />
</keep-alive>
```

- 含 ECharts GL / 3D 饼图的视图必须缓存，否则切换时反复初始化导致卡顿。
- 图表组件在 `activated()` 中 `this.$nextTick(() => chart.resize())` 修正缓存后尺寸。
- resize 回调里判断容器可见（`el.offsetWidth > 0`），避免隐藏期间被 resize 成空图。

---

## 2. 样式体系（分层取用）

大屏样式分三层，**从上往下找，能用上层就不写下层**：

| 层 | 位置 | 用途 |
| --- | --- | --- |
| ① 全局工具类 / 变量 | `src/styles/` | flex 类、颜色类、通用工具类、Element 变量 |
| ② 大屏公共 mixin / 令牌 | `src/styles/screen-variables.scss` | 卡片底、标题头、弹性列、滚动条、色板 |
| ③ 组件内 scoped | 各组件 `index.scss` | 只写组件特有的细则 |

> `vue.config.js` 已通过 `sass.prependData` 全局注入 `custom-variable / element-variables / screen-variables`，**任何 scss 都可直接用上面所有变量与 mixin，不需要重复 import**。

### 2.1 flex 布局：工具类 vs mixin（怎么选）

全局 `src/styles/flex.scss` 提供 `.u-flex-*` 工具类（`flex.scss` 已被 `index.scss` 全局引入）。

**用工具类**——模板里纯对齐、无尺寸语义：

| class | 作用 |
| --- | --- |
| `u-flex` / `u-flex-row` | `display:flex`（横向） |
| `u-flex-column` / `u-flex-y` | 纵向 flex |
| `u-flex-xy-center` / `u-flex-middle` | 水平+垂直居中 |
| `u-flex-between` / `u-flex-around` | 主轴两端/均分 |
| `u-flex-items-center` | 交叉轴居中 |
| `u-flex-fill` | `flex: 1 1 auto` |
| `u-flex-wrap` | 换行 |

```vue
<div class="quality-content__stat u-flex u-flex-xy-center">…</div>
```

**用 mixin**——需要表达 `min-height: 0`、`flex: 0 0 auto`、gap 等 class 无法覆盖的语义（SCSS 内）：

```scss
@mixin screen-flex-column-fill($gap)   // flex:1 1 auto + min-height:0 + 纵向列（全屏内容区）
@mixin screen-flex-column-auto($gap)   // flex:0 0 auto + 纵向列（定高区块）
@mixin screen-flex-row-center($gap)    // 横向 + align-items:center
@mixin screen-flex-between($gap)       // 横向两端对齐 + 居中（标题头）
```

```scss
.port-mileage {
    @include screen-flex-column-fill(12px);   // 替代 5 行手写
    overflow-y: auto;
}
```

> 判据：**属性超过 3 行、或含 `min-height:0` / 具体 flex 比例 → 用 mixin**；纯 `display:flex + 居中/两端` → 优先工具类。

### 2.2 颜色：只用令牌与变量

| 用途 | 令牌 | 备注 |
| --- | --- | --- |
| 主题蓝（图标/进度条/高亮数） | `$screen-blue` `#2b7cf3` | 与 `$--color-primary` `#2C87FF` **不同，勿混用** |
| 模块标题 | `$screen-title-color` `#243c60` | |
| 详情小标题 | `$screen-subtitle-color` `#2d4066` | |
| 主要数值 | `$screen-value-color` `#1b2438` | |
| 正文深 / 次正文 | `$screen-text-dark` / `$screen-text-body` | |
| 说明灰（最常用） | `$screen-text-muted` `#5b7295` | |
| 辅助说明梯级 | `$screen-text-aux` ~ `-5`、`$screen-text-label` ~ `-5`、`$screen-text-form` | 按现有实现取近义槽位 |
| 卡片底 | `$screen-card-bg` | 半透明白渐变 |
| 卡片边框 | `$screen-card-border` / `-strong` | `rgba(178,205,240,.5/.6)` |
| 虚线分隔 | `$screen-divider-dashed` | |
| 语义色 | `$screen-success` / `-deep`、`$screen-warning`、`$screen-danger` / `-deep` | |
| 主色渐变 | `$screen-gradient-primary` | |

- Element 语义色直接用 `$--color-primary / success / warning / danger / info`，文字 `$--color-text-*`，边框 `$--border-color-*`。
- **同一语义必须同一令牌**：所有标题菱形 icon 统一 `$screen-blue`，不要一处 `#2C87FF` 一处 `#2b7cf3`。
- 需要全局类时用 `src/styles/color.scss`：`.color-primary`、`.color-danger`、`.bg-color-success` 等。
- 允许保留字面量的场景：一次性渐变起止、设计稿独有中间色（需注释说明）。

### 2.3 其他公共样式（优先复用）

| 需求 | 现成写法 |
| --- | --- |
| 单行省略 | `@include screen-ellipsis` 或 `.overflow-ellipsis` |
| 细滚动条 | `@include screen-scrollbar`（6px 浅蓝滑块） |
| 可点击反馈 | `.clickable` / `.cursor` |
| 清除浮动 | `.clearfix` |
| 表格基础样式 | `.custom-table` |
| 渐变文字 | `.text-linear-gradient` |
| 卡片悬浮提亮 | `@mixin screen-project-card-hover` |

### 2.4 CSS 变量主题定制（避免穿透 scoped）

通用组件把可配置项注入 CSS 变量，调用方在组件或父级覆盖即可：

```scss
border-radius: var(--panel-radius, 4px);
font-size: var(--panel-title-size, 24px);
```

`ScreenPanel` 支持：`--panel-bg / --panel-border / --panel-radius / --panel-text / --panel-title-size / --panel-title-height / --panel-title-offset-top / --panel-title-offset-x / --panel-title-max-width`；`accent` → `--panel-accent`，`bodyPadding` → `--panel-body-padding`。

**新增可定制项时**：props 注入 CSS 变量 + `var(--x, 默认值)` 使用，不要求调用方 `::v-deep`。

### 2.5 大屏公共 mixin 清单

| mixin | 作用 |
| --- | --- |
| `screen-section-card($radius, $padding)` | 模块 section 卡片底（渐变+圆角+纵向 flex） |
| `screen-section-head($title-size, $diamond-size, $gap)` | 模块标题头：head/title/diamond/chip 四件套 |
| `screen-flex-column-fill($gap)` | 填满高度的弹性列 |
| `screen-flex-column-auto($gap)` | 定高弹性列 |
| `screen-flex-row-center($gap)` | 横向 + 垂直居中 |
| `screen-flex-between($gap)` | 横向两端对齐 |
| `screen-ellipsis` | 单行省略 |
| `screen-scrollbar($width)` | 细滚动条 |

### 2.6 BEM 命名与状态类

```scss
.port-mileage {
    &__section { ... }           // 元素
    &__section--overview { ... } // 修饰
    &__top-badge {
        &.is-orange { ... }      // 状态
    }
}
```

- 元素 `&__`、修饰 `&--`、状态 `.is-xxx` / `.active`，**不要混用 `&-side` 与 `&__side`**。
- 状态类只做样式切换，不在模板里写内联样式判断。
- 组件内样式一律 `<style lang="scss" scoped>` + `@import './index.scss'`。
- 例外：多页签子组件复用同一批类名时，父容器样式可去掉 `scoped`，但**必须由单一根类限定**（如 `.quality-supervise { ... }`），不得出现裸选择器。

### 2.7 常用尺寸阶梯（保持同列一致）

| 项 | 参考值 |
| --- | --- |
| 模块标题 / 菱形 icon | 17px / 9px，间距 9px |
| 标签 chip | 高 26px、字号 13px、圆角 6px |
| 卡片圆角 / 内边距 | 12px / `12px 16px 14px` |
| 模块间距 | 12px（紧凑处 8~10px） |
| 表格行高 / 表头 | 30~40px / 14px 加粗 |
| 列表项间距 | 用 `gap` 控制（见 4.5） |

> 同一列 / 同一视图内必须统一；跨视图需要统一时改全局约定，不要局部特例。

---

## 3. 复用

### 3.1 复用清单（优先取用，不得重写）

| 需求 | 现成能力 |
| --- | --- |
| 面板外框 / 标题条 / 工具栏 / 折叠 | `ScreenPanel` |
| 左右双列 + 折叠把手 | `ScreenDualColumn` |
| 弹窗 | `ScreenDialog` |
| 二级菜单 | `ScreenSecondMenu` |
| 分段筛选胶囊 | `ScreenSegmenter` / `OverviewSegmenter` |
| 3D 饼图 | `Pie3DChart`（`distance` prop 适配不同容器） |
| 空态 | `Empty`（`auto` + `image-size="0px"` 为纯文字空态） |
| 数值格式化 | `@/views/screen/utils/format`：`formatNumber / percent / percentOf / trimYi / fixedYi / sumBy` |

### 3.2 数据与视图分离

- 视图的静态数据抽到同目录 `xxx.js`，`index.vue` 顶部具名 import。
- 跨视图共享数据从公共模块引入（如 `overview.js` 的 `mileageByRoute`、`portMileage.js` 的 `portTop5`）。
- 派生数据用 `computed`，不在模板里做复杂运算。
- **同一份过滤/聚合只算一次**：抽 `list` / `agg` computed 供下游复用，避免多次 `filterBy` + `aggregate`。
- 静态清单（区县顺序、分类计数）从数据源派生，不重复维护字面量。

### 3.3 跨类复用直接指向同一组件

功能相同的视图（如"港航-设施设备"="公路-设施设备"）在 registry 里指向同一组件，**不复制文件**：

```js
'port-facility': RoadFacility
```

### 3.4 复用决策顺序

1. 能否用全局工具类 / 公共 mixin / 令牌满足？
2. 能否用现有通用组件 + props / CSS 变量满足？
3. 能否通过配置表（tabs / registry / panels / tabViews）接入？
4. 能否复用已有视图 / 数据模块 / utils？
5. 以上都不行，才新建组件，并补进导出与注册表。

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

统一使用 `ScreenDualColumn`，业务侧只传插槽：

```vue
<ScreenDualColumn :panel-gap="12">
    <template #left>…</template>
    <template #right>…</template>
</ScreenDualColumn>
```

- 列宽 / 列间距 / 面板间距通过 props（`side-width` / `gap` / `panel-gap`）配置，内部转 CSS 变量。
- 折叠状态、把手切图、滑出动画由组件内置，**页面里不要再复制**。

### 4.3 面板高度策略（`ScreenPanel`）

| 场景 | 写法 | 效果 |
| --- | --- | --- |
| 默认与同列齐平 | `fill`（默认） | `flex:1; min-height:0` 占满列高 |
| 内容多、需要更高 | `fill` + `grow: 1.4` | 按权重多分高度 |
| 高度完全由内容决定 | `autoHeight` | `flex:0 0 auto`，不参与列高分配、不被压缩 |

- 面板内部若要有伸缩区，只让**一个**子元素用 `flex:1 1 auto` 吸收剩余高度，其余 `flex:0 0 auto`。**`autoHeight` 与 `fill` 互斥。**
- 不要用 `max-height` 去"卡"图表容器来腾空间——会锁死高度导致调柱体/内容无效；应调整面板 `grow` 或列的宽度分配。

### 4.4 flex 高度链路

- 从根到内容每一层都要有确定高度或 `flex` 基准；中间层写 `min-height: 0`，否则内容会撑破容器。
- 头部 / 工具栏 / 底部固定区必须 `flex: 0 0 auto`，否则在列高紧张时被 flex 压缩、标题高度跳动。
- 滚动留边要放在**滚动容器外层**：外层管 padding，内层管 `overflow-y: auto`；否则滚动时 padding 会随内容滚走、四周没有留边。

### 4.5 已踩过的坑（AI 必须规避）

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 列表项间距怎么调都不变 | 父容器 `justify-content: space-between` 吃掉了 `margin-bottom` | 改用 `flex-start` + `gap` |
| 柱体调高但容器不动 | 容器有 `max-height` 上限 | 去掉上限，让容器吸收剩余高度 |
| 切换 tab 标题高度跳变 | 面板 header 未设 `flex:0 0 auto`，被 flex 压缩 | 固定区加 `flex:0 0 auto` |
| 内容溢出面板 | `fill` 模式下高度由列分配，不随内容 | 需要按内容定高时用 `autoHeight` |
| 滚动时四周无留边 | padding 写在滚动容器自身上 | 外层 padding + 内层滚动 |
| 切换视图卡顿 | 图表反复初始化 | `keep-alive` + `activated()` resize |
| 两个页面左右侧高度不一致 | 一页面板 `fill`、另一页未开 | 同列面板 `fill` 策略保持一致 |
| 同语义颜色不一致 | 一处 `#2C87FF`、一处 `#2b7cf3` | 统一走 `$screen-blue` |

---

## 5. AI 执行效率（工具调用纪律）

> 背景：曾出现「改一行 CSS 用了 9 次工具调用」，其中 6 次是在给验证脚本自身排错。验证成本必须与改动风险匹配。

### 5.1 先定位，再读取

- 用 `search_content` 拿到上下文片段即可，不整文件读取（几百行的 scss 尤其不要）。
- 已读过的文件、已有结论直接复用，不重复读；读之前先想「我缺的是哪一条事实」。

### 5.2 按风险分级验证

| 改动类型 | 例子 | 验证方式 |
| --- | --- | --- |
| 零风险 | 单个样式值、文案、常量、变量改名（同文件内） | **不跑 lint / 不跑编译**，直接说明改了哪一行 |
| 中风险 | 组件模板结构、新增 computed、单组件内逻辑 | 改完跑**一次** `read_lints` |
| 高风险 | 跨文件重构、公共组件、构建配置、批量替换 | `read_lints` + 项目级 `npm run build:stage` **一次** |

### 5.3 禁止的验证方式

- ❌ 逐文件 `node -e "sass.renderSync(...)"` —— 单文件缺少 vue-cli 注入的全局变量（`$screen-*`、`$--color-*`），必然报「Undefined variable」，报错不代表代码有问题。
- ❌ 为校验临时新建脚本文件、跑完再删 —— 脚本自身出错时的排查成本远超改动本身。
- ❌ 同一改动连续多次编译重试。
- ❌ 内联命令里写裸 `$变量`（PowerShell 会解析成变量名，`$screen-blue` 变成 `-blue`）。

需要编译校验时，一律跑项目级构建（覆盖全部改动，且环境完整）：

```bash
npx vue-cli-service build --mode staging
```

### 5.4 失败处理

1. 校验报错先判断是**代码错**还是**校验方法错**。
2. 若属于校验方法错（缺全局变量、shell 转义、工具版本不一致），**立即放弃该校验方式**，不要换写法反复重试。
3. 最多重试 1 次；仍失败就换手段（项目级构建）或如实说明「未验证及原因」。

### 5.5 批量优先

- 同一次需求涉及多处小改动时，**先全部改完，最后统一验一次**。
- 不要「改一处 → 验一处」循环。

---

## 6. AI 交付检查清单

- [ ] 新页面/视图/面板是否通过配置表接入，而非改模板？
- [ ] 是否优先复用了 `ScreenXxx` 组件、`utils/format`、已有视图/数据？
- [ ] flex 声明是否用了 `.u-flex-*` 工具类或 `screen-flex-*` mixin，而非逐处手写？
- [ ] 颜色 / 边框是否用了 `$screen-*` 令牌或 `$--color-*` 变量，没有魔法色值？
- [ ] 标题头是否用 `screen-section-head`，卡片底是否用 `screen-section-card`？
- [ ] 滚动条 / 省略号是否用 `screen-scrollbar` / `screen-ellipsis`？
- [ ] 命名是否符合 BEM + `is-` 状态类，没有 `&-xxx` 与 `&__xxx` 混用？
- [ ] 是否 `scoped` + `@import './index.scss'`（共享样式的例外需单一根类限定）？
- [ ] 全屏链路 `height:100%` / `min-height:0` 是否完整？
- [ ] 面板高度策略（fill / grow / autoHeight）是否选对？
- [ ] 图表是否放进 `keep-alive` 并在 `activated()` resize？
- [ ] 滚动留边是否在滚动容器外层？
- [ ] 是否规避了 4.5 中的已知反模式？
- [ ] 验证方式是否与改动风险匹配（零风险改动不做编译校验）？
- [ ] 是否避免逐文件编译、临时校验脚本、裸 `$` 内联命令？
- [ ] 多处小改动是否批量改完只验一次？

---

## 附录 A：常见替换对照

| 手写 | 替换为 |
| --- | --- |
| `display:flex; flex-direction:column;` + 居中 | `class="u-flex u-flex-column u-flex-items-center"` |
| `display:flex; align-items:center; justify-content:center;` | `class="u-flex u-flex-xy-center"` |
| `display:flex; align-items:center; justify-content:space-between; gap:10px;` | `@include screen-flex-between;` |
| `flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:12px;` | `@include screen-flex-column-fill(12px);` |
| `flex:0 0 auto; display:flex; flex-direction:column;` | `@include screen-flex-column-auto;` |
| `overflow:hidden; white-space:nowrap; text-overflow:ellipsis;` | `@include screen-ellipsis;` |
| 6px 滚动条三段声明 | `@include screen-scrollbar;` |
| `background: linear-gradient(153deg, rgba(255,255,255,.93) 0%, rgba(246,250,255,.66) 100%);` + 圆角 + padding | `@include screen-section-card;` |
| 标题头 head/title/diamond/chip 全部手写 | `@include screen-section-head;` |
| `#2b7cf3` | `$screen-blue` |
| `#243c60` | `$screen-title-color` |
| `#2d4066` | `$screen-subtitle-color` |
| `#5b7295` | `$screen-text-muted` |
| `#1b2438` | `$screen-value-color` |
| `rgba(178,205,240,.5)` | `$screen-card-border` |
| `rgba(178,205,240,.6)` | `$screen-card-border-strong` |

## 附录 B：迁移进度与剩余项

### 已完成（令牌 / mixin 已落地）

| 范围 | 内容 |
| --- | --- |
| 3 个详情面板 | `InvestSupervise`、`QualitySupervise`、`CreditSupervise`：根容器、header、body、卡片改用 flex mixin，色值令牌化 |
| 4 个右列面板 | `ProgressContent`、`QualityContent`、`CreditContent`、`InspectionContent` |
| 5 个 Overview 视图 | `PortMileage`、`PortStructure`、`RoadMileage`、`RoadFacility`、`RoadStructure` |
| 8 个详情/明细弹窗 | `PreProgress`、`ProjectAdvance`、`ProjectDetail`、`StartingDetail`、`ToBuildingDetail`、`InvestProjectDetail`、`IssueMonitor`、`LevelDialog` |
| 2 个明细弹窗 | `TrendDetail`、`RegionDetail` |
| 外壳层 | `components/Panel`、`components/Dialog`、`views/screen/index.scss`、`InvestDetail`、`ProgressDetail`、`TrendContent` |

累计替换约 **240 处**（色值令牌 + 边框令牌 + 弹性列范式 + 菱形图标统一）。

### 剩余项（改动时顺手迁移）

- `views/screen/element-ui.scss`：Element 组件主题覆盖，应改用 Element 变量（`$--color-*`）而非大屏色板，单独处理。
- 设计稿独有的一次性渐变色/中间色（如 `#3d7df6→#2f6fe0`、`#2ad48d`）：可保留字面量，必要时新增语义令牌。
- `layout/index.scss`：全屏缩放外壳，改动需回归整屏适配。
