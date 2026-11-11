<template>
    <div
        ref="global-info-bar"
        class="global-info-bar"
    >
        <el-badge :is-dot="hasNewInfo">
            <svg-icon icon-class="bell" :class="['el-icon-bell cursor icon-bell icon', { 'flicker': hasNewInfo }]" @click="bellClick" />
        </el-badge>
        <el-dialog
            v-if="visible"
            title="系统消息"
            :visible.sync="visible"
            width="1300px"
            :close-on-click-modal="false"
            :before-close="handleClose"
            class="dialog-global-info-bar"
            custom-class="center"
            append-to-body
        >
            <div class="system-list">
                <el-table v-loading="loading" :data="list" row-key="rowId" stripe height="100%">
                    <el-table-column label="消息类型" show-overflow-tooltip prop="name" min-width="150px">
                        <template slot-scope="{ row }">
                            {{ type2name[row.type] }}
                        </template>
                    </el-table-column>
                    <el-table-column label="内容" show-overflow-tooltip prop="position" min-width="150px" />
                    <el-table-column label="时间" show-overflow-tooltip prop="time" min-width="150px" />
                    <el-table-column label="操作" width="80">
                        <template slot-scope="{row}">
                            <el-button
                                type="text"
                                size="small"
                                @click="beforeGo2page(row)"
                            >
                                详情
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <Pagination :page="form.page" :page-size="form.pageSize" :total="total" @pagination="handleChange" />
            </div>
        </el-dialog>
    </div>
</template>
<script>
import NotificationMixin from './mixin/GlobalNotification'
import Pagination from '@/components/Pagination'

import { queryGlobalRecordList } from '@/api/common'

export default {
    name: 'GlobalInfoBar',
    components: { Pagination },
    mixins: [NotificationMixin],
    data() {
        return {
            visible: false,
            loading: false,
            list: [],
            total: 0,
            form: {
                page: 1,
                pageSize: 15
            }
        }
    },
    methods: {
        bellClick() {
            this.$message.warning('暂未开放')
            // this.visible = true
            // this.hasNewInfo = false
            // this.getList()
        },
        handleClose() {
            this.visible = false
        },
        async getList() {
            try {
                this.loading = true
                const { data: { list = [], total = 0 }} = await queryGlobalRecordList(this.form)
                this.list = list.map(it => {
                    return { ...it.pushData, rowId: it.id }
                })
                this.total = total
            } finally {
                this.loading = false
            }
        },
        handleChange({ page, pageSize }) {
            this.form.page = page
            this.form.pageSize = pageSize
            this.getList()
        }
    }
}
</script>
<style lang="scss" scoped>
.global-info-bar {
    .icon {
        &.flicker {
            animation: flicker 1s infinite;
        }
    }
    @keyframes flicker {
        from {
            opacity: 1.0;
        }
        50% {
            opacity: 0;
            transform: scale(0.8);
        }
        to {
            opacity: 1.0;
        }
    }
}
</style>
<style lang="scss">
.dialog-global-info-bar  .el-dialog__body {
    padding-bottom: 0;
    .system-list {
        height: 520px;
        display: flex;
        flex-direction: column;
    }
}
</style>
