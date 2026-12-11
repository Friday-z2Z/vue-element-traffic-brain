<template>
    <div class="freight-export-actions">
        <span v-if="count !== null" class="freight-export-actions__count">共 {{ count }} 条</span>
        <el-button size="mini" type="primary" plain :loading="loading" title="导出当前显示的数据" @click.stop="download">导出</el-button>
    </div>
</template>

<script>
import { getToken } from '@/utils/auth'

export default {
    name: 'FreightExportButton',
    props: {
        columns: { type: Array, required: true },
        rows: { type: Array, required: true },
        count: { type: [Number, String], default: null },
        filename: { type: String, default: '明细' }
    },
    data() { return { loading: false } },
    methods: {
        async download() {
            if (!this.rows.length) {
                this.$message.info('暂无可导出的数据')
                return
            }
            const cellText = value => {
                const actual = value && typeof value === 'object' && 'text' in value ? value.text : value
                return actual == null ? '-' : String(actual)
            }
            this.loading = true
            try {
                const token = getToken()
                const headers = { 'Content-Type': 'application/json' }
                if (token) headers.token = token
                const response = await fetch(`${process.env.VUE_APP_BASE_URL}/v1/freight/exports/table`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ columns: this.columns.map(cellText), rows: this.rows.map(row => this.columns.map((column, index) => cellText(row[index]))) })
                })
                if (!response.ok || (response.headers.get('content-type') || '').includes('application/json')) throw new Error('导出接口返回异常')
                const url = URL.createObjectURL(await response.blob())
                const link = document.createElement('a')
                link.href = url
                link.download = this.filename.replace(/[\\/:*?"<>|]/g, '_') + '.csv'
                document.body.appendChild(link)
                link.click()
                link.remove()
                setTimeout(() => URL.revokeObjectURL(url), 1000)
            } catch (error) {
                console.warn('[物畅其流] 导出失败', error)
                this.$message.error('导出失败，请稍后重试')
            } finally {
                this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.freight-export-actions {
    margin-left: auto;
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    &__count {
        color: #8197b4;
        font-size: 12px;
        font-weight: normal;
        white-space: nowrap;
    }
}
</style>
