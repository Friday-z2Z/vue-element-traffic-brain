<template>
    <ScreenPanel fill class="shared-bike-left">
        <TopicQueryLeftBar class="shared-bike-left__filters" :show-search="false" />
        <BasicAnalysis
            class="shared-bike-left__analysis"
            :active-key="activeKey"
            @select="handleBasicSelect"
        />
        <DistributionAnalysis
            class="shared-bike-left__distribution"
            :active-key="activeKey"
        />
        <MonitoringDistribution class="shared-bike-left__monitoring" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import TopicQueryLeftBar from '../TopicQueryLeftBar'
import BasicAnalysis from './BasicAnalysis'
import DistributionAnalysis from './DistributionAnalysis'
import MonitoringDistribution from './MonitoringDistribution'

export default {
    name: 'SharedBikeLeft',
    components: { ScreenPanel, TopicQueryLeftBar, BasicAnalysis, DistributionAnalysis, MonitoringDistribution },
    data() {
        return { activeKey: 'all' }
    },
    methods: {
        handleBasicSelect(key) {
            this.activeKey = key
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
