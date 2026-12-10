<template>
    <div class="logistics-drill-table">
        <template v-if="rows.length">
            <table>
                <thead>
                    <tr><th v-for="column in columns" :key="column">{{ column }}</th></tr>
                </thead>
                <tbody>
                    <tr
                        v-for="row in rows"
                        :key="row.key"
                        :class="{ 'is-clickable': clickable }"
                        @click="clickable && $emit('row-click', row)"
                    >
                        <td v-for="(cell, index) in row.cells" :key="index" :title="cell">{{ cell }}</td>
                    </tr>
                </tbody>
            </table>
        </template>
        <div v-else class="logistics-drill-table__empty">
            <Empty auto image-size="0px" description="暂无数据" />
        </div>
    </div>
</template>

<script>
import Empty from '@/components/Empty'

export default {
    name: 'LogisticsDrillTable',
    components: { Empty },
    props: {
        columns: { type: Array, default: () => [] },
        rows: { type: Array, default: () => [] },
        clickable: { type: Boolean, default: false }
    }
}
</script>

<style lang="scss" scoped>
.logistics-drill-table {
    width: 100%;
    overflow-x: auto;

    &__empty {
        min-height: 72px;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        color: #52657a;
        font-size: 12px;
    }

    th,
    td {
        height: 40px;
        padding: 0 12px;
        border-bottom: 1px solid #edf2f8;
        overflow: hidden;
        text-align: left;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    th {
        height: 38px;
        background: #f4f8fd;
        color: #73869b;
        font-weight: 600;
    }

    tr.is-clickable {
        cursor: pointer;

        &:hover td { background: #f5f9ff; }
        td:first-child { color: #2c87ff; }
    }
}
</style>
