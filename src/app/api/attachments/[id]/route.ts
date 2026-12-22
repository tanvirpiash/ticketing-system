import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/server/db';
import { ticketAttachment } from '@/server/db/schema';

/** Streams an attachment. `?download=1` forces a download instead of inline view. */
export async function GET(req: Request, ctx: RouteContext<'/api/attachments/[id]'>) {
   const session = await auth.api.getSession({ headers: req.headers });
   if (!session) return new Response('Unauthorized', { status: 401 });

   const id = Number((await ctx.params).id);
   if (!Number.isInteger(id) || id <= 0) return new Response('Bad request', { status: 400 });

   const [file] = await db.select().from(ticketAttachment).where(eq(ticketAttachment.id, id)).limit(1);
   if (!file) return new Response('Not found', { status: 404 });

   const download = new URL(req.url).searchParams.has('download');
   const safeName = encodeURIComponent(file.fileName);
   return new Response(Buffer.from(file.data), {
      headers: {
         'Content-Type': file.mimeType,
         'Content-Length': String(file.size),
         'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${safeName}`,
         'Cache-Control': 'private, max-age=3600',
         'X-Content-Type-Options': 'nosniff',
         'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      },
   });
}
