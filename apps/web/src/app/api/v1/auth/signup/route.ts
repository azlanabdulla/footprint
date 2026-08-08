import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  organizationName: z.string().min(2),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name, organizationName } = signupSchema.parse(body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        organizations: {
          create: {
            name: organizationName,
          }
        }
      }
    });

    const token = await encrypt({ id: user.id, email: user.email });
    
    const response = NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
    
    // Set cookie on response
    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
