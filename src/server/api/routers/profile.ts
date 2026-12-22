import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { academicQualification } from '@/server/db/schema';
import { notFound } from '../lib/audit';
import { createTRPCRouter, idInput, optionalText, protectedProcedure } from '../trpc';

const qualificationFields = z.object({
   degree: z.string().trim().min(1, 'Degree is required'),
   institution: z.string().trim().min(1, 'Institution is required'),
   boardOrUniversity: optionalText,
   majorIn: optionalText,
   grade: optionalText,
   cgpa: z.coerce.number().min(0).max(10).nullish(),
   passingYear: optionalText,
   courseDurationYears: z.coerce.number().int().min(0).max(10).nullish(),
   achievement: optionalText,
});

export const profileRouter = createTRPCRouter({
   qualifications: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select()
         .from(academicQualification)
         .where(eq(academicQualification.userId, ctx.user.id))
         .orderBy(asc(academicQualification.id)),
   ),

   addQualification: protectedProcedure.input(qualificationFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(academicQualification)
         .values({ ...input, userId: ctx.user.id })
         .returning();
      return row;
   }),

   updateQualification: protectedProcedure
      .input(idInput.extend(qualificationFields.partial().shape))
      .mutation(async ({ ctx, input: { id, ...values } }) => {
         const [row] = await ctx.db
            .update(academicQualification)
            .set(values)
            .where(and(eq(academicQualification.id, id), eq(academicQualification.userId, ctx.user.id)))
            .returning();
         return row ?? notFound('Qualification');
      }),

   deleteQualification: protectedProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(academicQualification)
         .where(and(eq(academicQualification.id, input.id), eq(academicQualification.userId, ctx.user.id)))
         .returning({ id: academicQualification.id });
      return row ?? notFound('Qualification');
   }),
});
