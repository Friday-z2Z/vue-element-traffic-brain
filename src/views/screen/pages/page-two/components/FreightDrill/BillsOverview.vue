<template>
    <div class="bills-overview">
        <!-- 页签：电子运单 / 流量流向 -->
        <div class="bills-overview__tabs">
            <button v-for="tab in tabs" :key="tab.key" type="button" class="bills-overview__tab" :class="{ 'is-active': activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.label }}</button>
        </div>

        <!-- 电子运单页签：双图 + 企业排名 TOP8 + 申请列表（新版原型渲染结构） -->
        <div v-show="activeTab === 'bills'">
            <div class="bills-overview__charts">
                <section v-for="panel in panels" :key="panel.ref" class="bills-overview__card">
                    <div class="bills-overview__card-head">
                        <div class="bills-overview__card-title">{{ panel.title }}</div>
                        <span v-for="tag in panel.tags" :key="tag" class="bills-overview__tag" :class="{ 'bills-overview__tag--day': tag === '日/月/年更新' }">{{ tag }}</span>
                    </div>
                    <div :ref="panel.ref" class="bills-overview__chart" />
                </section>
            </div>

            <section class="bills-overview__card">
                <div class="bills-overview__card-head">
                    <div class="bills-overview__card-title">企业会员完成能力排名 TOP8</div>
                    <span class="bills-overview__tag">TOP8</span>
                    <span class="bills-overview__tag">按单量</span>
                    <span class="bills-overview__tag">运输</span>
                </div>
                <div ref="topRef" class="bills-overview__chart bills-overview__chart--top" />
            </section>

            <section class="bills-overview__card">
                <div class="bills-overview__card-head">
                    <div class="bills-overview__card-title">电子运单申请列表</div>
                    <span class="bills-overview__count">共 {{ filteredListRows.length }} 条</span>
                    <el-button size="mini" class="bills-overview__export">导出</el-button>
                </div>
                <div class="bills-overview__filters">
                    <span>运单号</span>
                    <el-input v-model.trim="waybillKeyword" size="mini" clearable placeholder="请输入运单号" />
                </div>
                <div class="bills-overview__table">
                    <div class="bills-overview__row bills-overview__row--head" :style="gridStyleOf(listColumns.length)">
                        <span v-for="column in listColumns" :key="column">{{ column }}</span>
                    </div>
                    <div v-for="row in filteredListRows" :key="row[0]" class="bills-overview__row bills-overview__row--clickable" :style="gridStyleOf(listColumns.length)" @click="emitDetail(row)">
                        <span v-for="(cell, index) in row" :key="index">{{ cell }}</span>
                    </div>
                    <div v-if="!filteredListRows.length" class="bills-overview__empty">暂无匹配的运单</div>
                </div>
            </section>
        </div>

        <!-- 流量流向页签：双横条图（省内货源地 TOP7 + 省外流向 TOP6） -->
        <div v-show="activeTab === 'flows'">
            <div class="bills-overview__charts">
                <section v-for="flow in flowPanels" :key="flow.ref" class="bills-overview__card">
                    <div class="bills-overview__card-head">
                        <div class="bills-overview__card-title">{{ flow.title }}</div>
                        <span class="bills-overview__tag">卡口+卫星定位+易港通</span>
                    </div>
                    <div :ref="flow.ref" class="bills-overview__chart bills-overview__chart--source" />
                </section>
            </div>
        </div>
    </div>
</template>

<script>
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 进口电子货运单情况分析弹窗（原 提箱单情况分析）：按新版原型渲染结构用假数据搭建
// 电子运单页签 = 双图（集卡进出场量+同比 / 集卡运价动向）+ 企业会员完成能力排名 TOP8 + 电子运单申请列表
const DATES = ['07-17', '07-18', '07-19', '07-21', '07-22', '07-25', '07-27', '07-30']
const IN_VOLUMES = [3.4, 3.9, 3.2, 2.8, 2.4, 1.9, 1.6, 1.2]
const OUT_VOLUMES = [2.1, 2.6, 2.3, 1.9, 1.5, 1.2, 1.0, 0.8]
const YOY_LINE = [10.2, 12.5, 11.8, 9.8, 8.6, 7.4, 6.2, 5.4]
const PRICE_DATES = ['07-17', '07-19', '07-21', '07-25', '07-27', '07-29', '07-30']
const PRICE_VALUES = [109.4, 108.6, 110.2, 109.8, 111.3, 110.5, 110.9]
const TOP_COMPANIES = [
    ['宁波甬舟物流有限公司', 86],
    ['宁波甬远运输有限公司', 72],
    ['宁波东海海运有限公司', 64],
    ['宁波兴运货运有限公司', 58],
    ['宁波浩航供应链有限公司', 52],
    ['宁波远洋物流有限公司', 46],
    ['宁波甬嘉供应链有限公司', 40],
    ['宁波镇海运输有限公司', 34]
]
// 流量流向页签数据见 data() 的 flowPanels（省内货源地 TOP7 / 省外流向 TOP6）

const BAR_STYLE = {
    borderRadius: [3, 3, 0, 0],
    color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
            { offset: 0, color: '#8FBFFF' },
            { offset: 1, color: '#2F6BFF' }
        ]
    }
}

export default {
    name: 'BillsOverview',
    props: {
        // 主面板带入的初始页签（bill 电子运单 / flows 流量流向）
        initialTab: {
            type: String,
            default: 'bills'
        }
    },
    data() {
        return {
            tabs: [
                { key: 'bills', label: '电子运单' },
                { key: 'flows', label: '流量流向' }
            ],
            activeTab: ['flows', 'bills'].includes(this.initialTab) ? this.initialTab : 'bills',
            panels: [
                { ref: 'stackRef', title: '集卡进出场量(总装/进港/出港)+同比', tags: ['易港通', '日/月/年更新'] },
                { ref: 'priceRef', title: '集卡运价动向分析', tags: ['易港通', '日/月/年更新'] }
            ],
            listColumns: ['运单号', '托运方', '承运企业', '车牌号', '货物名称', '货重(吨)'],
            waybillKeyword: '',
            listRows: Array.from({ length: 13 }, (unused, index) => {
                const random = seededRandom('waybill' + index)
                const pick = list => list[Math.floor(random() * list.length)]
                const platePool = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'
                let plate = '浙B'
                for (let i = 0; i < 5; i++) plate += platePool[Math.floor(random() * platePool.length)]
                return [
                    `YD2024102${String(index + 1).padStart(4, '0')}`,
                    pick(['北仑集司堆场', '梅山保税港区', '舟山港绿园堆场', '厚岁水泥泊位', '嘉化建材市场', '宁海模具产业园', '象山乌沙山泊位', '镇海炼化泊位', '大榭招商码头', '穿山港区堆场', '甬江港区仓库', '奉化港区堆场', '慈溪物流园']),
                    pick(['余姚物流集团', '甬绍物流公司', '中通物流公司', '华顺物流公司', '诚达货运公司', '甬舟联运公司', '北仑集运公司', '镇海石化运输公司']),
                    plate,
                    pick(['袋装水泥', '原料制品', '袋装油品', '模具设备', '冷冻水产', '钢材卷板', '化工原料', '纸箱日用品']),
                    (12 + random() * 30).toFixed(1)
                ]
            }),
            flowPanels: [
                {
                    ref: 'sourceRef',
                    title: '省内货源地 TOP7',
                    names: ['杭州', '绍兴', '台州', '金华', '嘉兴', '温州', '湖州'],
                    values: [186, 128, 96, 88, 64, 52, 38]
                },
                {
                    ref: 'outsideRef',
                    title: '省外流向 TOP6',
                    names: ['上海', '江苏', '安徽', '山东', '福建', '江西'],
                    values: [152, 72, 46, 32, 24, 18]
                }
            ],
            chartMap: {}
        }
    },
    computed: {
        filteredListRows() {
            if (!this.waybillKeyword) return this.listRows
            return this.listRows.filter(row => String(row[0]).includes(this.waybillKeyword))
        }
    },
    watch: {
        // 弹窗重复打开时主面板可能带不同的初始页签
        initialTab(value) {
            if (['flows', 'bills'].includes(value)) this.activeTab = value
        },
        // 页签 v-show 隐藏时宽高为 0，切入可见后再初始化/恢复对应图表
        activeTab(tab) {
            this.$nextTick(() => this.ensureTabCharts(tab))
        }
    },
    mounted() {
        this.$nextTick(() => this.ensureTabCharts(this.activeTab))
    },
    beforeDestroy() {
        Object.values(this.chartMap).forEach(chart => chart.dispose())
        this.chartMap = {}
    },
    methods: {
        // 行点击 → 上抛电子运单详情数据
        emitDetail(row) {
            this.$emit('detail', { waybillNo: row[0], shipper: row[1], carrier: row[2], plate: row[3], goods: row[4], weight: row[5] })
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        // 按页签懒初始化图表（已初始化过则只 resize，兼容隐藏期零尺寸）
        ensureTabCharts(tab) {
            const ensure = (refName, render) => {
                const el = this.$refs[refName]
                const el0 = Array.isArray(el) ? el[0] : el
                if (!el0) return
                if (!this.chartMap[refName]) {
                    const chart = this.$Echarts.init(el0, 'purple-light')
                    this.chartMap[refName] = chart
                    render(chart)
                } else {
                    this.chartMap[refName].resize()
                }
            }
            if (tab === 'flows') {
                this.flowPanels.forEach(flow => ensure(flow.ref, chart => this.renderFlowChart(chart, flow)))
                return
            }
            this.panels.forEach(panel => ensure(panel.ref, chart => this.renderPanelChart(chart, panel)))
            ensure('topRef', chart => this.renderTopChart(chart))
        },
        renderFlowChart(chart, flow) {
            // 横向条形：倒序让第一名在最上
            const names = flow.names.slice().reverse()
            const values = flow.values.slice().reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ axisPointer: { type: 'shadow' }, formatter: params => `${params[0].marker}${params[0].name} ${params[0].value} 万趟` }),
                grid: grid({ left: 2, right: 36, top: 10, bottom: 0, containLabel: true }),
                xAxis: valueAxis({
                    max: 200,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '趟次(万)',
                    type: 'bar',
                    barWidth: 14,
                    itemStyle: {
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
                    },
                    label: { show: true, position: 'right', color: '#2d4066', fontSize: 11 },
                    data: values
                }]
            }, true)
        },
        renderPanelChart(chart, panel) {
            if (panel.ref === 'stackRef') {
                // 堆叠柱（进港/出港）+ 同比折线，双 y 轴
                chart.setOption({
                    animationDuration: 600,
                    legend: { top: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: '#5b7295', fontSize: 11 }},
                    tooltip: tooltip({ axisPointer: { type: 'shadow' }}),
                    grid: grid({ left: 2, right: 2, top: 30, bottom: 0 }),
                    xAxis: categoryAxis(DATES, { axisLabel: axisLabel({ fontSize: 10, interval: 0 }) }),
                    yAxis: [
                        valueAxis({ max: 6, axisLabel: axisLabel({ fontSize: 10 }), splitLine: splitLine('rgba(148, 180, 220, 0.3)') }),
                        valueAxis({ max: 15, axisLabel: axisLabel({ fontSize: 10 }), splitLine: { show: false }})
                    ],
                    series: [
                        { name: '进港', type: 'bar', stack: 'total', barWidth: 16, itemStyle: { color: '#14B8A6' }, data: IN_VOLUMES },
                        { name: '出港', type: 'bar', stack: 'total', barWidth: 16, itemStyle: { color: '#2F6BFF' }, data: OUT_VOLUMES },
                        { name: '同比', type: 'line', yAxisIndex: 1, symbol: 'circle', symbolSize: 6, itemStyle: { color: '#FF9D5C' }, lineStyle: { color: '#FF9D5C', width: 2 }, data: YOY_LINE }
                    ]
                }, true)
                return
            }
            // 运价动向折线
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ trigger: 'axis', formatter: params => `${params[0].axisValue}<br />${params[0].marker}集卡运价 ${params[0].value}` }),
                grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
                xAxis: categoryAxis(PRICE_DATES, { axisLabel: axisLabel({ fontSize: 10, interval: 0 }) }),
                yAxis: valueAxis({
                    min: 100,
                    max: 135,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '集卡运价',
                    type: 'line',
                    data: PRICE_VALUES,
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 6,
                    itemStyle: { color: '#2F6BFF' },
                    lineStyle: { color: '#2F6BFF', width: 2 }
                }]
            }, true)
        },
        renderTopChart(chart) {
            // 横向条形：企业会员完成能力排名 TOP8（倒序让第一名在最上）
            const names = TOP_COMPANIES.map(item => item[0]).reverse()
            const values = TOP_COMPANIES.map(item => item[1]).reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ axisPointer: { type: 'shadow' }, formatter: params => `${params[0].marker}${params[0].name} ${params[0].value} 单` }),
                grid: grid({ left: 2, right: 30, top: 8, bottom: 0, containLabel: true }),
                xAxis: valueAxis({ max: 100, axisLabel: { show: false }, splitLine: { show: false }}),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '完成单量',
                    type: 'bar',
                    barWidth: 12,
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
.bills-overview {
    max-height: 860px;
    overflow-y: auto;
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: rgba(120, 150, 190, 0.4);
        border-radius: 3px;
    }
    &__tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 14px;
    }
    &__tab {
        padding: 5px 18px;
        color: #5b7295;
        font-size: 13px;
        background: #eef4ff;
        border: 1px solid #dbe8f8;
        border-radius: 16px;
        cursor: pointer;
        &.is-active {
            color: #fff;
            background: #2f7cf5;
            border-color: #2f7cf5;
        }
    }
    &__kpis {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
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
    // 双图行内的卡片不吃兄弟间距（放在兄弟规则之后才能覆盖）
    &__charts &__card { margin-top: 0; }
    &__charts + &__card { margin-top: 0; }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
        margin-right: auto;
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
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__count {
        padding: 0 7px;
        line-height: 16px;
        color: #8697ad;
        font-size: 12px;
        background: rgba(47, 124, 245, .08);
        border-radius: 8px;
    }
    &__chart {
        height: 220px;
    }
    &__chart--top {
        height: 260px;
    }
    &__chart--source {
        height: 260px;
    }
    &__filters {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: #5b7295;
        font-size: 12px;
        .el-input { width: 190px; }
    }
    &__empty {
        padding: 20px 0;
        color: #8697ad;
        font-size: 13px;
        text-align: center;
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
        &:nth-child(even):not(.bills-overview__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__export { margin-left: 0; }
}
</style>
