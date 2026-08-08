import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@footprint/db';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
  organizationName: z.string(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export default async function (fastify: FastifyInstance) {
  fastify.post('/signup', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { email, password, name, organizationName } = signupSchema.parse(request.body);

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return reply.status(400).send({ error: 'User already exists' });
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
        },
        include: {
          organizations: true,
        }
      });

      // Also create a member record for the org
      if (user.organizations.length > 0) {
        await prisma.member.create({
          data: {
            userId: user.id,
            organizationId: user.organizations[0].id,
            role: 'ADMIN',
          }
        });
      }

      const token = fastify.jwt.sign({ id: user.id, email: user.email });
      return reply
        .setCookie('token', token, {
          domain: process.env.NODE_ENV === 'production' ? process.env.DOMAIN : 'localhost',
          path: '/',
          secure: process.env.NODE_ENV === 'production',
          httpOnly: true,
          sameSite: 'lax',
        })
        .send({ user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
      return reply.status(400).send({ error: 'Invalid data' });
    }
  });

  fastify.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { email, password } = loginSchema.parse(request.body);

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const token = fastify.jwt.sign({ id: user.id, email: user.email });
      return reply
        .setCookie('token', token, {
          domain: process.env.NODE_ENV === 'production' ? process.env.DOMAIN : 'localhost',
          path: '/',
          secure: process.env.NODE_ENV === 'production',
          httpOnly: true,
          sameSite: 'lax',
        })
        .send({ user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
      return reply.status(400).send({ error: 'Invalid data' });
    }
  });

  fastify.post('/logout', async (request: FastifyRequest, reply: FastifyReply) => {
    return reply
      .clearCookie('token')
      .send({ success: true });
  });

  fastify.get('/me', { preValidation: [(fastify as any).authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as any).user;
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, email: true, name: true, organizations: true }
    });
    return dbUser;
  });
}
