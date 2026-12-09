<template>
    <div class="parking-yard-service">
        <ScreenSegmenter
            v-model="activeTab"
            :options="tabs"
            variant="screen"
            size="large"
            block
        />

        <FacilityView v-if="currentConfig" :config="currentConfig" />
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
            parkingConfig: null,
            yardConfig: null
        }
    },
    computed: {
        currentConfig() {
            return this.activeTab === 'yard' ? this.yardConfig : this.parkingConfig
        }
    },
    created() {
        this.fetchParking()
        this.fetchYard()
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
            Promise.all([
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
            Promise.all([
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
