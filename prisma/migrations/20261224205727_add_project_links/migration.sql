-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "downloadUrl" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "liveUrl" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "repositoryUrl" TEXT NOT NULL DEFAULT '';
