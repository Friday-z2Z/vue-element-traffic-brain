<template>
    <ScreenModule hide-icon title="快递企业基本情况" fill class="express-enterprise-overview">
        <template #title-after>
            <span class="express-enterprise-overview__subtitle">
                业务收入为快递业务收入（含加盟网点收寄口径），与规上企业营业收入口径不同
            </span>
        </template>
        <div class="express-enterprise-overview__stats">
            <div v-for="item in stats" :key="item.label" class="express-enterprise-overview__stat">
                <div class="express-enterprise-overview__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="express-enterprise-overview__stat-body">
                    <div class="express-enterprise-overview__stat-label">{{ item.label }}</div>
                    <div class="express-enterprise-overview__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="express-enterprise-overview__table">
            <div class="express-enterprise-overview__table-head">
                <span v-for="header in headers" :key="header">{{ header }}</span>
            </div>
            <div class="express-enterprise-overview__table-body">
                <div v-for="(row, rowIndex) in tableRows" :key="rowIndex" class="express-enterprise-overview__table-row">
                    <span class="express-enterprise-overview__enterprise">{{ row.enterprise }}</span>
                    <span>{{ row.outlets }}</span>
                    <span>{{ row.staff }}</span>
                    <span>{{ row.volume }}</span>
                    <span>{{ row.revenue }}</span>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import { stats as demoStats, headers, rows } from './data'

export default {
    name: 'ExpressEnterpriseOverview',
    components: { ScreenModule },
    mixins: [industryRecords],
    data() {
        return { headers }
    },
    computed: {
        stats() {
            return this.shapedStats(demoStats)
        },
        tableRows() {
            return this.shell(rows)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
