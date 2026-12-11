import {
    chartAxes,
    chartOf,
    firstTable,
    heavyState,
    kvValue,
    loadHeavyDetail,
    loadHeavyRows,
    mapHeavyRows,
    pieData
} from '../../../heavyTopic'

export default {
    data() {
        return { detail: null, rows: [] }
    },
    watch: {
        visible(value) {
            if (value) this.loadHeavyDialog()
        }
    },
    mounted() {
        if (this.visible) this.loadHeavyDialog()
    },
    methods: {
        async loadHeavyDialog() {
            const detail = await loadHeavyDetail(this.card)
            this.detail = detail
            const rows = await loadHeavyRows(this.card, firstTable(detail))
            this.rows = mapHeavyRows(this.card, rows)
        },
        axes(keywords, index = 0) {
            return chartAxes(chartOf(this.detail, keywords, index))
        },
        pie(keywords, index = 0) {
            return pieData(chartOf(this.detail, keywords, index))
        },
        kv(keywords, fallback = '—') {
            return kvValue(this.detail, keywords, fallback)
        },
        overviewKv(keywords, fallback = '—') {
            return kvValue(heavyState.cards[this.card], keywords, fallback)
        }
    }
}
