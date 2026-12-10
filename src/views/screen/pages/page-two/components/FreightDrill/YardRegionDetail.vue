<template>
    <div class="yard-region-detail">
        <div class="yard-region-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="yard-region-detail__crumb-from">来自 县市区占比情况（堆场）</span>
            <button class="yard-region-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 区县堆场概况：KPI + 档案字段（数据源标记 易港通·堆场储备库） -->
        <section class="yard-region-detail__card">
            <div class="yard-region-detail__card-head">
                <div class="yard-region-detail__card-title">区县堆场概况</div>
                <span class="yard-region-detail__tag">易港通 · 堆场储备库</span>
                <span class="yard-region-detail__tag yard-region-detail__tag--day">日更新</span>
            </div>
            <div class="yard-region-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="yard-region-detail__kpi">
                    <div class="yard-region-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="yard-region-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="yard-region-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="yard-region-detail__kv">
                    <span class="yard-region-detail__kv-label">{{ item.label }}</span>
                    <span class="yard-region-detail__kv-value" :style="item.style">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月本区县堆场预约趋势 -->
        <section class="yard-region-detail__card">
            <div class="yard-region-detail__card-title">近 12 个月本区县堆场预约（单）</div>
            <div ref="chart" class="yard-region-detail__chart" />
        </section>

        <!-- 本区县堆场清单 -->
        <section class="yard-region-detail__card">
            <div class="yard-region-detail__card-head">
                <div class="yard-region-detail__card-title">本区县堆场清单</div>
                <el-button size="mini" class="yard-region-detail__export">导出</el-button>
            </div>
            <div class="yard-region-detail__table">
                <div class="yard-region-detail__row yard-region-detail__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="yard in yards" :key="yard[0]" class="yard-region-detail__row" :style="gridStyleOf(columns.length)">
                    <template v-for="(cell, index) in yard">
                        <span v-if="index === yard.length - 1" :key="index + '-level'" :style="levelStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
            </div>
        </section>

        <!-- 各区县预约与空箱率 -->
        <section class="yard-region-detail__card">
            <div class="yard-region-detail__card-head">
                <div class="yard-region-detail__card-title">各区县预约与空箱率</div>
                <el-button size="mini" class="yard-region-detail__export">导出</el-button>
            </div>
            <div class="yard-region-detail__table">
                <div class="yard-region-detail__row yard-region-detail__row--head" :style="gridStyleOf(regionColumns.length)">
                    <span v-for="column in regionColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="region in regions" :key="region[0]" class="yard-region-detail__row" :style="gridStyleOf(regionColumns.length)">
                    <span v-for="(cell, index) in region" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 堆场县市区占比详情二级页：接口未就绪，用明细清单点击行派生的确定性假数据搭建页面
const LEVEL_COLORS = { 高: '#d84545', 中: '#e6822a', 低: '#14a06e' }
const LEVEL_POOL = ['高', '中', '低']
const YARD_POOL = ['北仑三期集装箱堆场', '梅山保税港区堆场', '甬舟联运堆场', '镇海石化堆场', '大榭中油燃料堆场', '北仑第二集装箱堆场', '宁波梅山保税堆场', '宁海强蛟港区堆场']

export default {
    name: 'YardRegionDetail',
    mixins: [EChartMixin],
    props: {
        // 明细清单点击行：name/regionName/capacity(堆场容量)/level(状态)
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const random = seededRandom(this.row.regionName + 'yd')
        // 区县口径假数据：堆场数 3~8、箱区容量 20~60 万TEU、平均空箱率 38%~55%
        const yardCount = 3 + Math.floor(random() * 6)
        const capacityWan = (20 + random() * 40).toFixed(0)
        const emptyRate = (38 + random() * 17).toFixed(1) + '%'
        const reservation = 80 + Math.floor(random() * 240)
        const occupiedWan = (Number(capacityWan) * (1 - parseFloat(emptyRate) / 100)).toFixed(0)
        const share = (8 + random() * 10).toFixed(1) + '%'
        // 本区县堆场清单：点击行置顶，其余从堆场池取（同区县）
        const names = [this.row.name, ...YARD_POOL.filter(name => name !== this.row.name).slice(0, 5)]
        const yards = names.map((name, index) => {
            const capacity = 2000 + Math.floor(random() * 10000)
            return [
                name,
                this.row.regionName || '-',
                capacity.toLocaleString(),
                (80 + Math.floor(random() * 240)).toLocaleString(),
                (35 + random() * 30).toFixed(1) + '%',
                index === 0 && LEVEL_POOL.includes(this.row.level) ? this.row.level : LEVEL_POOL[Math.floor(random() * 3)]
            ]
        })
        return {
            kpis: [
                { label: '本区县堆场数', value: String(yardCount), unit: ' 个' },
                { label: '箱区容量', value: capacityWan, unit: ' 万TEU' },
                { label: '今日预约', value: reservation.toLocaleString(), unit: ' 单' },
                { label: '平均空箱率', value: emptyRate, unit: '' }
            ],
            kvList: [
                { label: '堆场', value: this.row.name || '-' },
                { label: '堆场数', value: `${yardCount} 个` },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '箱区容量', value: `${capacityWan} 万TEU` },
                { label: '当前在场', value: `${occupiedWan} 万TEU` },
                { label: '平均空箱率', value: emptyRate },
                { label: '今日预约', value: `${reservation.toLocaleString()} 单` },
                { label: '占全市堆场', value: share },
                { label: '统计时间', value: '2026-11-11 08:00' },
                { label: '数据来源', value: '易港通 · 堆场备案库' }
            ],
            columns: ['堆场名称', '所在区县', '箱区容量(TEU)', '今日预约', '空箱率', '饱和等级'],
            yards,
            regionColumns: ['区县', '堆场数', '箱区容量(万TEU)', '平均空箱率'],
            // 各区县预约与空箱率：原型同款假数据
            regions: [
                ['海曙区', '6', '11.1', '54.0%'],
                ['江北区', '7', '3.7', '55.3%'],
                ['北仑区', '3', '0.3', '44.7%'],
                ['鄞州区', '5', '12.9', '47.1%'],
                ['慈溪市', '11', '4.8', '57.8%'],
                ['奉化区', '2', '9.4', '40.5%']
            ]
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        levelStyle(level) {
            return { color: LEVEL_COLORS[level] || '#2d4066', fontWeight: 600 }
        },
        renderChart() {
            if (!this.chart) return
            const random = seededRandom(this.row.regionName + 'month')
            const months = []
            const base = new Date()
            for (let i = 11; i >= 0; i--) {
                const date = new Date(base.getFullYear(), base.getMonth() - i, 1)
                months.push(`${String(date.getFullYear()).slice(2)}-${String(date.getMonth() + 1).padStart(2, '0')}`)
            }
            // 月预约量 1,000~1,500 单区间波动
            const values = months.map((month, index) => 1000 + Math.floor(seededRandom(this.row.regionName + 'm' + index)() * 500))
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}堆场预约 ${params[0].value.toLocaleString()} 单`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '堆场预约',
                    type: 'line',
                    data: values,
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 7,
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
                                { offset: 0, color: 'rgba(47, 124, 245, 0.25)' },
                                { offset: 1, color: 'rgba(47, 124, 245, 0.02)' }
                            ]
                        }
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.yard-region-detail {
    // 设计画布 1080 下弹窗正文可用高度（卡片区 1000 - 头部/边框/内边距），超出部分内部滚动
    max-height: 860px;
    overflow-y: auto;
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: rgba(120, 150, 190, 0.4);
        border-radius: 3px;
    }
    &__breadcrumb {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        color: #8697ad;
        font-size: 12px;
        strong { color: #2d4066; }
    }
    &__back {
        margin-left: auto;
        color: #2f7cf5;
        border: 0;
        background: transparent;
        cursor: pointer;
    }
    &__card {
        padding: 14px 16px;
        margin-bottom: 14px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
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
    &__card > &__card-title {
        margin-bottom: 12px;
    }
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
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
    &__kv-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1px;
        background: #e2ecf9;
        border: 1px solid #e2ecf9;
        border-radius: 8px;
        overflow: hidden;
    }
    &__kv {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: #fff;
        font-size: 12px;
    }
    &__kv-label { flex-shrink: 0; color: #8697ad; }
    &__kv-value { color: #2d4066; }
    &__chart {
        height: 220px;
        margin-top: 4px;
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
        &:nth-child(even):not(.yard-region-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
