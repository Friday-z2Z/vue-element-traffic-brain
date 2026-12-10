<template>
    <div ref="wrap" class="district-stat" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { filterState } from '../../filterStore'
import { buildOption } from './chart'
import { loadAllStations, stationRowsFrom } from '../../../../travel/query'
import { DISTRICT_CENTER, districtFullName, locateOnMap } from '../../../../mapLocate'

export default {
    name: 'DistrictStat',
    mixins: [EChartMixin, CylinderBarMixin],
    data() {
        return { districts: [], rows: [] }
    },
    computed: {
        values() {
            const type = filterState.statType
            return this.districts.map(name => this.rows.filter(row => {
                const district = row.district || ''
                const matched = district.indexOf(name) >= 0 || name.indexOf(district) >= 0
                return matched && (!type || row.type === type)
            }).length)
        }
    },
    watch: {
        values() {
            this.renderChart()
        }
    },
    created() {
        this.load()
    },
    mounted() {
        this.initBarChart(this.$refs.wrap, () => this.getOption())
        this.bindLocate()
    },
    methods: {
        bindLocate() {
            let tries = 0
            const tick = () => {
                if (this._destroyed || this._locateBound) return
                if (this.chart) {
                    this._locateBound = true
                    this.chart.on('click', params => {
                        if (!params || params.componentType === 'legend') return
                        const name = this.districts[params.dataIndex]
                        const full = districtFullName(name)
                        const center = DISTRICT_CENTER[full]
                        if (!name || !center) return
                        filterState.stationDistrict = name
                        locateOnMap({
                            code: `district-${name}`,
                            name: full,
                            lng: center[0],
                            lat: center[1],
                            color: '#2C87FF',
                            tooltip: `<b>${full}</b><br/>${this.values[params.dataIndex]} 个场站`
                        })
                    })
                    return
                }
                if (++tries <= 60) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
        },
        async load() {
            const rows = stationRowsFrom(await loadAllStations().catch(() => []))
            const names = []
            rows.forEach(row => {
                if (row.district && names.indexOf(row.district) < 0) names.push(row.district)
            })
            this.rows = rows
            this.districts = names
            this.$nextTick(() => this.renderChart())
        },
        getOption() {
            const peak = Math.max(0, ...this.values)
            const max = peak ? Math.ceil(peak * 1.2) : 1
            const interval = Math.max(1, Math.ceil(max / 4))
            return buildOption(this.districts, this.values, { max, interval })
        },
        renderChart() {
            if (!this.chart) return
            this.renderBarChart(this.getOption())
        }
    }
}
</script>

<style lang="scss" scoped>
.district-stat {
    width: 100%;
    height: 100%;
    cursor: pointer;
}
</style>
