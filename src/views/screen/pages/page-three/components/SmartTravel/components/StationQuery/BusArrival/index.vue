<template>
    <div class="bus-arrival">
        <ScreenFilterBar class="bus-arrival__filters">
            <el-select v-model="queryType" size="small" class="bus-arrival__select">
                <el-option label="线路" value="route" />
                <el-option label="站点" value="station" />
            </el-select>
            <el-input
                v-model="keyword"
                size="small"
                class="bus-arrival__input"
                :placeholder="queryType === 'route' ? '输入公交线路（如15路）' : '输入站点名称，如天一广场'"
                clearable
                @clear="loadArrivals"
                @keyup.enter.native="loadArrivals"
            />
            <el-button type="primary" size="small" class="bus-arrival__search" @click="loadArrivals">查询</el-button>
        </ScreenFilterBar>

        <div class="bus-arrival__hint">{{ queryType === 'route' ? '按线路查询：显示该线路车辆到站信息' : '按站点查询：显示该站所有线路的将到站信息' }}</div>

        <div class="bus-arrival__table">
            <div class="bus-arrival__row bus-arrival__row--head" :class="{ 'bus-arrival__row--station': queryType === 'station' }">
                <span v-if="queryType === 'station'">线路</span>
                <span>车牌</span>
                <span>行驶方向</span>
                <template v-if="queryType === 'route'"><span>当前位置</span><span>时速(km/h)</span><span>下一站</span></template>
                <span>距离</span>
            </div>
            <div v-if="loading" class="bus-arrival__row">查询中...</div>
            <div v-else-if="error" class="bus-arrival__row">查询失败，请重试</div>
            <div v-else-if="searched && !rows.length" class="bus-arrival__row">暂无到站记录</div>
            <div v-for="row in rows" :key="row.key" class="bus-arrival__row" :class="{ 'bus-arrival__row--station': queryType === 'station' }">
                <span v-if="queryType === 'station'">{{ row.routeName }}</span>
                <span class="bus-arrival__plate">{{ row.plate }}</span>
                <span class="bus-arrival__direction" style="font-weight: 500">{{ row.direction }}</span>
                <template v-if="queryType === 'route'"><span :title="row.current">{{ row.current }}</span><span>{{ row.speed }}</span><span class="bus-arrival__next" :title="row.next">{{ row.next }}</span></template>
                <span class="bus-arrival__distance">{{ row.distance }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'
import { loadAllStations, loadBusArrivals, loadBusRoutes } from '../../../../../travel/query'

export default {
    name: 'BusArrival',
    components: { ScreenFilterBar },
    data() {
        return {
            rows: [],
            queryType: 'route',
            keyword: '',
            searched: false,
            loading: false,
            error: false,
            requestId: 0
        }
    },
    watch: {
        queryType() {
            this.requestId++
            this.keyword = ''
            this.rows = []
            this.searched = false
            this.loading = false
            this.error = false
            this.loadArrivals()
        }
    },
    created() {
        this.loadArrivals()
    },
    methods: {
        async loadArrivals() {
            const requestId = ++this.requestId
            const keyword = this.keyword.trim()
            this.rows = []
            this.searched = true
            this.error = false
            this.loading = false
            this.loading = true
            try {
                const routes = (keyword || this.queryType === 'station') ? await loadBusRoutes() : []
                let matched
                let filterKey
                if (!keyword) {
                    matched = [null]
                } else if (this.queryType === 'route') {
                    const normalize = value => String(value).trim().replace(/\s+/g, '').replace(/路$/, '')
                    matched = routes.filter(item => normalize(item.label) === normalize(keyword))
                    filterKey = 'routeId'
                } else {
                    const stations = await loadAllStations()
                    matched = stations.filter(item => item.type === 'bus' && item.name && item.name.includes(keyword))
                    filterKey = 'stopId'
                }
                const results = await Promise.all(matched.map(item => loadBusArrivals(item ? { [filterKey]: item.id } : {})
                    .then(rows => rows.map(row => ({
                        ...row,
                        key: `${item ? item.id : 'all'}-${row.key}`,
                        routeName: (routes.find(route => String(route.id) === String(row.routeId)) || {}).label || '-'
                    })))))
                if (requestId === this.requestId) this.rows = results.flat()
            } catch (error) {
                if (requestId === this.requestId) this.error = true
            } finally {
                if (requestId === this.requestId) this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
