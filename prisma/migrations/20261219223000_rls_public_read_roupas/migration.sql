-- Separa a política RLS da tabela "Roupa" em leitura pública e escrita restrita ao proprietário.
DROP POLICY IF EXISTS "rls_Roupa_all" ON "Roupa";

-- Leitura pública do catálogo (vitrine do e-commerce)
CREATE POLICY "rls_Roupa_select_public" ON "Roupa"
  FOR SELECT
  USING (true);

-- Criação restrita ao usuário autenticado dono do registro
CREATE POLICY "rls_Roupa_insert_owner" ON "Roupa"
  FOR INSERT
  WITH CHECK ("userId" = NULLIF(current_setting('app.current_user_id', true), ''));

-- Atualização restrita ao usuário autenticado dono do registro
CREATE POLICY "rls_Roupa_update_owner" ON "Roupa"
  FOR UPDATE
  USING ("userId" = NULLIF(current_setting('app.current_user_id', true), ''))
  WITH CHECK ("userId" = NULLIF(current_setting('app.current_user_id', true), ''));

-- Remoção restrita ao usuário autenticado dono do registro
CREATE POLICY "rls_Roupa_delete_owner" ON "Roupa"
  FOR DELETE
  USING ("userId" = NULLIF(current_setting('app.current_user_id', true), ''));
