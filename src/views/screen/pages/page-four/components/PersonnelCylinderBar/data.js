const staffPalette = {
    stops: [
        { offset: 0, color: '#2D93FA' },
        { offset: 1, color: '#6CB4FC' }
    ],
    top: '#2D93FA'
}

const yoyPalette = {
    stops: [
        { offset: 0, color: '#FF4E02' },
        { offset: 1, color: '#F59453' }
    ],
    top: '#FF4E02'
}

export const personnelDistrictNames = ['北仑', '鄞州', '慈溪', '海曙', '余姚', '镇海', '江北', '奉化', '宁海', '象山']

export const personnelDistrictSeries = [
    { name: '人员数', color: '#2D93FA', palette: [staffPalette], data: [360, 690, 350, 430, 680, 680, 680, 680, 680, 680] },
    { name: '同比', color: '#FF4E02', palette: [yoyPalette], data: [560, 590, 420, 480, 560, 550, 560, 560, 550, 560] }
]

export const personnelYearNames = ['2018', '2017', '2019', '2020', '2021']

export const personnelYearSeries = [
    { name: '人员数', color: '#2D93FA', palette: [staffPalette], data: [360, 690, 360, 440, 680] },
    { name: '同比', color: '#FF4E02', palette: [yoyPalette], data: [560, 590, 420, 480, 560] }
]
