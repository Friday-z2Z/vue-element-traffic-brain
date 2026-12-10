<template>
    <ScreenModule title="监测分布" gap="8px" fill class="monitoring-distribution">
        <ScreenTable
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
    { key: 'name', label: '企业名称', flex: 2 },
    { key: 'over', label: '超额数量', flex: 0.8 },
    { key: 'quota', label: '原定份额', flex: 0.9 },
    { key: 'district', label: '区域', flex: 0.8 }
]

const makeRow = (name, over, quota, district) => ({
    content: '企业车辆跨区域运营',
    name,
    over,
    quota,
    district
})

const rows = [
    makeRow('哈啰出行科技有限公司', '386', '18.5%', '鄞州区'),
    makeRow('美团单车（宁波）有限公司', '312', '16.8%', '海曙区'),
    makeRow('青桔出行科技有限公司', '274', '14.2%', '江北区'),
    makeRow('小遛共享科技有限公司', '236', '11.6%', '北仑区'),
    makeRow('哈走科技有限公司', '208', '9.4%', '鄞州区'),
    makeRow('哈啰出行科技有限公司', '186', '8.2%', '慈溪市'),
    makeRow('哈走科技有限公司', '208', '9.4%', '鄞州区')
].map((row, index) => ({ ...row, key: index }))

export default {
    name: 'MonitoringDistribution',
    components: { ScreenModule, ScreenTable },
    data() {
        return { columns, rows }
    }
}
</script>

<style lang="scss" scoped>
@import './MonitoringDistribution.scss';
</style>
