<template>
    <ScreenModule hide-icon title="业务总览" fill class="storage-business-overview">
        <div class="storage-business-overview__stats">
            <div v-for="item in stats" :key="item.label" class="storage-business-overview__stat">
                <div class="storage-business-overview__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="storage-business-overview__stat-label">{{ item.label }}</div>
                <div class="storage-business-overview__stat-value">
                    {{ item.value }}<span>{{ item.unit }}</span>
                </div>
                <div class="storage-business-overview__stat-change">▲ {{ item.change }}</div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import { stats as demoStats } from './data'

export default {
    name: 'StorageBusinessOverview',
    components: { ScreenModule },
    mixins: [industryRecords],
    computed: {
        stats() {
            return this.shapedStats(demoStats)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
