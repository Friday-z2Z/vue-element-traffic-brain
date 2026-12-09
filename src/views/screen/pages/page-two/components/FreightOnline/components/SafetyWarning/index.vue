<template>
    <ScreenPanel title="安全预警总览" fill class="safety-warning">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="safety-warning__period">
                    <el-option label="近7天" value="week" />
                    <el-option label="近30天" value="month" />
                </el-select>
            </ScreenFilterBar>
        </template>

        <div class="safety-warning__stats">
            <div
                v-for="item in stats"
                :key="item.key"
                :class="['safety-warning__stat', `is-${item.tone}`]"
            >
                <span class="safety-warning__stat-label">{{ item.label }}</span>
                <div class="safety-warning__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div>

        <section class="safety-warning__split">
            <div class="safety-warning__split-head">
                <span class="safety-warning__split-title"><i />预警种类占比</span>
                <span class="safety-warning__split-note">经营资质 <b>{{ qualificationCount }}</b> 项 <i /> 违规营运 <b>{{ operationCount }}</b> 项</span>
            </div>

            <div class="safety-warning__split-body">
                <div class="safety-warning__chart">
                    <Pie3DChart :data="types" :distance="125" unit="" />
                    <div class="safety-warning__chart-center">
                        <strong>{{ total }}</strong>
                        <span>预警总数</span>
                    </div>
                </div>

                <ul class="safety-warning__legend">
                    <li v-for="item in types" :key="item.name">
                        <i class="safety-warning__dot" :style="{ backgroundColor: item.color }" />
                        <span class="safety-warning__legend-name">{{ item.name }}</span>
                        <em>{{ item.value }}起</em>
                        <span class="safety-warning__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </section>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenFilterBar } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { getWarningsOverview } from '@/api/screen/freight'
import { toNum, toRate, formatNumber, getBusinessYear } from '../../../../utils'

// 页面期间枚举 → 接口 period 枚举（7d / 30d / year）
const PERIOD_MAP = { week: '7d', month: '30d', year: 'year' }

// 预警种类颜色（按接口 types 返回顺序分配）
const TYPE_COLORS = ['#7FB2FF', '#2F6BFF', '#4B8BFF', '#A9C6EE', '#2FBF9B', '#FF9A3D', '#9B7BF0', '#F26D6D']
// TODO 预警类型编码 → 中文名映射需字典确认；接口 types 的 key 未返回名称，缺失时展示原始 key
const TYPE_NAMES = {
    qualification: '经营许可证到期',
    operation: '违规营运'
}

export default {
    name: 'SafetyWarning',
    components: { ScreenPanel, ScreenFilterBar, Pie3DChart },
    data() {
        return {
            period: 'week',
            year: getBusinessYear(),
            stats: [
                { key: 'total', label: '预警总数', value: '0', unit: '起', tone: 'total' },
                { key: 'overdue', label: '已逾期', value: '0', unit: '起', tone: 'red' },
                { key: 'handled', label: '已处理', value: '0', unit: '起', tone: 'blue' }
            ],
            qualificationCount: 0,
            operationCount: 0,
            total: '0',
            types: []
        }
    },
    watch: {
        period() {
            this.fetchData()
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            getWarningsOverview({ period: PERIOD_MAP[this.period] || PERIOD_MAP.week, year: this.year })
                .then(res => {
                    const data = res.data || {}
                    const typeTotal = toNum(data.total)
                    // 接口 types 为 { 预警类型编码: 数量 }，按返回顺序渲染
                    this.types = Object.entries(data.types || {}).map(([key, value], index) => {
                        const count = toNum(value)
                        return {
                            name: TYPE_NAMES[key] || key,
                            value: count,
                            percent: `${typeTotal ? toRate((count / typeTotal) * 100).toFixed(1) : '0.0'}%`,
                            color: TYPE_COLORS[index % TYPE_COLORS.length]
                        }
                    })
                    this.stats = [
                        { key: 'total', label: '预警总数', value: formatNumber(typeTotal), unit: '起', tone: 'total' },
                        { key: 'overdue', label: '已逾期', value: formatNumber(data.overdueCount), unit: '起', tone: 'red' },
                        { key: 'handled', label: '已处理', value: formatNumber(data.handledCount), unit: '起', tone: 'blue' }
                    ]
                    this.total = formatNumber(typeTotal)
                    this.qualificationCount = toNum(data.qualificationCount)
                    this.operationCount = toNum(data.operationCount)
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
