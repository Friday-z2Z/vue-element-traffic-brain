<template>
    <div class="efficiency-indicators">
        <div
            v-for="item in indicators"
            :key="item.label"
            class="efficiency-indicators__item"
            title="点击查看区县分布"
            @click="$emit('drill', item)"
        >
            <div class="efficiency-indicators__icon">
                <img :src="item.icon" alt="">
            </div>
            <div class="efficiency-indicators__body">
                <div class="efficiency-indicators__label">{{ item.label }}</div>
                <div class="efficiency-indicators__value">{{ item.value }}<span>{{ item.unit }}</span></div>
            </div>
        </div>
    </div>
</template>

<script>
import staffIcon from '@/assets/page-four/efficiency-staff.png'
import rewardIcon from '@/assets/page-four/efficiency-reward.png'
import salaryIcon from '@/assets/page-four/efficiency-salary.png'

const defaultIndicators = [
    { label: '从业人员', value: '9,200', unit: '人', icon: staffIcon },
    { label: '劳动报酬', value: '89,910', unit: '万元', icon: rewardIcon },
    { label: '人均月薪', value: '8,937', unit: '元', icon: salaryIcon }
]

export default {
    name: 'EfficiencyIndicators',
    props: {
        indicators: {
            type: Array,
            default: () => defaultIndicators
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
