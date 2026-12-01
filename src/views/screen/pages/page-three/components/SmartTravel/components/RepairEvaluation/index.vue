<template>
    <ScreenModule title="维修企业评价" fill>
        <template #extra>
            <div class="repair-evaluation__extra">
                <ScreenSegmenter
                    v-model="viewType"
                    :options="viewOptions"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="4px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    class="repair-evaluation__tabs"
                />
                <ScreenFilterBar v-if="viewType === 'credit'">
                    <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="repair-evaluation__period">
                        <el-option label="2026年上半年" value="2026h1" />
                        <el-option label="2025年下半年" value="2025h2" />
                    </el-select>
                </ScreenFilterBar>
                <el-tooltip
                    v-else
                    content="达标规则：评分>850且由市审核通过。"
                    placement="bottom"
                >
                    <i class="el-icon-warning-outline repair-evaluation__tip" />
                </el-tooltip>
            </div>
        </template>

        <div v-if="viewType === 'credit'" class="repair-evaluation__body">
            <div class="repair-evaluation__chart">
                <Pie3DChart :data="data" :distance="120" unit="" />
            </div>
            <ul class="repair-evaluation__legend">
                <li v-for="item in data" :key="item.name">
                    <i class="repair-evaluation__dot" :style="{ backgroundColor: item.color }" />
                    <span class="repair-evaluation__name">{{ item.name }}</span>
                    <em>{{ item.value }}</em>
                    <span class="repair-evaluation__percent">{{ item.percent }}</span>
                </li>
            </ul>
        </div>

        <div v-else class="repair-evaluation__trend">
            <RepairTrendChart :values="serviceTrend" :months="serviceYears" height="100%" />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import RepairTrendChart from '../RepairTrendChart'
import { evaluationData, serviceQualityTrend, serviceYears } from './data'

export default {
    name: 'RepairEvaluation',
    components: { ScreenFilterBar, ScreenModule, ScreenSegmenter, Pie3DChart, RepairTrendChart },
    data() {
        return {
            data: evaluationData,
            serviceTrend: serviceQualityTrend,
            serviceYears,
            period: '2026h1',
            viewType: 'credit',
            viewOptions: [
                { value: 'credit', label: '信用评价' },
                { value: 'quality', label: '服务质量评价' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
