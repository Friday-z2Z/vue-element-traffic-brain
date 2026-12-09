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
import { years, barData } from './data'

export default {
    name: 'StorageCapacityBar',
    components: { EnterpriseCylinderBar },
    data() {
        return { years }
    },
    computed: {
        chartSeries() {
            return [{
                name: '仓储量',
                color: '#2f6bff',
                topColor: '#2f6bff',
                data: barData
            }]
        }
    }
}
</script>
