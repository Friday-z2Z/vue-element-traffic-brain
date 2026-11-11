<template>
    <div class="chartNum">
        <div class="box-item">
            <li
                v-for="(item, index) in orderNum"
                :key="index"
                :class="{
                    'number-item': !isNaN(item),
                    'mark-item': isNaN(item),
                }"
                :style="lStyle"
            >
                <span v-if="!isNaN(item)">
                    <i ref="numberItem">0123456789</i>
                </span>
                <span v-else class="comma">{{ item }}</span>
            </li>
        </div>
    </div>
</template>

<script>
export default {
    name: 'Count',
    props: {
        countEnterNum: {
            type: Number,
            default: 888
        },
        size: {
            type: Number,
            default: 36
        },
        backgroundColor: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            orderNum: [0],
            lStyle: {}
        }
    },
    watch: {
        countEnterNum() {
            this.getCountEnterNum()
        }
    },
    created() {},
    mounted() {
        this.setStyle()
        this.getCountEnterNum()
    },
    methods: {
        setStyle() {
            this.lStyle = {
                '--size': this.size + 'px',
                '--backgroundColor': this.backgroundColor
            }
        },
        getCountEnterNum() {
            this.toOrderNum(this.countEnterNum)
            this.$nextTick(() => {
                this.setNumberTransform()
            })
        },
        setNumberTransform() {
            const numberItems = this.$refs.numberItem
            const numberArr = this.orderNum.filter((item) => !isNaN(item))
            for (let index = 0; index < numberItems.length; index++) {
                const elem = numberItems[index]
                elem.style.transform = `translate(-50%, -${
                    numberArr[index] * 10
                }%)`
            }
        },
        toOrderNum(num) {
            num = num.toString()
            if (num.slice(0, 1) !== '0') {
                num = '0' + num
            }
            this.orderNum = num.split('')
        }
    }
}
</script>
<style lang="scss" scoped>
$size: var(--size, '24px');

.chartNum {
    display: inline-block;
    .box-item {
        position: relative;
        text-align: center;
        list-style: none;
        writing-mode: vertical-lr;
        text-orientation: upright;
        -moz-user-select: none;
        -webkit-user-select: none;
        -ms-user-select: none;
        -khtml-user-select: none;
        user-select: none;
        margin: 0 auto;
    }
    .mark-item {
        width: 10px;
        height: 100px;
        line-height: 0px;
        font-size: $size;
        position: relative;

        & > span {
            position: absolute;
            width: 100%;
            height: 100%;
            left: 0;
            bottom: 0;
            writing-mode: vertical-rl;
            text-orientation: upright;
        }
    }
    .number-item {
        width: $size;
        height: calc(#{$size} * 1.4);
        list-style: none;
        border-radius: 4px;
        background: var(--backgroundColor, linear-gradient(180deg,$--color-primary 0%, $--color-primary-light-7 99%));
        &~.number-item {
            margin-left: 10px;
        }
        & > span {
            position: relative;
            display: flex;
            margin-right: 10px;
            width: 100%;
            height: 100%;
            writing-mode: vertical-rl;
            text-orientation: upright;
            overflow: hidden;

            & > i {
                font-weight: bold;
                font-style: normal;
                position: absolute;
                top: 0;
                left: 50%;
                transform: translate(-50%, 0);
                transition: transform 2s ease-in-out;
                letter-spacing: 10px;
                font-size: $size;
            }
        }
    }
}
</style>
