<template>
    <div class="intercity-overview">
        <div class="intercity-overview__stat">
            <span class="intercity-overview__stat-icon">
                <img :src="statIcon" alt="">
            </span>
            <div class="intercity-overview__stat-main">
                <span class="intercity-overview__stat-label">公铁水民航客运量</span>
                <div class="intercity-overview__stat-value">
                    {{ data.totalWan }}<em>人次</em>
                    <span class="intercity-overview__stat-yoy">
                        同比 <b>{{ data.totalYoyText }}</b>
                    </span>
                </div>
            </div>
        </div>

        <div class="intercity-overview__body">
            <div class="intercity-overview__chart">
                <Pie3DChart :data="pieData" :distance="110" unit="" />
            </div>

            <ul class="intercity-overview__legend">
                <li v-for="item in data.rows" :key="item.name" class="intercity-overview__legend-item">
                    <i class="intercity-overview__dot" :style="{ backgroundColor: item.color }" />
                    <span class="intercity-overview__name">{{ item.name }}</span>
                    <strong class="intercity-overview__value">{{ formatValue(item.value) }}</strong>
                    <span class="intercity-overview__percent">{{ item.percent }}%</span>
                    <span class="intercity-overview__yoy">{{ item.yoyText }}</span>
                </li>
            </ul>
        </div>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import statIcon from '@/assets/page-three/icon-intercity-passenger.png'

export default {
    name: 'IntercityOverview',
    components: { Pie3DChart },
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    data() {
        return { statIcon }
    },
    computed: {
        pieData() {
            return (this.data.rows || []).map(item => ({
                name: item.name,
                value: item.value,
                color: item.color
            }))
        }
    },
    methods: {
        formatValue(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
