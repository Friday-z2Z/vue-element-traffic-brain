import { clearValues, liveChart, liveStats } from './present'

export default {
    props: {
        records: { type: Array, default: null }
    },
    computed: {
        industryEmpty() {
            return Array.isArray(this.records) && !this.records.length
        }
    },
    methods: {
        shapedStats(stats) {
            return liveStats(this.records, stats)
        },
        shapedChart(names, series) {
            return liveChart(this.records, names, series)
        },
        shell(source) {
            if (!Array.isArray(this.records)) return source
            if (!this.records.length) return clearValues(source)
            return source
        }
    }
}
