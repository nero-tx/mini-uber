ALTER TABLE "drivers" ADD COLUMN "latitude" double precision;--> statement-breakpoint
ALTER TABLE "drivers" ADD COLUMN "longitude" double precision;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "pickup_lat" double precision NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "pickup_lon" double precision NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "destination_lat" double precision NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "destination_lon" double precision NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" DROP COLUMN "pickup_location";--> statement-breakpoint
ALTER TABLE "trips" DROP COLUMN "destination";