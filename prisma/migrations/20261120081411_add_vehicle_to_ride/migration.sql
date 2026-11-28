-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('CITY_CAR', 'SEDAN', 'SUV', 'MINIVAN', 'MINIBUS', 'OTHER');

-- AlterTable
ALTER TABLE "Ride" ADD COLUMN     "vehicleBrand" VARCHAR(60),
ADD COLUMN     "vehicleColor" VARCHAR(40),
ADD COLUMN     "vehicleModel" VARCHAR(60),
ADD COLUMN     "vehicleType" "VehicleType" NOT NULL DEFAULT 'SEDAN';
