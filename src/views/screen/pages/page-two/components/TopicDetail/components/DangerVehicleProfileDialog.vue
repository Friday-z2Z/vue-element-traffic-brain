<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-vehicle-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 档案信息为一个整体 -->
            <section class="danger-vehicle-profile__panel">
                <div class="danger-vehicle-profile__head">
                    <div class="danger-vehicle-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-vehicle-profile__tag">运政 · 危险运输车辆库</span>
                    <span class="danger-vehicle-profile__tag">日更新</span>
                </div>

                <div class="danger-vehicle-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-vehicle-profile__stat">
                        <span class="danger-vehicle-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-vehicle-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-vehicle-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-vehicle-profile__meta-item">
                        <span class="danger-vehicle-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-vehicle-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月本月运输趟次折线 -->
            <section class="danger-vehicle-profile__card">
                <div class="danger-vehicle-profile__card-title">近 12 个月本月运输趟次（趟）</div>
                <CruiseTaxiAreaChart
                    class="danger-vehicle-profile__chart"
                    name="运输趟次"
                    :labels="trendLabels"
                    :values="trendValues"
                    :smooth="false"
                    line-color="#2D87FF"
                    dark-color="#1666B8"
                    area-from="rgba(45, 135, 255, 0.24)"
                    area-to="rgba(45, 135, 255, 0.02)"
                />
            </section>

            <!-- 近期危险货运运单表 -->
            <section class="danger-vehicle-profile__card">
                <div class="danger-vehicle-profile__card-head">
                    <div class="danger-vehicle-profile__card-title">近期危险货运运单</div>
                    <button class="danger-vehicle-profile__export" type="button">导出</button>
                </div>
                <div class="danger-vehicle-profile__table">
                    <div class="danger-vehicle-profile__row danger-vehicle-profile__row--head" :style="waybillGrid">
                        <span v-for="column in waybillColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="(item, index) in waybillRows"
                        :key="`${item.no}-${index}`"
                        class="danger-vehicle-profile__row"
                        :style="waybillGrid"
                    >
                        <span>{{ item.no }}</span>
                        <span>{{ item.cargo }}</span>
                        <span>{{ item.weight }} 吨</span>
                        <span>{{ item.from }}</span>
                        <span><i class="danger-vehicle-profile__status" :class="item.status === '已完成' ? 'is-ok' : 'is-run'">{{ item.status }}</i></span>
                    </div>
                </div>
            </section>

            <!-- 罐体检验与证照表 -->
            <section class="danger-vehicle-profile__card">
                <div class="danger-vehicle-profile__card-head">
                    <div class="danger-vehicle-profile__card-title">罐体检验与证照</div>
                    <button class="danger-vehicle-profile__export" type="button">导出</button>
                </div>
                <div class="danger-vehicle-profile__table">
                    <div class="danger-vehicle-profile__row danger-vehicle-profile__row--head" :style="certGrid">
                        <span v-for="column in certColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in certRows"
                        :key="item.item"
                        class="danger-vehicle-profile__row"
                        :style="certGrid"
                    >
                        <span>{{ item.item }}</span>
                        <span>{{ item.no }}</span>
                        <span>{{ item.expire }}</span>
                        <span><i class="danger-vehicle-profile__status" :class="certTone(item.status)">{{ item.status }}</i></span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'

// 车辆档案 mock 基池（按车牌字符码散列取值，保证同一车辆每次展示一致，待接口确认后替换）
const MEDIUMS = ['硫酸', '汽油', '柴油', '液化石油气', '盐酸', '甲醇']
const TANK_TYPES = ['危险品罐车', '危险品厢车']
const DRIVERS = ['李建华（持证）', '陈国平（持证）', '王志强（持证）', '刘伟明（持证）']
const OPS_STATUS = ['正常营运', '年审临期']
const COMPANIES = ['宁波顺通货运有限公司', '宁波顺源货运有限公司', '宁波安能供应链有限公司', '宁波海港联运有限公司']
const REGIONS = ['宁海县', '鄞州区', '海曙区', '象山县', '北仑区', '镇海区']

// 近 12 个月本月运输趟次（趟）mock：月份 25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
const TREND_VALUES = [22, 26, 29, 24, 28, 23, 26, 28, 25, 28, 25, 31]

// 字符码散列：同一车牌映射到固定下标（0 ~ base-1）
const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 危险货物运输车辆信息子弹窗：车辆弹窗明细 / 运力使用统计表点击行打开；
// 车牌号 / 所属企业 / 本月趟次 / 运行状态由点击行驱动，
// 介质、罐体、运单、证照等暂为按车牌散列的静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerVehicleProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的车辆行（车牌号 / 所属企业 / 运输趟次 / 运行状态 等）
        row: { type: Object, default: null },
        // 来源表标题（副标题展示，如 危险运输车辆明细（TOP8））
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            waybillColumns: ['运单号', '危险货物', '载重', '起运地', '状态'],
            certColumns: ['项目', '编号 / 结论', '有效期', '状态'],
            trendLabels: TREND_LABELS,
            trendValues: TREND_VALUES
        }
    },
    computed: {
        plate() {
            return (this.row && this.row.plate) || '—'
        },
        // 弹窗标题 = 车牌号 + 详情
        profileTitle() {
            return `${this.plate}详情`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '危险运输车辆信息'
        },
        medium() {
            return MEDIUMS[hash(this.plate, MEDIUMS.length)]
        },
        // 核定载质量：优先取行内吨位（'30吨'），否则按车牌散列
        weight() {
            const ton = this.row && this.row.ton
            if (ton) return parseFloat(ton) || 16.1
            return [16.1, 28.0, 23.7, 18.5, 31.5][hash(this.plate, 5)]
        },
        trips() {
            if (this.row && this.row.trips) return this.row.trips
            return 33
        },
        opsStatus() {
            if (this.row && this.row.status) {
                return this.row.status === '在途' ? '正常营运' : '年审临期'
            }
            return OPS_STATUS[hash(this.plate, OPS_STATUS.length)]
        },
        statCards() {
            return [
                { label: '核定载质量', value: this.weight, unit: '吨' },
                { label: '准运介质', value: this.medium, unit: '' },
                { label: '本月趟次', value: this.trips, unit: '趟' },
                { label: '营运状态', value: this.opsStatus, unit: '' }
            ]
        },
        metaItems() {
            return [
                { label: '车牌号', value: this.plate },
                { label: '所属企业', value: (this.row && this.row.company) || COMPANIES[hash(this.plate, COMPANIES.length)] },
                { label: '车辆类型', value: TANK_TYPES[hash(this.plate, TANK_TYPES.length)] },
                { label: '道路运输证号', value: `浙交管危-${945544 + hash(this.plate, 9999)}` },
                { label: '罐体编号', value: `TG${82809 + hash(this.plate, 999)}` },
                { label: '核定载质量', value: `${this.weight} 吨` },
                { label: '准运介质', value: this.medium },
                { label: '押运员姓名', value: DRIVERS[hash(this.plate, DRIVERS.length)] },
                { label: '紧急切断装置', value: '已安装 · 检验合格' },
                { label: '罐体检验有效期', value: '2026-12-05' },
                { label: '营运状态', value: this.opsStatus },
                { label: '数据更新', value: '2026-11-11 08:00' }
            ]
        },
        // 近期危险货运运单：货物取准运介质，起运地按散列轮转（mock）
        waybillRows() {
            const base = 64401 + hash(this.plate, 400)
            return Array.from({ length: 8 }, (_, index) => ({
                no: `WY${base + index}`,
                cargo: this.medium,
                weight: (18 + index * 1.3 + hash(`${this.plate}${index}`, 20)).toFixed(1),
                from: REGIONS[(index + hash(this.plate, REGIONS.length)) % REGIONS.length],
                status: index % 3 === 1 ? '运输中' : '已完成'
            }))
        },
        // 罐体检验与证照（mock）
        certRows() {
            return [
                { item: '罐体定期检验', no: `JY-${45544 + hash(this.plate, 999)}`, expire: '2026-12-02', status: '合格' },
                { item: '道路运输证年审', no: '浙交管危年审章', expire: '2026-11-30', status: this.opsStatus === '年审临期' ? '临期' : '有效' },
                { item: '紧急切断装置检验', no: '检验合格', expire: '2026-08-15', status: '有效' },
                { item: '行驶证年审', no: '浙B交管年审章', expire: '2026-10-01', status: '有效' },
                { item: '押运员证', no: `HZ-${3361 + hash(this.plate, 99)}`, expire: '2027-01-09', status: '有效' }
            ]
        },
        waybillGrid() {
            return { gridTemplateColumns: '1.1fr 1.2fr 0.9fr 1fr 0.9fr' }
        },
        certGrid() {
            return { gridTemplateColumns: '1.3fr 1.6fr 1.1fr 0.8fr' }
        }
    },
    methods: {
        certTone(status) {
            if (status === '合格' || status === '有效') return 'is-ok'
            return 'is-warn'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerVehicleProfileDialog.scss';
</style>
