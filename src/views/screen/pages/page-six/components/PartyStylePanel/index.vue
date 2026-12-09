<template>
    <ScreenPanel fill class="party-style-panel" title="党建风采">
        <template #extra>
            <span class="party-style-panel__committee">市交通运输局机关党委</span>
        </template>
        <ScreenModule title="组织架构" fill class="party-style-panel__org-module">
            <div class="party-style-panel__org">
                <div class="party-style-panel__org-root">宁波市交通运输局党组</div>

                <div class="party-style-panel__org-summary">{{ summary }}</div>

                <div class="party-style-panel__org-grid">
                    <div
                        v-for="unit in units"
                        :key="unit.key"
                        class="party-style-panel__org-card is-clickable"
                        @click="handleOrgCardClick(unit)"
                    >
                        <div class="party-style-panel__org-title">{{ unit.title }}</div>
                        <div class="party-style-panel__org-count">{{ unit.count }}<em>个</em></div>
                        <div class="party-style-panel__org-items">
                            <div
                                v-for="rowIndex in 2"
                                :key="rowIndex"
                                class="party-style-panel__org-row"
                            >
                                <span>
                                    {{ unit.items[(rowIndex - 1) * 2].label }}<strong>{{ unit.items[(rowIndex - 1) * 2].value }}</strong>
                                </span>
                                <el-divider direction="vertical" />
                                <span>
                                    {{ unit.items[(rowIndex - 1) * 2 + 1].label }}<strong>{{ unit.items[(rowIndex - 1) * 2 + 1].value }}</strong>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ScreenModule>

        <ScreenModule title="品牌矩阵" class="party-style-panel__brand">
            <div class="party-style-panel__brand-list">
                <div v-for="item in brands" :key="item.key" class="party-style-panel__brand-card" @click="openBrandDialog(item)">
                    <span class="party-style-panel__brand-badge">{{ item.badge }}</span>
                    <div class="party-style-panel__brand-info">
                        <div class="party-style-panel__brand-title">{{ item.title }}</div>
                    </div>
                    <div v-if="item.count" class="party-style-panel__brand-count">
                        {{ item.count }}<em>个</em>
                    </div>
                </div>
            </div>
        </ScreenModule>

        <ScreenModule title="先锋模范" class="party-style-panel__model">
            <template #extra>
                <span class="party-style-panel__link" @click="modelVisible = true">查看全部&gt;</span>
            </template>
            <el-scrollbar class="party-style-panel__model-scroll">
                <ul class="party-style-panel__model-list">
                    <li v-for="item in models" :key="item.key" @click="handleOpenPdf(item)">
                        <span :class="['party-style-panel__model-badge', `is-${item.tone}`]">{{ item.badge }}</span>
                        <span class="party-style-panel__model-text" :title="item.text">{{ item.text }}</span>
                    </li>
                </ul>
            </el-scrollbar>
        </ScreenModule>

        <ScreenModule title="风采展示" class="party-style-panel__gallery">
            <template #extra>
                <span class="party-style-panel__link" @click="previewVisible = true">查看大图&gt;</span>
            </template>
            <swiper
                ref="gallerySwiper"
                class="party-style-panel__gallery-swiper"
                :options="swiperOptions"
                @slide-change="handleSlideChange"
            >
                <swiper-slide v-for="slide in gallerySlides" :key="slide.key">
                    <div :class="['party-style-panel__gallery-slide', `is-${slide.tone}`]">
                        <img class="party-style-panel__gallery-image" :src="slide.image" :alt="slide.caption">
                        <span class="party-style-panel__gallery-caption">{{ slide.caption }}</span>
                    </div>
                </swiper-slide>
            </swiper>
            <div class="party-style-panel__gallery-pagination" />
        </ScreenModule>

        <GalleryPreviewDialog :visible.sync="previewVisible" :index="activeSlideIndex" />
        <ModelDetailDialog :visible.sync="modelVisible" @open-pdf="handleOpenPdf" />
        <PdfPreviewDialog :visible.sync="pdfVisible" :file-name="pdfFileName" />
        <BrandMatrixDialog :visible.sync="brandVisible" :active-key="brandActiveKey" />
        <OrgDetailDialog
            :visible.sync="orgVisible"
            :title="orgTitle"
            :subtitle="orgSubtitle"
            :branch-rows="orgRows"
        />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import { Swiper, SwiperSlide } from 'vue-awesome-swiper'
import 'swiper/css/swiper.css'
import GalleryPreviewDialog from './GalleryPreviewDialog'
import ModelDetailDialog from './ModelDetailDialog'
import BrandMatrixDialog from './BrandMatrixDialog'
import OrgDetailDialog from './OrgDetailDialog'
import PdfPreviewDialog from './PdfPreviewDialog'
import {
    orgSummary,
    orgUnits,
    orgBureauBranches,
    orgSubordinateBranches,
    orgEnterpriseBranches,
    brandMatrix,
    modelRows,
    gallerySlides
} from './data'

export default {
    name: 'PartyStylePanel',
    components: { ScreenPanel, ScreenModule, Swiper, SwiperSlide, GalleryPreviewDialog, ModelDetailDialog, BrandMatrixDialog, OrgDetailDialog, PdfPreviewDialog },
    data() {
        return {
            previewVisible: false,
            modelVisible: false,
            brandVisible: false,
            brandActiveKey: 'main',
            orgVisible: false,
            pdfVisible: false,
            pdfFileName: '',
            orgTitle: '',
            orgSubtitle: '',
            orgRows: orgBureauBranches,
            activeSlideIndex: 0,
            summary: orgSummary,
            units: orgUnits,
            brands: brandMatrix,
            models: modelRows,
            gallerySlides,
            swiperOptions: {
                slidesPerView: 'auto',
                centeredSlides: true,
                loop: true,
                loopedSlides: 3,
                loopAdditionalSlides: 1,
                watchOverflow: false,
                slideToClickedSlide: true,
                spaceBetween: -40,
                speed: 500,
                autoplay: {
                    delay: 4000,
                    disableOnInteraction: false
                },
                pagination: {
                    el: '.party-style-panel__gallery-pagination',
                    clickable: true
                }
            }
        }
    },
    methods: {
        handleSlideChange(swiper) {
            const instance = swiper || (this.$refs.gallerySwiper && this.$refs.gallerySwiper.swiperInstance)
            this.activeSlideIndex = instance && typeof instance.realIndex === 'number' ? instance.realIndex : 0
        },
        openBrandDialog(item) {
            this.brandActiveKey = item.key || 'main'
            this.brandVisible = true
        },
        handleOpenPdf(item) {
            const name = item.title || item.text || '表彰文件'
            this.pdfFileName = `${name.replace(/\.{2,}$/, '')}.pdf`
            this.pdfVisible = true
        },
        handleOrgCardClick(unit) {
            const configs = {
                bureau: {
                    title: '局机关党组织 · 支部明细',
                    subtitle: '支部 17 个 · 党员 171 人',
                    rows: orgBureauBranches
                },
                subordinate: {
                    title: '局属单位党组织 · 支部明细',
                    subtitle: '支部 48 个 · 党员 624 人',
                    rows: orgSubordinateBranches
                },
                enterprise: {
                    title: '交通相关企业党组织 · 支部明细',
                    subtitle: '支部 37 个 · 党员 475 人',
                    rows: orgEnterpriseBranches
                }
            }
            const config = configs[unit.key]
            if (!config) return
            this.orgTitle = config.title
            this.orgSubtitle = config.subtitle
            this.orgRows = config.rows
            this.orgVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
