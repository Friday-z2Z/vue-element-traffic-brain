<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-enterprise-profile">
            <!-- 档案大卡：危险运输企业信息副标题 + 统计卡 + 档案信息为一个整体 -->
            <section class="danger-enterprise-profile__panel">
                <div class="danger-enterprise-profile__head">
                    <div class="danger-enterprise-profile__head-title">危险运输企业信息</div>
                    <span class="danger-enterprise-profile__tag">运政 · 危险货物道路运输许可</span>
                    <span class="danger-enterprise-profile__tag">日更新</span>
                </div>

                <!-- 顶部四张统计卡：专用车辆 / 从业人员 / 押运员 / 许可状态 -->
                <div class="danger-enterprise-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-enterprise-profile__stat">
                        <span class="danger-enterprise-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-enterprise-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>

                <!-- 档案信息：两列 label + value -->
                <div class="danger-enterprise-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-enterprise-profile__meta-item">
                        <span class="danger-enterprise-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-enterprise-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月危险货物运输量折线 -->
            <section class="danger-enterprise-profile__card">
                <div class="danger-enterprise-profile__card-title">近 12 个月危险货物运输量（吨）</div>
                <CruiseTaxiAreaChart
                    class="danger-enterprise-profile__chart"
                    name="运输量"
                    :labels="trendLabels"
                    :values="trendValues"
                    :smooth="false"
                    line-color="#2D87FF"
                    dark-color="#1666B8"
                    area-from="rgba(45, 135, 255, 0.24)"
                    area-to="rgba(45, 135, 255, 0.02)"
                />
            </section>

            <!-- 名下危险运输车辆表 -->
            <section class="danger-enterprise-profile__card">
                <div class="danger-enterprise-profile__card-head">
                    <div class="danger-enterprise-profile__card-title">名下危险运输车辆</div>
                    <button class="danger-enterprise-profile__export" type="button">导出</button>
                </div>
                <div class="danger-enterprise-profile__table">
                    <div class="danger-enterprise-profile__row danger-enterprise-profile__row--head" :style="vehicleGrid">
                        <span v-for="column in vehicleColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in vehicleRows"
                        :key="item.plate"
                        class="danger-enterprise-profile__row"
                        :style="vehicleGrid"
                    >
                        <span>{{ item.plate }}</span>
                        <span>{{ item.medium }}</span>
                        <span>{{ item.weight }} 吨</span>
                        <span><i class="danger-enterprise-profile__status" :class="item.status === '正常营运' ? 'is-ok' : 'is-warn'">{{ item.status }}</i></span>
                    </div>
                </div>
            </section>

            <!-- 安全与许可台账表 -->
            <section class="danger-enterprise-profile__card">
                <div class="danger-enterprise-profile__card-head">
                    <div class="danger-enterprise-profile__card-title">安全与许可台账</div>
                    <button class="danger-enterprise-profile__export" type="button">导出</button>
                </div>
                <div class="danger-enterprise-profile__table">
                    <div class="danger-enterprise-profile__row danger-enterprise-profile__row--head" :style="ledgerGrid">
                        <span v-for="column in ledgerColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="(item, index) in ledgerRows"
                        :key="`${item.item}-${index}`"
                        class="danger-enterprise-profile__row"
                        :style="ledgerGrid"
                    >
                        <span>{{ item.item }}</span>
                        <span :title="item.content">{{ item.content }}</span>
                        <span>{{ item.time }}</span>
                        <span><i class="danger-enterprise-profile__status" :class="ledgerTone(item.status)">{{ item.status }}</i></span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'

// 车牌/介质 mock：按企业索引轮转生成 8 辆车（待接口确认后替换）
const VEHICLE_MEDIUMS = ['汽油', '柴油', '硫酸', '液化石油气', '盐酸', '液氨', '甲醇', '原油制品']
const PLATE_TAILS = ['M89C6', 'R29A7', 'H12G5', 'D62E8', 'K37F9', 'T58B3', 'W26N4', 'P93L7']
const VEHICLE_WEIGHTS = [28.0, 16.9, 23.7, 12.6, 31.5, 18.2, 22.4, 14.8]

// 近 12 个月运输量（吨）mock：月份 25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
const TREND_VALUES = [22000, 19000, 28000, 24000, 21000, 30000, 26000, 23000, 31000, 25000, 34000, 27000]

// 危险运输企业信息子弹窗：企业弹窗两张表点击行打开；
// 统计卡与档案信息由点击行（企业名称/运力/从业人员）驱动，
// 许可证、车辆、台账等暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerEnterpriseProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的企业行（企业名称 / 运力车辆数 / 从业人员 等）
        row: { type: Object, default: null }
    },
    data() {
        return {
            vehicleColumns: ['车牌号', '准运介质', '载质量', '状态'],
            ledgerColumns: ['项目', '内容', '时间', '状态'],
            trendLabels: TREND_LABELS,
            trendValues: TREND_VALUES
        }
    },
    computed: {
        // 弹窗标题 = 点击的企业名称 + 详情
        profileTitle() {
            return `${this.name}详情`
        },
        // 企业名称 + 行内运力/从业人员；缺行时显示占位
        name() {
            return (this.row && this.row.name) || '—'
        },
        vehicleCount() {
            return (this.row && this.row.count) || 0
        },
        staffCount() {
            return (this.row && this.row.staff) || 0
        },
        // 许可状态按企业名奇偶生成 有效 / 临期 两种（mock）
        licenseStatus() {
            return this.name.length % 2 ? '临期' : '有效'
        },
        statCards() {
            return [
                { label: '专用车辆', value: this.vehicleCount, unit: '辆' },
                { label: '从业人员', value: this.staffCount, unit: '人' },
                { label: '押运员', value: Math.round(this.staffCount * 0.64), unit: '人' },
                { label: '许可状态', value: this.licenseStatus, unit: '' }
            ]
        },
        metaItems() {
            return [
                { label: '企业名称', value: this.name },
                { label: '统一社会信用代码', value: '91330265MA2C3970' },
                { label: '法定代表人', value: '王立新' },
                { label: '注册地址', value: '宁海县西店镇522号' },
                { label: '危险货物道路运输许可证', value: '浙甬危运输-717989' },
                { label: '许可范围', value: '第2类、第3类、第8类危险货物道路运输' },
                { label: '许可有效期', value: '2022-03-17 至 2027-03-17' },
                { label: '专用车辆', value: `${this.vehicleCount} 辆` },
                { label: '从业人员', value: `${this.staffCount} 人` },
                { label: '专职安全员', value: '3 人' },
                { label: '许可状态', value: this.licenseStatus }
            ]
        },
        // 名下车辆：车牌按企业名长度偏移轮转（mock）
        vehicleRows() {
            const offset = this.name.length % PLATE_TAILS.length
            return PLATE_TAILS.map((tail, index) => {
                const i = (index + offset) % PLATE_TAILS.length
                return {
                    plate: `浙B-${tail}`,
                    medium: VEHICLE_MEDIUMS[i],
                    weight: VEHICLE_WEIGHTS[i].toFixed(1),
                    status: i % 3 === 2 ? '年审临期' : '正常营运'
                }
            })
        },
        // 安全与许可台账（mock）
        ledgerRows() {
            return [
                { item: '年度审验', content: `${this.name.slice(0, 8)}… 2025年度年审`, time: '2025-03-17', status: '已完成' },
                { item: '许可证换发', content: '危险货物道路运输许可证换发', time: '2022-03-17', status: '有效' },
                { item: '违章记录', content: '近一年无违章记录', time: '—', status: '正常' },
                { item: '安全培训', content: '主要负责人安全培训考核', time: '2025-06-01', status: '已完成' },
                { item: '车辆年审', content: '浙B-H12G5 年审到期提醒', time: '2026-02-10', status: '临期' },
                { item: '应急预案备案', content: '危险货物运输应急预案备案', time: '2025-01-20', status: '已完成' }
            ]
        },
        vehicleGrid() {
            return { gridTemplateColumns: '1.2fr 1.6fr 1fr 1fr' }
        },
        ledgerGrid() {
            return { gridTemplateColumns: '1fr 2.4fr 1.2fr 0.9fr' }
        }
    },
    methods: {
        ledgerTone(status) {
            if (status === '已完成' || status === '有效' || status === '正常') return 'is-ok'
            return 'is-warn'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerEnterpriseProfileDialog.scss';
</style>
