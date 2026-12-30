import NextAuth from "next-auth";
import { after } from "next/server";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { rateLimit, resetRateLimit } from "./rate-limit";

// Valid cost-12 bcrypt hash for constant-time comparison when a username does not exist
const DUMMY_PASSWORD_HASH = "$2b$12$Rwr4J9TwcfvdwMY.Cj.cYOR1dZL8F0JNxWXZcomR4ojFP1iNK6HPy";

async function writeLoginAuditLog(data: { userId: string; action: string; metadata: string }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        entityType: "USER",
        entityId: data.userId,
        metadata: data.metadata,
      },
    });
  } catch (err) {
    console.error("[AUDIT_LOG_ERROR]", data.action, data.userId, err);
  }
}

async function scheduleLoginAuditLog(data: { userId: string; action: string; metadata: string }) {
  try {
    after(() => writeLoginAuditLog(data));
  } catch {
    await writeLoginAuditLog(data);
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const username = (credentials.username as string).trim().toLowerCase();

        // Brute-Force Protection: 5 attempts per 15 min per username (per server instance)
        // NOTE: In-memory only — not distributed. On serverless, each instance has its own counter.
        const limiter = rateLimit(`login_${username}`, 5, 15 * 60 * 1000);
        if (!limiter.success) {
          console.warn(`[RATE_LIMIT] Login blocked for username: ${username}`);
          return null;
        }

        // Always look up and compare — timing-safe (doesn't reveal username existence)
        const user = await prisma.user.findUnique({
          where: { username },
          select: {
            id: true,
            name: true,
            username: true,
            role: true,
            status: true,
            passwordHash: true
          }
        });

        const hashToCompare = user?.passwordHash ?? DUMMY_PASSWORD_HASH;
        const passwordMatch = await bcrypt.compare(credentials.password as string, hashToCompare);

        if (!user || !passwordMatch || user.status !== "ACTIVE") {
          if (user) {
            await scheduleLoginAuditLog({
              userId: user.id,
              action: "LOGIN_FAILURE",
              metadata: `Failed login attempt for: ${username}`,
            });
          }
          return null;
        }

        // Successful login — reset rate limit and schedule reliable audit log
        resetRateLimit(`login_${username}`);
        await scheduleLoginAuditLog({
          userId: user.id,
          action: "LOGIN_SUCCESS",
          metadata: `Successful login: ${username}`,
        });

        return {
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
        session.user.username = token.username as string;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 4 * 60 * 60, // 4 hours
  },
  // NOTE: NextAuth v5 beta automatically sets HttpOnly, SameSite=Lax, and Secure
  // in production based on AUTH_SECRET and NODE_ENV. The `cookies` config block
  // from v4 is not compatible with v5 beta and was causing the server config error.
});
