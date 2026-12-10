<template>
    <div :class="['topic-detail', `topic-detail--${side}`]">
        <button
            v-if="side === 'left'"
            type="button"
            class="topic-detail__back"
            :style="{ backgroundImage: `url(${backIcon})` }"
            aria-label="返回"
            @click="$emit('back')"
        />
        <!-- 专题下钻内容：两客车 / 客运船舶（其余专题后续按需接入） -->
        <div v-if="hasContent" class="topic-detail__body">
            <CoachPanel v-if="topicKey === 'coach'" :side="side" />
            <ShipPanel v-else-if="topicKey === 'ship'" :side="side" />
            <RailPanel v-else-if="topicKey === 'rail'" :side="side" />
        </div>
        <!-- 各专题背景骨架：巡游/网约出租车左侧参考货运车船在线左列、右侧参考设施管家巡检养护（标题：运行分析） -->
        <template v-if="topicKey === 'cruise-taxi'">
            <CruiseTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <CruiseTaxiRight v-else class="topic-detail__body" />
        </template>
        <!-- 网约出租车：先复制巡游出租车背景，待专题原型确认后调整 -->
        <template v-else-if="topicKey === 'online-taxi'">
            <OnlineTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <OnlineTaxiRight v-else class="topic-detail__body" />
        </template>
        <SharedBikeLeft v-if="side === 'left' && topicKey === 'shared-bike'" />
        <SharedBikeRight v-if="side === 'right' && topicKey === 'shared-bike'" />
        <PublicBikeRight v-if="side === 'right' && topicKey === 'public-bike'" />
        <template v-if="side === 'left' && topicKey === 'public-bike'">
            <ScreenPanel fill title="基础分析">
                <PublicBikeBasic @select="handleBasicSelect" />
            </ScreenPanel>
            <DistrictBarPanel
                title="服务网点数"
                :values="activeStationValues"
                color="#2D7CFF"
                top-color="#4a9bff"
                :max="57"
                :interval="14.25"
            />
            <DistrictBarPanel
                title="桩位数"
                :values="pileValues"
                color="#22C4A3"
                top-color="#5fdcc2"
                :max="285"
                :interval="71.25"
            />
        </template>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import CoachPanel from './components/CoachPanel'
import ShipPanel from './components/ShipPanel'
import RailPanel from './components/RailPanel'
import { ScreenPanel } from '@/views/screen/components'
import SharedBikeLeft from './components/SharedBikeLeft'
import SharedBikeRight from './components/SharedBikeRight'
import PublicBikeRight from './components/PublicBikeRight'
import PublicBikeBasic from './components/PublicBikeBasic'
import DistrictBarPanel from './components/DistrictBarPanel'
import CruiseTaxiLeft from './components/CruiseTaxiLeft'
import CruiseTaxiRight from './components/CruiseTaxiRight'
import OnlineTaxiLeft from './components/OnlineTaxiLeft'
import OnlineTaxiRight from './components/OnlineTaxiRight'

// 基础分析四组数据：点击对应统计项后第二个模块切换
const stationValuesByKey = {
    enterprise: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    staff: [26, 24, 18, 16, 14, 12, 10, 9, 7, 6],
    station: [22, 21, 14, 12, 9, 6, 5, 5, 3, 3],
    pile: [248, 232, 146, 128, 96, 62, 52, 48, 26, 22]
}
const pileValues = [248, 232, 146, 128, 96, 62, 52, 48, 26, 22]

export default {
    name: 'TopicDetail',
    components: {
        ScreenPanel,
        SharedBikeLeft,
        SharedBikeRight,
        PublicBikeRight,
        PublicBikeBasic,
        DistrictBarPanel,
        CoachPanel,
        ShipPanel,
        RailPanel,
        CruiseTaxiLeft,
        CruiseTaxiRight,
        OnlineTaxiLeft,
        OnlineTaxiRight
    },
    props: {
        topicKey: { type: String, default: '' },
        side: { type: String, default: 'left' }
    },
    data() {
        return { backIcon, activeBasicKey: 'station', pileValues }
    },
    computed: {
        // 两客车 / 客运船舶 / 轨道交通专题存在下钻内容面板
        hasContent() {
            return this.topicKey === 'coach' || this.topicKey === 'ship' || this.topicKey === 'rail'
        },
        activeStationValues() {
            return stationValuesByKey[this.activeBasicKey] || stationValuesByKey.station
        }
    },
    methods: {
        handleBasicSelect(key) {
            this.activeBasicKey = key
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
