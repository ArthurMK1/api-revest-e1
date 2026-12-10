-- AlterTable
ALTER TABLE "Roupa" ADD COLUMN     "userId" TEXT NOT NULL DEFAULT NULLIF(current_setting('app.current_user_id',true),'');

-- AddForeignKey
ALTER TABLE "Roupa" ADD CONSTRAINT "Roupa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Ativa e força o RLS mesmo para o dono da tabela
ALTER TABLE "Roupa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Roupa" FORCE ROW LEVEL SECURITY;

-- Política única cobrindo SELECT, INSERT, UPDATE e DELETE
CREATE POLICY "rls_Roupa_all" ON "Roupa"
  FOR ALL
  USING ("userId" = NULLIF(current_setting('app.current_user_id', true), ''))
  WITH CHECK ("userId" = NULLIF(current_setting('app.current_user_id', true), ''));
