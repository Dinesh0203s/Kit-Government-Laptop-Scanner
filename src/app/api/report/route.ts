import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import ExcelJS from 'exceljs'

export async function GET() {
    try {
        const laptops = await prisma.laptop.findMany({
            orderBy: { scannedAt: 'desc' }
        })

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Laptops')

        worksheet.columns = [
            { header: 'Serial Number', key: 'serialNumber', width: 25 },
            { header: 'ELCOT Number', key: 'elcotNumber', width: 25 },
            { header: 'Scanned At', key: 'scannedAt', width: 30 },
        ]

        // Style the header
        worksheet.getRow(1).font = { bold: true, size: 12 }
        worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD3D3D3' } }

        laptops.forEach(laptop => {
            worksheet.addRow({
                serialNumber: laptop.serialNumber,
                elcotNumber: laptop.elcotNumber,
                scannedAt: laptop.scannedAt.toLocaleString(),
            })
        })

        const buffer = await workbook.xlsx.writeBuffer()

        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': 'attachment; filename="laptop-report.xlsx"'
            }
        })
    } catch (error) {
        console.error('Export error:', error)
        return NextResponse.json({ error: 'Export failed' }, { status: 500 })
    }
}
