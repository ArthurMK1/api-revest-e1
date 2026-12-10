-- AlterTable
ALTER TABLE "Roupa" ALTER COLUMN "userId" SET DEFAULT NULLIF(current_setting('app.current_user_id',true),'');
