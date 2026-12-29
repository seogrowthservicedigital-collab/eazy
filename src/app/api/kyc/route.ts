import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = readDb();
  const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
  const user = db.users.find((u) => u.id === userId);

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const tier = Number(body.tier) as 1 | 2 | 3;
  user.kycStatus = 'pending';
  if (body.country) user.country = String(body.country);

  db.kycSubmissions.unshift({
    id: `kyc-${Date.now()}`,
    userId: user.id,
    username: user.username,
    tier,
    fullName: String(body.fullName || user.username),
    country: String(body.country || user.country),
    address: body.address ? String(body.address) : undefined,
    dob: body.dob ? String(body.dob) : undefined,
    documentType: body.documentType ? String(body.documentType) : undefined,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });

  writeDb(db);
  return NextResponse.json({ user });
}
