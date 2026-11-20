<template>
    <div class="parking-yard-service">
        <ScreenSegmenter
            v-model="activeTab"
            :options="tabs"
            variant="screen"
            size="large"
            block
        />

        <FacilityView :config="currentConfig" />
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import FacilityView from '../FacilityView'
import { parkingConfig, yardConfig } from './configs'

export default {
    name: 'ParkingYardService',
    components: { ScreenSegmenter, FacilityView },
    data() {
        return {
            activeTab: 'parking',
            tabs: [
                { value: 'parking', label: '停车场' },
                { value: 'yard', label: '堆场' }
            ]
        }
    },
    computed: {
        currentConfig() {
            return this.activeTab === 'yard' ? yardConfig : parkingConfig
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
