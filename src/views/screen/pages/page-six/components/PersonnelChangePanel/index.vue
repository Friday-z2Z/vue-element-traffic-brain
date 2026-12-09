<template>
    <ScreenPanel fill class="personnel-change" title="人员变动“一件事”">
        <template #extra>
            <ScreenFilterBar>
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="personnel-change__year" />
            </ScreenFilterBar>
        </template>

        <div class="personnel-change__grid">
            <div v-for="item in stats" :key="item.key" class="personnel-change__card">
                <span class="personnel-change__label">{{ item.label }}</span>
                <div :class="['personnel-change__value', `is-${item.tone}`]">
                    {{ item.value }}<em>件</em>
                </div>
            </div>
        </div>

        <ScreenModule title="变动类型构成" class="personnel-change__module">
            <div class="personnel-change__structure">
                <div class="personnel-change__donut is-rate">
                    <DonutChart
                        :data="rate.chartData"
                        :center-value="rate.value"
                        :center-label="rate.label"
                        :size="130"
                        :ring-width="12"
                        :outer-radius="100"
                    />
                </div>

                <div class="personnel-change__donut is-total">
                    <DonutChart
                        :data="typeChartData"
                        :center-value="total.value"
                        :center-label="total.label"
                        :size="144"
                        :ring-width="12"
                        :outer-radius="100"
                    />
                </div>

                <ul class="personnel-change__legend">
                    <li v-for="item in types" :key="item.name">
                        <i :style="{ backgroundColor: item.color }" />
                        <span class="personnel-change__legend-name">{{ item.name }}</span>
                        <em>{{ item.text }}</em>
                        <span class="personnel-change__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </ScreenModule>

        <ScreenModule title="办理进度" fill class="personnel-change__progress">
            <template #extra>
                <el-select v-model="typeFilter" size="mini" popper-class="screen-select-dropdown" class="personnel-change__filter">
                    <el-option label="全部类型" value="all" />
                    <el-option label="入职" value="入职" />
                    <el-option label="调岗" value="调岗" />
                    <el-option label="挂职" value="挂职" />
                </el-select>
            </template>

            <ScreenTable
                class="personnel-change__table"
                :columns="columns"
                :rows="rows"
                :row-height="36"
                :header-height="36"
                :striped="false"
                show-pagination
                :total="totalRows"
                :page="page"
                :page-size="pageSize"
                @update:page="page = $event"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'name'" class="personnel-change__person">{{ row.name }}</span>
                    <span
                        v-else-if="column.key === 'type'"
                        :class="['personnel-change__type', `is-${row.typeTone}`]"
                    >{{ row.type }}</span>
                    <span
                        v-else-if="column.key === 'status'"
                        :class="['personnel-change__status', `is-${row.statusTone}`]"
                    >{{ row.status }}</span>
                    <span v-else>{{ row[column.key] }}</span>
                </template>
            </ScreenTable>
        </ScreenModule>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenTable, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import DonutChart from './DonutChart'
import { personnelStats, changeTypes } from './data'
import { getPersonnelOverview, getPersonnelList } from '@/api/oneThing'

const typeMap = { entry: ['入职', 'blue'], transfer: ['调岗', 'orange'], secondment: ['挂职', 'purple'] }
const statusMap = { processing: ['办理中', 'doing'], completed: ['已办结', 'done'], archived: ['已归档', 'done'] }
export default {
    name: 'PersonnelChangePanel',
    components: { ScreenPanel, ScreenModule, ScreenTable, ScreenFilterBar, ScreenDatePicker, DonutChart },
    data() {
        return {
            stats: personnelStats.map(x => ({ ...x, value: '—' })), types: [],
            rate: { value: '—', label: '办结率', chartData: [] }, total: { value: '—', label: '变动总数' },
            rows: [], totalRows: 0, year: getCurrentYear(), typeFilter: 'all', page: 1, pageSize: 10,
            overviewRequest: 0, listRequest: 0,
            columns: [
                { key: 'name', label: '姓名', flex: 1 }, { key: 'type', label: '变动类型', flex: 1.2 },
                { key: 'time', label: '申请时间', flex: 1.4 }, { key: 'status', label: '当前状态', flex: 1.2 }
            ]
        }
    },
    computed: { typeChartData() { return this.types.map(item => ({ name: item.name, value: item.value, color: item.color })) } },
    watch: {
        year() { this.page = 1; this.loadOverview(); this.loadList() },
        typeFilter() { this.page = 1; this.loadList() },
        page() { this.loadList() }
    },
    mounted() { this.loadOverview(); this.loadList() },
    methods: {
        async loadOverview() {
            const id = ++this.overviewRequest
            try {
                const { data = {}} = await getPersonnelOverview({ year: Number(this.year) })
                if (id !== this.overviewRequest) return
                const o = data.overview || {}; const fmt = n => n == null ? '—' : Number(n).toLocaleString()
                this.stats = personnelStats.map((x, i) => ({ ...x, value: fmt(o[['total', 'processingCount', 'automaticallyArchivedCount'][i]]) }))
                this.total = { value: fmt(o.total), label: '变动总数' }
                const v = o.finishedOrArchivedRate
                this.rate = { value: v == null ? '—' : `${v}%`, label: '办结率', chartData: v == null ? [] : [{ name: '已办结', value: v, color: '#5B8FF9' }, { name: '未办结', value: 100 - v, color: '#E8F1FE' }] }
                this.types = ((data.distribution || {}).type || []).map((x, i) => ({ name: (typeMap[x.dimension] || [x.dimension || '—'])[0], value: x.total == null ? 0 : x.total, text: fmt(x.total), percent: x.share == null ? '—' : `${x.share}%`, color: changeTypes[i % changeTypes.length].color }))
            } catch (e) {
                // 请求错误由统一拦截器提示。
            }
        },
        async loadList() {
            const id = ++this.listRequest
            const type = { '入职': 'entry', '调岗': 'transfer', '挂职': 'secondment' }[this.typeFilter]
            try {
                const { data = {}} = await getPersonnelList({ year: Number(this.year), type, page: this.page, pageSize: this.pageSize })
                if (id !== this.listRequest) return
                this.totalRows = data.total || 0
                this.rows = (data.list || []).map(x => {
                    const t = typeMap[x.type] || [x.type || '—', 'blue']; const st = statusMap[x.status] || [x.status || '—', 'doing']
                    return { key: x.id, name: x.staffName || '—', type: t[0], typeTone: t[1], time: x.applicationDate || '—', status: st[0], statusTone: st[1] }
                })
            } catch (e) {
                // 请求错误由统一拦截器提示。
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
