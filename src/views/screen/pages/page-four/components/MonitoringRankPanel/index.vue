<template>
    <ScreenPanel class="monitoring-rank" title="监测预警分析 · 区县排名" :body-padding="0">
        <div class="monitoring-rank__inner">
            <ScreenSegmenter
                v-model="activeMode"
                class="monitoring-rank__segmenter"
                :options="modes"
                variant="screen"
                size="large"
                block
            />

            <div v-if="!rows.length" class="monitoring-rank__empty">暂无区县预警数据</div>
            <ScreenTable
                v-else
                class="monitoring-rank__table"
                :columns="columns"
                :rows="rows"
                row-key="district"
                :row-height="32"
                :header-height="32"
                striped
            >
                <template #head="{ column }">
                    <span :class="['monitoring-rank__cell', `is-${column.key}`]">{{ column.label }}</span>
                </template>
                <template #cell="{ row, column }">
                    <span :class="['monitoring-rank__cell', `is-${column.key}`]">
                        <span
                            v-if="column.key === 'rank'"
                            :class="['monitoring-rank__rank', `is-${rankClass(row.rank)}`]"
                        >{{ row.rank }}</span>
                        <span v-else-if="column.key === 'district'" class="monitoring-rank__district">{{ row.district }}</span>
                        <span
                            v-else-if="column.key === 'red'"
                            :class="['monitoring-rank__value', 'is-red', { 'is-danger': row.red > 0 }]"
                        >{{ row.red }}</span>
                        <span v-else-if="column.key === 'rate'" class="monitoring-rank__rate">{{ row.rate }}</span>
                        <span v-else class="monitoring-rank__value">{{ row[column.key] }}</span>
                    </span>
                </template>
            </ScreenTable>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenSegmenter, ScreenTable } from '@/views/screen/components'
import { defaultRankMode, rankModes } from './data'

export default {
    name: 'MonitoringRankPanel',
    components: { ScreenPanel, ScreenSegmenter, ScreenTable },
    props: {
        // 接口数据：[{ district, warning, red, rate, rateValue }]，null 表示接口不可用
        apiRows: {
            type: Array,
            default: null
        }
    },
    data() {
        return {
            activeMode: defaultRankMode,
            modes: rankModes,
            columns: [
                { key: 'rank', label: '排名', width: '56px' },
                { key: 'district', label: '注册地', flex: 1 },
                { key: 'warning', label: '预警数', width: '76px' },
                { key: 'red', label: '红码预警', width: '92px' },
                { key: 'rate', label: '办结率', width: '84px' }
            ]
        }
    },
    computed: {
        rows() {
            // 只认接口数据，无数据时表格显示空态
            if (!this.apiRows || !this.apiRows.length) return []
            const sortKey = this.activeMode === 'rate' ? 'rateValue' : 'warning'
            return [...this.apiRows]
                .sort((a, b) => b[sortKey] - a[sortKey] || b.warning - a.warning)
                .map((item, index) => ({ ...item, rank: index + 1 }))
        }
    },
    methods: {
        rankClass(rank) {
            return rank <= 3 ? String(rank) : 'normal'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
