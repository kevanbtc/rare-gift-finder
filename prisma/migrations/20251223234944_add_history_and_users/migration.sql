-- CreateTable
CREATE TABLE "PriceHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "dealId" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PriceHistory_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "Deal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "subscription" TEXT NOT NULL DEFAULT 'FREE',
    "whopUserId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "threshold" REAL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "Alert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AgentLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "agent" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "dealId" TEXT,
    "details" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Wallet" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "owner" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "balanceNative" REAL NOT NULL DEFAULT 0,
    "balanceStable" REAL NOT NULL DEFAULT 0,
    "balanceFiat" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "VaultItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "dealId" TEXT NOT NULL,
    "mintHash" TEXT NOT NULL,
    "tevValue" REAL NOT NULL,
    "fractionalizedAmount" REAL NOT NULL,
    "mintedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VaultItem_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "Deal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "walletId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "currency" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Transaction_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Deal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "originalPrice" REAL NOT NULL,
    "store" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "url" TEXT NOT NULL,
    "foundAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastVerified" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verificationStatus" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "confidenceScore" INTEGER NOT NULL,
    "tags" TEXT NOT NULL,
    "networkSource" TEXT,
    "tevScore" INTEGER,
    "trustScore" REAL,
    "availabilityScore" REAL,
    "fakeSaleScore" REAL,
    "monetizationValue" REAL,
    "verifiedAt" DATETIME,
    "lockedBy" TEXT,
    "lockedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "deliveryMethod" TEXT,
    "deliveryCost" REAL,
    "distanceMiles" REAL,
    "couponCode" TEXT,
    "discountAmount" REAL,
    "finalCost" REAL,
    "productId" TEXT,
    "imageUrl" TEXT,
    "description" TEXT
);
INSERT INTO "new_Deal" ("availabilityScore", "category", "confidenceScore", "fakeSaleScore", "foundAt", "id", "inStock", "lastVerified", "location", "monetizationValue", "networkSource", "originalPrice", "price", "store", "tags", "tevScore", "title", "trustScore", "url", "verificationStatus", "verifiedAt") SELECT "availabilityScore", "category", "confidenceScore", "fakeSaleScore", "foundAt", "id", "inStock", "lastVerified", "location", "monetizationValue", "networkSource", "originalPrice", "price", "store", "tags", "tevScore", "title", "trustScore", "url", "verificationStatus", "verifiedAt" FROM "Deal";
DROP TABLE "Deal";
ALTER TABLE "new_Deal" RENAME TO "Deal";
CREATE INDEX "Deal_category_idx" ON "Deal"("category");
CREATE INDEX "Deal_tags_idx" ON "Deal"("tags");
CREATE INDEX "Deal_tevScore_idx" ON "Deal"("tevScore");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "PriceHistory_dealId_idx" ON "PriceHistory"("dealId");

-- CreateIndex
CREATE INDEX "PriceHistory_timestamp_idx" ON "PriceHistory"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "AgentLog_timestamp_idx" ON "AgentLog"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_address_key" ON "Wallet"("address");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_domain_key" ON "Wallet"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "VaultItem_dealId_key" ON "VaultItem"("dealId");
