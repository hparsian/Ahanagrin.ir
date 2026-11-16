/**
 * فقط برای توسعه و اجرای محلی تست‌های E2E:
 * سطل‌های محدودسازی نرخ (فرم استعلام، ورود و جست‌وجو) را پاک می‌کند تا اجرای مکرر تست‌ها
 * به محدودیت ۶ درخواست در ساعت برخورد نکند. هرگز روی سرور تولید اجرا نشود.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const removed = await prisma.rateLimit.deleteMany({});
console.log(`rate limit buckets cleared: ${removed.count}`);
await prisma.$disconnect();
