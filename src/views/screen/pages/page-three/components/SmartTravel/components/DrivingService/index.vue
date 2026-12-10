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
            <DrivingSchool @open-list="openCompanies('driving')" />
            <ServiceQuality @open="openQuality" />
            <StudyStage />
        </template>
        <template v-else>
            <RepairAnalysis @open-list="openCompanies('repair')" />
            <RepairEvaluation />
            <RepairStaff />
        </template>

        <CompanyListDialog :visible.sync="companyVisible" :type="companyType" />
        <DrivingDetailDialog
            :visible.sync="qualityVisible"
            :company="qualityCompany"
            @field="openQualityField"
            @locate="locateField"
        />
        <FieldDetailDialog :visible.sync="qualityFieldVisible" :field="qualityField" />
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
import CompanyListDialog from '../../../../dialogs/CompanyListDialog'
import DrivingDetailDialog from '../../../../dialogs/DrivingDetailDialog'
import FieldDetailDialog from '../../../../dialogs/FieldDetailDialog'
import { locateOnMap } from '../../../../mapLocate'

export default {
    name: 'DrivingService',
    components: {
        ScreenSegmenter,
        DrivingSchool,
        ServiceQuality,
        StudyStage,
        RepairAnalysis,
        RepairEvaluation,
        RepairStaff,
        CompanyListDialog,
        DrivingDetailDialog,
        FieldDetailDialog
    },
    data() {
        return {
            activeTab: 'driving',
            tabs: [
                { value: 'driving', label: '驾培服务' },
                { value: 'repair', label: '机动车维修服务' }
            ],
            companyVisible: false,
            companyType: 'driving',
            qualityVisible: false,
            qualityCompany: null,
            qualityFieldVisible: false,
            qualityField: null
        }
    },
    methods: {
        openCompanies(type) {
            this.companyType = type
            this.companyVisible = true
        },
        openQuality(company) {
            this.qualityCompany = company
            this.qualityVisible = true
            this.place(company, '#2C87FF', true)
        },
        openQualityField(field) {
            this.qualityField = field
            this.qualityFieldVisible = true
            this.place(field, '#22D3A0', true)
        },
        locateField(field) {
            this.place(field, '#22D3A0', false)
        },
        place(item, color, quiet) {
            locateOnMap({
                code: item.code || item.name,
                name: item.name,
                lng: item.lng,
                lat: item.lat,
                color,
                tooltip: `<b>${item.name}</b><br/>${item.district || item.address || ''}`,
                quiet
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
