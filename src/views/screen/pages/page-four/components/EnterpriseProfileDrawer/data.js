/**
 * 靶向处置 · 企业画像抽屉数据
 *
 * 画像以「处置清单里的一条预警」为入口：
 *   - 有企业档案（row.profile）时按档案展开；
 *   - 无档案（该预警取自证照库）时按证照库企业降级展示，赋码区块显示占位说明。
 *
 * 接口接入时只需替换 buildEnterpriseProfile 内部取值，字段结构保持不变。
 */

/** 码色 → 主色 */
const CODE_COLORS = {
    红码: '#ef5265',
    黄码: '#f5a623',
    绿码: '#1eb57a'
}

export const codeColorOf = code => CODE_COLORS[code] || '#2b7cf3'

/** 稳定散列：同一企业每次打开画像的派生演示值保持一致 */
const hashCode = text => String(text || '').split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)

const creditOf = risk => {
    if (risk >= 85) return 'A 级'
    if (risk >= 70) return 'B 级'
    return 'C 级'
}

const adviceOf = codeColor => {
    if (codeColor === '红码') {
        return '该企业当前为红码，建议纳入重点监管名单，检查频次提升至每月 1 次，许可办理中加强材料核查。'
    }
    if (codeColor === '黄码') {
        return '该企业当前为黄码，建议按每季 1 次开展检查，督促完成整改事项。'
    }
    return '该企业当前为绿码，按常规频次开展双随机检查，重点关注资质有效期。'
}

/**
 * 组装画像数据
 * @param {Object} row 处置清单行（含预警与企业档案字段）
 */
export function buildEnterpriseProfile(row) {
    if (!row) return null
    const profile = row.profile || null
    const seed = hashCode(row.id)
    const codeColor = (profile && profile.codeColor) || '绿码'
    const risk = profile ? profile.risk : 60
    const hasProfile = !!profile

    const violations = (row.records || []).map((item, index) => ({
        key: `${item.id}-${index}`,
        title: item.title,
        status: item.status || '待整改',
        time: item.time
    }))
    if (!violations.length) {
        violations.push({
            key: `${row.id}-problem`,
            title: row.problem || row.title || '预警问题待核查',
            status: row.status || '待核查',
            time: row.time || ''
        })
    }

    const penalties = row.typeKey === 'punish'
        ? (row.monthCount || 3)
        : (codeColor === '红码' ? 4 : (codeColor === '黄码' ? 2 : 0))
    const dwell = row.dwell || (codeColor === '红码' ? 32 : 0)

    return {
        id: row.id,
        name: row.name,
        creditCode: row.creditCode || `91330200MA2A${String(seed).slice(0, 6)}`,
        legal: profile ? profile.legal : '—',
        district: row.district,
        bizName: row.bizName || row.typeLabel || '—',
        bizFull: row.bizFull || row.bizName || row.typeLabel || '—',
        staff: profile ? profile.staff : '—',
        staffText: profile ? `${profile.staff} 人` : '—',
        hasProfile,
        codeColor,
        codeColorValue: codeColorOf(codeColor),
        businessStatus: profile ? profile.status : '—',
        risk,
        unit: row.unit,
        typeLabel: row.typeLabel,
        typeColor: row.typeColor,
        kpis: [
            {
                key: 'penalty',
                // 处罚次数类预警本身就是「本月累计」，其余类型看近 12 个月
                label: row.typeKey === 'punish' ? '本月处罚' : '近12月处罚',
                value: hasProfile ? `${penalties} 次` : '—',
                color: codeColor === '红码' ? '#ef5265' : (penalties ? '#f5a623' : '#243c60')
            },
            {
                key: 'dwell',
                label: '红码停留',
                value: dwell ? `${dwell} 天` : '—',
                color: dwell ? '#f5a623' : '#8697ad'
            },
            {
                key: 'capital',
                label: '注册资本',
                value: profile ? `${profile.capital} 万` : '—',
                color: '#243c60'
            },
            {
                key: 'year',
                label: '成立年份',
                value: profile ? `${profile.year}` : '—',
                color: '#243c60'
            }
        ],
        basics: [
            { label: '经营许可证号', value: `甬交运管字第 ${330200 + (seed % 900)} 号` },
            { label: '联系电话', value: `0574-${8000000 + (seed * 37) % 1999999}` },
            { label: '注册地址', value: profile ? profile.addr : `${row.district}（注册地址待补录）` },
            { label: '信用等级', value: creditOf(risk) },
            { label: '主营范围', value: row.bizFull || row.bizName || '—' },
            { label: '监管单位', value: row.unit || '市交通运输局相关处室' }
        ],
        violations,
        timeline: [
            { date: '2026-10-28', text: `日常检查 · 发现问题 ${violations.length} 项` },
            { date: '2026-09-16', text: '行政许可变更 · 经营范围调整' },
            { date: '2026-06-02', text: `年度信用评价 · ${creditOf(risk)}` }
        ],
        related: [
            { key: 'legal', text: '同法定代表人 2 家' },
            { key: 'addr', text: `同注册地址 ${(seed % 3) + 1} 家` },
            { key: 'group', text: '母子公司 1 组' }
        ],
        codeHistory: hasProfile
            ? [
                { date: '2026-05', label: '绿码', color: codeColorOf('绿码') },
                { date: '2026-07', label: '黄码', color: codeColorOf('黄码') },
                { date: '2026-08', label: '绿码', color: codeColorOf('绿码') },
                { date: '2026-10', label: codeColor, color: codeColorOf(codeColor) }
            ]
            : [],
        advice: adviceOf(codeColor)
    }
}
