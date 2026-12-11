<template>
    <div class="parking-yard-service">
        <ScreenSegmenter
            v-model="activeTab"
            :options="tabs"
            variant="screen"
            size="large"
            block
        />

        <!-- 提前占位：挂载即以空配置渲染面板骨架（统计 '-'、空状态），数据返回后刷新，不再等待接口 -->
        <!-- 遮罩只盖各模块内容区（loading 透传给 FacilityView），页签保持可见 -->
        <FacilityView :loading="loading" :config="currentConfig" @drill="openDrill" />
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import FacilityView from '../FacilityView'
import { buildParkingConfig, buildYardConfig } from './configs'
import { getParkingOverview, getYardsOverview, getReservationsOverview, getSharedFacilities, getPortRecords } from '@/api/screen/freight'
import { getRegions } from '@/api/projectOnline'
import { getBusinessYear, getBusinessMonth, getRegionCode, pickData } from '../../../../utils'

export default {
    name: 'ParkingYardService',
    components: { ScreenSegmenter, FacilityView },
    data() {
        return {
            activeTab: 'parking',
            tabs: [
                { value: 'parking', label: '停车场' },
                { value: 'yard', label: '堆场' }
            ],
            // TODO 业务年度 / 月份预留：当前默认当前年月，待接入统一筛选后替换
            year: getBusinessYear(),
            month: getBusinessMonth(),
            regionCode: getRegionCode(),
            regionNames: {},
            facilityNames: {},
            // 数据加载中：停车场/堆场全部请求结束后统一关闭
            loading: true,
            // 提前占位：初始即用空配置渲染（统计 '-'、列表空状态），接口返回后覆盖
            parkingConfig: buildParkingConfig(null, null),
            yardConfig: buildYardConfig(null, null)
        }
    },
    computed: {
        currentConfig() {
            return this.activeTab === 'yard' ? this.yardConfig : this.parkingConfig
        }
    },
    created() {
        // 停车场 / 堆场两路请求（共用预约统计共 3 个接口）都结束后统一关闭 loading
        this.fetchNames().then(() => Promise.all([this.fetchParking(), this.fetchYard()])).finally(() => {
            this.loading = false
        })
    },
    methods: {
        openDrill(section) {
            const topic = section === 'reservation' ? (this.activeTab === 'yard' ? 'yardReservation' : 'parkingReservation') : section === 'district'
                ? (this.activeTab === 'yard' ? 'yardDistrict' : 'parkingDistrict') : this.activeTab
            this.$emit('drill', topic)
        },
        fetchNames() {
            return Promise.all([
                getRegions().catch(() => null),
                getSharedFacilities({ page: 1, pageSize: 100 }).catch(() => null)
            ]).then(([regions, facilities]) => {
                const visit = node => {
                    if (!node) return
                    if (node.code && node.name) this.regionNames[String(node.code)] = node.name
                    if (Array.isArray(node.children)) node.children.forEach(visit)
                }
                const regionData = regions && regions.data
                if (Array.isArray(regionData)) {
                    regionData.forEach(visit)
                } else {
                    visit(regionData)
                }
                const list = facilities && facilities.data && facilities.data.list
                if (Array.isArray(list)) {
                    list.forEach(item => {
                        if (item.id && item.name) this.facilityNames[String(item.id)] = item.name
                    })
                }
            })
        },
        fetchCommon(type) {
            const { year, month, regionCode } = this
            return getReservationsOverview({ year, month, regionCode, type })
                .then(res => pickData(res))
                .catch(err => {
                    console.warn('[物畅其流] 停车场堆场预约统计接口请求失败', err)
                    return null
                })
        },
        fetchParking() {
            return Promise.all([
                getParkingOverview({ year: this.year, month: this.month, regionCode: this.regionCode })
                    .then(res => pickData(res))
                    .catch(err => {
                        console.warn('[物畅其流] 停车场使用情况总览接口请求失败', err)
                        return null
                    }),
                this.fetchCommon('parking')
            ]).then(([overview, reservation]) => {
                this.parkingConfig = buildParkingConfig(overview, reservation, this.regionNames, this.facilityNames)
            })
        },
        fetchYard() {
            return Promise.all([
                getYardsOverview({ year: this.year, month: this.month, regionCode: this.regionCode })
                    .then(res => pickData(res))
                    .catch(err => {
                        console.warn('[物畅其流] 堆场运行总览接口请求失败', err)
                        return null
                    }),
                this.fetchCommon('yard'),
                getPortRecords('/v1/freight/port/efficiency-statistics', { year: this.year, month: this.month, ...(this.regionCode ? { regionCode: this.regionCode } : {}) }).catch(() => ({ records: [] }))
            ]).then(([overview, reservation, result]) => {
                const dates = result.records.map(row => row.recordDate).filter(Boolean).sort()
                const latest = result.records.filter(row => row.recordDate === dates[dates.length - 1])
                this.yardConfig = buildYardConfig(overview, reservation, this.regionNames, this.facilityNames, latest.length === 1 ? latest[0] : null)
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
