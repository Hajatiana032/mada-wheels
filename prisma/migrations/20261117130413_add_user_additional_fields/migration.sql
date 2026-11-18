/*
  Warnings:

  - Added the required column `firstname` to the `user` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `user` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "user" ADD COLUMN     "firstname" TEXT NOT NULL,
ADD COLUMN     "lastname" TEXT,
ADD COLUMN     "phone" TEXT NOT NULL,
ADD COLUMN     "role" TEXT DEFAULT 'user';
