CREATE TABLE "SatisfactionSurvey" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "token" TEXT NOT NULL UNIQUE,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT NOT NULL,
  "projectName" TEXT NOT NULL,
  "rating" INTEGER CHECK ("rating" BETWEEN 1 AND 5),
  "comment" TEXT,
  "allowPublish" BOOLEAN NOT NULL DEFAULT false,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "sentAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CHECK (NOT "isPublished" OR ("allowPublish" AND "completedAt" IS NOT NULL AND "rating" IS NOT NULL AND "comment" IS NOT NULL))
);
