<template>
    <ScreenModule hide-icon title="快递企业基本情况" gap="6px" fill class="postal-enterprise-table">
        <template #extra>
            <span class="industry-extra">2024 年 · 前 6 家</span>
        </template>
        <div class="postal-enterprise-table__wrap">
            <table>
                <thead>
                    <tr>
                        <th>企业</th>
                        <th>网点</th>
                        <th>从业人员</th>
                        <th>业务量</th>
                        <th>业务收入</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.name">
                        <td>{{ row.name }}</td>
                        <td>{{ row.sites }}</td>
                        <td>{{ row.staff }}</td>
                        <td>{{ row.volume }}</td>
                        <td>{{ row.income }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="postal-enterprise-table__note">前 6 家合计业务量 11,300 万件（79.4%）、网点 1,132 个、从业人员 5,500 人。</div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

const rows = [
    { name: '宁波顺丰速运', sites: '286', staff: '1,520', volume: '4,120', income: '17,860' },
    { name: '宁波邮政（EMS）', sites: '246', staff: '1,240', volume: '2,860', income: '11,240' },
    { name: '宁波中通快递', sites: '186', staff: '860', volume: '1,680', income: '5,120' },
    { name: '宁波圆通速递', sites: '164', staff: '720', volume: '1,240', income: '3,860' },
    { name: '宁波韵达货运', sites: '132', staff: '640', volume: '780', income: '2,420' },
    { name: '宁波申通快递', sites: '118', staff: '520', volume: '620', income: '1,860' }
]

export default {
    name: 'PostalEnterpriseTable',
    components: { ScreenModule },
    data() {
        return { rows }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.postal-enterprise-table {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.postal-enterprise-table__wrap {
    flex: 1 1 auto;
    min-height: 0;
    overflow: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;

    th,
    td {
        padding: 6px 6px;
        border-bottom: 1px solid #e7f0fc;
        text-align: right;
        color: #1b2438;
        white-space: nowrap;
    }

    th:first-child,
    td:first-child {
        text-align: left;
    }

    th {
        color: #7f97bd;
        font-weight: 600;
        background: #f7faff;
        position: sticky;
        top: 0;
    }
}

.postal-enterprise-table__note {
    flex: 0 0 auto;
    color: #7f97bd;
    font-size: 12px;
    line-height: 1.4;
}
</style>
