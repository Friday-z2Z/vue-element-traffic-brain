<template>
    <div
        class="track-query"
        :style="{ left: leftStyle, top: topStyle }"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <button
            type="button"
            class="track-query__trigger"
            :class="{ 'is-active': visible || resultVisible }"
            @click="toggleTrigger"
        >轨迹查询</button>

        <!-- 查询表单 -->
        <div v-if="visible" class="track-query__panel">
            <div class="track-query__head">
                <span class="track-query__title">
                    <i class="track-query__mark" />轨迹查询
                </span>
                <button type="button" class="track-query__close" aria-label="关闭" @click="closeForm">×</button>
            </div>

            <el-form
                class="track-query__form"
                :model="form"
                size="mini"
                label-position="top"
            >
                <el-form-item v-if="showVehicleCategory" label="车辆类型">
                    <el-select v-model="form.vehicleCategory" placeholder="请选择车辆类型" clearable popper-class="screen-select-dropdown">
                        <el-option v-for="item in vehicleCategories" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item label="车牌号码">
                    <el-input
                        v-model="form.plateNo"
                        placeholder="请选择或输入车牌号码"
                        clearable
                    />
                </el-form-item>

                <el-form-item label="车牌颜色">
                    <el-select
                        v-model="form.plateColor"
                        placeholder="请选择"
                        popper-class="screen-select-dropdown"
                    >
                        <el-option
                            v-for="color in colorOptions"
                            :key="color.value"
                            :label="color.label"
                            :value="color.value"
                        />
                    </el-select>
                </el-form-item>

                <el-form-item label="开始时间">
                    <el-date-picker
                        v-model="form.startTime"
                        type="datetime"
                        placeholder="选择开始时间"
                        format="yyyy/MM/dd HH:mm"
                        value-format="yyyy/MM/dd HH:mm"
                        popper-class="screen-date-popper"
                    />
                </el-form-item>

                <el-form-item label="结束时间">
                    <el-date-picker
                        v-model="form.endTime"
                        type="datetime"
                        placeholder="选择结束时间"
                        format="yyyy/MM/dd HH:mm"
                        value-format="yyyy/MM/dd HH:mm"
                        popper-class="screen-date-popper"
                    />
                </el-form-item>

                <el-form-item class="track-query__speed-item">
                    <template #label>
                        <span class="track-query__speed-label">
                            <span>播放速度</span>
                            <em>{{ speedLabel }}</em>
                        </span>
                    </template>
                    <el-slider
                        v-model="speedIndex"
                        :min="0"
                        :max="3"
                        :step="1"
                        :marks="speedMarks"
                        :show-tooltip="false"
                    />
                </el-form-item>
            </el-form>

            <div class="track-query__foot">
                <el-button type="primary" size="mini" @click="handleSearch">查询</el-button>
                <el-button size="mini" @click="handleReset">重置</el-button>
            </div>
        </div>

        <!-- 查询结果：车辆信息面板 + 轨迹列表面板（两个独立面板，垂直排列） -->
        <!-- 查询后展开：展开即渲染占位（车辆信息/轨迹列表空状态），数据返回后刷新；默认收起不遮盖地图 -->
        <div v-if="resultVisible" class="track-query__result-group">
            <div class="track-query__result">
                <div class="track-query__head">
                    <span class="track-query__title">
                        <i class="track-query__mark" />轨迹查询 · {{ plateNo || '-' }}
                    </span>
                    <button type="button" class="track-query__close" aria-label="关闭" @click="closeResult">×</button>
                </div>

                <!-- 遮罩只盖标题条之下的车辆信息内容 -->
                <div v-loading="trackLoading" class="track-query__result-content">
                    <div class="track-query__vehicle-head">
                        <span>车辆信息</span>
                        <el-button type="primary" size="mini" plain @click="reQuery">重新查询</el-button>
                    </div>

                    <dl v-if="vehicleInfo.length" class="track-query__vehicle">
                        <div v-for="item in vehicleInfo" :key="item.label" class="track-query__vehicle-row">
                            <dt>{{ item.label }}</dt>
                            <dd>{{ item.value }}</dd>
                        </div>
                    </dl>
                    <Empty v-else auto icon-hide style="height: 60px;" />
                </div>
            </div>

            <div class="track-query__record">
                <div class="track-query__head">
                    <span class="track-query__title">
                        <i class="track-query__mark" />轨迹列表
                    </span>
                </div>

                <!-- 遮罩只盖标题条之下的列表内容 -->
                <div v-loading="trackLoading" class="track-query__record-content">
                    <div class="track-query__record-head">
                        <div class="track-query__record-tabs">
                            <button
                                v-for="tab in recordTabs"
                                :key="tab.key"
                                type="button"
                                :class="['track-query__record-tab', { 'is-active': activeTab === tab.key }]"
                                @click="activeTab = tab.key"
                            >{{ tab.label }}</button>
                        </div>
                        <span class="track-query__record-count">{{ plateNo || '-' }} · 共 {{ points.length }} 个轨迹点</span>
                        <el-button size="mini" class="track-query__record-export">导出</el-button>
                    </div>

                    <!-- 表头在滚动区外，表体独立滚动（参考工程在线-投资进度弹窗表格） -->
                    <div class="track-query__table">
                        <div class="track-query__row track-query__row--head">
                            <span v-for="column in columns" :key="column.key" class="track-query__cell">{{ column.label }}</span>
                        </div>
                        <div class="track-query__list-body">
                            <template v-if="points.length">
                                <div v-for="(point, index) in points" :key="index" class="track-query__row">
                                    <span class="track-query__cell track-query__cell--index">{{ index + 1 }}</span>
                                    <span class="track-query__cell">{{ point.time }}</span>
                                    <span class="track-query__cell">{{ point.speed }}</span>
                                    <span class="track-query__cell">{{ point.direction }}</span>
                                    <span class="track-query__cell">{{ point.lng }}</span>
                                    <span class="track-query__cell">{{ point.lat }}</span>
                                </div>
                            </template>
                            <Empty v-else auto />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { Message } from 'element-ui'
import mapService from '@/utils/map'
import Empty from '@/components/Empty'
import { getVehicleTracks } from '@/api/screen/freight'
import { getDictOptions, getDictLabelMap } from '@/api/screen/freight-dict-miss'
import { missText, pickData, hasValue } from '../../utils'

const toSize = value => typeof value === 'number' ? `${value}px` : value

const pad = value => String(value).padStart(2, '0')

// 轨迹点定位时间展示：接口按服务时区 UTC 返回（trans-brain (4).md），统一换算为本地时间；
// 解析不到时间结构时原样展示，缺失展示 '-'
function formatLocatedAt(value) {
    if (!hasValue(value)) return '-'
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/)
    if (!match) return String(value)
    const date = new Date(0)
    date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    date.setUTCHours(Number(match[4]), Number(match[5]), Number(match[6] || 0))
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function createDefaultForm() {
    const now = new Date()
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    const format = date =>
        `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}`
    return {
        vehicleCategory: '',
        plateNo: '',
        plateColor: '黄',
        startTime: format(start),
        endTime: format(now)
    }
}

// 车辆信息面板的展示字段（value 由轨迹接口的 vehicle 回填）
const VEHICLE_FIELDS = [
    { key: 'name', label: '车牌号' },
    { key: 'plateColor', label: '车牌颜色' },
    { key: 'operatingScope', label: '经营范围' },
    { key: 'vehicleType', label: '车辆类型' },
    { key: 'operatingLicenseNo', label: '营运证号' },
    { key: 'licenseStart', label: '道路运输证有效期起' },
    { key: 'licenseEnd', label: '道路运输证有效期止' },
    { key: 'operatingState', label: '营运状态' },
    { key: 'regionName', label: '行政区' },
    { key: 'platformName', label: '接入平台' }
]

// 车牌颜色静态枚举：字典（plate_color）未覆盖 / 请求失败时的兜底选项，
// 字典返回后以字典项为准（label=名称、value=编码，查询参数同步传编码）
const COLOR_OPTIONS = [
    { label: '蓝', value: '蓝' },
    { label: '黄', value: '黄' },
    { label: '绿', value: '绿' },
    { label: '白', value: '白' },
    { label: '黑', value: '黑' }
]
const SPEEDS = ['1x', '2x', '4x', '8x']
const SPEED_MARKS = { 0: '1x', 1: '2x', 2: '4x', 3: '8x' }
const TRACK_GROUP = 'page-two-track-query'

const COLUMNS = [
    { key: 'index', label: '序号' },
    { key: 'time', label: '时间' },
    { key: 'speed', label: '速度(km/h)' },
    { key: 'direction', label: '方向' },
    { key: 'lng', label: '经度' },
    { key: 'lat', label: '纬度' }
]
const RECORD_TABS = [
    { key: 'history', label: '历史轨迹' },
    { key: 'realtime', label: '实时跟踪' }
]

// 与工程在线 MapSearch 一致：absolute 锚在页面容器内，
// left 随左侧面板展开/折叠在 sideWidth + 36 与 36 之间切换（容器有 20px 左内边距）。
export default {
    name: 'TrackQuery',
    components: { Empty },
    props: {
        showVehicleCategory: { type: Boolean, default: false },
        leftOffset: { type: [Number, String], default: null },
        leftDelta: { type: Number, default: 0 },
        topOffset: { type: [Number, String], default: 64 }
    },
    data() {
        return {
            visible: false,
            resultVisible: false,
            // 轨迹查询 loading：fetchTracks 请求期间结果组显示遮罩（命名避开组件已有 speedIndex 等字段）
            trackLoading: false,
            leftPanelCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false,
            form: createDefaultForm(),
            vehicleCategories: [
                { label: '公交', value: 'bus' },
                { label: '巡游出租车', value: 'taxi' },
                { label: '网约车', value: 'onlineTaxi' },
                { label: '两客车', value: 'coach' }
            ],
            plateNo: '',
            speedIndex: 0,
            activeTab: 'history',
            colorOptions: COLOR_OPTIONS.map(item => ({ ...item })),
            speedMarks: SPEED_MARKS,
            // 车牌颜色字典映射（编码 → 名称），字典未返回时车辆信息展示原始值
            plateColorMap: {},
            vehicleInfo: [],
            points: [],
            columns: COLUMNS,
            recordTabs: RECORD_TABS
        }
    },
    computed: {
        leftStyle() {
            if (this.isMapFullscreen) return '16px'
            if (this.leftOffset != null) return toSize(this.leftOffset)
            const width = Number(this.sideWidth) || 500
            return (this.leftPanelCollapsed ? 36 : width + 36) + this.leftDelta + 'px'
        },
        topStyle() {
            if (this.isMapFullscreen) return '16px'
            return toSize(this.topOffset)
        },
        speedLabel() {
            return SPEEDS[this.speedIndex] || SPEEDS[0]
        }
    },
    watch: {
        // 历史 / 实时切换按对应模式重新查询（结果区已展开时才触发）
        activeTab() {
            if (this.resultVisible) this.fetchTracks()
        }
    },
    created() {
        this.loadColorDict()
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
        this.clearTrack()
    },
    methods: {
        // 车牌颜色字典：下拉选项与车辆信息展示都用字典编码 → 名称转换
        loadColorDict() {
            getDictOptions('plate_color').then(options => {
                if (!options.length) return
                this.colorOptions = options.map(item => ({ label: item.dictLabel, value: item.dictValue }))
                // 表单默认值 '黄' 同步为字典对应编码
                const matched = options.find(item => item.dictValue === '黄' || item.dictLabel === '黄')
                if (matched && this.form.plateColor === '黄') this.form.plateColor = matched.dictValue
            })
            getDictLabelMap('plate_color').then(map => {
                this.plateColorMap = map
            })
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        toggleTrigger() {
            if (this.resultVisible) this.closeResult()
            else this.visible = !this.visible
        },
        closeForm() {
            this.visible = false
        },
        handleSearch() {
            const plateNo = this.form.plateNo.trim()
            // 车牌号是轨迹查询接口的必填参数
            if (!plateNo) {
                Message.warning('请输入车牌号码')
                return
            }
            this.plateNo = plateNo
            this.visible = false
            this.resultVisible = true
            this.fetchTracks()
        },
        handleReset() {
            this.form = createDefaultForm()
            this.speedIndex = 0
        },
        // 表单时间格式 yyyy/MM/dd HH:mm → 接口时间参数：ISO 8601 带时区（空格分隔被后端判 INVALID_TRACK_TIME）
        toApiTime(value) {
            if (!value) return undefined
            const match = String(value).match(/^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/)
            if (!match) return value
            return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00+08:00`
        },
        fetchTracks() {
            this.trackLoading = true
            // startTime/endTime 为历史轨迹时间参数（接口文档口径），实时模式不携带
            const timeParams = this.activeTab === 'history'
                ? { startTime: this.toApiTime(this.form.startTime), endTime: this.toApiTime(this.form.endTime) }
                : {}
            getVehicleTracks({
                plateNo: this.plateNo,
                plateColor: this.form.plateColor,
                view: this.activeTab,
                ...timeParams,
                page: 1,
                pageSize: 100
            })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.vehicleInfo = []
                        this.points = []
                        return
                    }
                    const vehicle = data.vehicle || {}
                    this.vehicleInfo = VEHICLE_FIELDS.map(field => ({
                        label: field.label,
                        // 车牌颜色走字典编码 → 名称，其余字段缺失展示 '-'
                        value: field.key === 'plateColor'
                            ? (this.plateColorMap[vehicle[field.key]] || missText(vehicle[field.key]))
                            : missText(vehicle[field.key])
                    }))
                    this.points = (data.list || []).map(item => ({
                        time: formatLocatedAt(item.locatedAt),
                        speed: missText(item.speed),
                        direction: missText(item.direction),
                        lng: missText(item.longitude),
                        lat: missText(item.latitude)
                    }))
                    this.showTrack()
                })
                .catch(err => {
                    console.warn('[物畅其流] 车辆轨迹接口请求失败', err)
                    this.vehicleInfo = []
                    this.points = []
                })
                .finally(() => {
                    this.trackLoading = false
                })
        },
        reQuery() {
            this.closeResult()
            this.visible = true
        },
        closeResult() {
            this.resultVisible = false
            this.clearTrack()
        },
        showTrack() {
            const T = mapService.getT()
            if (!T) return
            // 列表行坐标缺失（'-'）的点位不参与绘制
            const drawable = this.points.filter(point => point.lng !== '-' && point.lat !== '-')
            if (!drawable.length) return
            this.clearTrack()
            const lnglats = drawable.map(point => new T.LngLat(Number(point.lng), Number(point.lat)))
            // 低一层深紫描边 + 上层浅紫实线，模拟底图道路线的双层效果
            const outline = new T.Polyline(lnglats, {
                color: '#8967d1',
                weight: 9,
                opacity: 0.95,
                lineStyle: 'solid'
            })
            mapService.addOverlay(outline, TRACK_GROUP)
            const line = new T.Polyline(lnglats, {
                color: '#baa0f1',
                weight: 6,
                opacity: 1,
                lineStyle: 'solid'
            })
            mapService.addOverlay(line, TRACK_GROUP)
            const first = drawable[0]
            const last = drawable[drawable.length - 1]
            // 起点只画蓝色 POI 不带标签；终点为红色 POI，标签在点位正下方
            mapService.addPoi(
                { lng: Number(first.lng), lat: Number(first.lat), color: '#2C87FF', iconShape: 'pin' },
                { iconSize: 24 },
                TRACK_GROUP
            )
            mapService.addPoi(
                { lng: Number(last.lng), lat: Number(last.lat), name: '终点', color: '#F43F5E', iconShape: 'pin' },
                { iconSize: 24, labelOffsetX: -12, labelOffsetY: 16, labelClass: 'map-poi-label--plain' },
                TRACK_GROUP
            )
            this.fitTrackView(drawable)
        },
        fitTrackView(points) {
            if (!points || !points.length) return
            const lngs = points.map(point => Number(point.lng))
            const lats = points.map(point => Number(point.lat))
            const minLng = Math.min(...lngs)
            const maxLng = Math.max(...lngs)
            const minLat = Math.min(...lats)
            const maxLat = Math.max(...lats)
            // 留出边距，避免线路与标签贴着地图边缘
            const padLng = Math.max((maxLng - minLng) * 0.12, 0.01)
            const padLat = Math.max((maxLat - minLat) * 0.12, 0.01)
            mapService.fitBounds({
                minLng: minLng - padLng,
                maxLng: maxLng + padLng,
                minLat: minLat - padLat,
                maxLat: maxLat + padLat
            })
        },
        clearTrack() {
            mapService.clearGroup(TRACK_GROUP)
        }
    }
}
</script>

<style lang="scss" scoped>
.track-query {
    position: absolute;
    z-index: 1100;
    pointer-events: none;
    transition: left 0.35s ease;

    &__trigger {
        height: 32px;
        padding: 0 14px;
        border: 1px solid rgba($screen-blue, 0.45);
        border-radius: 6px;
        background: $screen-blue;
        box-shadow: 0 2px 8px rgba(0, 20, 60, 0.18);
        color: #fff;
        font-size: 13px;
        white-space: nowrap;
        cursor: pointer;
        pointer-events: auto;

        &:hover,
        &.is-active {
            filter: brightness(1.08);
        }
    }

    // 查询表单外壳
    &__panel {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        width: 318px;
        box-sizing: border-box;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 4px 10px rgba(36, 60, 96, 0.14);
        pointer-events: auto;
    }

    // 结果面板组：两个独立面板垂直排列，整体锚定在按钮下方；宽度与查询面板一致
    // 不设 overflow，避免裁剪子面板的阴影
    &__result-group {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        width: 318px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        pointer-events: auto;
    }

    // 外壳与图例一致：白底 + 8px 圆角 + 同款阴影
    &__result,
    &__record {
        box-sizing: border-box;
        width: 100%;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 4px 10px rgba(36, 60, 96, 0.14);
    }

    &__result {
        flex: 0 0 auto;
    }

    &__head {
        height: 36px;
        padding: 0 10px 0 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid #e6eefb;
        border-radius: 8px 8px 0 0;
        background: linear-gradient(90deg, rgba($screen-blue, 0.1), rgba($screen-blue, 0.02));
    }

    &__title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 700;
        color: $screen-title-color;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__mark {
        width: 7px;
        height: 7px;
        flex: 0 0 7px;
        border-radius: 2px;
        background: $screen-blue;
        transform: rotate(45deg);
    }

    &__close {
        flex: 0 0 auto;
        border: 0;
        background: transparent;
        color: $screen-text-muted;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;

        &:hover {
            color: $screen-blue;
        }
    }

    &__form {
        padding: 12px 14px 0;

        ::v-deep .el-form-item {
            margin-bottom: 12px;
        }

        ::v-deep .el-form-item__label {
            padding: 0 0 4px;
            font-size: 12px;
            color: $screen-text-label;
            line-height: 18px;
        }

        ::v-deep .el-form-item__content {
            line-height: 28px;
            width: 100%;
        }

        ::v-deep .track-query__speed-item .el-form-item__content {
            line-height: normal;
        }

        ::v-deep .el-input,
        ::v-deep .el-select,
        ::v-deep .el-date-editor {
            width: 100%;
        }

        // datetime picker 自带固定宽度，需强制撑满
        ::v-deep .el-date-editor.el-input,
        ::v-deep .el-date-editor--datetime {
            width: 100% !important;
        }

        ::v-deep .el-input__inner {
            height: 28px;
            line-height: 28px;
            border-color: #bcdaff;
            font-size: 12px;
        }

        ::v-deep .el-input__icon {
            line-height: 28px;
        }
    }

    &__speed-label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;

        em {
            font-size: 14px;
            margin-left: 5px;
            font-style: normal;
            font-weight: 700;
            color: $screen-blue;
        }
    }

    &__foot {
        display: flex;
        gap: 10px;
        padding: 8px 14px 14px;

        ::v-deep .el-button {
            flex: 1;
            margin: 0;
        }
    }

    &__vehicle-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px 6px;
        font-size: 14px;
        font-weight: 700;
        color: $screen-title-color;

        ::v-deep .el-button {
            padding: 5px 9px;
            font-size: 11px;
        }
    }

    &__vehicle {
        margin: 0;
        padding: 0 12px 12px;
    }

    &__vehicle-row {
        display: grid;
        grid-template-columns: 104px 1fr;
        gap: 6px;
        padding: 4px 0;
        font-size: 12px;
        line-height: 1.5;

        dt {
            color: $screen-text-muted;
            white-space: nowrap;
        }

        dd {
            margin: 0;
            color: $screen-text-dark;
            font-weight: 600;
            text-align: right;
            word-break: break-all;
        }
    }

    // 轨迹列表面板：独立外壳，与公共面板同款边框
    &__record {
        width: 560px;
        height: 250px;
        flex: 0 0 auto;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        border: 1px solid rgba(204, 226, 255, 0.5);
        border-radius: 8px;
        overflow: hidden;
    }

    // 列表面板标题条之下的内容包裹层：保持内部纵向 flex 布局
    &__record-content {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }

    &__record-head {
        flex: 0 0 auto;
        height: 40px;
        padding: 0 12px;
        display: flex;
        align-items: center;
        gap: 12px;
        border-bottom: 1px solid #e6eefb;
        background: linear-gradient(90deg, rgba($screen-blue, 0.1), rgba($screen-blue, 0.02));
    }

    &__record-tabs {
        display: flex;
        gap: 6px;
    }

    &__record-tab {
        height: 26px;
        padding: 0 12px;
        border: 0;
        border-radius: 5px;
        background: rgba(255, 255, 255, 0.7);
        color: $screen-text-label;
        font-size: 12px;
        cursor: pointer;

        &.is-active {
            background: $screen-blue;
            color: #fff;
            font-weight: 700;
        }
    }

    &__record-count {
        flex: 1;
        min-width: 0;
        font-size: 12px;
        color: $screen-text-body;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__record-export {
        flex: 0 0 auto;
        padding: 5px 12px;
        font-size: 12px;
    }

    // 表头在滚动区外 + 表体独立滚动：参考工程在线-投资进度弹窗表格，彻底规避 sticky 抖动
    &__table {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        font-size: 12px;
        color: $screen-text-body;
    }

    &__row {
        display: grid;
        align-items: center;
        grid-template-columns: 52px 148px 96px 72px 1fr 1fr;
        gap: 8px;
        height: 30px;
        padding: 0 12px;
        box-sizing: border-box;
        font-size: 12px;

        &--head {
            flex: 0 0 auto;
            height: 34px;
            padding-right: 22px; // 与表体滚动条槽对齐，防止列错位
            background: #eef4ff;
            color: $screen-title-color;
            font-weight: 700;
        }

        &:not(&--head):nth-child(even) {
            background: rgba($screen-blue, 0.04);
        }

        &:not(&--head):hover {
            background: rgba($screen-blue, 0.1);
        }
    }

    &__cell {
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__list-body {
        flex: 1 1 auto;
        min-height: 0;
        max-height: 240px;
        overflow-y: auto;
        overflow-x: hidden;
        scrollbar-gutter: stable;
        @include screen-scrollbar(6px);

        .track-query__row {
            border-bottom: 1px solid #e6eefb;
        }
    }
}
</style>
