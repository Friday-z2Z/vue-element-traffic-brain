import { getProject, responseData } from '@/api/projectOnline'
import { filterState } from '../../filterStore'

// 各详情弹窗共用同一份远程状态；失败时保留原型展示，不把原型当作接口结果。
export default {
    data() {
        return {
            remoteProjectDetail: null,
            detailStatus: 'idle',
            detailError: '',
            detailRequestId: 0
        }
    },
    mounted() {
        if (this.visible) this.loadRemoteProjectDetail()
    },
    watch: {
        visible(value) {
            if (value) this.loadRemoteProjectDetail()
        },
        projectId() {
            this.remoteProjectDetail = null
            if (this.visible) this.loadRemoteProjectDetail()
        }
    },
    methods: {
        async loadRemoteProjectDetail() {
            if (this.projectId === null || this.projectId === undefined || this.projectId === '') {
                this.detailStatus = 'missing-id'
                this.detailError = '当前原型点位没有项目 id，无法请求项目详情。'
                return
            }
            const requestId = ++this.detailRequestId
            this.detailStatus = 'loading'
            this.detailError = ''
            try {
                const response = await getProject(this.projectId, { year: Number(filterState.year) || undefined })
                if (requestId !== this.detailRequestId) return
                this.remoteProjectDetail = responseData(response)
                this.detailStatus = 'api'
            } catch (error) {
                if (requestId !== this.detailRequestId) return
                this.remoteProjectDetail = null
                this.detailStatus = 'fallback'
                this.detailError = error && error.message ? error.message : '项目详情接口暂不可用'
            }
        }
    }
}
