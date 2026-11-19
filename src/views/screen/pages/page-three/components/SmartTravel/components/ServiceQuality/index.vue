<template>
    <div class="service-quality">
        <div class="service-quality__head">
            <span class="service-quality__title">
                <i class="service-quality__diamond" />服务质量评估
            </span>
            <div class="service-quality__filters">
                <el-select v-model="city" size="small" popper-class="screen-select-dropdown" class="service-quality__select">
                    <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-select v-model="code" size="small" popper-class="screen-select-dropdown" class="service-quality__select">
                    <el-option v-for="item in codeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-date-picker
                    v-model="month"
                    type="month"
                    size="small"
                    format="yyyy年M月"
                    value-format="yyyy-MM"
                    :clearable="false"
                    class="service-quality__month"
                />
            </div>
        </div>

        <div class="service-quality__table">
            <div class="service-quality__row service-quality__row--head">
                <span>序号</span>
                <span>驾校名称</span>
                <span>所属区县</span>
                <span>评估结果</span>
                <span>通过率</span>
            </div>
            <div class="service-quality__list-body">
                <div v-for="row in pagedRows" :key="row.key" class="service-quality__row">
                    <span>{{ row.seq }}</span>
                    <span class="service-quality__name">{{ row.name }}</span>
                    <span>{{ row.district }}</span>
                    <span :class="['service-quality__code', `is-${row.tone}`]">{{ row.code }}</span>
                    <span class="service-quality__rate">{{ row.rate }}%</span>
                </div>
            </div>
        </div>

        <div class="service-quality__footer">
            <span class="service-quality__total">共 {{ total }} 条 · {{ page }}/{{ totalPages }}页</span>
            <Pagination
                :total="total"
                :page.sync="page"
                :page-size="pageSize"
                :pager-count="5"
                :small="true"
                :auto-scroll="false"
                layout="prev, pager, next"
            />
        </div>
    </div>
</template>

<script>
import Pagination from '@/components/Pagination'
import { qualityRows } from './data'

export default {
    name: 'ServiceQuality',
    components: { Pagination },
    data() {
        return {
            city: 'all',
            code: 'all',
            month: '2026-05',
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
            rows: qualityRows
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
        },
        totalPages() {
            return Math.ceil(this.total / this.pageSize)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
