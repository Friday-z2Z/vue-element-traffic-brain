<template>
    <ScreenSegmenter
        :value="displayValue"
        :options="options"
        :block="block"
        :variant="variant"
        :track-bg="trackBg"
        :track-border="trackBorder"
        :track-radius="trackRadius"
        :track-shadow="trackShadow"
        class="overview-segmenter"
        @change="handleChange"
    />
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'

// 默认选项：区域占比的四个筛选胶囊（count 渲染为数字徽标）
// 数据来源：battleData.categoryTotals（由 3 份 Excel「挂图作战」项目表解析生成）
import { categoryTotals } from '../../data/battleData'

const defaultOptions = [
    { label: '全部项目', value: 'all', count: categoryTotals.all },
    { label: '续建', value: 'continued', count: categoryTotals.continued },
    { label: '促开工', value: 'starting', count: categoryTotals.starting },
    { label: '促开工转在建', value: 'toBuilding', count: categoryTotals.toBuilding }
]

export default {
    name: 'OverviewSegmenter',
    components: { ScreenSegmenter },
    props: {
        // 可自定义选项；缺省沿用区域占比默认值
        options: {
            type: Array,
            default: () => defaultOptions
        },
        // 受控值（v-model）；不传则由组件内部管理
        value: {
            type: [String, Number],
            default: undefined
        },
        // 是否撑满父容器宽度（区域占比标题栏为 true）
        block: {
            type: Boolean,
            default: true
        },
        // 外观皮肤：screen（默认，40px 大屏胶囊）/ flat（28px 扁平卡片，区域占比面板插槽同款）
        variant: {
            type: String,
            default: 'screen'
        },
        // -— flat 皮肤轨道样式（与 RegionFilters 一致时传入）——
        trackBg: { type: String, default: '' },
        trackBorder: { type: String, default: '' },
        trackRadius: { type: String, default: '' },
        trackShadow: { type: String, default: '' }
    },
    data() {
        return {
            active: 'all'
        }
    },
    computed: {
        // 受控：传了 value 以 value 为准；否则用组件内部 active
        displayValue() {
            return this.value !== undefined ? this.value : this.active
        }
    },
    methods: {
        handleChange(payload) {
            if (this.value === undefined) this.active = payload.value
            this.$emit('change', payload)
            this.$emit('input', payload.value)
            this.$emit('update:value', payload.value)
        }
    }
}
</script>
