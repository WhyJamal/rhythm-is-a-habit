# Ритм — трекер привычек (Next.js)

Next.js 16 (App Router) · Tailwind CSS v4 · Prisma 7 + SQLite · NextAuth (Credentials)

## Ishga tushirish

```bash
npm install                      # postinstall: prisma generate
npx prisma migrate dev --name init   # dev.db yaratiladi
npm run dev                      # http://localhost:3000
```

Node.js 20.19+ (yoki 22+) kerak.

`.env` fayli tayyor. Productionda `NEXTAUTH_SECRET` ni almashtiring:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Tuzilma

- `src/app/register`, `src/app/login` — ro'yxatdan o'tish va kirish
- `src/app/profile` — shaxsiy kabinet (ism, parol, statistika, chiqish)
- `src/app/page.tsx` — asosiy ekran (faqat kirgan foydalanuvchi uchun)
- `src/lib/actions.ts` — server actions (belgilar, odatlar, vazifalar, profil)
- `src/lib/auth.ts` — NextAuth sozlamalari
- `prisma/schema.prisma` — User, Habit, HabitCheck, Task

Yangi foydalanuvchiga 8 ta namunaviy odat, 4 ta vazifa va shu oy uchun namunaviy belgilar
yoziladi ("Сбросить пример" tugmasi belgilarni tozalaydi).

Barcha dizayn Tailwind klasslari bilan yozilgan; `globals.css` da faqat Tailwind importi va
theme tokenlari (ranglar, shrift, bitta animatsiya) bor.
