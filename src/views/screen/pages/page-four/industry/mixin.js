import { getCurrentYear } from '@/views/screen/utils/date'
import { buildCoreMetrics, buildEconomy, emptyBundle, loadEnterprises, loadIndustryPage, rowsForPanel, rowsForTitle, toPageCode } from './load'

export default {
    data() {
        return {
            industryReady: false,
            industryYear: Number(getCurrentYear()),
            industryToken: 0,
            industryPageCode: 'overview',
            industryBundle: emptyBundle()
        }
    },
    computed: {
        coreMetrics() {
            return buildCoreMetrics(this.industryBundle.overview)
        },
        economyData() {
            return buildEconomy(this.industryBundle)
        }
    },
    methods: {
        panelRows(title, panelCode) {
            if (panelCode) return rowsForPanel(this.industryBundle, panelCode)
            return rowsForTitle(this.industryBundle, title)
        },
        loadIndustry(pageCode) {
            const token = ++this.industryToken
            this.industryReady = false
            this.industryPageCode = pageCode
            return loadIndustryPage(pageCode, this.industryYear).then(bundle => {
                if (token !== this.industryToken) return
                this.industryBundle = bundle
                this.industryReady = true
            }).catch(() => {
                if (token !== this.industryToken) return
                this.industryBundle = emptyBundle()
                this.industryReady = true
            })
        },
        onDistrictYear(year) {
            const pageCode = this.industryPageCode
            return loadEnterprises(pageCode, year).then(enterprises => {
                if (pageCode !== this.industryPageCode) return
                this.industryBundle = { ...this.industryBundle, enterprises }
            })
        }
    },
    created() {
        this.loadIndustry(toPageCode(this.transport))
    }
}
