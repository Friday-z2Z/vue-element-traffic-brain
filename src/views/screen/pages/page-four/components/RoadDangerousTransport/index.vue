<template>
    <div class="road-container-transport">
        <div v-for="item in indicators" :key="item.label" class="road-container-transport__card">
            <div class="road-container-transport__art">
                <img :src="item.icon" alt="">
            </div>
            <div class="road-container-transport__label">{{ item.label }}</div>
            <div class="road-container-transport__value">{{ item.value }}<span>{{ item.unit }}</span></div>
            <div class="road-container-transport__change">▲ {{ item.change }}</div>
        </div>
    </div>
</template>

<script>
import industryRecords from '../../industry/records'
import volumeIcon from '@/assets/page-four/road-danger-volume.png'
import enterpriseIcon from '@/assets/page-four/road-danger-enterprise.png'
import vehicleIcon from '@/assets/page-four/road-danger-vehicle.png'
import guardIcon from '@/assets/page-four/road-danger-guard.png'

export default {
    name: 'RoadDangerousTransport',
    mixins: [industryRecords],
    data() {
        return {
            baseIndicators: [
                { label: '危险货物运输量', value: '554', unit: '万吨', change: '3.9%', icon: volumeIcon },
                { label: '危运企业', value: '86', unit: '家', change: '3.9%', icon: enterpriseIcon },
                { label: '专用车辆', value: '1,240', unit: '辆', change: '3.9%', icon: vehicleIcon },
                { label: '押运员', value: '1,860', unit: '人', change: '3.9%', icon: guardIcon }
            ]
        }
    },
    computed: {
        indicators() {
            return this.shapedStats(this.baseIndicators)
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../RoadContainerTransport/index.scss';
</style>
