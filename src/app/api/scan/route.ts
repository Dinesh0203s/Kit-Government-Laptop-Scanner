import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
    try {
        const { serialNumber, elcotNumber } = await req.json()

        if (!serialNumber || !elcotNumber) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        // Check for duplicates
        // We check individually to give precise error
        const existingSerial = await prisma.laptop.findUnique({ where: { serialNumber } })
        if (existingSerial) {
            return NextResponse.json({ error: 'Duplicate Serial Number', field: 'serialNumber' }, { status: 409 })
        }

        const existingElcot = await prisma.laptop.findUnique({ where: { elcotNumber } })
        if (existingElcot) {
            return NextResponse.json({ error: 'Duplicate ELCOT Number', field: 'elcotNumber' }, { status: 409 })
        }

        const laptop = await prisma.laptop.create({
            data: {
                serialNumber,
                elcotNumber,
            },
        })

        return NextResponse.json(laptop)
    } catch (error) {
        console.error('Scan error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
