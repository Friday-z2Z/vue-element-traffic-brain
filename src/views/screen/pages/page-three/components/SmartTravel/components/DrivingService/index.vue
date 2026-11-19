<template>
    <div class="driving-service">
        <ScreenSegmenter
            v-model="activeTab"
            :options="tabs"
            variant="screen"
            size="large"
            block
        />

        <template v-if="activeTab === 'driving'">
            <DrivingSchool />
            <ServiceQuality />
            <StudyStage />
        </template>
        <template v-else>
            <RepairAnalysis />
            <RepairEvaluation />
            <RepairStaff />
        </template>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import DrivingSchool from '../DrivingSchool'
import ServiceQuality from '../ServiceQuality'
import StudyStage from '../StudyStage'
import RepairAnalysis from '../RepairAnalysis'
import RepairEvaluation from '../RepairEvaluation'
import RepairStaff from '../RepairStaff'

export default {
    name: 'DrivingService',
    components: {
        ScreenSegmenter,
        DrivingSchool,
        ServiceQuality,
        StudyStage,
        RepairAnalysis,
        RepairEvaluation,
        RepairStaff
    },
    data() {
        return {
            activeTab: 'driving',
            tabs: [
                { value: 'driving', label: '驾培服务' },
                { value: 'repair', label: '机动车维修服务' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
