<template>
    <div class="repair-analysis">
        <div class="repair-analysis__head">
            <span class="repair-analysis__title">
                <i class="repair-analysis__diamond" />机动车维修企业分析
            </span>
            <div class="repair-analysis__filters">
                <el-select v-model="city" size="small" popper-class="screen-select-dropdown" class="repair-analysis__select">
                    <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-select v-model="year" size="small" popper-class="screen-select-dropdown" class="repair-analysis__select">
                    <el-option v-for="item in yearOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </div>
        </div>

        <div class="repair-analysis__summary">
            <div class="repair-analysis__total">
                <span class="repair-analysis__label">{{ total.label }}</span>
                <div class="repair-analysis__total-value">
                    {{ total.value }}<em>{{ total.unit }}</em>
                </div>
                <span class="repair-analysis__sample">{{ total.sample }}</span>
            </div>

            <div class="repair-analysis__levels">
                <div class="repair-analysis__bar">
                    <i
                        v-for="item in levels"
                        :key="item.key"
                        :style="{ flex: item.value, backgroundColor: item.color }"
                    />
                </div>
                <ul class="repair-analysis__legend">
                    <li v-for="item in levels" :key="item.key">
                        <span class="repair-analysis__legend-label">
                            <i class="repair-analysis__dot" :style="{ backgroundColor: item.color }" />
                            {{ item.label }}
                        </span>
                        <em>{{ item.value }}<small>家</small></em>
                    </li>
                </ul>
            </div>
        </div>

        <div class="repair-analysis__subhead">
            <span class="repair-analysis__sub-label">危货类型统计</span>
            <span class="repair-analysis__chart-tab">数量趋势图</span>
            <el-select v-model="period" size="small" popper-class="screen-select-dropdown" class="repair-analysis__period">
                <el-option label="月度" value="month" />
                <el-option label="年度" value="year" />
            </el-select>
        </div>

        <RepairTrendChart :values="trend" />
    </div>
</template>

<script>
import RepairTrendChart from '../RepairTrendChart'
import { repairTotal, repairLevels, repairTrend } from './data'

export default {
    name: 'RepairAnalysis',
    components: { RepairTrendChart },
    data() {
        return {
            total: repairTotal,
            levels: repairLevels,
            trend: repairTrend,
            city: 'all',
            year: '2026',
            period: 'month',
            cityOptions: [
                { label: '全大市', value: 'all' },
                { label: '海曙区', value: 'haishu' },
                { label: '江北区', value: 'jiangbei' }
            ],
            yearOptions: [
                { label: '2026年', value: '2026' },
                { label: '2025年', value: '2025' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
