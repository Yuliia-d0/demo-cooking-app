CREATE TYPE "public"."sklad_calorie_tier" AS ENUM('light', 'balanced', 'hearty');--> statement-breakpoint
CREATE TYPE "public"."sklad_recipe_type" AS ENUM('standalone', 'main', 'side', 'salad', 'soup', 'breakfast', 'dessert');--> statement-breakpoint
CREATE TYPE "public"."sklad_difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TABLE "sklad_recipes" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"photo_path" text,
	"category_slug" text NOT NULL,
	"main_product" text NOT NULL,
	"main_product_slug" text NOT NULL,
	"cooking_method" text NOT NULL,
	"cooking_method_slug" text NOT NULL,
	"recipe_type" "sklad_recipe_type" NOT NULL,
	"difficulty" "sklad_difficulty" NOT NULL,
	"time_minutes" integer NOT NULL,
	"servings" integer DEFAULT 2 NOT NULL,
	"calories" integer,
	"protein" integer,
	"fat" integer,
	"carbs" integer,
	"calorie_tier" "sklad_calorie_tier",
	"ingredients" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sklad_recipes_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX "sklad_recipes_category_idx" ON "sklad_recipes" USING btree ("category_slug");--> statement-breakpoint
CREATE INDEX "sklad_recipes_created_idx" ON "sklad_recipes" USING btree ("created_at");