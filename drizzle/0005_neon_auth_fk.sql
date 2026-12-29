-- Espacio · Sebas Dev
-- Relaciones con los usuarios de Neon Auth y triggers de la app.

-- 1) Claves foráneas hacia neon_auth."user" (solo si Neon Auth está activado en el proyecto).
--    Al borrar un usuario se borran sus páginas, tareas y tokens.
--    NOT VALID: se exige para filas nuevas sin bloquear por datos antiguos; se valida aparte.
DO $$
BEGIN
  IF to_regclass('neon_auth."user"') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'page_userId_neon_auth_fk') THEN
      ALTER TABLE "page" ADD CONSTRAINT "page_userId_neon_auth_fk"
        FOREIGN KEY ("userId") REFERENCES neon_auth."user"("id") ON DELETE CASCADE NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'task_userId_neon_auth_fk') THEN
      ALTER TABLE "task" ADD CONSTRAINT "task_userId_neon_auth_fk"
        FOREIGN KEY ("userId") REFERENCES neon_auth."user"("id") ON DELETE CASCADE NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'api_token_userId_neon_auth_fk') THEN
      ALTER TABLE "api_token" ADD CONSTRAINT "api_token_userId_neon_auth_fk"
        FOREIGN KEY ("userId") REFERENCES neon_auth."user"("id") ON DELETE CASCADE NOT VALID;
    END IF;
  ELSE
    RAISE NOTICE 'Neon Auth no está activado: activa Auth en la consola de Neon y vuelve a migrar para crear las relaciones.';
  END IF;
END $$;
--> statement-breakpoint

-- 2) Las subpáginas pertenecen a su página padre: al borrar el padre se borran las hijas.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'page_parentId_page_fk') THEN
    UPDATE "page" p SET "parentId" = NULL
      WHERE "parentId" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "page" x WHERE x.id = p."parentId");
    ALTER TABLE "page" ADD CONSTRAINT "page_parentId_page_fk"
      FOREIGN KEY ("parentId") REFERENCES "page"("id") ON DELETE CASCADE;
  END IF;
END $$;
--> statement-breakpoint

-- 3) Función y triggers: "updatedAt" se actualiza solo en cada cambio.
CREATE OR REPLACE FUNCTION espacio_set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW."updatedAt" := now();
  RETURN NEW;
END $$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS page_set_updated_at ON "page";--> statement-breakpoint
CREATE TRIGGER page_set_updated_at BEFORE UPDATE ON "page"
  FOR EACH ROW EXECUTE FUNCTION espacio_set_updated_at();--> statement-breakpoint
DROP TRIGGER IF EXISTS task_set_updated_at ON "task";--> statement-breakpoint
CREATE TRIGGER task_set_updated_at BEFORE UPDATE ON "task"
  FOR EACH ROW EXECUTE FUNCTION espacio_set_updated_at();
