<template>
    <ScreenModule title="维修企业评价" fill>
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="repair-evaluation__period">
                    <el-option label="2026年上半年" value="2026h1" />
                    <el-option label="2025年下半年" value="2025h2" />
                </el-select>
            </ScreenFilterBar>
        </template>

        <div class="repair-evaluation__body">
            <div class="repair-evaluation__chart">
                <Pie3DChart :data="data" :distance="128" unit="" />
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
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { evaluationData } from './data'

export default {
    name: 'RepairEvaluation',
    components: { ScreenFilterBar, ScreenModule, Pie3DChart },
    data() {
        return {
            data: evaluationData,
            period: '2026h1'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
