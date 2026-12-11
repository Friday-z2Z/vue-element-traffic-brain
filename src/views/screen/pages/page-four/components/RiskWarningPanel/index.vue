<template>
    <ScreenPanel class="risk-warning" title="预警总览" mode="sub" fill>
        <template #extra>
            <span class="risk-warning__period">近7日</span>
        </template>

        <div class="risk-warning__stats">
            <div v-for="item in stats" :key="item.key" :class="['risk-warning__stat', `is-${item.tone}`]">
                <div class="risk-warning__stat-head">
                    <span>{{ item.label }}</span>
                    <em>{{ item.note }}</em>
                </div>
                <div class="risk-warning__stat-value">
                    {{ item.value }}<span>{{ item.unit }}</span>
                </div>
            </div>
        </div>

        <div class="risk-warning__tabs">
            <button
                v-for="(tab, index) in tabs"
                :key="tab"
                :class="['risk-warning__tab', { 'is-active': index === activeTab }]"
                type="button"
                @click="selectTab(index)"
            >{{ tab }}</button>
        </div>

        <div v-if="filters.length" class="risk-warning__filters">
            <button
                v-for="(filter, index) in filters"
                :key="filter"
                :class="['risk-warning__filter', { 'is-active': index === activeFilter }]"
                type="button"
                @click="selectFilter(index)"
            >{{ filter }}</button>
        </div>

        <el-scrollbar class="risk-warning__scroll" wrap-class="scrollbar-wrapper">
            <div class="risk-warning__list">
                <div
                    v-for="(row, index) in rows"
                    :key="row.id || row.code || index"
                    :class="['risk-warning__item', { 'is-active': index === activeIndex }]"
                    @click="selectRow(index)"
                >
                    <div class="risk-warning__item-head">
                        <span class="risk-warning__name">{{ row.name }}</span>
                        <em :class="['risk-warning__tag', { 'is-urgent': row.tag === '紧急' }]">{{ row.tag }}</em>
                    </div>
                    <div class="risk-warning__item-bottom">
                        <span class="risk-warning__desc">
                            <template v-if="row.highlight">
                                {{ row.desc.split(row.highlight)[0] }}<strong>{{ row.highlight }}</strong>{{ row.desc.split(row.highlight)[1] }}
                            </template>
                            <template v-else>{{ row.desc }}</template>
                        </span>
                        <span class="risk-warning__time">{{ row.time }}</span>
                    </div>
                </div>
            </div>
        </el-scrollbar>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import { riskLevels, riskTypeMap, riskTypes } from './data'

export default {
    name: 'RiskWarningPanel',
    components: { ScreenPanel },
    props: {
        // 当前预警种类（接口 data.js 的 type key：qual / red / punish）
        type: {
            type: String,
            default: 'qual'
        },
        // 当前企业类型筛选 key，'all' 表示全部
        biz: {
            type: String,
            default: 'all'
        },
        // 地图联动筛选的区县（已去「区/市/县」后缀），空串表示全市
        district: {
            type: String,
            default: ''
        },
        // 当前选中预警行 id
        activeId: {
            type: String,
            default: ''
        },
        // 接口数据：预警行数组（含 type/biz/district/level/title/time 字段），空数组显示空态
        allRows: {
            type: Array,
            default: () => []
        },
        // 接口的预警总览指标 { pending, total, enterprises, urgent, period }
        stat: {
            type: Object,
            default: null
        }
    },
    computed: {
        currentType() {
            return riskTypeMap[this.type] || riskTypes[0]
        },
        // 总览两张卡（对应模板 stats：label/note/value/unit/tone）
        stats() {
            const base = { pending: 0, total: 0, enterprises: 0, urgent: 0, period: '' }
            const s = this.stat ? { ...base, ...this.stat } : base
            return [
                { key: 'pending', label: '待核查预警', value: String(s.pending), unit: '条', note: `本期共 ${s.total} 条`, tone: 'blue' },
                { key: 'enterprise', label: '涉及企业', value: String(s.enterprises), unit: '家', note: `紧急 ${s.urgent}条`, tone: 'orange' }
            ]
        },
        tabs() {
            return riskTypes.map(item => item.label)
        },
        activeTab() {
            const index = riskTypes.findIndex(item => item.key === this.type)
            return index >= 0 ? index : 0
        },
        filters() {
            // 处罚次数预警无筛选维度（filters 为 null），不渲染筛选按钮
            return (this.currentType.filters || []).map(item =>
                item.key === 'all' ? `全部${this.typeTotal}` : item.label
            )
        },
        activeFilter() {
            const biz = this.biz || 'all'
            // 处罚次数预警无筛选维度（filters 为 null）
            const list = this.currentType.filters || []
            return list.findIndex(item => item.key === biz)
        },
        rows() {
            const list = (this.allRows || []).filter(row =>
                row.type === this.type && (this.biz === 'all' || row.biz === this.biz)
            )
            const scoped = this.district
                ? list.filter(row => row.districtKey === this.district)
                : list
            // 映射成模板所需字段（name/tag/desc/time）
            return scoped.map(row => ({
                ...row,
                tag: this.levelLabel(row.level),
                desc: row.title || row.desc || ''
            }))
        },
        activeIndex() {
            return this.rows.findIndex(row => row.id === this.activeId)
        },
        typeTotal() {
            return (this.allRows || []).filter(row => row.type === this.type).length
        }
    },
    methods: {
        levelLabel(level) {
            return (riskLevels[level] || riskLevels.medium).label
        },
        selectRow(index) {
            const row = this.rows[index]
            if (row) this.$emit('select', row.id)
        },
        selectTab(index) {
            const type = riskTypes[index] || riskTypes[0]
            this.$emit('tab-change', type.key)
        },
        // 企业类型筛选：选项 key 交给父级，由父级回传 biz 控制过滤
        selectFilter(index) {
            const item = (this.currentType.filters || [])[index]
            if (item) this.$emit('biz-change', item.key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
