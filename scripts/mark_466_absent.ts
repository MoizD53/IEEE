import { PrismaClient } from '@prisma/client';
import { createClient } from '@libsql/client';
import { PrismaLibSQL } from '@prisma/adapter-libsql';
import * as dotenv from 'dotenv';
dotenv.config();

async function markPaper466Absent() {
  const url = process.env.TURSO_DATABASE_URL || "";
  const authToken = process.env.TURSO_AUTH_TOKEN;
  const libsql = createClient({ url, authToken });
  const adapter = new PrismaLibSQL(libsql);
  const prisma = new PrismaClient({ adapter });

  const p = await prisma.paper.findUnique({ where: { paperId: '466' } });
  if (p) {
    await prisma.evaluation.deleteMany({ where: { paperId: p.id } });
    await prisma.paper.update({
      where: { id: p.id },
      data: { status: 'ABSENT' }
    });
    console.log('Successfully marked Paper 466 as ABSENT in Turso.');
  }
}

markPaper466Absent();
