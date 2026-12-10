<template>
    <div ref="chart" class="registration-analysis__chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildOption } from './chart'

export default {
    name: 'RegistrationAnalysis',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        rows: { type: Array, default: () => [] }
    },
    watch: {
        rows() {
            this.$nextTick(() => {
                if (this.chart) this.renderBarChart(buildOption(this.rows))
            })
        }
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => buildOption(this.rows))
        this.bindDistrictClick()
    },
    activated() {
        this.$nextTick(() => {
            if (!this.chart) return
            this.renderBarChart(buildOption(this.rows))
        })
    },
    methods: {
        bindDistrictClick() {
            let tries = 0
            const tick = () => {
                if (this._destroyed || this._districtBound) return
                if (this.chart) {
                    this._districtBound = true
                    this.chart.on('click', params => {
                        const index = params && params.dataIndex
                        const name = (params && params.name) || (this.rows[index] && this.rows[index].name)
                        const row = this.rows.find(item => item.name === name) || this.rows[index]
                        if (name) this.$emit('district', { name, code: row && row.code })
                    })
                    return
                }
                if (++tries <= 60) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
