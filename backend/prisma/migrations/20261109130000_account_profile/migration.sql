ALTER TABLE "User"
ADD COLUMN "displayName" TEXT,
ADD COLUMN "phone" TEXT,
ADD COLUMN "avatarColor" TEXT NOT NULL DEFAULT 'institutional';
