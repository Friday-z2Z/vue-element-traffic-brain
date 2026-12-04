<template>
    <div class="page-four-placeholder">
        <div class="page-four-placeholder__title">{{ title }} - {{ controlLabel }}</div>
        <div class="page-four-placeholder__hint">当前分类：{{ industryLabel }} · 内容待补充</div>
    </div>
</template>

<script>
import { industryOptions } from '../../industry'
import { controlTabs } from '../../controlBar'

export default {
    name: 'PageFourTabPlaceholder',
    props: {
        title: {
            type: String,
            default: ''
        },
        industry: {
            type: String,
            default: ''
        },
        control: {
            type: String,
            default: ''
        }
    },
    computed: {
        industryLabel() {
            const current = industryOptions.find(item => item.value === this.industry)
            return current ? current.label : '未选择'
        },
        controlLabel() {
            const current = controlTabs.find(item => item.key === this.control)
            return current ? current.label : '未选择'
        }
    }
}
</script>

<style lang="scss" scoped>
.page-four-placeholder {
    width: 100%;
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.page-four-placeholder__title {
    font-size: 26px;
    font-weight: 600;
    color: $screen-title-color;
    letter-spacing: 2px;
}

.page-four-placeholder__hint {
    margin-top: 12px;
    font-size: 16px;
    color: $screen-text-muted;
}
</style>
