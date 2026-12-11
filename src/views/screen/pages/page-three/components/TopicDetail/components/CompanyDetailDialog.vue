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
                        <span class="company-detail__info-value">{{ company.district }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">统一信用代码</span>
                        <span class="company-detail__info-value">{{ company.creditCode }}</span>
                    </div>
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">经营范围</span>
                        <span class="company-detail__info-value">{{ company.scope }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">法人代表</span>
                        <span class="company-detail__info-value">{{ company.legalPerson }}</span>
                    </div>
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">联系电话</span>
                        <span class="company-detail__info-value">{{ company.phone }}</span>
                    </div>
                </div>
                <div class="company-detail__info-row">
                    <div class="company-detail__info-item">
                        <span class="company-detail__info-label">注册地址</span>
                        <span class="company-detail__info-value">{{ company.address }}</span>
                    </div>
                </div>
            </div>

            <!-- 车辆数 / 驾驶员 统计卡 -->
            <div class="company-detail__stats">
                <div class="company-detail__stat">
                    <span class="company-detail__stat-label">车辆数</span>
                    <div class="company-detail__stat-value">
                        {{ company.vehicles }}<em>辆</em>
                    </div>
                </div>
                <div class="company-detail__stat">
                    <span class="company-detail__stat-label">驾驶员</span>
                    <div class="company-detail__stat-value">
                        {{ company.drivers }}<em>人</em>
                    </div>
                </div>
            </div>

            <!-- 车辆明细：蓝色小竖条标题 + 表格 -->
            <div class="company-detail__detail-head">
                <span class="company-detail__detail-title">
                    <i class="company-detail__detail-bullet" />车辆明细
                </span>
                <span class="company-detail__detail-total">共 {{ company.vehicles }} 辆</span>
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
                <span>共 {{ formatNumber(vehicleRows.length) }} 条 · {{ page }}/{{ totalPages }} 页</span>
                <Pagination
                    :total="vehicleRows.length"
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

// 车辆明细 mock 池：车牌号自 浙BT1001 起步，驾驶员/能源类型/状态循环取值（待接口确认后替换）
const driverNames = ['张伟', '李强', '王芳', '陈杰', '刘敏', '赵磊', '孙娟', '周涛', '吴静', '郑军', '冯丽', '蒋勇']
const energyTypes = ['插电式混动', '纯电']
const statuses = ['空车', '重车', '任务车', '熄火']

// 企业详情弹窗（企业列表中点击企业名称打开）：企业信息 + 车辆数/驾驶员统计卡 + 车辆明细表格；
// 样式沿用弹窗现有风格（ScreenDialog + ScreenTable），车辆明细为前端分页静态 mock，
// 待接口确认后替换为真实分页请求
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
        // 车辆明细按企业车辆数生成 mock 行
        vehicleRows() {
            if (!this.company) return []
            const count = this.company.vehicles || 0
            return Array.from({ length: count }, (_, i) => ({
                plate: `浙BT${1001 + i}`,
                driver: driverNames[i % driverNames.length],
                energy: energyTypes[i % energyTypes.length],
                status: statuses[i % statuses.length]
            }))
        },
        totalPages() {
            return Math.max(1, Math.ceil(this.vehicleRows.length / this.pageSize))
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.vehicleRows.slice(start, start + this.pageSize)
        }
    },
    watch: {
        // 弹窗每次打开回到第一页
        visible(val) {
            if (val) this.page = 1
        }
    },
    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        handlePageChange(page) {
            this.page = page
        }
    }
}
</script>

<style lang="scss" scoped>
@import './companyDetailDialog.scss';
</style>
