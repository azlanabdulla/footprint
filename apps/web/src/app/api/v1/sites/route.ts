import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';

const siteSchema = z.object({
  name: z.string().min(1),
  domain: z.string().optional(),
});

export async function GET() {
  try {
    const session = await requireAuth();
    
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: { organizations: true }
    });
    
    if (!user || user.organizations.length === 0) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const sites = await prisma.site.findMany({
      where: { organizationId: user.organizations[0].id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(sites);
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: { organizations: true }
    });
    
    if (!user || user.organizations.length === 0) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const data = siteSchema.parse(body);

    const site = await prisma.site.create({
      data: {
        name: data.name,
        domain: data.domain || '',
        organizationId: user.organizations[0].id
      }
    });

    return NextResponse.json(site);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
