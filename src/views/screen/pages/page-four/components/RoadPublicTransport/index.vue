<template>
    <div class="road-public-transport">
        <PiePanel class="road-public-transport__pie" :records="records" />
        <BarPanel class="road-public-transport__bar" :records="records" />
    </div>
</template>

<script>
import industryRecords from '../../industry/records'
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'

export default {
    name: 'RoadPublicTransport',
    components: {
        PiePanel,
        BarPanel
    },
    mixins: [industryRecords]
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
