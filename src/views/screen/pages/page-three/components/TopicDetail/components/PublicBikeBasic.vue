<template>
    <div class="public-bike-basic">
        <div
            v-for="item in stats"
            :key="item.key"
            :class="['public-bike-basic__item', { 'is-active': item.key === activeKey }]"
            :style="{ backgroundImage: `url(${bgImage})` }"
            @click="handleSelect(item.key)"
        >
            <span class="public-bike-basic__icon">
                <img :src="item.icon" alt="">
            </span>
            <span class="public-bike-basic__label">{{ item.label }}</span>
            <span class="public-bike-basic__value">{{ item.value }}<em>{{ item.unit }}</em></span>
        </div>
    </div>
</template>

<script>
import bgImage from '@/assets/page-three/bg-basic-analysis.png'
import enterpriseIcon from '@/assets/page-three/icon-basic-enterprise.png'
import staffIcon from '@/assets/page-three/icon-basic-staff.png'
import stationIcon from '@/assets/page-three/icon-basic-station.png'
import pileIcon from '@/assets/page-three/icon-basic-pile.png'

const stats = [
    { key: 'enterprise', label: '企业数', value: '1', unit: '家', icon: enterpriseIcon },
    { key: 'staff', label: '从业人员数', value: '143', unit: '人', icon: staffIcon },
    { key: 'station', label: '服务网点数', value: '100', unit: '个', icon: stationIcon },
    { key: 'pile', label: '桩位数', value: '1,000', unit: '个', icon: pileIcon }
]

export default {
    name: 'PublicBikeBasic',
    data() {
        return { bgImage, stats, activeKey: 'station' }
    },
    methods: {
        handleSelect(key) {
            this.activeKey = key
            this.$emit('select', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './PublicBikeBasic.scss';
</style>
