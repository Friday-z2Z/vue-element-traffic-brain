<template>
    <ScreenPanel fill class="party-style-panel" title="党建风采">
        <template #extra>
            <span class="party-style-panel__committee">市交通运输局机关党委</span>
        </template>
        <ScreenModule title="组织架构" fill class="party-style-panel__org-module">
            <div class="party-style-panel__org">
                <div class="party-style-panel__org-root">{{ orgRoot }}</div>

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
                <div v-if="brandError" class="party-style-panel__brand-status">品牌矩阵加载失败</div>
                <div v-for="item in brands" :key="item.key" class="party-style-panel__brand-card" @click="openBrandDialog(item)">
                    <span class="party-style-panel__brand-badge">{{ item.badge }}</span>
                    <div class="party-style-panel__brand-info">
                        <div class="party-style-panel__brand-title">{{ item.title }}</div>
                    </div>
                    <div v-if="item.count != null" class="party-style-panel__brand-count">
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
                <div v-if="modelLoading">加载中...</div>
                <div v-else-if="modelError">先锋模范加载失败</div>
                <div v-else-if="!models.length">暂无数据</div>
                <ul v-else class="party-style-panel__model-list">
                    <li v-for="item in models" :key="item.key" @click="handleOpenPdf(item)">
                        <span :class="['party-style-panel__model-badge', `is-${item.tone}`]">{{ item.badge }}</span>
                        <span class="party-style-panel__model-text" :title="item.text">{{ item.text }}</span>
                    </li>
                </ul>
            </el-scrollbar>
        </ScreenModule>

        <ScreenModule title="风采展示" class="party-style-panel__gallery">
            <template #extra>
                <span v-if="gallerySlides.length" class="party-style-panel__link" @click="previewVisible = true">查看大图&gt;</span>
            </template>
            <div v-if="galleryLoading">加载中...</div>
            <div v-else-if="galleryError">风采展示加载失败</div>
            <div v-else-if="!gallerySlides.length">暂无图片</div>
            <swiper
                v-else
                :key="gallerySlides.length"
                ref="gallerySwiper"
                class="party-style-panel__gallery-swiper"
                :options="swiperOptions"
                @slide-change="handleSlideChange"
            >
                <swiper-slide v-for="slide in gallerySlides" :key="slide.key">
                    <div :class="['party-style-panel__gallery-slide', `is-${slide.tone}`]">
                        <img class="party-style-panel__gallery-image swiper-lazy" :data-src="slide.image" :alt="slide.caption">
                        <span class="party-style-panel__gallery-caption">{{ slide.caption }}</span>
                    </div>
                </swiper-slide>
            </swiper>
            <div class="party-style-panel__gallery-pagination" />
        </ScreenModule>

        <GalleryPreviewDialog :visible.sync="previewVisible" :index="activeSlideIndex" :images="gallerySlides" />
        <ModelDetailDialog :visible.sync="modelVisible" :groups="modelGroups" :loading="modelLoading" :load-error="modelError" @open-pdf="handleOpenPdf" />
        <PdfPreviewDialog :visible.sync="pdfVisible" :file-name="pdfFileName" :pdf-src="pdfSrc" />
        <BrandMatrixDialog :visible.sync="brandVisible" :active-key="brandActiveKey" :records="brandRecords" :data-version="brandDataVersion" :loading="brandLoading" :load-error="brandError" :organization-names="organizationNames" />
        <OrgDetailDialog
            :visible.sync="orgVisible"
            :title="orgTitle"
            :subtitle="orgSubtitle"
            :scope="orgScope"
            :data-version="orgDataVersion"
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
import { partyOrganizationsTree, partyBrands } from '@/api/workStyle'
import { showcaseArchives, showcaseAttachment } from '@/api/agencyShowcase'
import modelExcellentIcon from '@/assets/page-six/model-excellent.png'
import modelIndustryIcon from '@/assets/page-six/model-industry.png'
import modelDemoIcon from '@/assets/page-six/model-demo.png'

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
            pdfSrc: '',
            orgTitle: '',
            orgSubtitle: '',
            orgScope: '',
            orgDataVersion: null,
            orgRoot: '宁波市交通运输局党组',
            activeSlideIndex: 0,
            summary: '组织架构暂无数据',
            units: [],
            brandRecords: [],
            brandDataVersion: null,
            brandLoading: false,
            brandError: false,
            organizationNames: {},
            models: [],
            gallerySlides: [],
            modelLoading: false,
            modelError: false,
            galleryLoading: false,
            galleryError: false,
            swiperOptions: {
                slidesPerView: 'auto',
                centeredSlides: true,
                preloadImages: false,
                watchSlidesVisibility: true,
                lazy: { enabled: true },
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
    computed: {
        modelGroups() {
            const groups = {}
            const styles = {
                '两优一先': { icon: modelExcellentIcon, tone: 'blue' },
                '行业先进': { icon: modelIndustryIcon, tone: 'teal' },
                '示范点': { icon: modelDemoIcon, tone: 'purple' }
            }
            this.models.forEach(item => {
                const label = item.badge || '其他'
                if (!groups[label]) groups[label] = { key: label, title: label, ...(styles[label] || styles['两优一先']), items: [] }
                groups[label].items.push(item)
            })
            return Object.values(groups)
        },
        brands() {
            const count = type => this.brandLoading || this.brandError ? '—' : this.brandRecords.filter(item => item.type === type).length
            const main = this.brandRecords.find(item => item.type === 'main')
            return [
                { key: 'main', badge: '1', title: main ? (main.name || '—') : '总品牌', count: null },
                { key: 'unit', badge: 'N', title: '局属单位品牌', count: count('unit') },
                { key: 'branch', badge: 'X', title: '支部品牌', count: count('branch') }
            ]
        }
    },
    mounted() { this.loadOrganizations(); this.loadBrands(); this.loadShowcase('agency_pioneers'); this.loadShowcase('agency_style') },
    methods: {
        async loadShowcase(category) {
            const pioneer = category === 'agency_pioneers'
            const loadingKey = pioneer ? 'modelLoading' : 'galleryLoading'
            const errorKey = pioneer ? 'modelError' : 'galleryError'
            this[loadingKey] = true
            this[errorKey] = false
            try {
                const records = []
                let page = 1
                let total
                do {
                    const res = await showcaseArchives({ categoryCode: category, page, pageSize: 100 })
                    if (!res.data || !Array.isArray(res.data.list) || res.data.total == null) throw new Error('档案数据不完整')
                    const list = res.data.list
                    total = Number(res.data.total)
                    if (!Number.isFinite(total) || total < 0 || (!list.length && records.length < total)) throw new Error('档案分页不完整')
                    records.push(...list)
                    page++
                } while (records.length < total)
                if (pioneer) {
                    this.models = records.map(record => ({
                        key: record.id, title: record.title || '—', text: record.title || '—',
                        badge: record.tagLabel || '其他', tone: 'orange',
                        attachments: (record.attachments || []).map(file => ({ ...file, archiveId: record.id }))
                    }))
                } else {
                    this.gallerySlides = records.reduce((slides, record) => {
                        (record.attachments || []).filter(file => file.previewPath && /\.(jpe?g|png|gif|webp|bmp)$/i.test(file.fileName || '')).forEach(file => {
                            const image = showcaseAttachment(record.id, file.fileRecordId)
                            if (image) slides.push({ key: `${record.id}-${file.fileRecordId}`, image, caption: record.title || '—' })
                        })
                        return slides
                    }, [])
                    this.activeSlideIndex = 0
                }
            } catch (e) {
                this[errorKey] = true
                if (pioneer) this.models = []
                else this.gallerySlides = []
            } finally { this[loadingKey] = false }
        },
        async loadBrands() {
            this.brandLoading = true
            this.brandError = false
            this.brandRecords = []
            try {
                const records = []
                let page = 1
                let total
                let version = null
                do {
                    const params = { page, pageSize: 100 }
                    if (version) params.dataVersion = version
                    const res = await partyBrands(params)
                    if (!res.data || !Array.isArray(res.data.list) || res.data.total == null || !Number.isFinite(Number(res.data.total))) throw new Error('品牌列表数据不完整')
                    version = version || (res.meta && res.meta.dataVersion)
                    total = Number(res.data.total)
                    records.push(...res.data.list)
                    if (!res.data.list.length && records.length < total) throw new Error('品牌列表分页不完整')
                    page++
                } while (records.length < total)
                this.brandRecords = records
                this.brandDataVersion = version
            } catch (e) { this.brandError = true; this.brandDataVersion = null } finally { this.brandLoading = false }
        },
        async loadOrganizations() {
            try {
                const result = await partyOrganizationsTree()
                const roots = Array.isArray(result.data) ? result.data : []
                const nodes = []
                const visit = (node, inheritedScope) => {
                    const scope = node.scope || inheritedScope
                    nodes.push({ ...node, scope })
                    ;(Array.isArray(node.children) ? node.children : []).forEach(child => visit(child, scope))
                }
                roots.forEach(node => visit(node, null))
                this.organizationNames = nodes.reduce((map, node) => { if (node.id != null) map[String(node.id)] = node.name || node.shortName || '—'; return map }, {})
                const types = ['committee', 'generalBranch', 'branch']
                const organizations = nodes.filter(node => types.includes(node.orgType))
                if (!organizations.length) return
                const count = (list, type) => list.filter(node => node.orgType === type).length
                const members = list => {
                    const branches = list.filter(node => node.orgType === 'branch')
                    return branches.length && branches.every(node => node.memberCount != null && Number.isFinite(Number(node.memberCount)))
                        ? branches.reduce((sum, node) => sum + Number(node.memberCount), 0) : '—'
                }
                const makeUnit = (scope, title) => {
                    const list = organizations.filter(node => node.scope === scope)
                    return { key: scope, title, count: list.length, items: [
                        { label: '党委', value: count(list, 'committee') },
                        { label: '党总支', value: count(list, 'generalBranch') },
                        { label: '党支部', value: count(list, 'branch') },
                        { label: '党员', value: `${members(list)}人` }
                    ] }
                }
                this.orgRoot = (roots[0] && roots[0].name) || this.orgRoot
                this.orgDataVersion = result.meta && result.meta.dataVersion
                this.summary = `基层党组织${organizations.length}个，其中党委${count(organizations, 'committee')}个，党总支${count(organizations, 'generalBranch')}个，党支部${count(organizations, 'branch')}个，党员人数${members(organizations)}人`
                this.units = [makeUnit('office', '局机关党组织'), makeUnit('subordinate', '局属单位党组织'), makeUnit('enterprise', '交通相关企业党组织')]
            } catch (e) { this.summary = '组织架构加载失败' }
        },
        handleSlideChange(swiper) {
            const instance = swiper || (this.$refs.gallerySwiper && this.$refs.gallerySwiper.swiperInstance)
            this.activeSlideIndex = instance && typeof instance.realIndex === 'number' ? instance.realIndex : 0
        },
        openBrandDialog(item) {
            this.brandActiveKey = item.key || 'main'
            this.brandVisible = true
        },
        handleOpenPdf(item) {
            const files = item.attachments || []
            const file = files.find(entry => entry.previewPath && /\.pdf$/i.test(entry.fileName || '')) || files[0]
            if (!file) { this.$message.info('该档案暂无附件'); return }
            this.openShowcaseFile(file)
        },
        openShowcaseFile(file) {
            const preview = file.previewPath && /\.pdf$/i.test(file.fileName || '')
            const url = showcaseAttachment(file.archiveId, file.fileRecordId, !preview)
            if (!url) { this.$message.error('附件地址无效'); return }
            if (preview) {
                this.pdfFileName = file.fileName || '表彰文件.pdf'
                this.pdfSrc = url
                this.pdfVisible = true
            } else {
                const link = document.createElement('a')
                link.href = url
                link.rel = 'noopener'
                link.click()
            }
        },
        handleOrgCardClick(unit) {
            this.orgTitle = `${unit.title} · 支部明细`
            this.orgScope = unit.key
            this.orgSubtitle = `支部 ${unit.items[2].value} 个 · 党员 ${unit.items[3].value}`
            this.orgVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
