<template>
    <div
        :class="[
            'universal-upload',
            'universal-upload--' + listType,
            {
                'universal-upload--mini': size === 'mini',
                'universal-upload--inline': isInlineTrigger,
            },
        ]"
    >
        <!-- 文件列表 -->
        <transition-group
            v-if="fileList.length"
            name="file-list"
            tag="div"
            class="file-list"
        >
            <!-- 卡片模式 -->
            <template v-if="listType === 'card'">
                <div
                    v-for="file in fileList"
                    :key="file.uid"
                    :class="[
                        'file-item',
                        { 'file-item--invalid': file.invalidImage },
                    ]"
                    :style="
                        size === 'mini'
                            ? { width: '60px', height: '60px' }
                            : { width: itemWidth + 'px' }
                    "
                >
                    <!-- 无效图片地址：显示占位符 -->
                    <div
                        v-if="file.invalidImage"
                        class="file-thumb file-thumb--invalid"
                        :style="{ height: itemHeight + 'px' }"
                    >
                        <span>-</span>
                    </div>
                    <!-- 图片类型：直接显示缩略图 -->
                    <div
                        v-else-if="file.fileCategory === 'image'"
                        class="file-thumb"
                        :style="{ height: itemHeight + 'px' }"
                    >
                        <el-image
                            :src="file.url"
                            fit="cover"
                            :preview-src-list="imagePreviewList"
                        >
                            <div slot="error" class="file-thumb__fallback">
                                <img
                                    :src="file.url"
                                    class="native-img-fallback"
                                >
                            </div>
                            <div
                                slot="placeholder"
                                class="file-thumb__fallback"
                            >
                                <i class="el-icon-loading" />
                            </div>
                        </el-image>
                    </div>
                    <!-- 视频类型：内联播放 -->
                    <div
                        v-else-if="file.fileCategory === 'video'"
                        class="file-media"
                        :style="{ height: itemHeight + 'px' }"
                    >
                        <video
                            :src="file.url"
                            :controls="false"
                            preload="metadata"
                            class="media-inline"
                        />
                    </div>
                    <!-- 音频类型：内联播放 -->
                    <div
                        v-else-if="file.fileCategory === 'audio'"
                        class="file-media file-media--audio"
                        :style="{ height: itemHeight + 'px' }"
                    >
                        <svg-icon
                            icon-class="vscode-audio"
                            class="audio-icon"
                        />
                        <audio
                            :src="file.url"
                            :controls="false"
                            preload="metadata"
                            class="audio-inline"
                        />
                    </div>
                    <!-- 其他类型：显示 svg-icon -->
                    <div
                        v-else
                        class="file-icon"
                        :style="{ height: itemHeight + 'px' }"
                    >
                        <svg-icon :icon-class="getFileIcon(file)" />
                    </div>
                    <!-- 文件名（mini 模式下不展示） -->
                    <div v-if="size !== 'mini'" class="file-info">
                        <span class="file-name" :title="file.name">{{
                            file.name
                        }}</span>
                    </div>
                    <!-- 进度条（上传中显示） -->
                    <el-progress
                        v-if="file.status === 'uploading'"
                        :percentage="file.percentage"
                        :stroke-width="3"
                        :show-text="false"
                        class="file-progress"
                    />
                    <!-- 操作按钮 -->
                    <div v-if="file.status === 'success'" class="file-actions">
                        <span class="action-btn" @click="handlePreview(file)">
                            <svg-icon icon-class="SolarMagniferLinear" />
                        </span>
                        <span
                            v-if="!disabled"
                            class="action-btn action-btn--danger"
                            @click="handleRemove(file)"
                        >
                            <svg-icon icon-class="solar-delete" />
                        </span>
                    </div>
                </div>
            </template>

            <!-- 文字列表模式 -->
            <template v-else>
                <div
                    v-for="file in fileList"
                    :key="file.uid"
                    :class="[
                        'file-text-item',
                        { 'file-text-item--invalid': file.invalidImage },
                    ]"
                >
                    <span
                        v-if="file.invalidImage"
                        class="file-text-item__invalid"
                    >-</span>
                    <div v-else class="file-text-item__icon">
                        <el-image
                            v-if="file.fileCategory === 'image'"
                            :src="file.url"
                            fit="cover"
                            class="file-text-item__thumb"
                            :preview-src-list="imagePreviewList"
                        >
                            <div
                                slot="error"
                                class="file-text-item__thumb-fallback"
                            >
                                <img
                                    :src="file.url"
                                    class="native-img-fallback"
                                    @error="
                                        $event.target.style.display = 'none'
                                    "
                                >
                            </div>
                        </el-image>
                        <svg-icon v-else :icon-class="getFileIcon(file)" />
                    </div>
                    <div class="file-text-item__name" :title="file.name">
                        {{ file.name }}
                    </div>
                    <!-- 音频内联播放 -->
                    <audio
                        v-if="
                            file.fileCategory === 'audio' &&
                                file.status === 'success'
                        "
                        :src="file.url"
                        :controls="false"
                        preload="metadata"
                        class="file-text-item__audio"
                    />
                    <!-- 进度条 -->
                    <el-progress
                        v-if="file.status === 'uploading'"
                        :percentage="file.percentage"
                        :stroke-width="4"
                        :show-text="false"
                        class="file-text-item__progress"
                    />
                    <!-- 操作 -->
                    <div
                        v-if="file.status === 'success'"
                        class="file-text-item__actions"
                    >
                        <span class="action-link" @click="handlePreview(file)">
                            <svg-icon icon-class="SolarMagniferLinear" />
                        </span>
                        <span
                            v-if="!disabled"
                            class="action-link action-link--danger"
                            @click="handleRemove(file)"
                        >
                            <svg-icon icon-class="solar-delete" />
                        </span>
                    </div>
                </div>
            </template>
        </transition-group>

        <!-- 上传区域 -->
        <el-upload
            ref="upload"
            :class="[
                'upload-trigger',
                { 'is-hide': disabled || fileList.length >= limit },
            ]"
            :action="uploadAction"
            :headers="uploadHeaders"
            :accept="accept || undefined"
            :multiple="limit > 1"
            :show-file-list="false"
            :auto-upload="true"
            :disabled="disabled"
            :drag="drag"
            :before-upload="beforeUpload"
            :on-progress="handleProgress"
            :on-success="handleSuccess"
            :on-error="handleError"
        >
            <!-- 自定义触发器插槽 -->
            <slot name="trigger">
                <template v-if="drag">
                    <i class="el-icon-upload" />
                    <div class="el-upload__text">{{ dragText }}</div>
                </template>
                <div v-else class="upload-btn">
                    <svg-icon icon-class="solar-add" class="upload-btn__icon" />
                    <span v-if="buttonText" class="upload-btn__text">{{
                        buttonText
                    }}</span>
                </div>
            </slot>
        </el-upload>

        <!-- 提示文字 -->
        <div v-if="displayTip" class="upload-tip">{{ displayTip }}</div>

        <!-- 图片预览（通过 magnifier 按钮触发，支持 initial-index） -->
        <image-viewer
            v-if="imageViewerVisible"
            style="z-index: 9999"
            :url-list="previewImageList"
            :initial-index="previewIndex"
            :on-close="closeImageViewer"
        />
    </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import { queryProxyOrigin, getFileExtension } from '@/utils'
import imageViewer from 'element-ui/packages/image/src/image-viewer'

// 文件类型分类配置（去除 icon / color，改用 svg-icon）
const FILE_TYPE_CONFIG = {
    image: {
        name: '图片',
        extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']
    },
    video: {
        name: '视频',
        extensions: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv']
    },
    audio: {
        name: '音频',
        extensions: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a']
    },
    archive: {
        name: '压缩包',
        extensions: ['zip', 'rar', '7z', 'tar', 'gz']
    },
    document: {
        name: '文档',
        extensions: ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf', 'txt']
    },
    other: {
        name: '文件',
        extensions: []
    }
}

// 上传地址
const uploadAction = queryProxyOrigin() + '/biz/file/upload'

let uidSeed = 1

export default {
    name: 'UniversalUpload',
    components: { imageViewer },
    props: {
        // v-model 绑定值，逗号分隔的URL字符串
        value: { type: String, default: '' },
        // 允许的文件类型，为空则支持所有类型
        accept: { type: String, default: '' },
        // 单文件大小限制(MB)
        fileSize: { type: Number, default: 2 },
        // 最大上传数量
        limit: { type: Number, default: 5 },
        // 是否禁用
        disabled: { type: Boolean, default: false },
        // 提示文字：空字符串=自动生成，字符串=自定义，false=关闭
        tip: { type: [String, Boolean], default: '' },
        // 是否启用拖拽上传
        drag: { type: Boolean, default: false },
        // 上传按钮文字
        buttonText: { type: String, default: '点击上传' },
        // 拖拽区域提示文字
        dragText: { type: String, default: '将文件拖到此处，或点击上传' },
        // 图片最大宽度限制(px)，0表示不限制
        imageMaxWidth: { type: Number, default: 0 },
        // 图片最大高度限制(px)，0表示不限制
        imageMaxHeight: { type: Number, default: 0 },
        // 文件列表展示模式：card=横向卡片，text=竖向文字列表
        listType: { type: String, default: 'card' },
        // 文件卡片宽度(px)
        itemWidth: { type: Number, default: 140 },
        // 图片/图标区域高度(px)
        itemHeight: { type: Number, default: 100 },
        // 尺寸：mini=迷你模式（不展示文件名，固定60px宽高）
        size: { type: String, default: '' },
        // 上传入口与已上传文件横向同行排列（仅 card 模式且非拖拽时生效）
        inline: { type: Boolean, default: false },
        // 是否强制图片模式：开启后所有文件按图片渲染，el-image 失败时用原生 img 兜底
        imageMode: { type: Boolean, default: false }
    },
    data() {
        return {
            uploadAction,
            uploadHeaders: { token: getToken() },
            fileList: [],
            // 图片预览（magnifier 按钮触发）
            imageViewerVisible: false,
            previewImageList: [],
            previewIndex: 0
        }
    },
    computed: {
        // 上传入口是否与文件列表同行排列（仅 card 模式且非拖拽时生效）
        isInlineTrigger() {
            return this.inline && this.listType === 'card' && !this.drag
        },
        // 所有图片类型文件的 URL 数组，供 el-image 的 preview-src-list 使用
        imagePreviewList() {
            return this.fileList
                .filter(
                    (f) =>
                        (this.imageMode || f.fileCategory === 'image') &&
						f.url &&
						this.isValidHttpUrl(f.url)
                )
                .map((f) => f.url)
        },
        // 提示文字计算属性
        displayTip() {
            if (this.tip === false) return ''
            if (this.tip) return this.tip
            // 自动生成
            const parts = []
            if (this.limit === 1) {
                parts.push('仅支持上传1个')
            } else {
                parts.push(`最多上传${this.limit}个`)
            }
            if (this.fileSize) {
                parts.push(`${this.fileSize}MB以内的`)
            }
            if (this.accept) {
                const exts = this.accept
                    .split(',')
                    .map((t) => t.trim().replace(/^\./, ''))
                    .filter((t) => !t.includes('/'))
                    .join('/')
                if (exts) {
                    parts.push(`${exts}`)
                }
            }
            parts.push('文件')
            return parts.join('')
        }
    },
    watch: {
        value: {
            handler(val) {
                // 通过值比较避免内部触发导致的循环更新
                if (val === this.getCurrentEmitValue()) return
                this.syncFileList(val)
            },
            immediate: true
        }
    },
    methods: {
        /* ========== 文件类型相关 ========== */

        // 根据文件名获取文件类型分类
        getFileType(filename) {
            const ext = getFileExtension(filename)
            return this.getFileTypeByExt(ext)
        },

        // 根据扩展名获取文件类型分类
        getFileTypeByExt(ext) {
            const type = Object.keys(FILE_TYPE_CONFIG).find((t) => {
                if (t === 'other') return false
                return FILE_TYPE_CONFIG[t].extensions.includes(ext)
            })
            return type || 'other'
        },

        // 获取文件类型名称
        getFileTypeName(type) {
            return (FILE_TYPE_CONFIG[type] || FILE_TYPE_CONFIG.other).name
        },

        // 根据文件扩展名和类别返回 svg-icon 名称
        getFileIcon(file) {
            const ext = getFileExtension(file.name)
            // 文档细分
            if (['doc', 'docx'].includes(ext)) return 'vscode-word'
            if (['xls', 'xlsx'].includes(ext)) return 'vscode-excel'
            if (['ppt', 'pptx'].includes(ext)) return 'vscode-ppt'
            if (ext === 'pdf') return 'vscode-pdf'
            // 按类别
            const category = file.fileCategory
            if (category === 'video') return 'vscode-video'
            if (category === 'audio') return 'vscode-audio'
            if (category === 'archive') return 'octicon-zip'
            return 'vscode-text'
        },

        /* ========== 文件列表管理 ========== */

        // 获取当前应 emit 的 URL 字符串
        getCurrentEmitValue() {
            return this.fileList
                .filter((f) => f.status === 'success' && f.url)
                .map((f) => f.url)
                .join(',')
        },

        // 从 URL 字符串同步文件列表（支持回显）
        syncFileList(val) {
            const safeVal = val == null ? '' : String(val)
            if (!safeVal || !safeVal.trim()) {
                this.fileList = []
                return
            }
            const urls = safeVal.split(',').filter((url) => url.trim())
            // 已经同步过则跳过
            const currentUrls = this.fileList
                .filter((f) => f.status === 'success')
                .map((f) => f.url)
            if (JSON.stringify(urls) === JSON.stringify(currentUrls)) return

            this.fileList = urls.map((url) => {
                const name = this.getFileNameFromUrl(url)
                const fileCategory = this.imageMode
                    ? 'image'
                    : this.getFileType(name)
                return {
                    uid: uidSeed++,
                    name,
                    url,
                    status: 'success',
                    percentage: 100,
                    fileCategory,
                    // 图片渲染场景下，非 http(s) 开头的地址视为无效，显示占位符
                    invalidImage:
						fileCategory === 'image' && !this.isValidHttpUrl(url),
                    fileTypeLabel: this.getFileTypeName(fileCategory),
                    raw: null
                }
            })
        },

        // 从 URL 中提取文件名
        getFileNameFromUrl(url) {
            if (!url) return ''
            // 去除查询参数和哈希
            const cleanUrl = url.split('?')[0].split('#')[0]
            // 提取文件名
            const parts = cleanUrl.split('/')
            const filename = parts[parts.length - 1]
            return decodeURIComponent(filename)
        },

        // 是否为 http(s) 开头的有效地址
        isValidHttpUrl(url) {
            return /^https?:\/\//i.test(url)
        },

        // 触发 input 和 change 事件
        emitChange() {
            const successFiles = this.fileList.filter(
                (f) => f.status === 'success' && f.url
            )
            const urls = successFiles.map((f) => f.url).join(',')
            const fileList = successFiles.map((f) => ({
                id: f.id,
                uid: f.uid,
                name: f.name,
                url: f.url,
                fileType: f.fileCategory
            }))
            this.$emit('input', urls)
            this.$emit('change', fileList)
        },

        // 删除文件
        handleRemove(file) {
            const index = this.fileList.findIndex((f) => f.uid === file.uid)
            if (index !== -1) {
                this.fileList.splice(index, 1)
            }
            this.emitChange()
        },

        // 清空文件列表（供父组件通过 ref 调用）
        clearFiles() {
            this.fileList = []
            this.emitChange()
            this.$nextTick(() => {
                if (this.$refs.upload) {
                    this.$refs.upload.clearFiles()
                }
            })
        },

        /* ========== 上传处理 ========== */

        // 上传前校验
        beforeUpload(file) {
            // 1. 数量校验
            if (this.fileList.length >= this.limit) {
                this.$message.warning(`最多上传 ${this.limit} 个文件`)
                return false
            }

            // 2. 类型校验（如果设置了 accept）
            if (!this.validateFileType(file)) {
                const acceptTip = this.accept || '所有'
                this.$message.warning(
                    `不支持的文件格式，请上传 ${acceptTip} 格式的文件`
                )
                return false
            }

            // 3. 大小校验
            if (file.size / 1024 / 1024 > this.fileSize) {
                this.$message.warning(`文件大小不能超过 ${this.fileSize}MB`)
                return false
            }

            // 4. 图片宽高校验（如果设置了限制）
            const fileCategory = this.imageMode
                ? 'image'
                : this.getFileType(file.name)
            if (
                fileCategory === 'image' &&
				(this.imageMaxWidth || this.imageMaxHeight)
            ) {
                return this.validateImageDimension(file).then((valid) => {
                    if (!valid) return false
                    this.addFileToList(file, fileCategory)
                    return true
                })
            }

            // 5. 添加到文件列表（上传中状态），确保独立进度
            this.addFileToList(file, fileCategory)
            return true
        },

        // 将文件添加到列表
        addFileToList(file, fileCategory) {
            const fileTypeLabel = this.getFileTypeName(fileCategory)
            const fileItem = {
                uid: file.uid,
                name: file.name,
                url: '',
                status: 'uploading',
                percentage: 0,
                fileCategory,
                fileTypeLabel,
                raw: file
            }

            // 图片类型：创建本地 blob URL 用于即时预览
            if (fileCategory === 'image') {
                fileItem.url = URL.createObjectURL(file)
            }

            this.fileList.push(fileItem)
        },

        // 校验图片宽高尺寸
        validateImageDimension(file) {
            return new Promise((resolve) => {
                const img = new Image()
                const url = URL.createObjectURL(file)
                img.onload = () => {
                    URL.revokeObjectURL(url)
                    let valid = true
                    if (this.imageMaxWidth && img.width > this.imageMaxWidth) {
                        this.$message.warning(
                            `图片宽度不能超过 ${this.imageMaxWidth}px，当前宽度 ${img.width}px`
                        )
                        valid = false
                    }
                    if (
                        valid &&
						this.imageMaxHeight &&
						img.height > this.imageMaxHeight
                    ) {
                        this.$message.warning(
                            `图片高度不能超过 ${this.imageMaxHeight}px，当前高度 ${img.height}px`
                        )
                        valid = false
                    }
                    resolve(valid)
                }
                img.onerror = () => {
                    URL.revokeObjectURL(url)
                    resolve(true) // 无法读取则跳过校验
                }
                img.src = url
            })
        },

        // 校验文件类型是否合法
        validateFileType(file) {
            if (!this.accept) return true

            const ext = '.' + getFileExtension(file.name)
            const acceptedTypes = this.accept
                .split(',')
                .map((t) => t.trim().toLowerCase())

            return acceptedTypes.some((accept) => {
                // 扩展名匹配（如 .jpg）
                if (accept.startsWith('.')) {
                    return ext === accept
                }
                // MIME 类型通配匹配（如 image/*）
                if (accept.includes('*')) {
                    const [type, subtype] = accept.split('/')
                    const [fileTypeMain, fileTypeSub] = (file.type || '').split(
                        '/'
                    )
                    return (
                        type === fileTypeMain &&
						(subtype === '*' || subtype === fileTypeSub)
                    )
                }
                // 精确 MIME 匹配
                return accept === file.type
            })
        },

        // 上传进度 —— 通过 uid 精确匹配，使用 $set 保证响应式
        handleProgress(event, file) {
            const fileItem = this.fileList.find((f) => f.uid === file.uid)
            if (fileItem) {
                this.$set(
                    fileItem,
                    'percentage',
                    Math.floor(event.percent) || 0
                )
            }
        },

        // 上传成功
        handleSuccess(response, file) {
            const { code, msg = '' } = response
            if (code === 0 || code === 200) {
                const data = response.data
                const fileItem = this.fileList.find((f) => f.uid === file.uid)
                if (fileItem) {
                    fileItem.id = (data && data.id) || ''
                    fileItem.url = (data && data.fileUrl) || ''
                    fileItem.name = (data && data.fileName) || fileItem.name
                    this.$set(fileItem, 'status', 'success')
                    this.$set(fileItem, 'percentage', 100)
                }
                this.emitChange()
            } else {
                // 上传失败，从列表中移除
                const index = this.fileList.findIndex(
                    (f) => f.uid === file.uid
                )
                if (index !== -1) {
                    this.fileList.splice(index, 1)
                }
                this.$message.error(msg || '上传失败')
            }

            // 仅当没有正在上传的文件时才清除 el-upload 内部列表，避免批量上传时进度混乱
            const hasUploading = this.fileList.some(
                (f) => f.status === 'uploading'
            )
            if (!hasUploading) {
                this.$nextTick(() => {
                    if (this.$refs.upload) {
                        this.$refs.upload.clearFiles()
                    }
                })
            }
        },

        // 上传失败
        handleError(err, file) {
            // 从列表中移除上传失败的文件
            const index = this.fileList.findIndex((f) => f.uid === file.uid)
            if (index !== -1) {
                this.fileList.splice(index, 1)
            }
            this.$message.error('上传失败，请重新上传')
            this.$emit('error', { err, file })
        },

        /* ========== 预览处理 ========== */

        // 预览/下载文件
        handlePreview(file) {
            if (this.imageMode || file.fileCategory === 'image') {
                // 图片预览 —— 使用 imageViewer 支持 initial-index
                this.previewImageList = this.fileList
                    .filter(
                        (f) =>
                            (this.imageMode || f.fileCategory === 'image') &&
							f.url &&
							this.isValidHttpUrl(f.url)
                    )
                    .map((f) => f.url)
                this.previewIndex = this.previewImageList.indexOf(file.url)
                if (this.previewIndex === -1) this.previewIndex = 0
                this.imageViewerVisible = true
            } else if (
                file.fileCategory === 'video' ||
				file.fileCategory === 'audio'
            ) {
                // 视频/音频已内联播放，点击预览按钮在新窗口打开
                window.open(file.url, '_blank')
            } else {
                // 文档/压缩包等在新窗口打开/下载
                window.open(file.url, '_blank')
            }
        },

        // 关闭图片预览
        closeImageViewer() {
            this.imageViewerVisible = false
        }
    }
}
</script>

<style lang="scss" scoped>
.universal-upload {
	.file-list {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-bottom: 12px;
	}

	.file-item {
		border: 1px solid var(--el-border-color-lighter);
		border-radius: 8px;
		padding: 8px;
		position: relative;
		transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
		background-color: var(--el-bg-color-overlay);
		cursor: default;

		&:hover {
			border-color: $--color-primary;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

			.file-actions {
				opacity: 1;
			}
		}
	}

	.native-img-fallback {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.file-thumb {
		width: 100%;
		border-radius: 6px;
		overflow: hidden;
		background: var(--el-fill-color-light);

		::v-deep .el-image {
			width: 100%;
			height: 100%;
			display: block;

			.el-image__error,
			.el-image__placeholder,
			.el-image__inner {
				width: 100%;
				height: 100%;
			}

			.file-thumb__fallback {
				width: 100%;
				height: 100%;
				display: flex;
				align-items: center;
				justify-content: center;
				background: linear-gradient(
					135deg,
					var(--el-fill-color-light) 0%,
					var(--el-fill-color) 100%
				);

				.svg-icon {
					font-size: 36px;
					color: var(--el-text-color-placeholder);
				}

				.el-icon-loading {
					font-size: 24px;
					color: var(--el-text-color-placeholder);
					animation: rotating 2s linear infinite;
				}
			}
		}
	}

	// 无效图片地址占位
	.file-thumb--invalid {
		display: flex;
		align-items: center;
		justify-content: center;
		background: transparent;

		span {
			font-size: 18px;
		}
	}

	// 无效图片地址：去除卡片容器与悬浮效果，仅显示 "-"
	.file-item--invalid {
		border: none;
		background: transparent;
		padding: 0;

		&.file-item:hover {
			border-color: transparent;
			box-shadow: none;
		}

		.file-info,
		.file-actions {
			display: none;
		}
	}

	.file-icon {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(
			135deg,
			var(--el-fill-color-light) 0%,
			var(--el-fill-color) 100%
		);
		border-radius: 6px;

		.svg-icon {
			font-size: 36px;
			color: var(--el-text-color-secondary);
			transition: color 0.3s;
		}

		.el-icon-loading {
			font-size: 24px;
			color: var(--el-text-color-placeholder);
			animation: rotating 2s linear infinite;
		}
	}

	.file-media {
		width: 100%;
		border-radius: 6px;
		overflow: hidden;
		background: #000;
		display: flex;
		align-items: center;
		justify-content: center;

		.media-inline {
			width: 100%;
			height: 100%;
			object-fit: contain;
			outline: none;
		}

		&--audio {
			background: linear-gradient(
				135deg,
				var(--el-fill-color-light) 0%,
				var(--el-fill-color) 100%
			);
			flex-direction: column;
			gap: 8px;
			padding: 8px;

			.audio-icon {
				font-size: 24px;
				color: var(--el-text-color-secondary);
			}

			.audio-inline {
				width: 100%;
				height: 32px;
				outline: none;
			}
		}
	}

	.file-item:hover .file-icon .svg-icon {
		color: $--color-primary;
	}

	.file-info {
		margin-top: 8px;
		text-align: center;
		padding: 0 2px;

		.file-name {
			display: block;
			font-size: 12px;
			color: var(--el-text-color-regular);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			line-height: 1.4;
		}
	}

	.file-progress {
		margin-top: 6px;
		padding: 0 2px;
	}

	.file-actions {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		border-radius: 8px;
		background: rgba(0, 0, 0, 0.45);
		opacity: 0;
		transition: opacity 0.3s;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;

		.action-btn {
			cursor: pointer;
			width: 28px;
			height: 28px;
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(255, 255, 255, 0.2);
			border-radius: 50%;
			color: #fff;
			transition: all 0.2s;
			backdrop-filter: blur(2px);

			.svg-icon {
				font-size: 12px;
				transition: transform 0.2s;
			}

			&:hover {
				background: rgba(255, 255, 255, 0.35);

				.svg-icon {
					transform: scale(1.2);
				}
			}

			&--danger:hover {
				background: rgba(245, 108, 108, 0.8);
			}
		}
	}

	// 上传按钮样式
	.upload-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border: 1px dashed var(--el-border-color);
		border-radius: 8px;
		padding: 16px 24px;
		cursor: pointer;
		transition: all 0.3s;
		background: var(--el-fill-color-lighter);
		min-width: 100px;

		&:hover {
			border-color: $--color-primary;
			background: var(--el-fill-color);

			.upload-btn__icon {
				color: $--color-primary;
			}

			.upload-btn__text {
				color: $--color-primary;
			}
		}

		&__icon {
			font-size: 24px;
			color: var(--el-text-color-placeholder);
			transition: color 0.3s;
		}

		&__text {
			font-size: 12px;
			color: var(--el-text-color-placeholder);
			transition: color 0.3s;
			margin-top: 4px;
		}
	}

	.upload-tip {
		font-size: 12px;
		color: var(--el-text-color-secondary);
		margin-top: 8px;
		line-height: 1.5;
	}

	// 达到数量限制或禁用时隐藏上传按钮
	.upload-trigger.is-hide {
		display: none;
	}

	// el-upload 默认边框去除
	::v-deep .upload-trigger {
		display: inline-block;

		.el-upload {
			display: inline-block;
		}
	}

	// 拖拽上传区域样式
	::v-deep .el-upload-dragger {
		width: 100%;
		height: 140px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		border-color: var(--el-border-color);
		transition: all 0.3s;

		&:hover {
			border-color: $--color-primary;
			background: var(--el-fill-color-light);
		}

		.el-icon-upload {
			font-size: 40px;
			margin: 0 0 8px;
			line-height: 1;
			color: var(--el-text-color-placeholder);
		}

		.el-upload__text {
			font-size: 13px;
			color: var(--el-text-color-regular);
		}
	}

	// 文件列表过渡动画
	.file-list-enter-active,
	.file-list-leave-active {
		transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
	}

	.file-list-enter,
	.file-list-leave-to {
		opacity: 0;
		transform: scale(0.85);
	}

	.file-list-move {
		transition: transform 0.3s;
	}

	// ============ 文字列表模式样式 ============
	.file-text-item {
		display: flex;
		align-items: center;
		padding: 8px 12px;
		border-radius: 6px;
		transition: background 0.2s;
		cursor: default;

		&:hover {
			background: var(--el-fill-color-light);

			.file-text-item__actions {
				opacity: 1;
			}
		}

		// 无效图片地址行：无悬浮效果、无操作按钮
		&--invalid:hover {
			background: transparent;
		}

		&--invalid .file-text-item__actions {
			display: none;
		}

		& + .file-text-item {
			border-top: 1px solid var(--el-fill-color);
		}

		&__icon {
			flex-shrink: 0;
			width: 36px;
			height: 36px;
			display: flex;
			align-items: center;
			justify-content: center;
			background: var(--el-fill-color);
			border-radius: 4px;
			margin-right: 10px;
			overflow: hidden;

			.svg-icon {
				font-size: 16px;
				color: var(--el-text-color-regular);
			}

			::v-deep .el-image {
				width: 100%;
				height: 100%;
				display: block;

				.el-image__error,
				.el-image__placeholder,
				.el-image__inner {
					width: 100%;
					height: 100%;
				}

				.file-text-item__thumb-fallback {
					width: 100%;
					height: 100%;
					display: flex;
					align-items: center;
					justify-content: center;
					background: var(--el-fill-color);

					.svg-icon {
						font-size: 16px;
						color: var(--el-text-color-placeholder);
					}
				}
			}
		}

		&__thumb {
			width: 100%;
			height: 100%;
			display: block;
			border-radius: 4px;

			::v-deep .el-image__error,
			::v-deep .el-image__placeholder,
			::v-deep .el-image__inner {
				width: 100%;
				height: 100%;
			}
		}

		&__thumb-fallback {
			width: 100%;
			height: 100%;
			display: flex;
			align-items: center;
			justify-content: center;
			background: var(--el-fill-color);

			.svg-icon {
				font-size: 16px;
				color: var(--el-text-color-placeholder);
			}
		}

		&__invalid {
			flex-shrink: 0;
			width: 36px;
			text-align: center;
			font-size: 16px;
			color: var(--el-text-color-placeholder);
		}

		&__name {
			flex: 1;
			font-size: 13px;
			color: var(--el-text-color-primary);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			line-height: 1.4;
		}

		&__audio {
			flex-shrink: 0;
			width: 180px;
			height: 28px;
			margin-left: 12px;
			outline: none;
		}

		&__progress {
			flex: 1;
			margin-left: 12px;
		}

		&__actions {
			flex-shrink: 0;
			display: flex;
			align-items: center;
			gap: 6px;
			margin-left: 12px;
			opacity: 0;
			transition: opacity 0.2s;

			.action-link {
				cursor: pointer;
				width: 24px;
				height: 24px;
				display: flex;
				align-items: center;
				justify-content: center;
				border-radius: 4px;
				color: var(--el-text-color-secondary);
				transition: all 0.2s;

				.svg-icon {
					font-size: 14px;
				}

				&:hover {
					color: $--color-primary;
					background: var(--el-fill-color);
				}

				&--danger:hover {
					color: #f56c6c;
					background: var(--el-fill-color);
				}
			}
		}
	}
}

// text 模式下文件列表为竖向
.universal-upload--text {
	.file-list {
		display: block;
		margin-bottom: 8px;
	}

	.file-list-enter,
	.file-list-leave-to {
		opacity: 0;
		transform: translateX(-10px);
	}
}

// inline 模式：上传入口跟在已上传文件后面横向同行排列
.universal-upload--inline {
	display: flex;
	flex-wrap: wrap;
	align-items: stretch;
	gap: 12px;

	// 文件列表容器不产生盒子，其子项直接参与外层 flex 排列
	.file-list {
		display: contents;
	}

	::v-deep .upload-trigger {
		display: flex;

		.el-upload {
			display: flex;
			width: 100%;
		}
	}

	// 上传按钮撑满与文件卡片同高
	.upload-btn {
		width: 100%;
		height: 100%;
		justify-content: center;
		box-sizing: border-box;
	}

	// 提示文字单独占一行
	.upload-tip {
		flex-basis: 100%;
		margin-top: 0;
	}
}

.universal-upload--mini.universal-upload--inline {
	gap: 8px;
}

// mini 模式样式
.universal-upload--mini {
	.file-list {
		gap: 8px;
	}

	.file-item {
		padding: 0;
		border-radius: 6px;
		overflow: hidden;

		&:hover {
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
		}
	}

	.file-thumb,
	.file-media,
	.file-icon {
		height: 60px !important;
		// border-radius: 0;
	}

	.file-media--audio {
		padding: 4px;

		.audio-icon {
			font-size: 20px;
		}

		.audio-inline {
			height: 20px;
		}
	}

	.file-icon .svg-icon {
		font-size: 28px;
	}

	.file-thumb ::v-deep .el-image .file-thumb__fallback .svg-icon {
		font-size: 28px;
	}

	.file-actions {
		border-radius: 6px;

		.action-btn {
			width: 22px;
			height: 22px;

			.svg-icon {
				font-size: 10px;
			}
		}
	}
}

@keyframes rotating {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
</style>
