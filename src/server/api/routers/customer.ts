import { and, asc, desc, eq, ilike, or } from 'drizzle-orm';
import { z } from 'zod';
import { customer, customerCategory, customerService } from '@/server/db/schema';
import { notFound, rethrowDbError } from '../lib/audit';
import {
   adminProcedure,
   createTRPCRouter,
   idInput,
   optionalId,
   optionalText,
   protectedProcedure,
} from '../trpc';

const customerFields = z.object({
   clientCode: z.string().trim().min(1, 'Client code is required'),
   branchCode: z.string().trim().min(1, 'Branch code is required'),
   name: z.string().trim().min(1, 'Name is required'),
   headOfficeName: optionalText,
   categoryId: optionalId,
   businessType: optionalText,
   branchGroup: optionalText,
   phone: optionalText,
   email: optionalText,
   address: optionalText,
   addressCode: optionalText,
   p2pAddress: optionalText,
   contactPersonName: optionalText,
   notes: optionalText,
   isActive: z.boolean().optional(),
});

const serviceFields = z.object({
   customerId: z.coerce.number().int().positive(),
   serviceName: z.string().trim().min(1, 'Service name is required'),
   mediaName: optionalText,
   bts: optionalText,
   ipAddress: optionalText,
   subnetMask: optionalText,
   gateway: optionalText,
   notes: optionalText,
});

const customerSelect = {
   id: customer.id,
   clientCode: customer.clientCode,
   branchCode: customer.branchCode,
   name: customer.name,
   headOfficeName: customer.headOfficeName,
   categoryId: customer.categoryId,
   categoryName: customerCategory.name,
   businessType: customer.businessType,
   branchGroup: customer.branchGroup,
   phone: customer.phone,
   email: customer.email,
   address: customer.address,
   addressCode: customer.addressCode,
   p2pAddress: customer.p2pAddress,
   contactPersonName: customer.contactPersonName,
   notes: customer.notes,
   isActive: customer.isActive,
   createdAt: customer.createdAt,
};

export const customerRouter = createTRPCRouter({
   /** Autocomplete: matches client code, branch code, name, phone. */
   search: protectedProcedure
      .input(z.object({ q: z.string().trim().max(100), limit: z.number().int().min(1).max(50).default(15) }))
      .query(({ ctx, input }) => {
         const pattern = `%${input.q.replace(/[%_\\]/g, '\\$&')}%`;
         return ctx.db
            .select({
               id: customer.id,
               clientCode: customer.clientCode,
               branchCode: customer.branchCode,
               name: customer.name,
               phone: customer.phone,
               address: customer.address,
            })
            .from(customer)
            .where(
               and(
                  eq(customer.isActive, true),
                  input.q
                     ? or(
                          ilike(customer.clientCode, pattern),
                          ilike(customer.branchCode, pattern),
                          ilike(customer.name, pattern),
                          ilike(customer.phone, pattern),
                       )
                     : undefined,
               ),
            )
            .orderBy(asc(customer.name))
            .limit(input.limit);
      }),

   list: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select(customerSelect)
         .from(customer)
         .leftJoin(customerCategory, eq(customerCategory.id, customer.categoryId))
         .orderBy(desc(customer.id)),
   ),

   /** Customer by client + branch code (route param `/tickets/{clientCode}:{branchCode}`), with services. */
   byCode: protectedProcedure
      .input(z.object({ clientCode: z.string().min(1), branchCode: z.string().min(1) }))
      .query(async ({ ctx, input }) => {
         const [row] = await ctx.db
            .select(customerSelect)
            .from(customer)
            .leftJoin(customerCategory, eq(customerCategory.id, customer.categoryId))
            .where(and(eq(customer.clientCode, input.clientCode), eq(customer.branchCode, input.branchCode)))
            .limit(1);
         if (!row) return notFound('Customer');
         const services = await ctx.db
            .select()
            .from(customerService)
            .where(eq(customerService.customerId, row.id))
            .orderBy(asc(customerService.id));
         return { ...row, services };
      }),

   create: adminProcedure.input(customerFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(customer)
         .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
         .returning()
         .catch((e: unknown) => rethrowDbError(e, 'customer'));
      return row;
   }),

   update: adminProcedure
      .input(idInput.extend(customerFields.partial().shape))
      .mutation(async ({ ctx, input: { id, ...values } }) => {
         const [row] = await ctx.db
            .update(customer)
            .set({ ...values, updatedById: ctx.user.id })
            .where(eq(customer.id, id))
            .returning()
            .catch((e: unknown) => rethrowDbError(e, 'customer'));
         return row ?? notFound('Customer');
      }),

   delete: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(customer)
         .where(eq(customer.id, input.id))
         .returning({ id: customer.id })
         .catch((e: unknown) => rethrowDbError(e, 'customer'));
      return row ?? notFound('Customer');
   }),

   addService: adminProcedure.input(serviceFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(customerService)
         .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
         .returning();
      return row;
   }),

   removeService: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(customerService)
         .where(eq(customerService.id, input.id))
         .returning({ id: customerService.id });
      return row ?? notFound('Service');
   }),
});
