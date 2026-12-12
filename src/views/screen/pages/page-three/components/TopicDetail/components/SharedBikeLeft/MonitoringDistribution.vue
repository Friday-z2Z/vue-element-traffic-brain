<template>
    <ScreenModule title="监测分布" gap="8px" fill class="monitoring-distribution">
        <template #extra><span class="monitor-date">{{ items.length ? items[0].recordDate : '-' }}</span></template>
        <div v-if="!items.length" style="text-align: center; padding: 30px">-</div>
        <ScreenTable
            v-else
            class="monitoring-distribution__table"
            :columns="columns"
            :rows="rows"
            row-key="key"
            :row-height="34"
            :header-height="32"
            striped
        >
            <template #cell="{ row, column }">
                <span :class="['monitoring-distribution__cell', `is-${column.key}`]">{{ row[column.key] }}</span>
            </template>
        </ScreenTable>
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenTable } from '@/views/screen/components'

const columns = [
    { key: 'content', label: '监测内容', flex: 1.5 },
    { key: 'name', label: '企业名称', flex: 1.2 },
    { key: 'over', label: '超额数量', flex: 0.8 },
    { key: 'quota', label: '超额份额', flex: 0.9 },
    { key: 'district', label: '区域', flex: 0.8 }
]

export default {
    name: 'MonitoringDistribution',
    components: { ScreenModule, ScreenTable },
    props: { items: { type: Array, default: () => [] }},
    data() { return { columns } },
    computed: { rows() { return this.items.map((r, i) => ({ key: r.id || i, content: '跨区超额运营', name: r.enterpriseName || '-', over: r.excessCount == null ? '-' : r.excessCount, quota: r.excessShare == null ? '-' : Number(r.excessShare).toFixed(2) + '%', district: r.regionName || '-' })) } }
}
</script>

<style lang="scss" scoped>
@import './MonitoringDistribution.scss';
.monitor-date { font-size: 12px; color: #657ea4; }
</style>
