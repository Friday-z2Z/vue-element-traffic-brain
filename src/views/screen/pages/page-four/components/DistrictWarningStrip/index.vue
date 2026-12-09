<template>
    <div class="district-strip">
        <span class="district-strip__label">区县预警数<em>条</em></span>
        <div
            v-for="item in rows"
            :key="item.name"
            :class="['district-strip__item', { 'is-active': active === item.name }]"
            :title="`${item.name} · 预警 ${item.warnings} 条 · 涉及企业 ${item.enterprises} 家`"
            @click="toggle(item.name)"
        >
            <span class="district-strip__name">{{ item.name }}</span>
            <span class="district-strip__track">
                <i class="district-strip__fill" :style="{ width: barWidth(item.warnings) }" />
            </span>
            <strong class="district-strip__value">{{ item.warnings }}</strong>
        </div>
    </div>
</template>

<script>
import { districtWarningRank } from './data'

export default {
    name: 'DistrictWarningStrip',
    props: {
        // 当前选中的区县（已去后缀），空串表示全市
        active: {
            type: String,
            default: ''
        },
        // 接口的区县口径 [{ name, warnings, enterprises }]：null 时用演示数据
        apiRows: {
            type: Array,
            default: null
        }
    },
    computed: {
        rows() {
            if (this.apiRows === null) return districtWarningRank
            return [...this.apiRows].sort((a, b) => b.warnings - a.warnings)
        },
        maxValue() {
            return this.rows.reduce((max, item) => Math.max(max, item.warnings), 0) || 1
        }
    },
    methods: {
        barWidth(value) {
            return `${Math.max(14, Math.round((value / this.maxValue) * 100))}%`
        },
        toggle(name) {
            this.$emit('select', this.active === name ? '' : name)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
