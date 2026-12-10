<template>
    <ScreenModule title="周订单量趋势" gap="8px" fill class="weekly-orders">
        <EnterpriseCylinderBar
            class="weekly-orders__chart"
            :names="weeks"
            :series="series"
            :max="10"
            :interval="2"
            :show-legend="false"
            :show-label="true"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'

const weeks = ['10.6-10.10', '10.13-10.17', '10.20-10.24', '10.27-10.31', '11.3-11.7', '11.10-11.14', '11.17-11.21', '11.24-11.28']
const values = [8.42, 7.96, 8.15, 7.78, 8.03, 7.74, 7.61, 7.74]

export default {
    name: 'WeeklyOrders',
    components: { ScreenModule, EnterpriseCylinderBar },
    data() {
        return {
            weeks,
            series: [{
                name: '周订单量',
                color: '#2D7CFF',
                topColor: '#4a9bff',
                data: values
            }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
