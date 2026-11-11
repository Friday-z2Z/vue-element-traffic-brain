import { mapGetters } from 'vuex'
import { flatten } from '@/utils/diffmenu'
import PATH from 'path'
import { v4 as uuidv4 } from 'uuid'
import { congestionLevel } from '@/constant'
import { getToken } from '@/utils/auth'
import { queryProxyOrigin } from '@/utils'
import { globalInfoRead } from '@/api/common'

export default {
    data() {
        return {
            socketUrl: 'ws://' + queryProxyOrigin(1) + '/websocket/' + this.$store.getters.userInfo.username,
            // socketUrl: 'ws://192.168.1.133:18082/toll_station/websocket/' + this.$store.getters.userInfo.username,
            Socket: null,
            level: congestionLevel,
            allType: ['abnormal', 'rampQueue', 'laneQueue', 'laneClose'],
            type2name: {
                'abnormal': '系统异常告警',
                'rampQueue': '匝道排队',
                'laneQueue': '车道排队',
                'laneClose': '车道关闭'
            },
            infoMap: new Map(),
            hasNewInfo: false
        }
    },
    beforeRouteLeave(to, from, next) {
        this.destroySocket()
        next()
    },
    beforeDestroy() {
        this.destroySocket()
    },
    computed: {
        ...mapGetters([
            'permission_routes',
            'userInfo'
        ])
    },
    mounted() {
        // this.initSocket()
    },
    methods: {
        initSocket() {
            const Socket = new this.$WebSocketManager()
            this.Socket = Socket
            Socket.initializeWebSocket(this.socketUrl, {
                title: '系统消息通知',
                notificationOffset: 50
            })
            Socket.addEventListener('onmessage', this.handleMessage)
        },
        handleMessage(e) {
            const data = JSON.parse(e.data)
            this.pushData(data)
        },
        testPushData() {
            const data = {
                name: 'name',
                time: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
                position: 'position',
                type: this.allType[Math.floor(Math.random() * 3)],
                level: Math.floor(Math.random() * 3),
                id: uuidv4(),
                isOpenSound: Math.floor(Math.random() * 10) % 2 === 0,
                alarmLevel: Math.floor(Math.random() * 3)
            }
            this.pushData(data)
        },
        pushData(websocketData) {
            const data = {
                ...websocketData,
                id: websocketData.id || (data.time + data.type + data.id)
            }
            let message = ''
            if (data.type === 'rampQueue' || data.type === 'laneQueue') {
                message += `<span style="display: inline-block;margin: 0 10px 4px 0;line-height: normal;padding: 2px 7px;border-radius: 4px;color: ${this.level[data.level].color};background: rgba(${this.level[data.level].rgb}, 0.1)">${this.level[data.level].text}</span>`
            }
            if (data.type === 'laneClose') {
                message += `<span style="
                    display: inline-block;
                    margin: 0 10px 4px 0;
                    line-height: normal;
                    padding: 2px 7px;
                    border-radius: 4px;
                    color: #fff;
                    background: ${data.sceneName === '出口' ? '#546fc6' : '#f4be49'};
                ">${data.sceneName}</span>`
            }

            message += (`<span style="
                display: inline-block;
                max-width: 180px;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                vertical-align: middle;
            ">${data.position}</span>` + '<br />' + `<span style="color: #909399">${data.time}</span>`)

            if (this.infoMap.has(data.id)) {
                return
            }
            const notify = this.$notify({
                title: data.name,
                dangerouslyUseHTMLString: true,
                message: message,
                type: data.type === 'abnormal' ? 'error' : 'warning',
                duration: data.alarmLevel === 1 ? 0 : 15 * 1000,
                offset: 50,
                onClick: () => {
                    this.beforeGo2page(data)
                },
                onClose: () => {
                    if (this.infoMap.has(data.id) && getToken()) {
                        this.infoMap.delete(data.id)
                        globalInfoRead(data)
                    }
                }
            })

            data.isOpenSound && this.$EventBus.$emit('ring')
            this.infoMap.set(data.id, notify)
            this.hasNewInfo = true
        },
        closeAllNotify() {
            this.$notify.closeAll()
            this.hasNewInfo = false
        },
        beforeGo2page(data) {
            switch (data.type) {
                case 'abnormal':
                    this.gotoPage(data)
                    break
                case 'rampQueue':
                    this.dialogRampQueueVisible = true
                    this.updateForm = data
                    break
                case 'laneQueue':
                    this.dialogLaneQueueVisible = true
                    this.updateForm = data
                    break
                case 'laneClose':
                    this.dialogLaneCloseVisible = true
                    this.updateForm = data
                    break
                default:
                    this.gotoPage(data)
                    break
            }
            globalInfoRead(data)
            // 点击后关闭该条消息
            if (this.infoMap.has(data.id)) {
                const notify = this.infoMap.get(data.id)
                notify.close()
                this.infoMap.delete(data.id)
            }
        },
        gotoPage(data) {
            if (this.visible) {
                this.handleClose()
            }
            const pathName = this.type2name[data.type]
            const target = flatten(this.permission_routes).filter(it => it.meta && (it.meta.title === pathName))[0]

            if (PATH.resolve(target.path) === this.$route.path) return
            this.$router.push(target ? PATH.resolve(target.path) : '/404')
        },
        destroySocket() {
            this.Socket && this.Socket.removeEventListener('onmessage', this.handleMessage)
            this.Socket && this.Socket.close()
            this.closeAllNotify()
        }
    }
}
