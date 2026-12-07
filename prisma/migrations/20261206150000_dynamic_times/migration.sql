-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lat" DOUBLE PRECISION,
ADD COLUMN     "lon" DOUBLE PRECISION,
ADD COLUMN     "locationName" TEXT,
ADD COLUMN     "prayerMethod" TEXT NOT NULL DEFAULT 'karachi',
ADD COLUMN     "asrMadhab" TEXT NOT NULL DEFAULT 'hanafi',
ADD COLUMN     "prayerAdjust" TEXT NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "Habit" ADD COLUMN     "remindAnchor" TEXT,
ADD COLUMN     "remindOffset" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "remindAnchor" TEXT,
ADD COLUMN     "remindOffset" INTEGER NOT NULL DEFAULT 0;
