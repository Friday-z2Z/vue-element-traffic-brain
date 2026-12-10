<template>
    <ScreenDialog :visible.sync="innerVisible" :width="900" title="企业列表">
        <div class="company-list">
            <!-- 查询条件：区县下拉 + 企业名称关键字，无导出 -->
            <ScreenFilterBar class="company-list__filters">
                <span class="company-list__label">区县</span>
                <el-select
                    v-model="filters.district"
                    popper-class="screen-select-dropdown"
                    class="company-list__select"
                >
                    <el-option v-for="item in districtOptions" :key="item" :label="item" :value="item" />
                </el-select>

                <span class="company-list__label">关键字</span>
                <el-input
                    v-model="filters.keyword"
                    class="company-list__input"
                    placeholder="企业名称"
                    clearable
                    @keyup.enter.native="handleSearch"
                />

                <el-button type="primary" class="company-list__btn" @click="handleSearch">查询</el-button>
                <el-button class="company-list__btn" @click="handleReset">重置</el-button>
            </ScreenFilterBar>

            <ScreenTable
                class="company-list__table"
                :columns="columns"
                :rows="pagedRows"
                :row-height="38"
                :header-height="38"
                :body-height="380"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'index'" class="company-list__index">{{ row.index }}</span>
                    <button
                        v-else-if="column.key === 'name'"
                        type="button"
                        class="company-list__name-btn"
                        :title="row.name"
                        @click="openDetail(row)"
                    >{{ row.name }}</button>
                    <span v-else class="company-list__text" :title="row[column.key]">{{ row[column.key] }}</span>
                </template>
            </ScreenTable>

            <div class="company-list__pager">
                <span>共 {{ formatNumber(total) }} 条 · {{ page }}/{{ totalPages }} 页</span>
                <Pagination
                    :total="total"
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
import { ScreenDialog, ScreenFilterBar, ScreenTable } from '@/views/screen/components'
import Pagination from '@/components/Pagination'

// 区县下拉 mock（与左侧筛选同口径，待接口确认后替换为区县字典）
const districtOptions = ['全部区县', '海曙区', '鄞州区', '江北区', '镇海区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']

// 企业清单 mock：前 10 行与原型一致，后续行按同规律续造便于分页演示（待接口确认后替换）
const districtCycle = ['海曙区', '鄞州区', '江北区', '镇海区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const roadCycle = ['人民', '中山东', '柳汀', '长春', '解放', '联丰', '环城西路', '百丈', '兴宁', '首南']
const legalPersonCycle = ['王二明', '李建国', '陈国平', '赵伟东', '孙建军']
const companyNames = [
    '宁波大众出租汽车有限公司',
    '宁波中北出租汽车有限公司',
    '宁波东方出租汽车有限公司',
    '宁波长城出租汽车有限公司',
    '宁波环球出租汽车有限公司',
    '宁波友谊出租汽车有限公司',
    '宁波万里出租汽车有限公司',
    '宁波明州出租汽车有限公司',
    '宁波波城出租汽车有限公司',
    '宁波甬江出租汽车有限公司',
    '宁波甬城出租汽车有限公司',
    '宁波兴宁出租汽车有限公司',
    '宁波东海出租汽车有限公司',
    '宁波通达出租汽车有限公司',
    '宁波安达出租汽车有限公司',
    '宁波顺达出租汽车有限公司',
    '宁波康达出租汽车有限公司',
    '宁波联达出租汽车有限公司',
    '宁波鸿达出租汽车有限公司',
    '宁波捷达出租汽车有限公司',
    '宁波远达出租汽车有限公司',
    '宁波众达出租汽车有限公司',
    '宁波永达出租汽车有限公司'
]
// 车辆数自 120 起步 +37 递增，驾驶员自 150 起步 +53 递增，与原型前 10 行一致；
// 详情字段（信用代码/法人/电话/地址等）为弹窗展示 mock
const companies = companyNames.map((name, i) => ({
    name,
    district: districtCycle[i % districtCycle.length],
    vehicles: 120 + i * 37,
    drivers: 150 + i * 53,
    creditCode: `91330210MA2H${String(i + 1).padStart(3, '0')}X`,
    scope: '出租汽车客运',
    legalPerson: legalPersonCycle[i % legalPersonCycle.length],
    phone: `0574-8179${String(19 + i).padStart(2, '0')}`,
    address: `宁波市${districtCycle[i % districtCycle.length]}${roadCycle[i % roadCycle.length]}路${14 + i * 2}号`
}))

// 出租汽车专题公共·企业列表弹窗（巡游/网约出租车点击企业总数打开）：
// 结构参考设施管家设备概览清单弹窗，去掉统计卡与导出；表格列为
// 序号/企业名称/所属区县/车辆数/驾驶员，企业名称为文字按钮点击后向上 emit detail
// （详情弹窗由调用方渲染在列表弹窗外层，避免嵌套弹窗被父弹窗裁剪遮挡），
// 查询条件为区县下拉 + 企业名称关键字，分页
// 当前为前端过滤 + 前端分页的静态 mock，待接口确认后替换为真实分页请求
export default {
    name: 'CompanyListDialog',
    components: { ScreenDialog, ScreenFilterBar, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            districtOptions,
            columns: [
                { key: 'index', label: '序号', flex: 0.5 },
                { key: 'name', label: '企业名称', flex: 2.2 },
                { key: 'district', label: '所属区县', flex: 1 },
                { key: 'vehicles', label: '车辆数', flex: 0.8 },
                { key: 'drivers', label: '驾驶员', flex: 0.8 }
            ],
            filters: { district: '全部区县', keyword: '' },
            applied: { district: '全部区县', keyword: '' },
            page: 1,
            pageSize: 10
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
        filteredRows() {
            const { district, keyword } = this.applied
            const kw = (keyword || '').trim()
            return companies.filter(item =>
                (district === '全部区县' || item.district === district) &&
                (!kw || item.name.includes(kw)))
        },
        total() {
            return this.filteredRows.length
        },
        totalPages() {
            return Math.max(1, Math.ceil(this.total / this.pageSize))
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filteredRows.slice(start, start + this.pageSize).map((item, index) => ({
                ...item,
                index: start + index + 1
            }))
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
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
        },
        handleReset() {
            this.filters = { district: '全部区县', keyword: '' }
            this.applied = { ...this.filters }
            this.page = 1
        },
        handlePageChange(page) {
            this.page = page
        },
        // 点击企业名称：交给调用方在外层渲染详情弹窗
        openDetail(row) {
            this.$emit('detail', row)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './companyListDialog.scss';
</style>
