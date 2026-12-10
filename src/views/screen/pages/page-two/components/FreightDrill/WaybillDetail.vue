<template>
    <div class="waybill-detail">
        <div class="waybill-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.waybillNo }}</strong></span>
            <span class="waybill-detail__crumb-from">来自 进口电子货运单情况分析</span>
            <button class="waybill-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 运单信息：KPI + 档案字段（数据源标记 易港通·电子运单） -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">运单信息</div>
                <span class="waybill-detail__tag">易港通 · 电子运单</span>
                <span class="waybill-detail__tag waybill-detail__tag--day">日更新</span>
            </div>
            <div class="waybill-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="waybill-detail__kpi">
                    <div class="waybill-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="waybill-detail__kpi-value" :style="kpi.style">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="waybill-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="waybill-detail__kv">
                    <span class="waybill-detail__kv-label">{{ item.label }}</span>
                    <span class="waybill-detail__kv-value" :style="item.style">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 本单各环节耗时 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-title">本单各环节耗时（分钟）</div>
            <div ref="chart" class="waybill-detail__chart" />
        </section>

        <!-- 运单节点轨迹 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">运单节点轨迹</div>
                <el-button size="mini" class="waybill-detail__export">导出</el-button>
            </div>
            <div class="waybill-detail__table">
                <div class="waybill-detail__row waybill-detail__row--head" :style="gridStyleOf(trackColumns.length, true)">
                    <span v-for="column in trackColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="track in tracks" :key="track[0] + track[1]" class="waybill-detail__row" :style="gridStyleOf(trackColumns.length, true)">
                    <template v-for="(cell, index) in track">
                        <span v-if="index === track.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
            </div>
        </section>

        <!-- 关联单证 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">关联单证</div>
                <el-button size="mini" class="waybill-detail__export">导出</el-button>
            </div>
            <div class="waybill-detail__table">
                <div class="waybill-detail__row waybill-detail__row--head" :style="gridStyleOf(docColumns.length)">
                    <span v-for="column in docColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="doc in docs" :key="doc[0] + doc[1]" class="waybill-detail__row" :style="gridStyleOf(docColumns.length)">
                    <template v-for="(cell, index) in doc">
                        <span v-if="index === doc.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 电子运单详情二级页：接口未就绪，用申请列表点击行派生的确定性假数据搭建页面
// 环节耗时横轴为相邻节点间隔；节点轨迹 7 节点（申报→接单→装货→在途→卸货→签收→结算）
const STAGE_CATS = ['申报→接单', '接单→装货', '装货→在途', '在途→卸货', '卸货→签收', '签收→结算']
const STAGE_BASES = [12, 25, 35, 130, 10, 8]
const STATUS_COLORS = { 已完成: '#14a06e', 进行中: '#e6822a', 已到场: '#14a06e', 待执行: '#e6822a', 待结算: '#d84545' }
// 节点轨迹：7 节点（时间/节点/作业地点/状态）
const NODES = [
    ['2026-11-08 09:23', '申报', '镇海区·招宝山街道'],
    ['2026-11-08 09:35', '接单', '镇海区·招宝山街道'],
    ['2026-11-08 10:09', '装货', '镇海区·宁波港贵驷作业区'],
    ['2026-11-08 10:55', '在途', '在途（镇海区 → 北仑区，GPS 信号中）'],
    ['2026-11-08 14:25', '卸货', '北仑港区·大榭招商码头'],
    ['2026-11-08 15:03', '签收', '北仑港区·大榭招商码头'],
    ['2026-11-08 15:55', '结算', '甬港渡·在线结算']
]
// 关联单证：单证类型/单证编号/流转时间/状态
const DOCS = [
    ['电子运单', '', '2026-11-08 09:23', '已完成'],
    ['进港单', '-ZD', '2026-11-08 10:09', '已完成'],
    ['离港单', '-LG', '2026-11-08 10:09', '已完成'],
    ['回单', '-HD', '2026-11-08 15:03', '进行中'],
    ['出口报关单', '-BG', '2026-11-08 09:35', '已完成']
]

export default {
    name: 'WaybillDetail',
    mixins: [EChartMixin],
    props: {
        // 申请列表点击行：waybillNo/shipper/carrier/plate/goods/weight
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const random = seededRandom(this.row.waybillNo)
        const statusPool = ['运输中', '已卸货', '已结算']
        const status = statusPool[Math.floor(random() * statusPool.length)]
        const statusColor = status === '已卸货' ? '#14a06e' : (status === '已结算' ? '#2d4066' : '#e6822a')
        // 节点进度：已完成节点数 / 总节点数（3~7）
        const doneNodes = 3 + Math.floor(random() * 5)
        return {
            kpis: [
                { label: '货重', value: this.row.weight || '-', unit: ' 吨', style: {}},
                { label: '运单状态', value: status, unit: '', style: { color: statusColor }},
                { label: '申报时长', value: String(8 + Math.floor(random() * 12)), unit: ' 分钟', style: {}},
                { label: '节点进度', value: `${Math.min(doneNodes, 7)}/7`, unit: '', style: {}}
            ],
            kvList: [
                { label: '运单号', value: this.row.waybillNo || '-' },
                { label: '运单类型', value: this.pick(['出口 · 集卡', '进口 · 集卡']) },
                { label: '托运方', value: this.row.shipper || '-' },
                { label: '承运企业', value: this.row.carrier || '-' },
                { label: '车牌号', value: this.row.plate || '-' },
                { label: '驾驶员 / 电话', value: `${this.pick(['陈晓东', '王建国', '李志强'])} 0574-${86000000 + Math.floor(random() * 1000000)}` },
                { label: '货物名称', value: this.row.goods || '-' },
                { label: '箱号 / 箱型', value: `COSU${1999000 + Math.floor(random() * 9999)} / ${this.pick(['45HQ', '40HQ', '20GP'])}` },
                { label: '箱量', value: `${1 + Math.floor(random() * 2)} 箱` },
                { label: '货重', value: `${this.row.weight || '-'} 吨` },
                { label: '起运地', value: this.pick(['镇海区', '北仑区']) },
                { label: '目的地', value: this.pick(['北仑区', '奉化区', '慈溪市']) },
                { label: '申报时间', value: '2026-11-08 09:23' },
                { label: '当前节点', value: NODES[Math.min(doneNodes, 6)][1], style: { color: statusColor }},
                { label: '数据来源', value: '易港通 · 电子运单' },
                { label: '更新时间', value: '2026-11-08 11:01' }
            ],
            trackColumns: ['时间', '节点', '作业地点', '状态'],
            tracks: NODES.map((node, index) => {
                const done = index < doneNodes
                const nodeStatus = done ? '已完成' : (index === doneNodes ? '进行中' : '待执行')
                return [node[0], node[1], node[2], nodeStatus]
            }),
            docColumns: ['单证类型', '单证编号', '流转时间', '状态'],
            docs: DOCS.map(doc => [doc[0], `${this.row.waybillNo}${doc[1]}`, doc[2], doc[3]])
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        pick(list) {
            return list[Math.floor(seededRandom(this.row.waybillNo + 'pick' + list.length)() * list.length)] || list[0]
        },
        gridStyleOf(count, isTrack = false) {
            return { gridTemplateColumns: isTrack ? '2fr 0.7fr 4fr 1fr' : `repeat(${count}, minmax(0, 1fr))` }
        },
        statusStyle(status) {
            return { color: STATUS_COLORS[status] || '#2d4066', fontWeight: 600 }
        },
        renderChart() {
            if (!this.chart) return
            const random = seededRandom(this.row.waybillNo + 'stage')
            const values = STAGE_BASES.map(base => Math.max(4, Math.round(base * (0.8 + random() * 0.4))))
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].marker}${params[0].axisValue} ${params[0].value} 分钟`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(STAGE_CATS, { axisLabel: axisLabel({ fontSize: 10, interval: 0 }) }),
                yAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '环节耗时',
                    type: 'bar',
                    barWidth: 26,
                    itemStyle: {
                        borderRadius: [4, 4, 0, 0],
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
                    },
                    data: values
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.waybill-detail {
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
        background: #fff;
        border: 0;
        border-radius: 8px;
        overflow: hidden;
    }
    &__kv {
        display: flex;
        gap: 8px;
        padding: 10px 4px;
        border-bottom: 1px dashed #e2ecf9;
        background: #fff;
        font-size: 12px;
    }
    &__kv-label { flex-shrink: 0; color: #8697ad; }
    &__kv-value { color: #192b48; font-weight: 600; overflow-wrap: anywhere; }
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
        &:nth-child(even):not(.waybill-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
