<template>
    <div class="passenger-overview">
        <div class="passenger-overview__stats">
            <div class="passenger-overview__stat">
                <span class="passenger-overview__icon">
                    <img :src="passengerIcon" alt="">
                </span>
                <span class="passenger-overview__stat-info">
                    <span class="passenger-overview__stat-label">总客运量</span>
                    <span class="passenger-overview__stat-value">
                        {{ data.summary.volume }}<em>万/人次</em>
                    </span>
                </span>
            </div>
            <div class="passenger-overview__stat">
                <span class="passenger-overview__icon passenger-overview__icon--mileage">
                    <img :src="mileageIcon" alt="">
                </span>
                <span class="passenger-overview__stat-info">
                    <span class="passenger-overview__stat-label">总运营里程</span>
                    <span class="passenger-overview__stat-value">
                        {{ data.summary.mileage }}<em>万公里</em>
                    </span>
                </span>
            </div>
        </div>

        <div class="passenger-overview__table">
            <ScreenTable
                :columns="columns"
                :rows="data.rows"
                row-key="name"
                :row-height="24"
                :header-height="24"
                striped
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'name'" class="passenger-overview__transport">
                        <i class="passenger-overview__dot" :style="{ backgroundColor: row.dot }" />
                        {{ row.name }}
                    </span>
                    <span v-else>{{ row[column.key] }}</span>
                </template>
            </ScreenTable>
        </div>
    </div>
</template>

<script>
import { ScreenTable } from '@/views/screen/components'
import passengerIcon from '@/assets/page-three/icon-passenger-volume.png'
import mileageIcon from '@/assets/page-three/icon-operation-mileage.png'
import { overviewColumns } from '../../data'

export default {
    name: 'PassengerOverview',
    components: { ScreenTable },
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            columns: overviewColumns,
            passengerIcon,
            mileageIcon
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
