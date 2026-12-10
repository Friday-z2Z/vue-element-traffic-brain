<template>
    <ScreenFilterBar class="topic-query-bar">
        <el-select
            v-model="granularity"
            size="mini"
            popper-class="screen-select-dropdown"
            class="topic-query-bar__granularity"
        >
            <el-option label="按日" value="day" />
            <el-option label="按月" value="month" />
            <el-option label="按年" value="year" />
        </el-select>
        <el-date-picker
            v-model="dateRange"
            type="daterange"
            size="mini"
            value-format="yyyy-MM-dd"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            unlink-panels
            popper-class="screen-date-popper"
            class="topic-query-bar__date-range"
        />
        <el-button
            v-if="showSearch"
            type="primary"
            size="mini"
            class="topic-query-bar__search"
            @click="handleSearch"
        >查询</el-button>
    </ScreenFilterBar>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'

const RECENT_DAYS = 6
const pad = value => String(value).padStart(2, '0')
const toDateString = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export default {
    name: 'TopicQueryBar',
    components: { ScreenFilterBar },
    props: {
        showSearch: { type: Boolean, default: true }
    },
    data() {
        const end = new Date()
        const start = new Date(end)
        start.setDate(start.getDate() - RECENT_DAYS)
        return {
            granularity: 'day',
            dateRange: [toDateString(start), toDateString(end)]
        }
    },
    methods: {
        handleSearch() {
            // 查询条件：后续按 granularity / dateRange 请求数据
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
