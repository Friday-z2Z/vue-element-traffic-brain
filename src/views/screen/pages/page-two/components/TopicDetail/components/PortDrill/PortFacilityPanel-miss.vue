<template>
    <div class="port-drill__stack">
        <div class="port-drill__tabs">
            <button :class="['port-drill__tab', { 'is-active': facilityTab === 'parking' }]" type="button" @click="facilityTab = 'parking'">停车场</button>
            <button :class="['port-drill__tab', { 'is-active': facilityTab === 'yard' }]" type="button" @click="facilityTab = 'yard'">堆场</button>
        </div>

        <!-- 停车场：区县分布柱图 + 类型构成 3D 环图 + 停车场列表 -->
        <div v-if="facilityTab === 'parking'" key="parking" class="port-drill__stack">
            <div class="port-drill__row2">
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ parkingDist.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div ref="parkingDistChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ parkingTypeTitle }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div class="port-drill__pie">
                        <div class="port-drill__pie-wrap">
                            <Pie3DChart :data="parkingTypePie" :distance="140" unit="个" />
                            <div class="port-drill__pie-center">
                                <strong>{{ parkingTypeTotal }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="port-drill__legend">
                            <li v-for="item in parkingTypePie" :key="item.name">
                                <i class="port-drill__dot" :style="{ backgroundColor: item.color }" />
                                <span class="port-drill__legend-name">{{ item.name }}</span>
                                <span class="port-drill__legend-value">{{ item.value }}</span>
                                <span class="port-drill__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>
            </div>

            <section class="port-drill__card">
                <div class="port-drill__head">
                    <h4>停车场列表</h4>
                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                    <span class="port-drill__total">共 {{ filteredParkingRows.length }} 条</span>
                    <el-button size="mini" type="primary" plain @click="onParkingExport">导出</el-button>
                </div>
                <div class="port-drill__filter">
                    <span>停车场名称</span>
                    <el-input v-model.trim="parkingKeyword" size="mini" clearable placeholder="请输入关键词" />
                    <span>所在区县</span>
                    <el-select v-model="parkingRegion" size="mini">
                        <el-option label="全部区县" value="" />
                        <el-option v-for="name in districtLabels" :key="name" :label="name" :value="name" />
                    </el-select>
                    <span>类型</span>
                    <el-select v-model="parkingType" size="mini">
                        <el-option label="全部类型" value="" />
                        <el-option v-for="item in parkingTypeOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                </div>
                <div class="port-drill__table">
                    <div class="port-drill__tr is-head" :style="parkingGridStyle">
                        <span v-for="col in parkingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                    </div>
                    <div class="port-drill__tbody">
                        <div v-for="row in filteredParkingRows" :key="row.name" class="port-drill__tr is-clickable" :style="parkingGridStyle" @click="openDetail('parking', row)">
                            <span v-for="col in parkingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                <i v-if="col.key === 'type'" :class="['port-drill__badge', row.type === '港内' ? 'is-blue' : 'is-gray']">{{ row.type }}</i>
                                <template v-else>{{ row[col.key] }}</template>
                            </span>
                        </div>
                    </div>
                    <div v-if="!filteredParkingRows.length" class="port-drill__empty">暂无匹配数据</div>
                </div>
            </section>
        </div>

        <!-- 堆场：区县分布柱图 + 能力与预约柱线组合图 + 堆场列表 -->
        <div v-else key="yard" class="port-drill__stack">
            <div class="port-drill__row2">
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ yardDist.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div ref="yardDistChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ yardCombo.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                        <span class="port-drill__tag is-warn">易拥堵</span>
                        <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                    </div>
                    <div ref="yardComboChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
            </div>

            <section class="port-drill__card">
                <div class="port-drill__head">
                    <h4>堆场列表</h4>
                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                    <span class="port-drill__total">共 {{ filteredYardRows.length }} 条</span>
                    <el-button size="mini" type="primary" plain @click="onYardExport">导出</el-button>
                </div>
                <div class="port-drill__filter">
                    <span>堆场名称</span>
                    <el-input v-model.trim="yardKeyword" size="mini" clearable placeholder="请输入关键词" />
                    <span>所在区县</span>
                    <el-select v-model="yardRegion" size="mini">
                        <el-option label="全部区县" value="" />
                        <el-option v-for="name in districtLabels" :key="name" :label="name" :value="name" />
                    </el-select>
                </div>
                <div class="port-drill__table">
                    <div class="port-drill__tr is-head" :style="yardGridStyle">
                        <span v-for="col in yardColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                    </div>
                    <div class="port-drill__tbody">
                        <div v-for="row in filteredYardRows" :key="row.name" class="port-drill__tr is-clickable" :style="yardGridStyle" @click="openDetail('yard', row)">
                            <span v-for="col in yardColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                        </div>
                    </div>
                    <div v-if="!filteredYardRows.length" class="port-drill__empty">暂无匹配数据</div>
                </div>
            </section>
        </div>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { exportCsv, lightBarOption, lightComboOption, lightLineOption } from './shared-miss'
import { getContainerEnterpriseDetail } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'

// 区县下拉选项
const districtLabels = ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市']

// 3D 环图配色：接口饼图数据按顺序取色
const PIE_COLORS = ['#2D7CFF', '#1B63D9', '#17C0BC', '#8B72E8', '#5AA0FF', '#2D87FF']

// TODO-miss 停车场/堆场明细行数据无接口，以下列表为演示数据
const parkingRows = [
    { name: '北仑集运中心停车场', region: '北仑区', spaces: 375, bookings: 60, type: '港内' },
    { name: '梅山保税停车场', region: '北仑区', spaces: 192, bookings: 115, type: '外部' },
    { name: '大榭岛停车楼', region: '北仑区', spaces: 705, bookings: 170, type: '港内' },
    { name: '镇海港区西停车场', region: '镇海区', spaces: 344, bookings: 225, type: '外部' },
    { name: '穿山港区配套停车场', region: '北仑区', spaces: 237, bookings: 280, type: '港内' },
    { name: '甬江集卡驿站', region: '江北区', spaces: 173, bookings: 335, type: '外部' },
    { name: '甬港物流园停车场', region: '北仑区', spaces: 735, bookings: 390, type: '港内' },
    { name: '北仑港区二号停车场', region: '北仑区', spaces: 286, bookings: 145, type: '外部' }
]

const yardRows = [
    { name: '北仑二期堆场', region: '北仑区', capacity: 4937, empty: '39%', bookings: 120 },
    { name: '北仑三期堆场', region: '北仑区', capacity: 4059, empty: '36%', bookings: 200 },
    { name: '梅山国际堆场', region: '北仑区', capacity: 6421, empty: '33%', bookings: 280 },
    { name: '大榭招商堆场', region: '北仑区', capacity: 4747, empty: '42%', bookings: 360 },
    { name: '穿山港区堆场', region: '北仑区', capacity: 8252, empty: '40%', bookings: 440 },
    { name: '甬舟联运堆场', region: '奉化区', capacity: 6062, empty: '43%', bookings: 520 },
    { name: '临港工业堆场', region: '象山县', capacity: 5458, empty: '35%', bookings: 600 },
    { name: '镇海集装箱堆场', region: '宁海县', capacity: 6324, empty: '33%', bookings: 680 }
]

const parkingColumns = [
    { key: 'name', label: '停车场名称' },
    { key: 'region', label: '所在区县' },
    { key: 'spaces', label: '停车位数（个）', num: true },
    { key: 'bookings', label: '今日预约量（单）', num: true },
    { key: 'type', label: '类型' }
]

const yardColumns = [
    { key: 'name', label: '堆场名称' },
    { key: 'region', label: '所在区县' },
    { key: 'capacity', label: '堆场能力（TEU）', num: true },
    { key: 'empty', label: '空箱率', num: true },
    { key: 'bookings', label: '今日预约量（单）', num: true }
]

// 涉港企业分析弹窗·配套设施分析页签：停车场（s3）/ 堆场（s4）子页签内容；
// 列表行点击触发 detail 事件（父弹窗显隐切换详情视图，非二级弹窗）；
// 图表接口对接：接口成功覆盖，NO_DATA 置空，请求失败显示空态
export default {
    name: 'PortFacilityPanel',
    components: { Pie3DChart },
    props: {
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            facilityTab: 'parking',
            parkingKeyword: '',
            parkingRegion: '',
            parkingType: '',
            yardKeyword: '',
            yardRegion: '',
            districtLabels,
            parkingTypeOptions: ['港内', '外部'],
            parkingColumns,
            yardColumns,
            // 区县分布柱图（s3/s4 接口返回后覆盖）
            parkingDist: { title: '各区县停车场数量分布', labels: [], values: [] },
            yardDist: { title: '各区县堆场数量分布', labels: [], values: [] },
            // 停车场类型构成饼图（s3）
            parkingTypeTitle: '停车场类型构成',
            parkingTypeGroups: [],
            // 堆场能力与预约柱线组合（s4）：单系列时 bars 有值 line 为空，退化为折线
            yardCombo: { title: '堆场能力与预约统计（可选时间）', labels: [], bars: [], line: [] },
            charts: []
        }
    },
    computed: {
        parkingGridStyle() {
            return { gridTemplateColumns: '1.8fr 1fr 1.2fr 1.3fr 0.8fr' }
        },
        yardGridStyle() {
            return { gridTemplateColumns: '1.6fr 1fr 1.3fr 0.9fr 1.3fr' }
        },
        parkingTypeTotal() {
            return this.parkingTypeGroups.reduce((sum, item) => sum + item.value, 0)
        },
        parkingTypePie() {
            const total = this.parkingTypeTotal
            return this.parkingTypeGroups.map(item => ({
                ...item,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0'
            }))
        },
        filteredParkingRows() {
            return parkingRows.filter(row =>
                (!this.parkingKeyword || row.name.includes(this.parkingKeyword)) &&
                (!this.parkingRegion || row.region === this.parkingRegion) &&
                (!this.parkingType || row.type === this.parkingType))
        },
        filteredYardRows() {
            return yardRows.filter(row =>
                (!this.yardKeyword || row.name.includes(this.yardKeyword)) &&
                (!this.yardRegion || row.region === this.yardRegion))
        }
    },
    watch: {
        // 子页签切换后重画当前可见图表（切走时 DOM 被移除）
        facilityTab() {
            this.$nextTick(this.draw)
        }
    },
    mounted() {
        // 先按演示值绘制，停车场（s3）/ 堆场（s4）接口返回后重画
        this.fetchParking()
        this.fetchYard()
        this.draw()
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        openDetail(type, row) {
            this.$emit('detail', { type, row })
        },
        onParkingExport() {
            exportCsv('停车场列表', parkingColumns.map(col => col.label), this.filteredParkingRows.map(row => parkingColumns.map(col => row[col.key])))
        },
        onYardExport() {
            exportCsv('堆场列表', yardColumns.map(col => col.label), this.filteredYardRows.map(row => yardColumns.map(col => row[col.key])))
        },
        dispose() {
            this.charts.forEach(chart => chart.dispose())
            this.charts = []
        },
        // 停车场（s3）：区县分布柱图 + 类型构成饼图
        fetchParking() {
            getContainerEnterpriseDetail({ section: 's3', dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：柱图置空、环图置空
                    this.parkingDist = { ...this.parkingDist, values: [] }
                    this.parkingTypeGroups = []
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const barChart = charts.find(item => item.kind === 'bar')
                if (barChart && Array.isArray(barChart.x)) {
                    const first = (barChart.series && barChart.series[0]) || {}
                    this.parkingDist = {
                        title: barChart.title || this.parkingDist.title,
                        labels: barChart.x,
                        values: Array.isArray(first.data) ? first.data.map(value => toNum(value, 0)) : []
                    }
                }
                const pieChart = charts.find(item => item.kind === 'pie')
                if (pieChart && Array.isArray(pieChart.data) && pieChart.data.length) {
                    this.parkingTypeTitle = pieChart.title || this.parkingTypeTitle
                    this.parkingTypeGroups = pieChart.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 堆场（s4）：区县分布柱图 + 能力与预约柱线组合（单系列退化为折线）
        fetchYard() {
            getContainerEnterpriseDetail({ section: 's4', dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.yardDist = { ...this.yardDist, values: [] }
                    this.yardCombo = { ...this.yardCombo, bars: [], line: [] }
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const barChart = charts.find(item => item.kind === 'bar')
                if (barChart && Array.isArray(barChart.x)) {
                    const first = (barChart.series && barChart.series[0]) || {}
                    this.yardDist = {
                        title: barChart.title || this.yardDist.title,
                        labels: barChart.x,
                        values: Array.isArray(first.data) ? first.data.map(value => toNum(value, 0)) : []
                    }
                }
                const trendChart = charts.find(item => item.kind !== 'bar' && item.kind !== 'pie')
                if (trendChart && Array.isArray(trendChart.x)) {
                    const seriesList = trendChart.series || []
                    this.yardCombo = {
                        title: trendChart.title || this.yardCombo.title,
                        labels: trendChart.x,
                        bars: Array.isArray((seriesList[0] || {}).data) ? seriesList[0].data.map(value => toNum(value, 0)) : [],
                        line: Array.isArray((seriesList[1] || {}).data) ? seriesList[1].data.map(value => toNum(value, 0)) : []
                    }
                }
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        draw() {
            this.dispose()
            // 堆场组合图双轴上限按数据自适应：4 等分向上取整（保留 1 位小数步长）
            const barMax = this.yardCombo.bars.length ? Math.max(...this.yardCombo.bars) : 0
            const lineMax = this.yardCombo.line.length ? Math.max(...this.yardCombo.line) : 0
            const barStep = Math.max(Math.ceil(barMax * 10 / 4) / 10, 0.5)
            const lineStep = Math.max(Math.ceil(lineMax * 10 / 4) / 10, 0.5)
            const options = [
                ['parkingDistChart', lightBarOption(this.parkingDist.labels, this.parkingDist.values)],
                ['yardDistChart', lightBarOption(this.yardDist.labels, this.yardDist.values)]
            ]
            // 能力与预约：双系列柱线组合；单系列退化为折线
            if (this.yardCombo.bars.length && this.yardCombo.line.length) {
                options.push(['yardComboChart', lightComboOption(this.yardCombo.labels, this.yardCombo.bars, this.yardCombo.line, [
                    { max: barStep * 4, interval: barStep },
                    { max: lineStep * 4, interval: lineStep }
                ])])
            } else {
                const values = this.yardCombo.bars.length ? this.yardCombo.bars : this.yardCombo.line
                options.push(['yardComboChart', lightLineOption(this.yardCombo.labels, values)])
            }
            options.forEach(([ref, option]) => {
                const el = this.$refs[ref]
                if (!el) return
                const chart = echarts.init(Array.isArray(el) ? el[0] : el)
                chart.setOption(option)
                this.charts.push(chart)
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
