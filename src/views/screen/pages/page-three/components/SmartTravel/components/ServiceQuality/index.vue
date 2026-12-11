<template>
    <ScreenModule title="服务质量评估" gap="5px">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="service-quality__select">
                    <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-select v-model="code" size="mini" popper-class="screen-select-dropdown" class="service-quality__select">
                    <el-option v-for="item in codeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <ScreenDatePicker v-model="month" type="month" allow-empty placeholder="全部月份" class="service-quality__month" />
            </ScreenFilterBar>
        </template>

        <div class="service-quality__table">
            <ScreenTable
                :columns="columns"
                :rows="pagedRows"
                :row-height="28"
                :header-height="32"
                :body-height="168"
                :show-pagination="true"
                :total="allRows.length"
                :page.sync="page"
                :page-size="pageSize"
                :pager-count="5"
                row-clickable
                @row-click="openRow"
            >
                <template #cell="{ row, column }">
                    <span :class="cellClass(row, column.key)">{{ cellText(row, column.key) }}</span>
                </template>
            </ScreenTable>
            <div v-if="!loading && !allRows.length" class="service-quality__empty">
                {{ month ? '该月份暂无服务质量评估记录' : '暂无服务质量评估记录' }}
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenDatePicker, ScreenFilterBar, ScreenModule, ScreenTable } from '@/views/screen/components'
import { loadDrivingEvaluations, latestMonthOf } from '../../../../travel/query'

export default {
    name: 'ServiceQuality',
    components: { ScreenDatePicker, ScreenFilterBar, ScreenModule, ScreenTable },
    data() {
        return {
            city: 'all',
            code: 'all',
            // 默认月份留空，首屏按返回数据自动对齐到最近有评估记录的月份；
            // 固定用“当前月”会在数据快照停在上月时得到一张空表。
            month: '',
            alignedMonth: '',
            aligning: false,
            loading: false,
            page: 1,
            pageSize: 10,
            cityOptions: [
                { label: '全大市', value: 'all' },
                { label: '海曙区', value: 'haishu' },
                { label: '江北区', value: 'jiangbei' },
                { label: '鄞州区', value: 'yinzhou' }
            ],
            codeOptions: [
                { label: '全部', value: 'all' },
                { label: '蓝码', value: 'blue' },
                { label: '绿码', value: 'green' },
                { label: '黄码', value: 'orange' }
            ],
            rows: [],
            columns: [
                { key: 'seq', label: '序号', flex: 0.5 },
                { key: 'name', label: '驾校名称', flex: 2.3 },
                { key: 'district', label: '所属区县', flex: 1 },
                { key: 'code', label: '评估结果', flex: 0.9 },
                { key: 'rate', label: '通过率', flex: 0.7 }
            ]
        }
    },
    computed: {
        allRows() {
            const city = this.cityOptions.find(item => item.value === this.city)
            const cityName = city && city.value !== 'all' ? city.label : ''
            return this.rows.filter(row => !cityName || (row.district || '').indexOf(cityName) >= 0)
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.allRows.slice(start, start + this.pageSize)
        }
    },
    watch: {
        code() {
            this.page = 1
            this.load()
        },
        month(value) {
            this.page = 1
            // 程序自动对齐到数据月份时不再触发重复请求；用户手动选择仍正常加载
            if (this.aligning) return
            this.load()
        },
        city() {
            this.page = 1
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            this.loading = true
            const grade = this.code === 'all' ? '' : this.code
            const rows = await loadDrivingEvaluations({
                month: this.month,
                evaluationGrade: grade
            }).catch(() => [])
            this.rows = rows
            if (!this.month && rows.length) {
                // 把默认月份对齐到最近一批有评估记录的月份（例如批次快照停在 2026-11 时）
                this.alignedMonth = latestMonthOf(rows)
                this.aligning = true
                this.month = this.alignedMonth
                this.$nextTick(() => {
                    this.aligning = false
                })
            }
            this.loading = false
        },
        cellText(row, key) {
            if (key === 'rate') return row.rate == null ? '-' : `${row.rate}%`
            return row[key]
        },
        cellClass(row, key) {
            if (key === 'name') return 'service-quality__name'
            if (key === 'code') return ['service-quality__code', `is-${row.tone}`]
            if (key === 'rate') return 'service-quality__rate'
            return ''
        },
        openRow(row) {
            this.$emit('open', row)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
