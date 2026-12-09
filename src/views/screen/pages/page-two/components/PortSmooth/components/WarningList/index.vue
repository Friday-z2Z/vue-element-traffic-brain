<template>
    <ScreenPanel title="预警清单" fill class="warning-list">
        <template #extra>
            <span class="warning-list__chip">定位+所属企业+从业人员关联</span>
        </template>

        <div class="warning-list__table">
            <div class="warning-list__head">
                <span>预警对象</span>
                <span>所属企业</span>
                <span>预警类型</span>
                <span>处置状态</span>
            </div>
            <div class="warning-list__body">
                <div v-for="row in rows" :key="row.plate" class="warning-list__row">
                    <span class="warning-list__plate">{{ row.plate }}</span>
                    <span class="warning-list__company">{{ row.company }}</span>
                    <span class="warning-list__type">{{ row.type }}</span>
                    <span class="warning-list__status">
                        <i :class="['warning-list__badge', statusClass[row.status]]">{{ row.status }}</i>
                    </span>
                </div>
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import { warningRows, statusClass } from './data'

export default {
    name: 'WarningList',
    components: { ScreenPanel },
    // TODO 预警明细清单暂无对应接口：接口文档仅提供安全预警统计总览
    // （/v1/freight/warnings/overview，无"预警对象 / 所属企业 / 预警类型 / 处置状态"
    // 的列表查询），当前展示演示数据，待后端补充明细接口后替换
    data() {
        return {
            rows: warningRows,
            statusClass
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
