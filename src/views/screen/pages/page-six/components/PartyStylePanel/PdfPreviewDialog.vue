<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="900"
        :title="fileName"
        class="pdf-preview-dialog"
    >
        <template #icon />

        <VueOfficePdf v-if="visible && pdfSrc" :src="pdfSrc" class="pdf-preview-dialog__viewer" />
    </ScreenDialog>
</template>

<script>
import VueOfficePdf from '@vue-office/pdf'
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'PdfPreviewDialog',
    components: { ScreenDialog, VueOfficePdf },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        pdfSrc: { type: String, default: '' },
        fileName: {
            type: String,
            default: '表彰文件.pdf'
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.pdf-preview-dialog {
    ::v-deep .screen-dialog__icon {
        display: none;
    }

    &__viewer {
        width: 100%;
        height: 620px;
        overflow-y: auto;
        background: #f5f7fb;
        border-radius: 6px;
    }
}
</style>
