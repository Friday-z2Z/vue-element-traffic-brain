<template>
    <ScreenDialog :visible.sync="currentVisible" :width="640">
        <template #title>
            <span class="bus-dialog__title">{{ dialogTitle }}</span>
        </template>

        <div class="bus-dialog">
            <Segmenter
                v-model="activeTab"
                :options="tabs"
                block
                size="small"
                class="bus-dialog__segmenter"
            />

            <div class="bus-dialog__grid">
                <div
                    v-for="(row, index) in rows"
                    :key="`${activeTab}-${index}`"
                    class="bus-dialog__row"
                >
                    <div class="bus-dialog__label">{{ row.left.label }}</div>
                    <div class="bus-dialog__value">
                        <span v-if="row.left.tag" :class="['bus-dialog__tag', `is-${row.left.tone || 'blue'}`]">{{ row.left.value }}</span>
                        <button v-else-if="row.left.action" type="button" class="bus-dialog__link" @click="handleAction(row.left)">{{ row.left.value }}</button>
                        <span v-else>{{ row.left.value }}</span>
                    </div>
                    <div class="bus-dialog__label">{{ row.right.label }}</div>
                    <div class="bus-dialog__value">
                        <span v-if="row.right.tag" :class="['bus-dialog__tag', `is-${row.right.tone || 'blue'}`]">{{ row.right.value }}</span>
                        <button v-else-if="row.right.action" type="button" class="bus-dialog__link" @click="handleAction(row.right)">{{ row.right.value }}</button>
                        <span v-else>{{ row.right.value }}</span>
                    </div>
                </div>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { Segmenter } from '@/components'
import { ScreenDialog } from '@/views/screen/components'

const TABS = [
    { label: '车辆信息', value: 'vehicle' },
    { label: '业户信息', value: 'company' },
    { label: '人员信息', value: 'staff' }
]

const cell = (label, value, extra = {}) => ({ label, value, ...extra })

// 弹窗详情演示数据，待接口接入后替换
const ROWS = {
    vehicle: [
        { left: cell('车牌号', '浙B·D75326'), right: cell('所属线路', '753路') },
        { left: cell('行驶方向', 'XXXXXXX'), right: cell('能源类型', '新能源') },
        { left: cell('行驶速度', '38 km/h'), right: cell('经纬度', '121.612, 29.903') },
        { left: cell('运营状态', '运营中', { tag: true, tone: 'blue' }), right: cell('发车时间', '06:30') },
        { left: cell('当前站点', 'XXX'), right: cell('下一站距离', '距离XX站X米') },
        { left: cell('下一站', 'XXXXXXXX'), right: cell('历史轨迹', '查看', { action: true, key: 'track' }) },
        { left: cell('营运公司', 'XXXXXXXX'), right: cell('视频监控', '查看', { action: true, key: 'video' }) },
        { left: cell('线路类别', '城市公交'), right: cell('数据更新时间', '2026-05-20 14:32') }
    ],
    company: [
        { left: cell('业户名称', '宁波市公共交通集团有限公司'), right: cell('业户类型', '客运企业') },
        { left: cell('经营许可证号', 'XXXXXXXXXX'), right: cell('经营范围', '城市公共汽车客运') },
        { left: cell('证件有效期', 'XXXXXXXXXX'), right: cell('所属区域', '宁波市') },
        { left: cell('注册地址', 'XXXXXXXX'), right: cell('联系电话', '0574-XXXXXXXX') },
        { left: cell('经营状态', '正常', { tag: true, tone: 'blue' }), right: cell('许可证有效期', '2026-12-31') }
    ],
    staff: [
        { left: cell('姓名', 'XXX'), right: cell('性别', '男') },
        { left: cell('从业资格证号', 'XXXXXXXXXX'), right: cell('准驾车型', 'A1') },
        { left: cell('驾龄', '15年'), right: cell('联系电话', '138XXXXXXXX') },
        { left: cell('在岗状态', '在岗', { tag: true, tone: 'blue' }), right: cell('健康状况', '健康') }
    ]
}

export default {
    name: 'BusDialog',
    components: { ScreenDialog, Segmenter },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: { type: String, default: 'vehicle' }
    },
    data() {
        return { activeTab: 'vehicle', tabs: TABS }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        dialogTitle() {
            return (this.record && this.record.routeName) || '753路'
        },
        rows() {
            return ROWS[this.activeTab] || ROWS.vehicle
        }
    },
    watch: {
        visible(value) {
            if (value) this.activeTab = 'vehicle'
        }
    },
    methods: {
        handleAction(item) {
            this.$emit('action', { key: item.key, record: this.record })
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .screen-dialog__header {
    padding: 20px 24px 12px;
}

::v-deep .screen-dialog__icon {
    display: none;
}

::v-deep .screen-dialog__titles {
    padding-right: 0;
    text-align: center;
}

::v-deep .screen-dialog__title {
    font-size: 18px;
    letter-spacing: 4px;
}

.bus-dialog__title {
    display: inline-block;
}

.bus-dialog {
    color: #243352;
    font-size: 14px;
}

.bus-dialog__segmenter {
    width: 232px;
    margin: 0 0 18px;
}

.bus-dialog__grid {
    border: 1px solid #d7e7fa;
    border-radius: 6px;
    overflow: hidden;
}

.bus-dialog__row {
    display: grid;
    grid-template-columns: 120px 1fr 120px 1fr;
}

.bus-dialog__label,
.bus-dialog__value {
    min-height: 38px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e3ecf8;
}

.bus-dialog__row:nth-child(even) > .bus-dialog__label,
.bus-dialog__row:nth-child(even) > .bus-dialog__value {
    background: #f5f9ff;
}

.bus-dialog__label {
    color: #6b7c99;
    border-right: 1px solid #e3ecf8;
}

.bus-dialog__value {
    color: #1b3a63;
    font-weight: 600;
    background: #fff;

    &:nth-child(2) {
        border-right: 1px solid #e3ecf8;
    }
}

.bus-dialog__row:last-child > .bus-dialog__label,
.bus-dialog__row:last-child > .bus-dialog__value {
    border-bottom: none;
}

.bus-dialog__tag {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;

    &.is-blue {
        color: #2d87ff;
        background: #eaf3ff;
    }
}

.bus-dialog__link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #2c87ff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
</style>
