<template>
    <ScreenPanel class="risk-warning" title="预警总览" mode="sub" fill>
        <template #extra>
            <span v-if="overview.period" class="risk-warning__period">{{ overview.period }}</span>
        </template>

        <div class="risk-warning__stats">
            <div class="risk-warning__stat is-blue">
                <div class="risk-warning__stat-head">
                    <span>待核查预警</span>
                    <em>本期共 {{ overview.total }} 条</em>
                </div>
                <div class="risk-warning__stat-value">
                    {{ overview.pending }}<span>条</span>
                </div>
            </div>
            <div class="risk-warning__stat is-orange">
                <div class="risk-warning__stat-head">
                    <span>涉及企业</span>
                    <em>紧急 {{ overview.urgent }} 条</em>
                </div>
                <div class="risk-warning__stat-value">
                    {{ overview.enterprises }}<span>家</span>
                </div>
            </div>
        </div>

        <div class="risk-warning__tabs">
            <button
                v-for="item in types"
                :key="item.key"
                :class="['risk-warning__tab', { 'is-active': item.key === type }]"
                type="button"
                @click="$emit('type-change', item.key)"
            >
                <i class="risk-warning__tab-dot" :style="{ background: item.color }" />{{ item.label }}
            </button>
        </div>

        <div v-if="currentType.filters" class="risk-warning__filters">
            <div class="risk-warning__filters-head">
                <span>{{ currentType.filterLabel }}</span>
                <strong>{{ rows.length }} 条</strong>
            </div>
            <div class="risk-warning__filters-body">
                <button
                    v-for="item in currentType.filters"
                    :key="item.key"
                    :class="['risk-warning__filter', { 'is-active': (biz || 'all') === item.key }]"
                    type="button"
                    @click="$emit('biz-change', item.key)"
                >{{ item.label }}<template v-if="item.key === 'all'"> {{ typeTotal }}</template></button>
            </div>
        </div>
        <p v-else class="risk-warning__desc">{{ currentType.desc }}</p>

        <div class="risk-warning__divider" />

        <el-scrollbar class="risk-warning__scroll" wrap-class="scrollbar-wrapper">
            <div v-if="rows.length" class="risk-warning__list">
                <div
                    v-for="row in rows"
                    :key="row.id"
                    :class="['risk-warning__item', { 'is-active': row.id === activeId }]"
                    @click="$emit('select', row.id)"
                >
                    <div class="risk-warning__item-head">
                        <em
                            class="risk-warning__tag"
                            :style="{
                                background: `${levelColor(row.level)}1f`,
                                color: levelColor(row.level)
                            }"
                        >{{ levelLabel(row.level) }}</em>
                        <span class="risk-warning__name">{{ row.name }}</span>
                    </div>
                    <div class="risk-warning__item-bottom">
                        <span class="risk-warning__desc-text">{{ row.title }}</span>
                        <span class="risk-warning__time">{{ row.time }}</span>
                    </div>
                </div>
            </div>
            <div v-else class="risk-warning__empty">{{ emptyText }}</div>
        </el-scrollbar>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import { riskLevels, riskOverview, riskRowsOfType, riskTypeMap, riskTypes } from './data'
import { shortDistrict } from '../DistrictWarningStrip/data'

export default {
    name: 'RiskWarningPanel',
    components: { ScreenPanel },
    props: {
        type: {
            type: String,
            default: 'qual'
        },
        biz: {
            type: String,
            default: 'all'
        },
        // 地图联动筛选的区县（已去「区/市/县」后缀），空串表示全市
        district: {
            type: String,
            default: ''
        },
        activeId: {
            type: String,
            default: ''
        },
        // 接口数据：null 表示接口不可用，退回演示数据；空数组表示接口确实无记录
        allRows: {
            type: Array,
            default: null
        },
        // 接口的预警总览指标
        stat: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            demoOverview: riskOverview,
            types: riskTypes
        }
    },
    computed: {
        overview() {
            if (!this.stat) return this.demoOverview
            // 接口字段整体覆盖演示值；接口没给的字段（如 period）保持演示口径
            return { ...this.demoOverview, ...this.stat }
        },
        currentType() {
            return riskTypeMap[this.type] || riskTypes[0]
        },
        rows() {
            const list = this.allRows !== null
                ? this.allRows.filter(row =>
                    row.type === this.type && (this.biz === 'all' || row.biz === this.biz)
                )
                : riskRowsOfType(this.type, this.biz)
            if (!this.district) return list
            return list.filter(row => (row.districtKey || shortDistrict(row.district)) === this.district)
        },
        typeTotal() {
            if (this.allRows !== null) return this.allRows.filter(row => row.type === this.type).length
            return riskRowsOfType(this.type).length
        },
        emptyText() {
            if (this.district) return `${this.district}暂无${this.currentType.label}预警记录`
            return `该企业类型下暂无${this.currentType.label}记录`
        }
    },
    methods: {
        levelLabel(level) {
            return (riskLevels[level] || riskLevels.medium).label
        },
        levelColor(level) {
            return (riskLevels[level] || riskLevels.medium).color
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
