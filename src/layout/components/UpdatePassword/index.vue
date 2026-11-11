<template>
    <el-dialog
        v-if="visible"
        title="修改密码"
        append-to-body
        :visible.sync="visible"
        width="520px"
        custom-class="center"
        :close-on-click-modal="false"
        :before-close="handleClose"
    >
        <el-form ref="editForm" :model="editForm" :rules="rules" label-width="80px" label-position="top">
            <el-form-item label="原密码" prop="password">
                <el-input id="password" v-model.trim="editForm.password" type="password" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
                <el-input id="newPassword" v-model.trim="editForm.newPassword" type="password" show-password />
            </el-form-item>
            <el-alert title="密码规则" type="error" :closable="false">
                密码长度至少8位，必须包含一个大写字母、一个小写字母、一个数字、一个特殊字符（!@#$%^&*?.~）
            </el-alert>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button plain @click="handleClose">取 消</el-button>
            <el-button plain type="primary" @click="handleUpdate">确 定</el-button>
        </span>
    </el-dialog>
</template>
<script>
import { updatePassword } from '@/api/user'
import { strongPassword } from '@/utils/validate'

export default {
    name: 'Update',
    props: {
        visible: {
            type: Boolean,
            default: false,
            required: true
        },
        form: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        const validateNewPassword = (rule, value, callback) => {
            if (this.editForm.password === value) {
                callback(new Error('新密码与原密码一致，请重新修改'))
            } else if (!strongPassword(value)) {
                callback(new Error('新密码不符合规则'))
            } else {
                callback()
            }
        }
        return {
            editForm: {},
            user: {},
            rules: {
                password: [{ required: true, trigger: 'blur', message: '请输入原密码' }],
                newPassword: [
                    { required: true, trigger: 'blur', message: '请输入新密码' },
                    { trigger: 'blur', validator: validateNewPassword }
                ]
            }
        }
    },
    methods: {
        handleClose() {
            this.editForm = {}
            this.$refs['editForm'].resetFields()
            this.$emit('update:form', {})
            this.$emit('update:visible', false)
        },
        handleUpdate() {
            this.$refs['editForm'].validate(async(valid) => {
                if (valid) {
                    await updatePassword(this.editForm)
                    this.$message.success('密码修改成功')
                    this.handleClose()
                    this.$parent.logout()
                } else {
                    return false
                }
            })
        }
    }
}
</script>
