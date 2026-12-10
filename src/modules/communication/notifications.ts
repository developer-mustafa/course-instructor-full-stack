import { eq,desc } from "drizzle-orm";
import { database } from "@/db";
import { notifications } from "@/db/schema";
export function notificationRows(userId:string) {
  return database().select({id:notifications.id,title:notifications.title,body:notifications.body,createdAt:notifications.createdAt}).from(notifications)
    .where(eq(notifications.userId,userId)).orderBy(desc(notifications.createdAt)).limit(100);
}
