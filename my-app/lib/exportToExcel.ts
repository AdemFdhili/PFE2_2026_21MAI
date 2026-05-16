import * as XLSX from 'xlsx-js-style'
import dayjs from 'dayjs'

export const exportToExcel = (data: any[], filename: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data)

    const colWidths = Object.keys(data[0] || {}).map(key => ({
        wch: Math.max(
            key.length,
            ...data.map(r => String(r[key] ?? '').length)
        ) + 2
    }))
    worksheet['!cols'] = colWidths

    const border = {
        top:    { style: 'thin', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left:   { style: 'thin', color: { rgb: '000000' } },
        right:  { style: 'thin', color: { rgb: '000000' } },
    }

    const range = XLSX.utils.decode_range(worksheet['!ref'] ?? 'A1')
    for (let R = range.s.r; R <= range.e.r; R++) {
        for (let C = range.s.c; C <= range.e.c; C++) {
            const cellRef = XLSX.utils.encode_cell({ r: R, c: C })
            if (!worksheet[cellRef]) worksheet[cellRef] = { v: '' }
            worksheet[cellRef].s = { border }
        }
    }

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, filename)
    XLSX.writeFile(workbook, `${filename}_${dayjs().format('YYYY-MM-DD')}.xlsx`)
}