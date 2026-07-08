import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const TEAMS = [
  { name: 'Сірі', color: 'Сірі', colorHex: '#9CA3AF', order: 1 },
  { name: 'Померанчеві', color: 'Померанчеві', colorHex: '#F97316', order: 2 },
  { name: 'Зелені', color: 'Зелені', colorHex: '#22C55E', order: 3 },
  { name: 'Червоні', color: 'Червоні', colorHex: '#EF4444', order: 4 },
  { name: 'Фіолетові', color: 'Фіолетові', colorHex: '#A855F7', order: 5 },
  { name: 'Білі', color: 'Білі', colorHex: '#F9FAFB', order: 6 },
  { name: 'Коричневі', color: 'Коричневі', colorHex: '#92400E', order: 7 },
  { name: 'Блакитні', color: 'Блакитні', colorHex: '#38BDF8', order: 8 },
  { name: 'Сині', color: 'Сині', colorHex: '#2563EB', order: 9 },
  { name: 'Жовті', color: 'Жовті', colorHex: '#EAB308', order: 10 },
];

const COMPETITIONS = [
  { name: 'Веселі ігри', order: 1 },
  { name: 'Майстер Клас', order: 2 },
  { name: 'Настільні Ігри', order: 3 },
  { name: 'Спортивні ігри', order: 4 },
  { name: 'Тік Ток Секція', order: 5 },
  { name: 'Підготовка до сценок', order: 6 },
];

async function main() {
  console.log('🌱 Seeding database...');

  for (const team of TEAMS) {
    await prisma.team.upsert({
      where: { name: team.name },
      update: team,
      create: team,
    });
  }

  for (const comp of COMPETITIONS) {
    await prisma.competition.upsert({
      where: { name: comp.name },
      update: comp,
      create: comp,
    });
  }

  const competitions = await prisma.competition.findMany();

  const directorPassword = await bcrypt.hash('director2025', 10);
  await prisma.user.upsert({
    where: { username: 'director' },
    update: {},
    create: {
      username: 'director',
      password: directorPassword,
      name: 'Директорський склад',
      role: 'DIRECTOR',
    },
  });

  const mentorAccounts = [
    { username: 'veseli', name: 'Веселі ігри', competition: 'Веселі ігри' },
    { username: 'master', name: 'Майстер Клас', competition: 'Майстер Клас' },
    { username: 'nastilni', name: 'Настільні Ігри', competition: 'Настільні Ігри' },
    { username: 'sport', name: 'Спортивні ігри', competition: 'Спортивні ігри' },
    { username: 'tiktok', name: 'Тік Ток Секція', competition: 'Тік Ток Секція' },
    { username: 'scenky', name: 'Підготовка до сценок', competition: 'Підготовка до сценок' },
  ];

  const mentorPassword = await bcrypt.hash('mentor2025', 10);

  for (const account of mentorAccounts) {
    const competition = competitions.find((c) => c.name === account.competition);
    await prisma.user.upsert({
      where: { username: account.username },
      update: {},
      create: {
        username: account.username,
        password: mentorPassword,
        name: account.name,
        role: 'MENTOR',
        competitionId: competition?.id,
      },
    });
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Директорський склад: director / director2025');
  console.log('Наставники: mentor2025 (veseli, master, nastilni, sport, tiktok, scenky)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
