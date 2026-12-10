<template>
    <div class="yard-district">
        <!-- 3 KPI：覆盖区县取真实分布，周转率/环比为原型假数据 -->
        <div class="yard-district__kpis">
            <div v-for="kpi in kpis" :key="kpi.label" class="yard-district__kpi">
                <div class="yard-district__kpi-label">{{ kpi.label }}</div>
                <div class="yard-district__kpi-value" :style="kpi.style">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
            </div>
        </div>

        <!-- 双图：区县月接入堆场分布（近 12 个月）+ 区县堆场对比 -->
        <div class="yard-district__charts">
            <section class="yard-district__card">
                <div class="yard-district__card-title">区县月接入堆场分布 · 近 12 个月</div>
                <div :ref="'trendRef'" class="yard-district__chart" />
            </section>
            <section class="yard-district__card">
                <div class="yard-district__card-title">区县堆场对比</div>
                <div :ref="'compareRef'" class="yard-district__chart" />
            </section>
        </div>

        <!-- 明细清单 -->
        <section class="yard-district__card">
            <div class="yard-district__card-head">
                <div class="yard-district__card-title">明细清单</div>
                <el-button size="mini" class="yard-district__export">导出</el-button>
            </div>
            <div class="yard-district__table">
                <div class="yard-district__row yard-district__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="row in rows" :key="row[0]" class="yard-district__row yard-district__row--clickable" :style="gridStyleOf(columns.length)" @click="emitDetail(row)">
                    <template v-for="(cell, index) in row">
                        <span v-if="index === row.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 县市区占比情况（堆场）弹窗：接口未就绪，按新版原型用假数据搭建（KPI + 双图 + 明细清单）
const DISTRICT_BARS = [['北仑区', 145], ['鄞州区', 151], ['慈溪市', 111], ['海曙区', 114], ['镇海区', 81], ['江北区', 75]]
const LIST_ROWS = [
    ['北仑三期集装箱堆场', '北仑区', '160', '紧张'],
    ['梅山保税港区堆场', '鄞州区', '148', '正常'],
    ['甬舟联运堆场', '鄞州区', '138', '充裕'],
    ['镇海石化区堆场', '镇海区', '128', '紧张'],
    ['大榭中油燃料堆场', '象山县', '119', '充裕'],
    ['北仑第二集装箱堆场', '宁海县', '104', '充裕'],
    ['宁波梅山保税堆场', '奉化区', '93', '正常'],
    ['宁海强蛟港区堆场', '江北区', '82', '正常']
]
const STATUS_COLORS = { 紧张: '#d84545', 正常: '#e6822a', 充裕: '#14a06e' }

const BAR_STYLE = {
    borderRadius: [0, 4, 4, 0],
    color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 1,
        y2: 0,
        colorStops: [
            { offset: 0, color: '#2F6BFF' },
            { offset: 1, color: '#8FBFFF' }
        ]
    }
}

export default {
    name: 'YardDistrictDetail',
    props: {
        // /v1/freight/yards/overview 返回：distribution.regionCode 用于真实覆盖区县数
        overviewData: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            columns: ['堆场名称', '所在区县', '堆场容量(TEU)', '状态'],
            rows: LIST_ROWS,
            chartMap: {}
        }
    },
    computed: {
        kpis() {
            const regions = (this.overviewData && this.overviewData.distribution && this.overviewData.distribution.regionCode) || []
            return [
                { label: '覆盖区县', value: regions.length || '10', unit: ' 个', style: {}},
                { label: '堆场平均周转率', value: '4.2', unit: ' 次/月', style: {}},
                { label: '环比', value: '+6.6', unit: ' %', style: { color: '#14a06e' }}
            ]
        },
        months() {
            const list = []
            for (let i = 1; i <= 12; i++) list.push(`${i}月`)
            return list
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.initChart('trendRef')
            this.initChart('compareRef')
        })
    },
    beforeDestroy() {
        Object.values(this.chartMap).forEach(chart => chart.dispose())
        this.chartMap = {}
    },
    methods: {
        // 行点击 → 上抛区县详情数据
        emitDetail(row) {
            this.$emit('detail', { name: row[0], regionName: row[1], capacity: row[2], level: row[3] })
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: '2.2fr 1fr 1.2fr 0.8fr' }
        },
        statusStyle(status) {
            return { color: STATUS_COLORS[status] || '#2d4066', fontWeight: 600 }
        },
        initChart(refName) {
            const el = this.$refs[refName]
            const el0 = Array.isArray(el) ? el[0] : el
            if (!el0) return
            const chart = this.$Echarts.init(el0, 'purple-light')
            this.chartMap[refName] = chart
            this.renderChart(chart, refName)
        },
        renderChart(chart, refName) {
            if (refName === 'trendRef') {
                // 月接入堆场数 1~4 个
                const values = this.months.map((month, index) => 1 + Math.floor(seededRandom('yardTrend' + index)() * 4))
                chart.setOption({
                    animationDuration: 600,
                    tooltip: tooltip({
                        trigger: 'axis',
                        formatter: params => `${params[0].axisValue}<br />${params[0].marker}接入堆场 ${params[0].value} 个`
                    }),
                    grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
                    xAxis: categoryAxis(this.months, { axisLabel: axisLabel({ fontSize: 10, interval: 1 }) }),
                    yAxis: valueAxis({
                        min: 0,
                        max: 5,
                        interval: 1,
                        axisLabel: axisLabel({ fontSize: 10 }),
                        splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                    }),
                    series: [{
                        name: '接入堆场',
                        type: 'line',
                        data: values,
                        smooth: false,
                        symbol: 'emptyCircle',
                        symbolSize: 6,
                        itemStyle: { color: '#2F6BFF' },
                        lineStyle: { color: '#2F6BFF', width: 2 },
                        areaStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 0,
                                y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(47, 124, 245, 0.22)' },
                                    { offset: 1, color: 'rgba(47, 124, 245, 0.02)' }
                                ]
                            }
                        }
                    }]
                }, true)
                return
            }
            // 区县堆场对比：横向条形，值在条尾
            const names = DISTRICT_BARS.map(item => item[0]).reverse()
            const values = DISTRICT_BARS.map(item => item[1]).reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].marker}${params[0].name} ${params[0].value}`
                }),
                grid: grid({ left: 2, right: 30, top: 10, bottom: 0 }),
                xAxis: valueAxis({
                    max: 170,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '区县堆场对比',
                    type: 'bar',
                    barWidth: 14,
                    itemStyle: BAR_STYLE,
                    label: { show: true, position: 'right', color: '#2d4066', fontSize: 11 },
                    data: values
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.yard-district {
    &__kpis {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 14px;
    }
    &__kpi {
        padding: 12px 14px;
        background: #f2f8ff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__kpi-label { color: #8697ad; font-size: 12px; }
    &__kpi-value {
        margin-top: 4px;
        color: #1f6bd6;
        font-size: 22px;
        font-weight: 700;
        font-family: 'D-DIN', 'DIN Alternate', sans-serif;
        small { color: #8697ad; font-size: 12px; font-weight: normal; }
    }
    &__charts {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 14px;
    }
    &__card {
        padding: 14px 16px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card + &__card { margin-top: 14px; }
    &__charts &__card { margin-top: 0; }
    &__card-title {
        position: relative;
        padding-left: 9px;
        margin-bottom: 12px;
        color: #2d4066;
        font-weight: 600;
        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 3px;
            bottom: 3px;
            width: 3px;
            border-radius: 2px;
            background: #2f7cf5;
        }
    }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-head &__card-title { margin-bottom: 0; }
    &__chart {
        height: 220px;
    }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.yard-district__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__export { margin-left: auto; }
}
</style>
