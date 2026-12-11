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
                    <ScreenDatePicker v-model="period" type="month" :clearable="false" :editable="false" allow-empty placeholder="全部月份" class="repair-evaluation__period" />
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
            <RepairTrendChart :values="serviceTrend" :months="serviceLabels" height="100%" />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import RepairTrendChart from '../RepairTrendChart'
import { loadRepairEvaluation } from '../../../../travel/query'

export default {
    name: 'RepairEvaluation',
    components: { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker, Pie3DChart, RepairTrendChart },
    data() {
        return {
            data: [],
            serviceTrend: [],
            serviceLabels: [],
            // 默认月份留空，首屏按返回数据自动对齐到最近有评价记录的月份；
            // 固定用“当前月”会在评价快照停在上月时得到空饼图。
            period: '',
            aligning: false,
            viewType: 'credit',
            viewOptions: [
                { value: 'credit', label: '信用评价' },
                { value: 'quality', label: '服务质量评价' }
            ]
        }
    },
    watch: {
        period() {
            // 程序自动对齐到数据月份时不再触发重复请求
            if (this.aligning) return
            this.loadCredit()
        },
        viewType(value) {
            if (value === 'credit') this.loadCredit()
            else this.loadQuality()
        }
    },
    created() {
        this.loadCredit()
        this.loadQuality()
    },
    methods: {
        async loadCredit() {
            const result = await loadRepairEvaluation({
                month: this.period,
                evaluationType: 'credit'
            }).catch(() => null)
            this.data = result ? result.grades : []
            if (!this.period && this.data.length) {
                // 把默认月份对齐到最近一批有信用评价记录的月份
                const latest = (result.labels || []).filter(Boolean).sort().pop()
                if (latest) {
                    this.aligning = true
                    this.period = latest
                    this.$nextTick(() => {
                        this.aligning = false
                    })
                }
            }
        },
        async loadQuality() {
            // 服务质量评价看趋势，不按月过滤，统计整个发布批次年度
            const result = await loadRepairEvaluation({ evaluationType: 'quality' }).catch(() => null)
            this.serviceTrend = result ? result.trend : []
            this.serviceLabels = result ? result.labels : []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
