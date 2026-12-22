import { TRPCError } from '@trpc/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { env } from '@/env';
import { ticket, ticketActivity, ticketAttachment, user } from '@/server/db/schema';
import { notFound } from '../lib/audit';
import { createTRPCRouter, idInput, protectedProcedure } from '../trpc';

export const ALLOWED_MIME =
   /^(image\/.+|application\/pdf|text\/plain|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;

/** multipart/form-data: `ticketId`, `file`, optional `notes`. */
const uploadInput = z.instanceof(FormData).transform((fd, c) => {
   const parsed = z
      .object({
         ticketId: z.coerce.number().int().positive(),
         notes: z.string().trim().max(1000).optional(),
         file: z
            .instanceof(File, { message: 'Choose a file' })
            .refine((f) => f.size > 0, 'The file is empty')
            .refine(
               (f) => f.size <= env.MAX_UPLOAD_BYTES,
               `Max file size is ${Math.round(env.MAX_UPLOAD_BYTES / 1048576)} MB`,
            )
            .refine((f) => ALLOWED_MIME.test(f.type), 'Only images, PDF, DOC/DOCX and TXT files are allowed'),
      })
      .safeParse({
         ticketId: fd.get('ticketId'),
         notes: fd.get('notes') ?? undefined,
         file: fd.get('file'),
      });
   if (!parsed.success) {
      for (const issue of parsed.error.issues) c.addIssue({ ...issue, code: 'custom' });
      return z.NEVER;
   }
   return parsed.data;
});

export const attachmentRouter = createTRPCRouter({
   listByTicket: protectedProcedure
      .input(z.object({ ticketId: z.number().int().positive() }))
      .query(({ ctx, input }) =>
         ctx.db
            .select({
               id: ticketAttachment.id,
               fileName: ticketAttachment.fileName,
               mimeType: ticketAttachment.mimeType,
               size: ticketAttachment.size,
               notes: ticketAttachment.notes,
               createdAt: ticketAttachment.createdAt,
               uploadedById: ticketAttachment.uploadedById,
               uploadedByName: user.name,
            })
            .from(ticketAttachment)
            .leftJoin(user, eq(user.id, ticketAttachment.uploadedById))
            .where(eq(ticketAttachment.ticketId, input.ticketId))
            .orderBy(desc(ticketAttachment.createdAt)),
      ),

   /** Upload a file. Download it via GET /api/attachments/{id}. */
   upload: protectedProcedure.input(uploadInput).mutation(async ({ ctx, input }) => {
      const [t] = await ctx.db.select({ id: ticket.id }).from(ticket).where(eq(ticket.id, input.ticketId));
      if (!t) notFound('Ticket');
      const data = new Uint8Array(await input.file.arrayBuffer());
      return ctx.db.transaction(async (tx) => {
         const [row] = await tx
            .insert(ticketAttachment)
            .values({
               ticketId: input.ticketId,
               fileName: input.file.name,
               mimeType: input.file.type,
               size: input.file.size,
               data,
               notes: input.notes || null,
               uploadedById: ctx.user.id,
            })
            .returning({ id: ticketAttachment.id, fileName: ticketAttachment.fileName });
         await tx.insert(ticketActivity).values({
            ticketId: input.ticketId,
            actorId: ctx.user.id,
            type: 'file_uploaded',
            title: `Uploaded ${input.file.name}`,
            body: input.notes || null,
         });
         return row!;
      });
   }),

   delete: protectedProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [a] = await ctx.db
         .select({
            id: ticketAttachment.id,
            ticketId: ticketAttachment.ticketId,
            fileName: ticketAttachment.fileName,
            uploadedById: ticketAttachment.uploadedById,
         })
         .from(ticketAttachment)
         .where(eq(ticketAttachment.id, input.id));
      if (!a) notFound('Attachment');
      if (a.uploadedById !== ctx.user.id && ctx.user.role !== 'admin') {
         throw new TRPCError({ code: 'FORBIDDEN', message: 'Only the uploader can delete this file.' });
      }
      await ctx.db.transaction(async (tx) => {
         await tx.delete(ticketAttachment).where(eq(ticketAttachment.id, a.id));
         await tx.insert(ticketActivity).values({
            ticketId: a.ticketId,
            actorId: ctx.user.id,
            type: 'file_deleted',
            title: `Deleted ${a.fileName}`,
         });
      });
      return { id: a.id };
   }),
});
