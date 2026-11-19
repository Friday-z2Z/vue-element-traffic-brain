<template>
    <div class="study-stage">
        <div class="study-stage__head">
            <div class="study-stage__head-left">
                <span class="study-stage__title">
                    <i class="study-stage__diamond" />学时阶段申报
                </span>
                <span class="study-stage__total-label">总数：<em>{{ total }}</em></span>
            </div>
            <el-date-picker
                v-model="month"
                type="month"
                size="small"
                format="yyyy年M月"
                value-format="yyyy-MM"
                :clearable="false"
                class="study-stage__month"
            />
        </div>

        <div class="study-stage__table">
            <div class="study-stage__row study-stage__row--head">
                <span>驾校名称</span>
                <span>工单总数</span>
                <span>未处理</span>
                <span>已处理</span>
                <span>异常作废</span>
            </div>
            <div class="study-stage__list-body">
                <div v-for="row in rows" :key="row.name" class="study-stage__row">
                    <span class="study-stage__name">{{ row.name }}</span>
                    <span class="study-stage__num">{{ row.total }}</span>
                    <span class="study-stage__pending">{{ row.pending }}</span>
                    <span class="study-stage__num">{{ row.done }}</span>
                    <span class="study-stage__invalid">{{ row.invalid }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { studyTotal, studyRows } from './data'

export default {
    name: 'StudyStage',
    data() {
        return {
            total: studyTotal,
            rows: studyRows,
            month: '2026-05'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
