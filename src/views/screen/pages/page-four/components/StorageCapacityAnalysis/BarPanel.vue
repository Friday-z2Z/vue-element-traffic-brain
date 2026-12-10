<template>
    <EnterpriseCylinderBar
        :names="years"
        :series="chartSeries"
        :max="4000"
        :interval="1000"
        :show-legend="false"
        :show-label="false"
    />
</template>

<script>
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import industryRecords from '../../industry/records'
import { years, barData } from './data'

export default {
    name: 'StorageCapacityBar',
    components: { EnterpriseCylinderBar },
    mixins: [industryRecords],
    data() {
        return { years }
    },
    computed: {
        chartSeries() {
            return this.shell([{
                name: '仓储量',
                color: '#2f6bff',
                topColor: '#2f6bff',
                data: barData
            }])
        }
    }
}
</script>
