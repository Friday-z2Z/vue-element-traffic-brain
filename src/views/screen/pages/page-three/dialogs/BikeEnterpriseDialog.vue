<template>
    <div>
        <ScreenDialog :visible.sync="visible" title="运营企业列表" :subtitle="subtitle" :width="880" :close-on-esc="!detailVisible">
            <div class="rx-dialog">
                <div class="rx-dialog__bar">
                    <label class="rx-dialog__label">
                        区县
                        <el-select v-model="region" size="mini" clearable placeholder="全部区县" class="rx-dialog__select" popper-class="screen-select-dropdown">
                            <el-option v-for="name in context.regions" :key="name" :label="name" :value="name" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        关键字
                        <el-input v-model.trim="keyword" size="mini" placeholder="企业名称" clearable class="rx-dialog__input" @keyup.enter.native="search" />
                    </label>
                    <el-button type="primary" size="mini" @click="search">查询</el-button>
                    <el-button size="mini" @click="reset">重置</el-button>
                </div>
                <table class="rx-dialog__table">
                    <thead><tr><th>序号</th><th>企业名称</th><th>区县</th><th>单车</th><th>电单车</th><th>运维人员</th></tr></thead>
                    <tbody>
                        <tr v-for="(row, i) in rows" :key="row.operatorKey || row.enterpriseId" class="rx-dialog__row" @click="showDetail(row)">
                            <td>{{ (page - 1) * size + i + 1 }}</td>
                            <td class="is-name"><button type="button" class="rx-dialog__link">{{ format(row.enterpriseName) }}</button></td>
                            <td class="regions">{{ format(row.regionName) }}</td>
                            <td>{{ format(row.bikeFiledCount) }}</td>
                            <td>{{ format(row.electricBikeFiledCount) }}</td>
                            <td>{{ format(row.staffCount) }}</td>
                        </tr>
                        <tr v-if="!rows.length"><td colspan="6">{{ loading ? '加载中…' : '-' }}</td></tr>
                    </tbody>
                </table>
                <div class="rx-dialog__pager">
                    <span>共 {{ format(total) }} 家 · 第 {{ page }}/{{ pageCount }} 页</span>
                    <button type="button" class="rx-dialog__page" :disabled="loading || page <= 1" @click="load(page - 1)">上一页</button>
                    <button type="button" class="rx-dialog__page" :disabled="loading || page >= pageCount" @click="load(page + 1)">下一页</button>
                </div>
            </div>
        </ScreenDialog>
        <ScreenDialog :visible.sync="detailVisible" title="运营企业详情" :subtitle="detail.date" :width="680">
            <div class="bike-detail">
                <div v-for="(row, index) in detailRows" :key="index" class="bike-detail__row">
                    <div v-for="field in row" :key="field[0]" class="bike-detail__field">
                        <span class="bike-detail__label">{{ field[1] }}</span>
                        <span class="bike-detail__value">{{ field[0] === 'filingStatus' ? filingStatus : format(detail[field[0]]) }}</span>
                    </div>
                </div>
                <div class="bike-detail__stats">
                    <div v-for="stat in detailStats" :key="stat[0]" class="bike-detail__stat">
                        <span class="bike-detail__label">{{ stat[1] }}</span>
                        <div><strong>{{ format(detail[stat[0]]) }}</strong> <span>{{ stat[2] }}</span></div>
                    </div>
                </div>
            </div>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { getRentalBikeEnterprises, getRentalBikeEnterprise } from '@/api/screen/travel'

export default {
    name: 'BikeEnterpriseDialog',
    components: { ScreenDialog },
    data() {
        return {
            context: {}, visible: false, detailVisible: false, detail: {},
            region: '', keyword: '', filters: {}, page: 1, size: 8, total: null,
            rows: [], loading: false, listId: 0, detailId: 0,
            detailRows: [
                [['enterpriseName', '企业名称'], ['regionName', '所在区县']],
                [['unifiedCreditCode', '统一社会信用代码'], ['filingStatus', '备案状态']],
                [['legalRepresentative', '法人代表'], ['telephone', '联系电话']]
            ],
            detailStats: [
                ['bikeFiledCount', '单车', '辆'], ['electricBikeFiledCount', '电单车', '辆'],
                ['staffCount', '运维人员', '人'], ['activeCount', '活跃车辆', '辆']
            ]
        }
    },
    computed: {
        subtitle() {
            const type = { all: '全部车型', bike: '单车运营企业', electricBike: '电单车运营企业' }
            return [this.context.date, type[this.context.group]].filter(Boolean).join(' · ')
        },
        pageCount() { return Math.max(1, Math.ceil(this.total / this.size)) },
        filingStatus() {
            return { filed: '已备案', unfiled: '未备案' }[this.detail.filingStatus] || this.format(this.detail.filingStatus)
        }
    },
    methods: {
        format(value) {
            if (value == null || value === '') return '-'
            return typeof value === 'number' ? value.toLocaleString('zh-CN') : value
        },
        open(context) {
            this.context = context
            this.visible = true
            this.reset()
        },
        reset() {
            this.keyword = ''
            this.region = ''
            this.search()
        },
        search() {
            this.filters = {
                asOfDate: this.context.date || undefined,
                vehicleType: this.context.group === 'all' ? undefined : this.context.group,
                keyword: this.keyword || undefined,
                regionName: this.region || undefined
            }
            this.load(1)
        },
        async load(page) {
            const id = ++this.listId
            this.loading = true
            this.rows = []
            this.total = null
            this.page = page
            try {
                const { data } = await getRentalBikeEnterprises({ ...this.filters, page, pageSize: this.size })
                if (id !== this.listId || !data) return
                this.rows = data.list || []
                this.total = data.total
            } catch (e) {
                if (id === this.listId) this.$message.warning('企业列表加载失败')
            } finally {
                if (id === this.listId) this.loading = false
            }
        },
        async showDetail(row) {
            const id = ++this.detailId
            this.detail = {}
            this.detailVisible = true
            const key = row.operatorKey || row.enterpriseId
            if (!key) return
            try {
                const { data } = await getRentalBikeEnterprise(key, { asOfDate: this.filters.asOfDate })
                if (id === this.detailId) this.detail = data || {}
            } catch (e) {
                if (id === this.detailId) this.$message.warning('企业详情加载失败')
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';
.rx-dialog__bar { padding: 10px 12px; background: #f5f9ff; border: 1px solid #deebfc; border-radius: 6px; }
.rx-dialog__link { background: transparent; border: 0; padding: 0; font-weight: 600; }
.rx-dialog__row:nth-child(even) { background: #f6faff; }
.regions { width: 290px; }
.bike-detail { font-size: 12px; color: #1b3a63; }
.bike-detail__row { display: grid; grid-template-columns: 1fr 1fr; padding: 10px 12px; gap: 12px; }
.bike-detail__row:nth-child(even) { background: #f3f8ff; }
.bike-detail__field { display: flex; gap: 12px; min-width: 0; align-items: baseline; }
.bike-detail__label { color: #6b7c99; flex-shrink: 0; }
.bike-detail__value { overflow-wrap: anywhere; }
.bike-detail__stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.bike-detail__stat { padding: 10px; border: 1px solid #deebfc; border-radius: 5px; background: #f5f9ff; }
.bike-detail__stat strong { font-size: 16px; }
</style>
