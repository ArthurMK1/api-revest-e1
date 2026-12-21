-- CreateTable
CREATE TABLE "Calcado" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "cover" TEXT NOT NULL DEFAULT 'https://placehold.co/300x450?text=No+Cover',
    "userId" TEXT NOT NULL DEFAULT NULLIF(current_setting('app.current_user_id', true), ''),

    CONSTRAINT "Calcado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bolsa" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "cover" TEXT NOT NULL DEFAULT 'https://placehold.co/300x450?text=No+Cover',
    "userId" TEXT NOT NULL DEFAULT NULLIF(current_setting('app.current_user_id', true), ''),

    CONSTRAINT "Bolsa_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Calcado" ADD CONSTRAINT "Calcado_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bolsa" ADD CONSTRAINT "Bolsa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
