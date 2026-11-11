# UniversalUpload 通用上传组件

基于 Element UI `el-upload` 封装的通用文件上传组件，支持图片、视频、音频、压缩包、文档等多种文件类型上传，内置文件类型识别、SVG 图标标识、自动上传、图片缩略图预览等功能。

---

## 引入方式

```javascript
import { UniversalUpload } from "@/components";

export default {
	components: { UniversalUpload },
};
```

---

## 基本用法

```vue
<universal-upload v-model="fileUrl" />
```

---

## Props 属性

| 属性              | 类型               | 默认值                         | 说明                                                                                   |
| ----------------- | ------------------ | ------------------------------ | -------------------------------------------------------------------------------------- |
| `value / v-model` | `String`           | `''`                           | 绑定值，多个文件 URL 以逗号分隔                                                        |
| `accept`          | `String`           | `''`                           | 允许的文件类型，为空则不限制。支持扩展名（如 `.jpg,.png`）和 MIME 类型（如 `image/*`） |
| `fileSize`        | `Number`           | `2`                            | 单个文件大小限制，单位 MB                                                              |
| `limit`           | `Number`           | `5`                            | 最大上传文件数量                                                                       |
| `disabled`        | `Boolean`          | `false`                        | 是否禁用上传（隐藏上传按钮和删除操作，但保留预览功能）                                 |
| `tip`             | `String / Boolean` | `''`                           | 提示文字。空字符串=自动生成，字符串=自定义文案，`false`=关闭提示                       |
| `drag`            | `Boolean`          | `false`                        | 是否启用拖拽上传模式                                                                   |
| `buttonText`      | `String`           | `'点击上传'`                   | 上传按钮文字，设为空字符串则只显示图标                                                 |
| `dragText`        | `String`           | `'将文件拖到此处，或点击上传'` | 拖拽区域提示文字（拖拽模式）                                                           |
| `listType`        | `String`           | `'card'`                       | 文件列表展示模式：`card` = 横向卡片排列，`text` = 竖向文字列表                         |
| `itemWidth`       | `Number`           | `140`                          | 文件卡片宽度，单位 px（仅 `card` 模式生效）                                            |
| `itemHeight`      | `Number`           | `100`                          | 图片/图标区域高度，单位 px（仅 `card` 模式生效）                                       |
| `imageMaxWidth`   | `Number`           | `0`                            | 图片最大宽度限制（px），0 表示不限制                                                   |
| `imageMaxHeight`  | `Number`           | `0`                            | 图片最大高度限制（px），0 表示不限制                                                   |

---

## Slots 插槽

| 插槽名    | 说明                                              |
| --------- | ------------------------------------------------- |
| `trigger` | 自定义上传触发器区域，替换默认的上传按钮/拖拽区域 |

---

## Events 事件

| 事件名   | 参数              | 说明                                                        |
| -------- | ----------------- | ----------------------------------------------------------- |
| `input`  | `urls: String`    | v-model 更新时触发，返回逗号分隔的 URL 字符串               |
| `change` | `fileList: Array` | 文件列表变化时触发，每项包含 `{ uid, name, url, fileType }` |
| `error`  | `{ err, file }`   | 上传失败时触发                                              |

---

## Methods 方法

通过 `ref` 调用：

| 方法名         | 说明               |
| -------------- | ------------------ |
| `clearFiles()` | 清空所有已上传文件 |

```vue
<universal-upload ref="upload" v-model="fileUrl" />

<!-- 清空文件 -->
<el-button @click="$refs.upload.clearFiles()">清空</el-button>
```

---

## 使用示例

### 1. 上传单张图片（限制 2MB、宽高限制）

```vue
<universal-upload
	v-model="imageUrl"
	accept=".jpg,.jpeg,.png"
	:limit="1"
	:file-size="2"
	:image-max-width="1920"
	:image-max-height="1080"
/>
<!-- 自动提示：仅支持上传1个2MB以内的jpg/jpeg/png文件 -->
```

### 2. 上传多个文件（自定义提示）

```vue
<universal-upload
	v-model="fileUrls"
	:limit="10"
	:file-size="50"
	tip="请上传项目相关文档，支持所有常见格式"
/>
```

### 3. 关闭提示文案

```vue
<universal-upload v-model="fileUrl" :tip="false" />
```

### 4. 自定义按钮文字

```vue
<universal-upload v-model="fileUrl" button-text="选择文件" />
```

### 5. 自定义触发器（纯图标、按钮等）

```vue
<!-- 自定义为纯图标按钮 -->
<universal-upload v-model="imageUrl" accept="image/*" :limit="1">
    <template #trigger>
        <div class="custom-trigger">
            <i class="el-icon-plus" />
        </div>
    </template>
</universal-upload>

<!-- 自定义为 Element 按钮 -->
<universal-upload v-model="fileUrl">
    <template #trigger>
        <el-button type="primary" icon="el-icon-upload">上传附件</el-button>
    </template>
</universal-upload>
```

### 6. 拖拽上传

```vue
<universal-upload v-model="fileUrl" drag drag-text="拖拽文件到此区域上传" />
```

### 7. 自定义卡片尺寸（大图预览）

```vue
<universal-upload
	v-model="imageUrl"
	accept="image/*"
	:item-width="200"
	:item-height="150"
/>
```

### 8. 竖向文字列表模式

```vue
<universal-upload v-model="fileUrls" list-type="text" :limit="10" />
```

### 9. 横向卡片模式（默认）

```vue
<universal-upload v-model="fileUrls" list-type="card" :limit="5" />
```

### 10. 仅上传视频

```vue
<universal-upload
	v-model="videoUrl"
	accept=".mp4,.avi,.mov"
	:limit="3"
	:file-size="100"
/>
```

### 11. 禁用状态（仅展示，支持预览，不可删除）

```vue
<universal-upload v-model="existingUrls" disabled />
```

### 12. 监听文件变化

```vue
<universal-upload v-model="fileUrl" @change="handleFileChange" />

<script>
export default {
	methods: {
		handleFileChange(fileList) {
			console.log("当前文件列表:", fileList);
			// [{ uid, name, url, fileType }]
		},
	},
};
</script>
```

### 13. 图片宽高校验

```vue
<!-- 限制图片不超过 800x600 -->
<universal-upload
	v-model="imageUrl"
	accept=".jpg,.png"
	:image-max-width="800"
	:image-max-height="600"
/>
<!-- 超出限制时提示：图片宽度不能超过 800px，当前宽度 1200px -->
```

---

## 两种列表模式对比

| 特性       | `card`（卡片模式）            | `text`（文字列表模式） |
| ---------- | ----------------------------- | ---------------------- |
| 排列方向   | 横向 flex 排列，自动换行      | 竖向列表排列           |
| 图片展示   | 缩略图占满卡片                | 36x36 小缩略图         |
| 非图片展示 | 大图标居中                    | 小图标 + 文件名一行    |
| 适用场景   | 图片为主、少量文件            | 文档为主、多文件列表   |
| 操作按钮   | hover 时全卡片遮罩 + 居中按钮 | hover 时右侧显示图标   |

---

## 支持的文件类型与图标

| 类型   | 扩展名                              | 图标                 |
| ------ | ----------------------------------- | -------------------- |
| 图片   | jpg, jpeg, png, gif, bmp, webp, svg | 直接显示缩略图       |
| 视频   | mp4, avi, mov, wmv, flv, mkv        | `vscode-video`       |
| 音频   | mp3, wav, flac, aac, ogg, wma       | `vscode-audio`       |
| 压缩包 | zip, rar, 7z, tar, gz               | `SolarArchiveLinear` |
| Word   | doc, docx                           | `vscode-word`        |
| Excel  | xls, xlsx                           | `vscode-excel`       |
| PPT    | ppt, pptx                           | `vscode-ppt`         |
| PDF    | pdf                                 | `vscode-pdf`         |
| 其他   | 其他格式                            | `vscode-text`        |

---

## 预览行为

| 文件类型         | 预览方式                                                                              |
| ---------------- | ------------------------------------------------------------------------------------- |
| 图片             | `card` 模式点击缩略图使用 `el-image` 大图预览；点击放大镜使用 `image-viewer` 全屏预览 |
| 视频             | 弹窗内播放（`<video>` 标签）                                                          |
| 音频             | 弹窗内播放（`<audio>` 标签）                                                          |
| 文档/压缩包/其他 | 新窗口打开（可用于下载）                                                              |

---

## 提示文案自动生成规则

当 `tip` 为空字符串（默认）时，组件根据当前配置自动生成提示：

| 配置                                      | 自动生成结果                            |
| ----------------------------------------- | --------------------------------------- |
| `limit=1, fileSize=2, accept=".jpg,.png"` | 仅支持上传 1 个 2MB 以内的 jpg/png 文件 |
| `limit=5, fileSize=20`                    | 最多上传 5 个 20MB 以内的文件           |
| `limit=1, fileSize=10, accept=".mp4"`     | 仅支持上传 1 个 10MB 以内的 mp4 文件    |

---

## 注意事项

1. **上传接口**：默认上传地址为 `/biz/file/upload`，通过 `queryProxyOrigin()` 拼接完整路径
2. **Token**：自动从 Cookie 获取 Token 放入请求头
3. **响应格式**：后端需返回 `{ code: 0|200, data: { fileUrl: '文件URL' } }` 格式
4. **回显**：通过 `v-model` 传入已有的 URL 字符串即可回显文件列表
5. **数量限制**：达到 `limit` 后上传按钮自动隐藏
6. **批量上传**：`limit > 1` 时自动开启多选，每个文件独立进度条
7. **disabled 状态**：隐藏上传入口和删除按钮，但保留预览/查看功能
8. **图片校验**：设置 `imageMaxWidth`/`imageMaxHeight` 后，上传前会异步读取图片实际尺寸进行校验
