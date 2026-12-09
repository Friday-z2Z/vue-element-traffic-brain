<template>
    <div class="trend-detail">
        <!-- 筛选：趋势类型 / 项目区域 / 年度 -->
        <div class="trend-detail__filters">
            <span class="trend-detail__label">趋势类型</span>
            <OverviewSegmenter
                :options="typeOptions"
                :value="type"
                :block="false"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                class="trend-detail__segmenter"
                @change="handleTypeChange"
            />

            <span class="trend-detail__label">项目区域</span>
            <el-select
                :value="region"
                popper-class="screen-select-dropdown"
                class="trend-detail__select"
                @change="$emit('update:region', $event)"
            >
                <el-option
                    v-for="item in regionOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                />
            </el-select>

            <span class="trend-detail__label">年度</span>
            <ScreenDatePicker
                :value="year"
                type="year"
                :clearable="false"
                :editable="false"
                class="trend-detail__select is-year"
                @input="$emit('update:year', $event)"
            />
        </div>

        <!-- 小标题 + 年度汇总 -->
        <div class="trend-detail__section">
            <div class="trend-detail__section-title">
                <i class="trend-detail__diamond" />
                <span>{{ sectionTitle }}</span>
            </div>
            <div class="trend-detail__summary">
                单位：个 · 年度合计计划<b>{{ format(summary.plan) }}</b> · 实际<b>{{ format(summary.actual) }}</b> · 完成率<b>{{ formatRate(summary.rate) }}</b>
            </div>
        </div>

        <!-- 月度明细表 -->
        <div class="trend-detail__table">
            <div class="trend-detail__row trend-detail__row--head">
                <span class="trend-detail__cell trend-detail__cell--name">月份</span>
                <span class="trend-detail__cell">{{ planLabel }}</span>
                <span class="trend-detail__cell">{{ actualLabel }}</span>
                <span class="trend-detail__cell">{{ rateLabel }}</span>
                <span class="trend-detail__cell">完成进度</span>
            </div>

            <div v-for="row in rows" :key="row.month" class="trend-detail__row">
                <span class="trend-detail__cell trend-detail__cell--name">{{ row.month }}</span>
                <span class="trend-detail__cell">{{ format(row.plan) }}</span>
                <span class="trend-detail__cell">{{ format(row.actual) }}</span>
                <span class="trend-detail__cell trend-detail__rate" :class="{ 'is-top': row.rate === maxRate }">
                    {{ formatRate(row.rate) }}
                </span>
                <span class="trend-detail__cell">
                    <span class="trend-detail__bar">
                        <i
                            class="trend-detail__bar-fill"
                            :class="{ 'is-top': row.rate === maxRate }"
                            :style="{ width: barWidth(row) }"
                        />
                    </span>
                </span>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenDatePicker } from '@/views/screen/components'
import OverviewSegmenter from '../../OverviewSegmenter'
import { tabs, monthlyRows, monthlySummary } from '../trend'
import { getCurrentYear } from '@/views/screen/utils/date'

const DEFAULT_YEAR = getCurrentYear()

export default {
    name: 'TrendDetail',
    components: { ScreenDatePicker, OverviewSegmenter },
    props: {
        type: {
            type: String,
            default: 'start'
        },
        region: {
            type: String,
            default: '全市'
        },
        year: {
            type: String,
            default: DEFAULT_YEAR
        },
        trend: {
            type: Object,
            default: null
        },
        regionOptions: {
            type: Array,
            default: () => []
        },
        yearOptions: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            typeOptions: tabs
        }
    },
    computed: {
        rows() {
            return monthlyRows(this.type, this.trend)
        },
        summary() {
            return monthlySummary(this.type, this.trend)
        },
        // 完成率最高的月份：进度条与数值高亮为绿色
        maxRate() {
            const rates = this.rows.map(row => row.rate).filter(rate => rate !== null)
            return rates.length ? Math.max(...rates) : null
        },
        word() {
            return this.type === 'done' ? '完工' : '开工'
        },
        sectionTitle() {
            return `月度${this.word}明细`
        },
        planLabel() {
            return `计划${this.word}（个）`
        },
        actualLabel() {
            return `实际${this.word}（个）`
        },
        rateLabel() {
            return `${this.word}完成率`
        }
    },
    methods: {
        // 趋势类型分段器切换：透传选中值给父级
        handleTypeChange(payload) {
            this.$emit('update:type', payload.value)
        },
        format(value) {
            return value === null || value === undefined ? '—' : Number(value).toLocaleString('en-US')
        },
        formatRate(value) {
            return value === null || value === undefined ? '—' : `${value}%`
        },
        // 进度条按当前最高完成率归一，最高月份占满整条
        barWidth(row) {
            return this.maxRate && row.rate !== null ? `${Math.round((row.rate / this.maxRate) * 100)}%` : '0%'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
