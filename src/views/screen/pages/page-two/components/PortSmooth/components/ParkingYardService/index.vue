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
        <FacilityView :loading="loading" :config="currentConfig" />
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import FacilityView from '../FacilityView'
import { buildParkingConfig, buildYardConfig } from './configs'
import { getParkingOverview, getYardsOverview, getReservationsOverview } from '@/api/screen/freight'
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
        Promise.all([this.fetchParking(), this.fetchYard()]).finally(() => {
            this.loading = false
        })
    },
    methods: {
        fetchCommon() {
            const { year, month, regionCode } = this
            return getReservationsOverview({ year, month, regionCode })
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
                this.fetchCommon()
            ]).then(([overview, reservation]) => {
                this.parkingConfig = buildParkingConfig(overview, reservation)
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
                this.fetchCommon()
            ]).then(([overview, reservation]) => {
                this.yardConfig = buildYardConfig(overview, reservation)
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
