<template>
    <div class="bus-station">
        <!-- 站点查询：站名 + 区县 / 公司 / 模糊搜索 -->
        <div class="bus-station__query">
            <span class="bus-station__name">{{ stationName }}</span>
            <el-select v-model="district" size="small" popper-class="screen-select-dropdown">
                <el-option label="全部区县" value="all" />
                <el-option v-for="name in districtOptions" :key="name" :label="name" :value="name" />
            </el-select>
            <el-select v-model="company" size="small" popper-class="screen-select-dropdown">
                <el-option label="全部公司" value="all" />
                <el-option label="市公交集团" value="city" />
                <el-option label="镇海公交" value="zhenhai" />
                <el-option label="北仑公交" value="beilun" />
                <el-option label="鄞州公交" value="yinzhou" />
            </el-select>
            <el-input v-model="keyword" size="small" placeholder="模糊搜索站点" clearable />
        </div>

        <!-- 粒度 / 时段 / 日期筛选 -->
        <div class="bus-station__filters">
            <el-select v-model="grain" size="small" popper-class="screen-select-dropdown">
                <el-option label="日" value="day" />
                <el-option label="周" value="week" />
                <el-option label="月" value="month" />
            </el-select>
            <el-select v-model="period" size="small" popper-class="screen-select-dropdown">
                <el-option label="全天" value="all" />
                <el-option label="早高峰" value="am" />
                <el-option label="晚高峰" value="pm" />
            </el-select>
            <el-date-picker
                v-model="date"
                size="small"
                type="date"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                prefix-icon="el-icon-time"
                popper-class="screen-select-dropdown"
                :clearable="false"
            />
        </div>
    </div>
</template>

<script>
import { DISTRICT_CENTER } from '../../../mapLocate'
import { topicState } from '../../../travel/topic'

const DISTRICT_OPTIONS = Object.keys(DISTRICT_CENTER)

export default {
    name: 'BusStation',
    data() {
        return {
            district: 'all',
            company: 'all',
            keyword: '',
            grain: 'month',
            period: 'all',
            date: '2026-09-30',
            districtOptions: DISTRICT_OPTIONS
        }
    },
    computed: {
        stationName() {
            const active = topicState.bus.activeStation
            const first = (topicState.bus.stations || [])[0] || {}
            return (active && (active.name || active.stationName)) || first.name || first.stationName || '-'
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-station {
    // 仅筛选栏，固定内容高度，不参与剩余空间分配（否则站点客流上方会空出一块）
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

// 站点查询：站名 + 区县 / 公司 / 模糊搜索
.bus-station__query {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: auto 1fr 1fr 1.1fr;
    gap: 8px;
    align-items: center;
}

.bus-station__name {
    font-size: 16px;
    font-weight: 700;
    color: #163e6b;
    white-space: nowrap;
}

.bus-station__query ::v-deep .el-input__inner {
    border-color: #bcdaff;
    background: rgba(255, 255, 255, 0.9);
}

// 粒度 / 时段 / 日期：月 / 全天较窄，日期占满剩余
.bus-station__filters {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 88px 104px minmax(0, 1fr);
    gap: 8px;

    ::v-deep .el-input__inner {
        border-color: #bcdaff;
        background: rgba(255, 255, 255, 0.9);
    }
}
</style>
