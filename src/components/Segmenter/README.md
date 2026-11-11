# Element Plus 风格分段器组件

<div align="center">

[![Vue](https://img.shields.io/badge/Vue-2.6.14-brightgreen.svg)](https://vuejs.org/)
[![Element UI](https://img.shields.io/badge/Element%20UI-2.15.14-blue.svg)](https://element.eleme.io/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

一款优雅、简洁的**分段器组件**，完全复刻 Element Plus 设计语言。

</div>

## 📖 目录

- [Element Plus 风格分段器组件](#element-plus-风格分段器组件)
  - [📖 目录](#-目录)
  - [✨ 特性](#-特性)
  - [📦 安装](#-安装)
    - [1. 创建组件文件](#1-创建组件文件)
    - [2. 全局注册](#2-全局注册)
    - [3. 局部注册](#3-局部注册)
    - [4. 安装依赖](#4-安装依赖)
  - [🚀 快速开始](#-快速开始)
    - [基础用法](#基础用法)
    - [不同尺寸](#不同尺寸)
    - [方向控制](#方向控制)
    - [自适应撑满](#自适应撑满)
    - [内容超出省略](#内容超出省略)
    - [带图标选项](#带图标选项)
    - [禁用状态](#禁用状态)
  - [📚 API 文档](#-api-文档)
    - [Props](#props)
    - [Events](#events)
    - [Methods](#methods)
    - [Slots](#slots)
  - [🔧 进阶用法](#-进阶用法)
    - [对象类型选项](#对象类型选项)
    - [自定义图标插槽](#自定义图标插槽)
    - [与表单验证集成](#与表单验证集成)
    - [动态加载选项](#动态加载选项)
    - [与路由结合](#与路由结合)
    - [使用实例方法](#使用实例方法)
  - [🎨 样式定制](#-样式定制)
    - [覆盖 SCSS 变量](#覆盖-scss-变量)
    - [自定义类名覆盖](#自定义类名覆盖)
  - [❓ 常见问题](#-常见问题)
    - [Q1: 滑块位置不准怎么办？](#q1-滑块位置不准怎么办)
    - [Q2: block 模式下文字超出如何显示？](#q2-block-模式下文字超出如何显示)
    - [Q3: 如何获取选中项的完整对象？](#q3-如何获取选中项的完整对象)
    - [Q4: 支持键盘操作吗？](#q4-支持键盘操作吗)
    - [Q5: 与 Element UI 的兼容性？](#q5-与-element-ui-的兼容性)
  - [📋 更新日志](#-更新日志)
  - [📄 许可证](#-许可证)

---

## ✨ 特性

- 🎨 **Element Plus 设计语言** - 完全遵循 Element Plus 的设计规范
- 🔄 **平滑动画** - 滑块滑动效果和点击涟漪动画
- 📏 **三种尺寸** - large、default、small，适配各种布局
- ↔️ **方向控制** - 支持水平/垂直两种布局方向
- 📐 **自适应撑满** - block 模式下自动等分宽度
- ✂️ **内容省略** - 超出宽度自动显示省略号，悬停显示完整内容
- 🚫 **禁用控制** - 支持整体禁用和单个选项禁用
- 🎯 **图标支持** - 内置图标和自定义插槽
- 🔧 **简洁 API** - 只保留核心的 change 事件

---

## 📦 安装

### 1. 创建组件文件

将组件代码保存为 `src/components/ElSegmenter.vue`

### 2. 全局注册

在 `main.js` 中：

```javascript
import Vue from 'vue'
import ElSegmenter from '@/components/ElSegmenter.vue'

Vue.component('ElSegmenter', ElSegmenter)
```

### 3. 局部注册

在需要使用组件的文件中：

```vue
<script>
import ElSegmenter from '@/components/ElSegmenter.vue'

export default {
  components: {
    ElSegmenter
  }
}
</script>
```

### 4. 安装依赖

组件使用 SCSS，确保项目已安装：

```bash
npm install -D sass sass-loader
```

如果使用 Element UI 图标，还需要安装：

```bash
npm install element-ui@2.15.14
```

---

## 🚀 快速开始

### 基础用法

```vue
<template>
  <el-segmenter 
    v-model="selected" 
    :options="['选项一', '选项二', '选项三']"
    @change="handleChange"
  />
</template>

<script>
export default {
  data() {
    return {
      selected: 0
    }
  },
  methods: {
    handleChange({ value, item, index }) {
      console.log('选中值:', value)      // 0, 1, 2
      console.log('选中项:', item)       // { label: '选项一', value: 0 }
      console.log('选中索引:', index)    // 0, 1, 2
    }
  }
}
</script>
```

### 不同尺寸

```vue
<template>
  <div style="display: flex; flex-direction: column; gap: 20px;">
    <el-segmenter v-model="val1" :options="options" size="large" />
    <el-segmenter v-model="val2" :options="options" size="default" />
    <el-segmenter v-model="val3" :options="options" size="small" />
  </div>
</template>

<script>
export default {
  data() {
    return {
      val1: 0,
      val2: 0,
      val3: 0,
      options: ['大尺寸', '默认尺寸', '小尺寸']
    }
  }
}
</script>
```

### 方向控制

```vue
<template>
  <div style="display: flex; gap: 40px;">
    <!-- 水平方向（默认） -->
    <el-segmenter 
      v-model="horizontal" 
      :options="['水平', '布局']"
      direction="horizontal"
    />
    
    <!-- 垂直方向 -->
    <el-segmenter 
      v-model="vertical" 
      :options="['垂直', '布局']"
      direction="vertical"
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      horizontal: 0,
      vertical: 0
    }
  }
}
</script>
```

### 自适应撑满

`block` 模式下，组件会自动撑满父元素宽度，所有选项等分宽度：

```vue
<template>
  <div style="width: 600px; background: #f5f7fa; padding: 20px;">
    <el-segmenter 
      v-model="selected" 
      :options="['首页', '产品中心', '解决方案', '关于我们']"
      block
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      selected: 0
    }
  }
}
</script>
```

### 内容超出省略

当选项文字过长时，自动显示省略号，悬停显示完整内容：

```vue
<template>
  <div style="width: 400px; background: #f5f7fa; padding: 20px;">
    <el-segmenter 
      v-model="selected" 
      :options="[
        '这是一个非常长的选项文本，会被自动截断',
        '中等长度的文本',
        '短文本'
      ]"
      block
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      selected: 0
    }
  }
}
</script>
```

### 带图标选项

```vue
<template>
  <el-segmenter 
    v-model="selected" 
    :options="[
      { label: '编辑', icon: 'el-icon-edit' },
      { label: '分享', icon: 'el-icon-share' },
      { label: '删除', icon: 'el-icon-delete' }
    ]"
    block
  />
</template>

<script>
export default {
  data() {
    return {
      selected: 0
    }
  }
}
</script>
```

### 禁用状态

```vue
<template>
  <div style="display: flex; flex-direction: column; gap: 20px;">
    <!-- 整体禁用 -->
    <el-segmenter 
      v-model="val1" 
      :options="['选项一', '选项二', '选项三']"
      disabled
    />
    
    <!-- 单个选项禁用 -->
    <el-segmenter 
      v-model="val2" 
      :options="[
        { label: '选项一', value: 0 },
        { label: '选项二（禁用）', value: 1, disabled: true },
        { label: '选项三', value: 2 }
      ]"
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      val1: 0,
      val2: 0
    }
  }
}
</script>
```

---

## 📚 API 文档

### Props

| 参数 | 说明 | 类型 | 可选值 | 默认值 |
|------|------|------|--------|--------|
| v-model | 绑定值 | Number/String/Object | - | 0 |
| options | 选项数据 | Array | - | 必填 |
| optionConfig | 字段映射配置 | Object | - | `{ label: 'label', value: 'value', icon: 'icon', disabled: 'disabled' }` |
| disabled | 是否禁用 | Boolean | - | false |
| size | 尺寸 | String | `large` / `default` / `small` | `'default'` |
| direction | 方向 | String | `horizontal` / `vertical` | `'horizontal'` |
| block | 是否自适应撑满父元素 | Boolean | - | false |
| sliderDuration | 滑块动画时长(ms) | Number | - | 300 |

### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| change | 选中值改变时触发 | `{ value, item, index }` |
| input | 兼容 v-model 旧语法 | value |
| update:modelValue | 兼容 v-model 新语法 | value |

### Methods

| 方法名 | 说明 | 参数 | 返回值 |
|--------|------|------|--------|
| setValue | 手动设置选中值 | value | - |
| getActiveItem | 获取当前选中项 | - | Object |
| getActiveIndex | 获取当前选中索引 | - | Number |

### Slots

| 插槽名 | 说明 | 作用域参数 |
|--------|------|------------|
| icon | 自定义图标 | `{ item, index, active }` |

---

## 🔧 进阶用法

### 对象类型选项

当选项数据结构复杂时，可以通过 `optionConfig` 自定义字段映射：

```vue
<template>
  <el-segmenter 
    v-model="selectedCity" 
    :options="cities"
    :option-config="{
      label: 'name',
      value: 'id',
      icon: 'iconClass',
      disabled: 'isDisabled'
    }"
  />
</template>

<script>
export default {
  data() {
    return {
      selectedCity: 2,
      cities: [
        { name: '北京', id: 1, iconClass: 'el-icon-location' },
        { name: '上海', id: 2, iconClass: 'el-icon-location' },
        { name: '广州', id: 3, iconClass: 'el-icon-location', isDisabled: true }
      ]
    }
  }
}
</script>
```

### 自定义图标插槽

通过 `icon` 插槽自定义图标渲染：

```vue
<template>
  <el-segmenter v-model="selected" :options="options">
    <template #icon="{ item, index, active }">
      <el-badge 
        :value="index + 1" 
        :type="active ? 'primary' : 'info'"
        v-if="item.badge"
      >
        <i :class="item.icon"></i>
      </el-badge>
      <i 
        :class="item.icon" 
        :style="{ color: active ? '#409eff' : '' }" 
        v-else
      ></i>
    </template>
  </el-segmenter>
</template>

<script>
export default {
  data() {
    return {
      selected: 0,
      options: [
        { label: '消息', icon: 'el-icon-message', badge: true },
        { label: '设置', icon: 'el-icon-setting' },
        { label: '用户', icon: 'el-icon-user' }
      ]
    }
  }
}
</script>
```

### 与表单验证集成

结合 Element UI 表单验证：

```vue
<template>
  <el-form :model="form" :rules="rules" ref="form">
    <el-form-item label="默认视图" prop="defaultView">
      <el-segmenter 
        v-model="form.defaultView" 
        :options="viewOptions"
        @change="handleViewChange"
      />
    </el-form-item>
    
    <el-form-item>
      <el-button type="primary" @click="submitForm">提交</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
export default {
  data() {
    return {
      form: {
        defaultView: 'list'
      },
      viewOptions: [
        { label: '列表视图', value: 'list' },
        { label: '卡片视图', value: 'card' },
        { label: '图表视图', value: 'chart' }
      ],
      rules: {
        defaultView: [
          { required: true, message: '请选择默认视图', trigger: 'change' }
        ]
      }
    }
  },
  methods: {
    handleViewChange({ value }) {
      // 触发表单验证
      this.$refs.form.validateField('defaultView')
    },
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.$message.success('提交成功')
          console.log('表单数据:', this.form)
        }
      })
    }
  }
}
</script>
```

### 动态加载选项

异步加载选项数据：

```vue
<template>
  <div>
    <el-segmenter 
      v-model="selected" 
      :options="dynamicOptions"
      :disabled="loading"
      @change="handleChange"
    />
    
    <el-button 
      style="margin-top: 16px" 
      @click="loadOptions"
      :loading="loading"
    >
      重新加载选项
    </el-button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      selected: 0,
      dynamicOptions: [],
      loading: false
    }
  },
  mounted() {
    this.loadOptions()
  },
  methods: {
    async loadOptions() {
      this.loading = true
      
      // 模拟API请求
      setTimeout(() => {
        this.dynamicOptions = [
          { label: '动态选项一', value: 1 },
          { label: '动态选项二', value: 2 },
          { label: '动态选项三', value: 3 }
        ]
        this.loading = false
      }, 1000)
    },
    handleChange({ value, item }) {
      console.log('选中:', item)
    }
  }
}
</script>
```

### 与路由结合

实现路由导航切换：

```vue
<template>
  <el-segmenter 
    v-model="currentRoute" 
    :options="routeOptions"
    size="large"
    @change="handleRouteChange"
  />
</template>

<script>
export default {
  data() {
    return {
      routeOptions: [
        { label: '首页', value: '/' },
        { label: '产品', value: '/products' },
        { label: '关于', value: '/about' }
      ]
    }
  },
  computed: {
    currentRoute: {
      get() {
        return this.$route.path
      },
      set(value) {
        this.$router.push(value)
      }
    }
  },
  methods: {
    handleRouteChange({ value }) {
      console.log('路由切换到:', value)
    }
  }
}
</script>
```

### 使用实例方法

通过 ref 调用组件实例方法：

```vue
<template>
  <div>
    <el-segmenter 
      ref="segmenter"
      v-model="selected" 
      :options="options"
    />
    
    <div style="margin-top: 20px">
      <el-button @click="setToSecond">选中第二项</el-button>
      <el-button @click="getCurrent">获取当前选中</el-button>
      <el-button @click="resetSelection">重置</el-button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      selected: 0,
      options: ['选项一', '选项二', '选项三']
    }
  },
  methods: {
    setToSecond() {
      this.$refs.segmenter.setValue(1)
    },
    getCurrent() {
      const item = this.$refs.segmenter.getActiveItem()
      const index = this.$refs.segmenter.getActiveIndex()
      this.$message.info(`当前选中: ${item.label}, 索引: ${index}`)
    },
    resetSelection() {
      this.$refs.segmenter.setValue(0)
    }
  }
}
</script>
```

### 自定义类名覆盖

通过自定义类名覆盖样式：

```vue
<template>
  <el-segmenter 
    v-model="selected" 
    :options="options"
    class="custom-segmenter"
  />
</template>

<style lang="scss">
.custom-segmenter {
  // 自定义圆角
  border-radius: 20px;
  
  // 自定义滑块样式
  .el-segmenter__slider {
    background: linear-gradient(135deg, #67c23a, #409eff);
  }
  
  // 自定义选中项颜色
  .el-segmenter__item.is-active {
    color: #67c23a;
  }
  
  // 自定义悬停效果
  .el-segmenter__item:not(.is-disabled):hover {
    color: #67c23a;
    background-color: rgba(103, 194, 58, 0.1);
  }
}
</style>
```

---

## ❓ 常见问题

### Q1: 滑块位置不准怎么办？

**A**: 组件已经内置了 ResizeObserver 监听大小变化，如果还是不准，可以手动调用更新：

```javascript
this.$nextTick(() => {
  this.$refs.segmenter.updateSliderPosition?.()
})
```

### Q2: block 模式下文字超出如何显示？

**A**: 组件会自动处理：
- 文字超出显示省略号 `...`
- 悬停时通过 `title` 属性显示完整内容
- 图标不会缩，确保视觉完整性

### Q3: 如何获取选中项的完整对象？

**A**: 有两种方式：
```javascript
// 1. 通过 change 事件
@change="({ item }) => console.log(item)"

// 2. 通过实例方法
const item = this.$refs.segmenter.getActiveItem()
```

### Q4: 支持键盘操作吗？

**A**: 当前版本主要面向鼠标操作，后续版本会考虑添加键盘导航支持。

### Q5: 与 Element UI 的兼容性？

**A**: 组件使用 Element UI 的图标库，需要确保安装了 Element UI：

```bash
npm install element-ui@2.15.14
```

然后在 `main.js` 中引入：

```javascript
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'

Vue.use(ElementUI)
```

### Q6: 浏览器兼容性？

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 49+ |
| Firefox | 45+ |
| Safari | 10+ |
| Edge | 79+ |
| IE | 11+（需要 polyfill） |

---

## 📋 更新日志

### v2.0.0 (2024-03)
- ✨ 简化组件，移除多选模式和取消选中功能
- ✨ block 模式下自动等分宽度
- ✨ 内容超出自动省略，悬停显示完整内容
- ✨ 优化滑块动画效果
- 🔧 只保留一个 change 事件

### v1.0.0 (2024-01)
- 🎉 初始版本发布
- ✨ 基础单选功能
- ✨ 三种尺寸支持
- ✨ 水平/垂直方向控制

---

## 📄 许可证

[MIT](LICENSE) © 2024

---

<div align="center">
  <sub>Built with ❤️ for Vue 2.6 + Element UI</sub>
</div>