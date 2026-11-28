import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getUserId, unauthorized } from '@/lib/auth';
import Transaction from '@/models/Transaction';
import Person from '@/models/Person';
export const runtime = 'nodejs';
export async function PUT(req: NextRequest, { params }: {
    params: {
        id: string;
    };
}) { const uid = await getUserId(); if (!uid)
    return unauthorized(); try {
    const b = await req.json();
    const amount = Number(b.amount);
    const date = new Date(b.date);
    await connectDB();
    if (!Number.isFinite(amount) || amount <= 0 || !['income', 'expense'].includes(b.type) || !['bank', 'cash'].includes(b.account || 'bank') || !b.category?.trim() || Number.isNaN(date.getTime()) || !await Person.findOne({ _id: b.personId, userId: uid }))
        return NextResponse.json({ error: 'વિગતો તપાસો.' }, { status: 400 });
    const transaction = await Transaction.findOneAndUpdate({ _id: params.id, userId: uid }, { personId: b.personId, type: b.type, account: b.account || 'bank', amount, category: b.category.trim(), note: String(b.note || '').trim(), date }, { new: true, runValidators: true });
    if (!transaction)
        return NextResponse.json({ error: 'એન્ટ્રી મળી નથી.' }, { status: 404 });
    return NextResponse.json({ transaction });
}
catch {
    return NextResponse.json({ error: 'એન્ટ્રી અપડેટ થઈ શકી નહીં.' }, { status: 400 });
} }
export async function DELETE(_req: NextRequest, { params }: {
    params: {
        id: string;
    };
}) { const uid = await getUserId(); if (!uid)
    return unauthorized(); await connectDB(); const result = await Transaction.deleteOne({ _id: params.id, userId: uid }); if (!result.deletedCount)
    return NextResponse.json({ error: 'એન્ટ્રી મળી નથી.' }, { status: 404 }); return NextResponse.json({ ok: true }); }
