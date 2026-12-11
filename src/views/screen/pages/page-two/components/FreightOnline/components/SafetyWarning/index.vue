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

        <!-- 遮罩只盖内容区，面板标题与期限筛选保持可见 -->
        <div v-loading="loading" class="safety-warning__loading" @click="$emit('drill')">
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

                <div v-if="types.length" class="safety-warning__split-body">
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
                            <em>{{ item.text }}起</em>
                            <span class="safety-warning__legend-percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                </div>
                <Empty v-else icon-hide auto />
            </section>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenFilterBar } from '@/views/screen/components'
import Empty from '@/components/Empty'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { getWarningsOverview } from '@/api/screen/freight'
import { toNum, toRate, formatNumberOrDash, getBusinessYear, hasValue, pickData } from '../../../../utils'

// 页面期间枚举 → 接口 period 枚举（7d / 30d / year）
const PERIOD_MAP = { week: '7d', month: '30d', year: 'year' }

// 预警种类颜色（按接口 types 返回顺序分配）
const TYPE_COLORS = ['#7FB2FF', '#2F6BFF', '#4B8BFF', '#A9C6EE', '#2FBF9B', '#FF9A3D', '#9B7BF0', '#F26D6D']
// TODO 预警类型编码 → 中文名映射需字典确认；接口 types 的 key 未返回名称，缺失时展示原始 key
const TYPE_NAMES = {
    qualification: '经营许可证到期',
    operation: '违规营运'
}

// 统计卡初始占位：无数据展示 '-'，接口返回后回填
const EMPTY_STATS = [
    { key: 'total', label: '预警总数', value: '-', unit: '起', tone: 'total' },
    { key: 'overdue', label: '已逾期', value: '-', unit: '起', tone: 'red' },
    { key: 'handled', label: '已处理', value: '-', unit: '起', tone: 'blue' }
]

export default {
    name: 'SafetyWarning',
    components: { ScreenPanel, ScreenFilterBar, Empty, Pie3DChart },
    data() {
        return {
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            period: 'week',
            year: getBusinessYear(),
            stats: EMPTY_STATS.map(item => ({ ...item })),
            qualificationCount: '-',
            operationCount: '-',
            total: '-',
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
        showEmpty() {
            this.stats = EMPTY_STATS.map(item => ({ ...item }))
            this.qualificationCount = '-'
            this.operationCount = '-'
            this.total = '-'
            this.types = []
        },
        fetchData() {
            this.loading = true
            // 滚动周期（7d/30d）不允许携带 year（后端报 YEAR_NOT_ALLOWED_FOR_ROLLING_PERIOD），仅自然年口径传 year
            const params = { period: PERIOD_MAP[this.period] || PERIOD_MAP.week }
            if (this.period === 'year') params.year = this.year
            getWarningsOverview(params)
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    const typeTotalRaw = data.total
                    const typeTotal = toNum(typeTotalRaw)
                    // 接口 types 为 { 预警类型编码: 数量 }，按返回顺序渲染
                    this.types = Object.entries(data.types || {}).map(([key, value], index) => {
                        const count = toNum(value)
                        return {
                            name: TYPE_NAMES[key] || key,
                            // value 为 3D 饼图绘制数值（缺失按 0）；text 为图例展示（缺失 '-'）
                            value: count,
                            text: hasValue(value) ? count : '-',
                            percent: hasValue(value) && hasValue(typeTotalRaw) && typeTotal
                                ? `${toRate((count / typeTotal) * 100).toFixed(1)}%`
                                : '-',
                            color: TYPE_COLORS[index % TYPE_COLORS.length]
                        }
                    })
                    this.stats = [
                        { key: 'total', label: '预警总数', value: formatNumberOrDash(typeTotalRaw), unit: '起', tone: 'total' },
                        { key: 'overdue', label: '已逾期', value: formatNumberOrDash(data.overdueCount), unit: '起', tone: 'red' },
                        { key: 'handled', label: '已处理', value: formatNumberOrDash(data.handledCount), unit: '起', tone: 'blue' }
                    ]
                    this.total = formatNumberOrDash(typeTotalRaw)
                    this.qualificationCount = formatNumberOrDash(data.qualificationCount)
                    this.operationCount = formatNumberOrDash(data.operationCount)
                })
                .catch(err => {
                    console.warn('[物畅其流] 安全预警总览接口请求失败', err)
                    this.showEmpty()
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
