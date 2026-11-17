<template>
    <div class="quality-supervise__body">
        <!-- 试验检测直报 -->
        <div class="quality-supervise__section">
            <div class="quality-supervise__section-title">
                <i class="quality-supervise__diamond" />
                <span>试验检测直报</span>
            </div>
            <span class="quality-supervise__section-note">截止2026年11月</span>
        </div>

        <div class="quality-supervise__report">
            <div v-for="item in testSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>条</em></span>
            </div>
        </div>

        <!-- 检测类别分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />检测类别分布
                </span>
                <span class="quality-supervise__card-note is-chip">按直报记录</span>
            </div>
            <div class="quality-supervise__dist">
                <div v-for="item in testCategories" :key="item.key" class="quality-supervise__dist-item">
                    <span class="quality-supervise__dist-value">{{ item.value }}</span>
                    <span class="quality-supervise__dist-label">{{ item.label }}</span>
                    <img class="quality-supervise__dist-bg" :src="testBg" alt="">
                    <span class="quality-supervise__dist-tag">{{ item.tag }}</span>
                </div>
            </div>
        </div>

        <!-- 不合格数据清单 -->
        <div class="quality-supervise__section">
            <div class="quality-supervise__section-title">
                <i class="quality-supervise__diamond" />
                <span>不合格数据清单</span>
            </div>
            <span class="quality-supervise__section-note">整改处理状态</span>
        </div>

        <div class="quality-supervise__list">
            <div v-for="item in testRecords" :key="item.id" class="quality-supervise__record">
                <div class="quality-supervise__record-head">
                    <span class="quality-supervise__record-title" :title="item.project">{{ item.project }}</span>
                    <span
                        class="quality-supervise__record-status"
                        :class="item.status === '已闭合' ? 'is-done' : 'is-pending'"
                    >{{ item.status }}</span>
                </div>
                <div class="quality-supervise__record-meta">
                    <b>{{ item.method }}</b> · {{ item.parts.join(' · ') }}
                </div>
                <div class="quality-supervise__record-foot">检测日期：{{ item.date }} · {{ item.report }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import testBg from '@/assets/page-one/bg-quality-category.png'
import { testSummary, testCategories, testRecords } from '../quality-supervise'

export default {
    name: 'TestTab',
    data() {
        return {
            testBg,
            testSummary,
            testCategories,
            testRecords
        }
    }
}
</script>
