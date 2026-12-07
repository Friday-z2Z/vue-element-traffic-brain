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

        <div class="risk-warning__filters">
            <button
                v-for="(filter, index) in filters"
                :key="filter"
                :class="['risk-warning__filter', { 'is-active': index === activeFilter }]"
                type="button"
                @click="activeFilter = index"
            >{{ filter }}</button>
        </div>

        <el-scrollbar class="risk-warning__scroll" wrap-class="scrollbar-wrapper">
            <div class="risk-warning__list">
                <div
                    v-for="(row, index) in rows"
                    :key="row.name"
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
import { riskFilters, riskRowsByTab, riskStats, riskTabs } from './data'

export default {
    name: 'RiskWarningPanel',
    components: { ScreenPanel },
    props: {
        activeIndex: {
            type: Number,
            default: 0
        },
        activeTab: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            stats: riskStats,
            tabs: riskTabs,
            filters: riskFilters,
            activeFilter: 0
        }
    },
    computed: {
        rows() {
            return riskRowsByTab[this.activeTab] || riskRowsByTab[0]
        }
    },
    methods: {
        selectRow(index) {
            this.$emit('select', index)
        },
        selectTab(index) {
            this.$emit('tab-change', index)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
