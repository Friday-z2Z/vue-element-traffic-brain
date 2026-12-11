<template>
    <ScreenFilterBar class="topic-query-bar">
        <el-select
            v-model="granularity"
            size="mini"
            popper-class="screen-select-dropdown"
            class="topic-query-bar__granularity"
        >
            <el-option label="按日" value="day" />
            <el-option label="按周" value="week" />
            <el-option label="按月" value="month" />
        </el-select>
        <!-- 日期选择器固定为单日日选择器（非区间），周/月粒度下同样按单日筛选 -->
        <el-date-picker
            v-model="date"
            type="date"
            size="mini"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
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

const pad = value => String(value).padStart(2, '0')
const toDateString = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export default {
    name: 'TopicQueryBar',
    components: { ScreenFilterBar },
    props: {
        showSearch: { type: Boolean, default: true }
    },
    data() {
        return {
            granularity: 'day',
            // 单日选择（非区间），默认今天
            date: toDateString(new Date())
        }
    },
    methods: {
        handleSearch() {
            // 查询条件：后续按 granularity / date 请求数据
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
