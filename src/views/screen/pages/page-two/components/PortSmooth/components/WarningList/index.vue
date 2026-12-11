<template>
    <ScreenPanel title="预警清单" fill class="warning-list">
        <template #extra>
            <span class="warning-list__chip">定位+所属企业+从业人员关联</span>
        </template>

        <div class="warning-list__table" @click="$emit('drill')">
            <div class="warning-list__head">
                <span>预警对象</span>
                <span>所属企业</span>
                <span>预警类型</span>
                <span>处置状态</span>
            </div>
            <div v-loading="loading" class="warning-list__body">
                <template v-if="rows.length">
                    <div v-for="row in rows" :key="row.id" class="warning-list__row">
                        <span class="warning-list__plate">{{ row.plate }}</span>
                        <span class="warning-list__company" :title="row.company">{{ row.company }}</span>
                        <span class="warning-list__type">{{ row.type }}</span>
                        <span class="warning-list__status">
                            <i :class="['warning-list__badge', statusClass[row.status]]">{{ row.status }}</i>
                        </span>
                    </div>
                </template>
                <Empty v-else icon-hide auto />
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { getGatheringAlerts } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../../../utils'

// 状态文案到徽标 class 的映射
const STATUS_CLASS = {
    已处置: 'is-done',
    处理中: 'is-processing',
    待处置: 'is-pending'
}

export default {
    name: 'WarningList',
    components: { ScreenPanel, Empty },
    data() {
        return {
            rows: [],
            loading: true,
            statusClass: STATUS_CLASS
        }
    },
    created() {
        const statusLabels = { pending: '待处置', processing: '处理中', disposed: '已处置', handled: '已处置' }
        getGatheringAlerts({ year: getBusinessYear(), page: 1, pageSize: 6 })
            .then(res => {
                const data = pickData(res)
                this.rows = ((data && data.list) || []).map(item => ({
                    id: item.id || item.recordCode,
                    plate: item.plateNo || '-',
                    company: item.enterpriseName || '-',
                    type: '集卡聚集',
                    status: statusLabels[item.status] || item.status || '-'
                }))
            })
            .catch(err => {
                console.warn('[物畅其流] 集卡聚集预警接口请求失败', err)
                this.rows = []
            })
            .finally(() => { this.loading = false })
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
