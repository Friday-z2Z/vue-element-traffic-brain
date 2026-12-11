<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货从业人员" :width="1180">
        <div class="general-staff-dialog">
            <ScreenModule title="年龄结构" class="general-staff-dialog__module general-staff-dialog__module--age">
                <div class="general-staff-dialog__age-chart">
                    <GeneralFlatDonut
                        :data="agePie"
                        :center-value="formatNumber(staffTotal)"
                        center-label="合计"
                    />
                </div>
            </ScreenModule>

            <ScreenModule
                title="从业人员明细"
                class="general-staff-dialog__module general-staff-dialog__module--table"
            >
                <template #extra>
                    <div class="general-staff-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-staff-dialog__filters">
                    <span>姓名</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-staff-dialog__keyword" />
                    <span>是否从事危货运输</span>
                    <el-select v-model="hazardous" size="mini" class="general-staff-dialog__select">
                        <el-option label="全部" value="" />
                        <el-option label="是" value="是" />
                        <el-option label="否" value="否" />
                    </el-select>
                </div>
                <el-table :data="filteredRows" size="mini" height="248" border>
                    <el-table-column prop="name" label="姓名" width="100" />
                    <el-table-column prop="company" label="所属企业" min-width="200" />
                    <el-table-column prop="certificate" label="持证类型" width="160" />
                    <el-table-column prop="age" label="年龄" width="80" align="center" />
                    <el-table-column prop="hazardous" label="是否从事危货运输" width="150" align="center">
                        <template slot-scope="scope">
                            <span :class="['general-staff-dialog__flag', scope.row.hazardous === '是' ? 'is-yes' : 'is-no']">{{ scope.row.hazardous }}</span>
                        </template>
                    </el-table-column>
                </el-table>
            </ScreenModule>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenModule } from '@/views/screen/components'
import GeneralFlatDonut from './GeneralFlatDonut'

const staffTotal = 18600
const agePie = [
    { name: '25岁以下', value: 1400, color: '#8DB8F5' },
    { name: '25-35岁', value: 6200, color: '#2D7CFF' },
    { name: '35-45岁', value: 5900, color: '#14B8B3' },
    { name: '45-55岁', value: 3600, color: '#7C5CFF' },
    { name: '55岁以上', value: 1500, color: '#B7A7F8' }
]

const ROWS = [
    { name: '王强', company: '宁波顺丰运输有限公司', certificate: '其他岗位人员', age: 24, hazardous: '否' },
    { name: '李伟', company: '宁波天航运输有限公司', certificate: '驾驶员从业资格证', age: 28, hazardous: '否' },
    { name: '张军', company: '宁波顺丰联运有限公司', certificate: '驾驶员从业资格证', age: 32, hazardous: '否' },
    { name: '陈磊', company: '宁波中远运输有限公司', certificate: '其他岗位人员', age: 36, hazardous: '否' },
    { name: '刘勇', company: '宁波众联货运有限公司', certificate: '驾驶员从业资格证', age: 40, hazardous: '是' },
    { name: '杨海', company: '宁波众联供应链有限公司', certificate: '驾驶员从业资格证', age: 44, hazardous: '否' },
    { name: '赵明', company: '宁波陆港供应链有限公司', certificate: '其他岗位人员', age: 48, hazardous: '否' },
    { name: '周刚', company: '宁波安能货运有限公司', certificate: '驾驶员从业资格证', age: 52, hazardous: '否' }
]

export default {
    name: 'GeneralStaffDialog',
    components: { ScreenDialog, ScreenModule, GeneralFlatDonut },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            keyword: '',
            hazardous: '',
            staffTotal,
            agePie,
            rows: ROWS
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        filteredRows() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => {
                const matchKeyword = !keyword || row.name.includes(keyword) || row.company.includes(keyword)
                const matchHazardous = !this.hazardous || row.hazardous === this.hazardous
                return matchKeyword && matchHazardous
            })
        }
    },
    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        exportCsv() {
            const header = ['姓名', '所属企业', '持证类型', '年龄', '是否从事危货运输']
            const lines = this.filteredRows.map(row => [row.name, row.company, row.certificate, row.age, row.hazardous])
            const csv = '\uFEFF' + [header, ...lines].map(line => line.join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url
            link.download = '重载普货从业人员明细.csv'
            link.click()
            URL.revokeObjectURL(url)
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .screen-dialog__card {
    height: 820px;
    overflow: hidden;
}

::v-deep .screen-dialog__frame,
::v-deep .screen-dialog__box {
    height: 100%;
    min-height: 0;
}

::v-deep .screen-dialog__body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
}

.general-staff-dialog__module--age {
    height: 420px;
}

.general-staff-dialog__module--table {
    height: 340px;
    margin-top: 12px;
}

.general-staff-dialog__age-chart {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.general-staff-dialog__age-chart > * {
    width: 620px;
    height: 340px;
}

.general-staff-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-staff-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-staff-dialog__keyword {
    width: 140px;
}

.general-staff-dialog__select {
    width: 140px;
}

.general-staff-dialog__flag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    font-size: 12px;
    font-weight: 700;

    &.is-yes {
        color: #e34d59;
        background: rgba(227, 77, 89, 0.12);
    }

    &.is-no {
        color: #18a058;
        background: rgba(24, 160, 88, 0.12);
    }
}
</style>
