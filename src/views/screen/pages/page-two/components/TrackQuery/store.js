import Vue from 'vue'

const pad = value => String(value).padStart(2, '0')

export function createDefaultForm() {
    const now = new Date()
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    const format = date =>
        `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}`
    return {
        plateNo: '',
        plateColor: '黄',
        startTime: format(start),
        endTime: format(now)
    }
}

/**
 * 轨迹查询共享状态：普通模式与地图全屏模式各有一个 TrackQuery 实例，
 * 通过 Vue.observable 读写同一份状态，两处面板（按钮/表单/结果）完全同步。
 */
export const trackQueryStore = Vue.observable({
    visible: false,
    resultVisible: false,
    plateNo: '',
    form: createDefaultForm(),
    speedIndex: 0,
    activeTab: 'history'
})

export function resetTrackQueryState() {
    trackQueryStore.visible = false
    trackQueryStore.resultVisible = false
    trackQueryStore.plateNo = ''
    trackQueryStore.form = createDefaultForm()
    trackQueryStore.speedIndex = 0
    trackQueryStore.activeTab = 'history'
}
