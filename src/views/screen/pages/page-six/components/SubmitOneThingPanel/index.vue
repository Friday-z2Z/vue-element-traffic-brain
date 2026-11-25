<template>
    <ScreenPanel fill class="submit-one-thing">
        <!-- 标题可点击：页面级「连续点击 3 下」用来显隐「检查一件事」 -->
        <template #title>
            <span class="submit-one-thing__title" @click="$emit('title-click')">报送“一件事”</span>
        </template>
        <div class="submit-one-thing__grid">
            <div v-for="item in stats" :key="item.key" class="submit-one-thing__card">
                <img class="submit-one-thing__icon" :src="icon" :alt="item.label">
                <div class="submit-one-thing__info">
                    <span class="submit-one-thing__label">{{ item.label }}</span>
                    <div :class="['submit-one-thing__value', `is-${item.tone}`]">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
        </div>

        <ScreenModule title="报送量趋势" fill class="submit-one-thing__module">
            <SubmitTrendChart class="submit-one-thing__trend" :config="trend" />
        </ScreenModule>

        <ScreenModule title="处室报送量占比" fill class="submit-one-thing__module">
            <div class="submit-one-thing__share">
                <div class="submit-one-thing__share-chart">
                    <Pie3DChart
                        :data="departments"
                        :distance="130"
                        :inner-radius="0.55"
                        unit=""
                    />
                    <div class="submit-one-thing__share-center">
                        <strong>{{ center.value }}</strong>
                        <span>{{ center.label }}</span>
                    </div>
                </div>

                <ul class="submit-one-thing__legend">
                    <li v-for="item in departments" :key="item.name">
                        <i :style="{ backgroundColor: item.color }" />
                        <span class="submit-one-thing__legend-name">{{ item.name }}</span>
                        <em>{{ item.text }}</em>
                        <span class="submit-one-thing__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </ScreenModule>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import SubmitTrendChart from './SubmitTrendChart'
import icon from '@/assets/page-six/submit-stat-icon.png'
import { submitStats, submitTrend, departmentShare, departmentCenter } from './data'

export default {
    name: 'SubmitOneThingPanel',
    components: { ScreenPanel, ScreenModule, Pie3DChart, SubmitTrendChart },
    data() {
        return {
            icon,
            stats: submitStats,
            trend: submitTrend,
            departments: departmentShare,
            center: departmentCenter
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
