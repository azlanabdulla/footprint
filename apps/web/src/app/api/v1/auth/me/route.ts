import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await requireAuth();
    
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: { organization: true }
    });
    
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, organization: user.organization } });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
