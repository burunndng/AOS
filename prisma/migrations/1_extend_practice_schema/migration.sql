-- AlterTable Practice - add new fields for recommendations
ALTER TABLE "practices" ADD COLUMN "evidence" TEXT,
ADD COLUMN "affectsSystem" TEXT[],
ADD COLUMN "duration" INTEGER,
ADD COLUMN "timePerWeek" DOUBLE PRECISION,
ADD COLUMN "customizationQuestion" TEXT,
ADD COLUMN "imageUrl" TEXT,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
