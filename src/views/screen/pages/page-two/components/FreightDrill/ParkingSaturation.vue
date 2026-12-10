<template>
    <div class="parking-saturation">
        <!-- 停车位利用率：整体利用率取真实接口 overview，细分维度为原型假数据 -->
        <section class="parking-saturation__card">
            <div class="parking-saturation__card-title">停车位利用率</div>
            <div ref="chart" class="parking-saturation__chart" />
        </section>

        <!-- 停车场饱和度清单（今日）：接口暂无单场饱和度，用原型清单假数据 -->
        <section class="parking-saturation__card">
            <div class="parking-saturation__card-head">
                <div class="parking-saturation__card-title">停车场饱和度清单(今日)</div>
                <span v-if="total !== null" class="parking-saturation__count">共 {{ total }} 条</span>
                <el-button size="mini" class="parking-saturation__export">导出</el-button>
            </div>
            <div class="parking-saturation__filters">
                <span>停车场名称</span>
                <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                <span>饱和等级</span>
                <el-select v-model="level" size="mini" class="parking-saturation__level">
                    <el-option v-for="option in levelOptions" :key="option" :label="option" :value="option" />
                </el-select>
            </div>
            <div class="parking-saturation__table">
                <div class="parking-saturation__row parking-saturation__row--head">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="row in filteredRows" :key="row[0]" class="parking-saturation__row parking-saturation__row--clickable" @click="emitDetail(row)">
                    <span v-for="(cell, index) in row" :key="index" :style="index === row.length - 1 ? levelStyle(cell) : null">{{ cell }}</span>
                </div>
                <div v-if="!filteredRows.length" class="parking-saturation__empty">暂无匹配的停车场</div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { tooltip } from '@/views/screen/utils/chartOption'

// 县市区占比情况（停车场）弹窗：环形图用真实 overview 利用率；单场饱和度接口未就绪，用原型清单假数据
const LEVELS = ['高', '中', '低']
const ROWS = [
    ['北仑集运中心停车场', '北仑区', '88%', '12%', '高'],
    ['梅山保税港停车场', '北仑区', '85%', '15%', '高'],
    ['大榭环岛停车场', '北仑区', '82%', '18%', '中'],
    ['镇海港区西停车场', '镇海区', '76%', '24%', '中'],
    ['穿山港区配套停车场', '北仑区', '73%', '27%', '中'],
    ['甬江集卡驿站', '江北区', '69%', '31%', '低'],
    ['北仑第二集装箱停车场', '宁海县', '66%', '34%', '低'],
    ['霞浦物流园停车场', '北仑区', '61%', '39%', '低'],
    ['镇海炼化配套停车场', '北仑区', '58%', '42%', '低'],
    ['宁波舟山港调度停车场', '北仑区', '52%', '48%', '低']
]

export default {
    name: 'ParkingSaturation',
    mixins: [EChartMixin],
    props: {
        // /v1/freight/parking/overview 的 overview：utilizationRate / vacancyRate 为真实值
        overview: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            columns: ['停车场名称', '所在区县', '停车位利用率', '空置率', '饱和等级'],
            keyword: '',
            level: '全部等级',
            levelOptions: ['全部等级', ...LEVELS],
            rows: ROWS
        }
    },
    computed: {
        usedRate() {
            const rate = Number(this.overview && this.overview.utilizationRate)
            return Number.isFinite(rate) ? rate.toFixed(1) : '72.0'
        },
        freeRate() {
            const rate = Number(this.overview && this.overview.vacancyRate)
            return Number.isFinite(rate) ? rate.toFixed(1) : (100 - Number(this.usedRate)).toFixed(1)
        },
        filteredRows() {
            return this.rows.filter(row => {
                if (this.keyword && !String(row[0]).includes(this.keyword)) return false
                return this.level === '全部等级' || row[4] === this.level
            })
        },
        total() {
            return this.filteredRows.length
        }
    },
    watch: {
        usedRate() {
            this.renderChart(true)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        // 行点击 → 上抛饱和详情数据（名称/区县为真实口径，利用率/空置率/等级为清单假数据）
        emitDetail(row) {
            this.$emit('detail', { name: row[0], regionName: row[1], utilization: row[2], vacancy: row[3], level: row[4] })
        },
        // 饱和等级：高=红、中=橙、低=绿，内联样式直接上色（避免依赖类名渲染）
        levelStyle(level) {
            const colors = { 高: '#d84545', 中: '#e6822a', 低: '#14a06e' }
            return { color: colors[level] || '#2d4066', fontWeight: 600 }
        },
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            const data = [
                { name: '已使用', value: this.usedRate, color: '#2F6BFF' },
                // 空闲段用可见的浅蓝（近白在白色卡片上会隐形）
                { name: '空闲', value: this.freeRate, color: '#A9C9F8' }
            ]
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    formatter: params => `${params.marker}${params.name} ${params.value}%`
                }),
                series: [{
                    type: 'pie',
                    radius: ['52%', '74%'],
                    center: ['50%', '50%'],
                    itemStyle: { borderColor: '#fff', borderWidth: 2 },
                    label: {
                        color: '#8697ad',
                        fontSize: 12,
                        formatter: '{b}\n{c}%'
                    },
                    labelLine: { length: 14, length2: 10, lineStyle: { color: '#b9d3f5' }},
                    data: data.map(item => ({ name: item.name, value: item.value, itemStyle: { color: item.color }}))
                }],
                // 环心总量标识（原型同款 100%）
                graphic: [{
                    type: 'text',
                    left: 'center',
                    top: 'center',
                    style: {
                        text: '100%',
                        textAlign: 'center',
                        fill: '#2d4066',
                        fontSize: 18,
                        fontWeight: 700
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.parking-saturation {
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
        gap: 10px;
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
    &__count {
        color: #8697ad;
        font-size: 12px;
        // 「共 N 条」带圈样式，紧跟标题（与原型一致）
        padding: 0 7px;
        line-height: 16px;
        background: rgba(47, 124, 245, .08);
        border-radius: 8px;
    }
    &__chart {
        height: 230px;
    }
    &__filters {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: #5b7295;
        font-size: 12px;
        .el-input { width: 170px; }
    }
    &__level { width: 120px; }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        grid-template-columns: 2fr 1fr 1.2fr 1fr 0.9fr;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.parking-saturation__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__empty {
        padding: 20px 0;
        color: #8697ad;
        font-size: 13px;
        text-align: center;
    }
    &__export { margin-left: auto; }
}
</style>
