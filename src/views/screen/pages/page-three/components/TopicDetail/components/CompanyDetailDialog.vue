<template>
    <ScreenDialog :visible.sync="innerVisible" :width="640" :title="company ? company.name : ''">
        <div v-if="company" class="company-detail">
            <!-- 企业信息：两列 label/value，斑马纹行 -->
            <div class="company-detail__info">
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">企业名称</span>
                        <span class="company-detail__info-value">{{ company.name }}</span>
                    </div>
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">所属区县</span>
                        <span class="company-detail__info-value">{{ info.district }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">统一信用代码</span>
                        <span class="company-detail__info-value">{{ info.creditCode }}</span>
                    </div>
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">经营范围</span>
                        <span class="company-detail__info-value">{{ info.scope }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">法人代表</span>
                        <span class="company-detail__info-value">{{ info.legalPerson }}</span>
                    </div>
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">联系电话</span>
                        <span class="company-detail__info-value">{{ info.phone }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">注册地址</span>
                        <span class="company-detail__info-value">{{ info.address }}</span>
                    </div>
                </div>
            </div>

            <!-- 车辆数 / 驾驶员 统计卡 -->
            <div class="company-detail__stats">
                <div class="company-detail__stat">
                    <span class="company-detail__stat-label">车辆数</span>
                    <div class="company-detail__stat-value">
                        {{ formatNumber(vehicleCount) }}<em>辆</em>
                    </div>
                </div>
                <div class="company-detail__stat">
                    <span class="company-detail__stat-label">驾驶员</span>
                    <div class="company-detail__stat-value">
                        {{ formatNumber(driverCount) }}<em>人</em>
                    </div>
                </div>
            </div>

            <!-- 车辆明细：蓝色小竖条标题 + 表格 -->
            <div class="company-detail__detail-head">
                <span class="company-detail__detail-title">
                    <i class="company-detail__detail-bullet" />车辆明细
                </span>
                <span class="company-detail__detail-total">共 {{ formatNumber(vehicleCount) }} 辆</span>
            </div>
            <ScreenTable
                class="company-detail__table"
                :columns="columns"
                :rows="pagedRows"
                :row-height="36"
                :header-height="36"
                :body-height="180"
            >
                <template #cell="{ row, column }">
                    <span class="company-detail__text" :title="row[column.key]">{{ row[column.key] }}</span>
                </template>
            </ScreenTable>

            <!-- 分页：与父级企业列表弹窗同款 -->
            <div class="company-detail__pager">
                <span>共 {{ formatNumber(vehicleTotal) }} 条 · {{ page }}/{{ totalPages }} 页</span>
                <Pagination
                    :total="vehicleTotal"
                    :page="page"
                    :page-size="pageSize"
                    :pager-count="5"
                    :small="true"
                    :auto-scroll="false"
                    layout="prev, pager, next"
                    @update:page="handlePageChange"
                />
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenTable } from '@/views/screen/components'
import Pagination from '@/components/Pagination'
import { getTopicObjectDetail, getTopicObjectObservations, getTopicObjects, pickValue } from '@/api/screen/travel-topics'

// 企业详情弹窗（企业列表中点击企业名称打开，§2/§3/§1）：
// 基本信息取 /v1/travel/topics/objects/{id}；车辆数/驾驶员优先取
// /v1/travel/topics/objects/{id}/observations?panel=profile（series=vehicles/drivers），
// 缺失时回退列表行携带的排名数量；车辆明细为
// /v1/travel/topics/objects?kind=vehicle&parentCode={企业 recordCode} 服务端分页；
// 信用代码/经营范围/法人/电话等字段接口未返回，保留占位显示为空
export default {
    name: 'CompanyDetailDialog',
    components: { ScreenDialog, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        company: {
            type: Object,
            default: null
        },
        // 专题编码：taxi / rideHailing（车辆明细按 topic+kind=vehicle 查询）
        topic: {
            type: String,
            default: 'taxi'
        }
    },
    data() {
        return {
            columns: [
                { key: 'plate', label: '车牌号', flex: 1 },
                { key: 'driver', label: '驾驶员', flex: 1 },
                { key: 'energy', label: '能源类型', flex: 1 },
                { key: 'status', label: '状态', flex: 1 }
            ],
            info: {
                district: '',
                creditCode: '',
                scope: '',
                legalPerson: '',
                phone: '',
                address: ''
            },
            vehicles: null,
            drivers: null,
            vehicleRows: [],
            vehicleTotal: 0,
            page: 1,
            pageSize: 5
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        // 统计卡数量：接口未返回时回退列表行携带的排名数量
        vehicleCount() {
            if (this.vehicles !== null) return this.vehicles
            return this.company ? (this.company.vehicles || 0) : 0
        },
        driverCount() {
            if (this.drivers !== null) return this.drivers
            return this.company ? (this.company.drivers || 0) : 0
        },
        totalPages() {
            return Math.max(1, Math.ceil(this.vehicleTotal / this.pageSize))
        },
        pagedRows() {
            return this.vehicleRows
        }
    },
    watch: {
        // 弹窗打开/切换企业时重新拉取档案与车辆明细
        visible(val) {
            if (val) {
                this.page = 1
                this.fetchCompanyProfile()
                this.fetchVehicleRows()
            }
        }
    },
    methods: {
        formatNumber(value) {
            return value === null || value === undefined ? '-' : Number(value).toLocaleString('en-US')
        },
        // §2 基本信息 + §3 panel=profile 档案指标
        async fetchCompanyProfile() {
            if (!this.company || !this.company.id) return
            try {
                const res = await getTopicObjectDetail(this.company.id)
                const data = (res && res.data) || {}
                this.info = {
                    district: data.regionName || '',
                    creditCode: '',
                    scope: '',
                    legalPerson: '',
                    phone: '',
                    address: data.address || ''
                }
            } catch (e) {
                // 请求失败保留列表行信息
            }
            try {
                const res = await getTopicObjectObservations(this.company.id, { panel: 'profile', pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                const vehicles = pickValue(list, 'vehicles')
                const drivers = pickValue(list, 'drivers')
                if (vehicles !== null) this.vehicles = vehicles
                if (drivers !== null) this.drivers = drivers
            } catch (e) {
                // 请求失败回退列表行数量
            }
        },
        // §1 企业车辆明细：parentCode = 企业 recordCode，服务端分页
        async fetchVehicleRows() {
            if (!this.company || !this.company.recordCode) {
                this.vehicleRows = []
                this.vehicleTotal = 0
                return
            }
            try {
                const res = await getTopicObjects({
                    topic: this.topic,
                    kind: 'vehicle',
                    parentCode: this.company.recordCode,
                    page: this.page,
                    pageSize: this.pageSize
                })
                const data = (res && res.data) || {}
                this.vehicleRows = (data.list || []).map(item => ({
                    // 车辆名称即车牌号；驾驶员/能源类型接口未返回，保留占位显示为空
                    plate: item.name,
                    driver: '',
                    energy: '',
                    status: item.status || ''
                }))
                this.vehicleTotal = data.total || 0
            } catch (e) {
                this.vehicleRows = []
                this.vehicleTotal = 0
            }
        },
        handlePageChange(page) {
            this.page = page
            this.fetchVehicleRows()
        }
    }
}
</script>

<style lang="scss" scoped>
@import './companyDetailDialog.scss';
</style>
