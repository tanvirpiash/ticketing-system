/**
 * Seeds an empty database with an admin user, demo users, teams, lookups,
 * customers and a few tickets. Safe to re-run: it does nothing when users exist.
 *
 *   bun run db:seed
 */
import { hashPassword } from 'better-auth/crypto';
import { count } from 'drizzle-orm';
import { closeDb, db } from './index';
import * as s from './schema';

const id = () => crypto.randomUUID().replaceAll('-', '');

export async function createUser(u: {
   name: string;
   username: string;
   email: string;
   password: string;
   role?: 'admin' | 'user';
   designation?: string;
   department?: string;
   employeeId?: string;
}) {
   const userId = id();
   await db.insert(s.user).values({
      id: userId,
      name: u.name,
      email: u.email,
      emailVerified: true,
      username: u.username.toLowerCase(),
      displayUsername: u.username,
      role: u.role ?? 'user',
      designation: u.designation,
      department: u.department,
      employeeId: u.employeeId,
   });
   await db.insert(s.account).values({
      id: id(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: await hashPassword(u.password),
      updatedAt: new Date(),
   });
   return userId;
}

/** Base configuration lists (sources, entities, categories, severities, ...). */
export async function seedLookups(adminId: string) {
   const audit = { createdById: adminId, updatedById: adminId };
   const names = (list: string[]) => list.map((name) => ({ name, ...audit }));

   const sources = await db
      .insert(s.complaintSource)
      .values(names(['Phone Call', 'Email', 'Web Portal', 'Walk-in', 'Social Media']))
      .returning();
   const sourceEntities = await db
      .insert(s.sourceEntity)
      .values(names(['Customer Support', 'NOC', 'Field Operations', 'Sales']))
      .returning();
   const manageEntities = await db
      .insert(s.manageEntity)
      .values(names(['Corporate', 'Retail', 'SME']))
      .returning();
   const categories = await db
      .insert(s.incidentCategory)
      .values(names(['Connectivity', 'Billing', 'Hardware', 'Service Request']))
      .returning();
   const natures = await db
      .insert(s.incidentNature)
      .values(names(['Link Down', 'Slow Speed', 'Packet Loss', 'Intermittent']))
      .returning();
   const types = await db
      .insert(s.incidentType)
      .values(names(['Complaint', 'Incident', 'Request']))
      .returning();
   const severities = await db
      .insert(s.incidentSeverity)
      .values([
         { name: 'Critical', level: 'critical' as const, description: 'Service fully down', ...audit },
         { name: 'Moderate', level: 'moderate' as const, description: 'Service degraded', ...audit },
         { name: 'Mild', level: 'mild' as const, description: 'Minor issue', ...audit },
      ])
      .returning();
   const custCategories = await db
      .insert(s.customerCategory)
      .values(names(['Corporate', 'Home', 'SME']))
      .returning();
   await db.insert(s.approvalActivity).values(names(['Assigned', 'Forward', 'Complete', 'Close']));
   await db.insert(s.processEvent).values(names(['Ticket Created', 'Ticket Forwarded', 'Ticket Closed']));
   await db.insert(s.processInfo).values(names(['Complaint Handling', 'Service Request']));

   return {
      audit,
      sources,
      sourceEntities,
      manageEntities,
      categories,
      natures,
      types,
      severities,
      custCategories,
   };
}

export async function seed({ quiet = false } = {}) {
   const [{ n } = { n: 0 }] = await db.select({ n: count() }).from(s.user);
   if (n > 0) {
      if (!quiet) console.log('ℹ️  Database already has users — skipping seed.');
      return false;
   }

   const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'admin12345';
   const demoPassword = process.env.SEED_USER_PASSWORD ?? 'password123';

   const adminId = await createUser({
      name: 'System Admin',
      username: 'admin',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      designation: 'Administrator',
      department: 'IT',
      employeeId: 'EMP-0001',
   });
   const agentId = await createUser({
      name: 'Support Agent',
      username: 'agent',
      email: 'agent@example.com',
      password: demoPassword,
      designation: 'Support Engineer',
      department: 'Customer Support',
      employeeId: 'EMP-0002',
   });
   const nocId = await createUser({
      name: 'NOC Engineer',
      username: 'noc',
      email: 'noc@example.com',
      password: demoPassword,
      designation: 'Network Engineer',
      department: 'NOC',
      employeeId: 'EMP-0003',
   });

   const {
      audit,
      sources,
      sourceEntities,
      manageEntities,
      categories,
      natures,
      types,
      severities,
      custCategories,
   } = await seedLookups(adminId);

   const [support, noc] = await db
      .insert(s.team)
      .values([
         {
            name: 'Customer Support',
            email: 'support@example.com',
            sourceEntityId: sourceEntities[0]!.id,
            ...audit,
         },
         { name: 'NOC', email: 'noc@example.com', sourceEntityId: sourceEntities[1]!.id, ...audit },
      ])
      .returning();
   await db.insert(s.teamMember).values([
      { teamId: support!.id, userId: adminId, ...audit },
      { teamId: support!.id, userId: agentId, ...audit },
      { teamId: noc!.id, userId: nocId, ...audit },
   ]);

   const customers = await db
      .insert(s.customer)
      .values([
         {
            clientCode: 'C1001',
            branchCode: '1',
            name: 'Acme Trading Ltd.',
            headOfficeName: 'Acme Group',
            categoryId: custCategories[0]!.id,
            businessType: 'Trading',
            phone: '+8801700000001',
            email: 'it@acme.example',
            address: 'House 1, Road 2, Gulshan, Dhaka',
            addressCode: 'DHK-GUL-001',
            contactPersonName: 'Rahim Uddin',
            ...audit,
         },
         {
            clientCode: 'C1002',
            branchCode: '1',
            name: 'Green Valley School',
            categoryId: custCategories[2]!.id,
            businessType: 'Education',
            phone: '+8801700000002',
            address: 'Mirpur 10, Dhaka',
            addressCode: 'DHK-MIR-010',
            contactPersonName: 'Karim Hasan',
            ...audit,
         },
         {
            clientCode: 'C1003',
            branchCode: '2',
            name: 'Nadia Rahman',
            categoryId: custCategories[1]!.id,
            businessType: 'Residential',
            phone: '+8801700000003',
            address: 'Dhanmondi 27, Dhaka',
            ...audit,
         },
      ])
      .returning();
   await db.insert(s.customerService).values(
      customers.flatMap((c, i) => [
         {
            customerId: c.id,
            serviceName: i === 2 ? 'Home Internet 50 Mbps' : 'Dedicated Internet 100 Mbps',
            mediaName: 'Fiber',
            bts: `BTS-${10 + i}`,
            ipAddress: `103.10.${i}.10`,
            subnetMask: '255.255.255.252',
            gateway: `103.10.${i}.9`,
            ...audit,
         },
      ]),
   );

   const mk = (
      c: number,
      teamId: number,
      sev: number,
      description: string,
      by: string,
   ): typeof s.ticket.$inferInsert => ({
      customerId: customers[c]!.id,
      teamId,
      severityId: severities[sev]!.id,
      receiveSourceId: sources[0]!.id,
      sourceEntityId: sourceEntities[0]!.id,
      manageEntityId: manageEntities[0]!.id,
      categoryId: categories[0]!.id,
      natureId: natures[sev]!.id,
      typeId: types[0]!.id,
      description,
      receivedById: by,
      updatedById: by,
      incidentAt: new Date(Date.now() - 3 * 3600_000),
   });
   const tickets = await db
      .insert(s.ticket)
      .values([
         mk(0, support!.id, 0, 'Internet link is completely down since morning.', agentId),
         mk(1, support!.id, 1, 'Speed is much lower than the subscribed package.', agentId),
         mk(2, noc!.id, 2, 'Intermittent disconnections in the evening.', adminId),
      ])
      .returning({ id: s.ticket.id, description: s.ticket.description });
   await db.insert(s.ticketActivity).values(
      tickets.map((t) => ({
         ticketId: t.id,
         actorId: agentId,
         type: 'created' as const,
         title: 'Ticket created',
         body: t.description,
      })),
   );
   await db.insert(s.ticketTask).values({
      ticketId: tickets[0]!.id,
      teamId: support!.id,
      assigneeId: agentId,
      assignedById: adminId,
      description: 'Call the customer and check the ONU status',
      estimatedHours: 1,
   });
   await db.insert(s.ticketActivity).values({
      ticketId: tickets[0]!.id,
      actorId: adminId,
      type: 'task_assigned',
      title: 'Task assigned to Support Agent',
      body: 'Call the customer and check the ONU status',
   });

   if (!quiet) {
      console.log('✅ Seeded. Sign in with:');
      console.log(`   admin / ${adminPassword}   (admin)`);
      console.log(`   agent / ${demoPassword}   (Customer Support)`);
      console.log(`   noc   / ${demoPassword}   (NOC)`);
   }
   return true;
}

if (import.meta.main) {
   seed()
      .finally(closeDb)
      .then(() => process.exit(0))
      .catch((err: unknown) => {
         console.error('❌ Seed failed', err);
         process.exit(1);
      });
}
