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
import cardBg from '@/assets/page-four/road-container-card-bg.png'
import volumeIcon from '@/assets/page-four/road-container-volume.png'
import standardIcon from '@/assets/page-four/road-container-standard.png'
import truckIcon from '@/assets/page-four/road-container-truck.png'
import enterpriseIcon from '@/assets/page-four/road-container-enterprise.png'

export default {
    name: 'RoadContainerTransport',
    mixins: [industryRecords],
    data() {
        return {
            cardBg,
            baseIndicators: [
                { label: '集装箱运量', value: '1,438', unit: '万吨', change: '3.9%', icon: volumeIcon },
                { label: '折合标箱', value: '95.9', unit: '万标箱', change: '3.9%', icon: standardIcon },
                { label: '集卡车辆', value: '4,860', unit: '辆', change: '3.9%', icon: truckIcon },
                { label: '集装箱运输企业', value: '268', unit: '家', change: '3.9%', icon: enterpriseIcon }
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
@import './index.scss';
</style>
