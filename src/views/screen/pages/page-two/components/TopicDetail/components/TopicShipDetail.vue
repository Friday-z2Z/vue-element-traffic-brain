<template>
    <!-- 地图点位「船舶详情」二级：字段来自地图要素属性，缺的显示 -，复用船舶档案模板 -->
    <ScreenDialog :visible.sync="currentVisible" title="船舶详情" :width="980">
        <div class="topic-ship-detail">
            <ShipDetail v-if="row" :row="row" />
            <div v-else class="topic-ship-detail__empty">该船暂无档案字段</div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import ShipDetail from '../../FreightDrill/ShipDetail'

const pick = (source, fields) => {
    for (let index = 0; index < fields.length; index++) {
        const value = source && source[fields[index]]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return undefined
}

// 地图要素的 attributes 是 JSON 字符串，先解析再取字段
const parseAttributes = value => {
    if (!value) return {}
    if (typeof value !== 'string') return value
    try {
        return JSON.parse(value) || {}
    } catch (e) {
        return {}
    }
}

export default {
    name: 'TopicShipDetail',
    components: { ScreenDialog, ShipDetail },
    props: {
        visible: { type: Boolean, default: false },
        // 地图要素（含 attributes），点船舶点位时传入
        feature: { type: Object, default: null }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        // 要素属性 → 船舶档案字段，后端下发什么就展示什么
        row() {
            if (!this.feature) return null
            const attributes = parseAttributes(this.feature.attributes)
            const merged = { ...this.feature, ...attributes }
            return {
                name: pick(merged, ['name', 'shipName', 'vesselName']),
                vehicleType: pick(merged, ['vehicleType', 'shipType', '船型']),
                regionName: pick(merged, ['regionName', 'districtName', '区县']),
                capacity: pick(merged, ['capacity', 'tonnage', '总吨']),
                enterpriseName: pick(merged, ['enterpriseName', 'companyName', 'owner', '所有人']),
                operatingScope: pick(merged, ['operatingScope', '经营方式']),
                platformName: pick(merged, ['platformName', '平台名称']),
                operatingLicenseNo: pick(merged, ['operatingLicenseNo', '营运证号']),
                licenseStart: pick(merged, ['licenseStart']),
                licenseEnd: pick(merged, ['licenseEnd']),
                recordCode: pick(merged, ['recordCode', 'shipId', 'mmsi', '船舶识别号']),
                recordDate: pick(merged, ['recordDate', '登记日期']),
                status: pick(merged, ['status', '船舶状态'])
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.topic-ship-detail { padding: 4px 6px 10px; background: #f5f9ff; }
.topic-ship-detail__empty { padding: 40px 0; text-align: center; color: #8197b4; font-size: 13px; }
</style>
