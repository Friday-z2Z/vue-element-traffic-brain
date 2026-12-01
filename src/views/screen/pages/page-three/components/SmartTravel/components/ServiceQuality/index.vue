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
                <ScreenDatePicker v-model="month" type="month" class="service-quality__month" />
            </ScreenFilterBar>
        </template>

        <ScreenTable
            :columns="columns"
            :rows="pagedRows"
            :row-height="28"
            :header-height="32"
            :body-height="168"
            :show-pagination="true"
            :total="total"
            :page.sync="page"
            :page-size="pageSize"
            :pager-count="5"
        >
            <template #cell="{ row, column }">
                <span :class="cellClass(row, column.key)">{{ cellText(row, column.key) }}</span>
            </template>
        </ScreenTable>
    </ScreenModule>
</template>

<script>
import { ScreenDatePicker, ScreenFilterBar, ScreenModule, ScreenTable } from '@/views/screen/components'
import { getCurrentMonth } from '@/views/screen/utils/date'
import { qualityRows } from './data'

export default {
    name: 'ServiceQuality',
    components: { ScreenDatePicker, ScreenFilterBar, ScreenModule, ScreenTable },
    data() {
        return {
            city: 'all',
            code: 'all',
            month: getCurrentMonth(),
            page: 1,
            pageSize: 10,
            total: 100,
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
            rows: qualityRows,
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
            return Array.from({ length: this.total }, (_, index) => ({
                ...this.rows[index % this.rows.length],
                key: index,
                seq: index + 1
            }))
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.allRows.slice(start, start + this.pageSize)
        }
    },
    methods: {
        cellText(row, key) {
            return key === 'rate' ? `${row.rate}%` : row[key]
        },
        cellClass(row, key) {
            if (key === 'name') return 'service-quality__name'
            if (key === 'code') return ['service-quality__code', `is-${row.tone}`]
            if (key === 'rate') return 'service-quality__rate'
            return ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
