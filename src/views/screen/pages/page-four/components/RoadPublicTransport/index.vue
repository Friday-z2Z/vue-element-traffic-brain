<template>
    <div class="road-public-transport">
        <PiePanel class="road-public-transport__pie" />
        <BarPanel class="road-public-transport__bar" />
    </div>
</template>

<script>
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'

export default {
    name: 'RoadPublicTransport',
    components: {
        PiePanel,
        BarPanel
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
