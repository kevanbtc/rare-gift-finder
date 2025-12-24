-- CreateTable
CREATE TABLE "Deal" (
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
    "verifiedAt" DATETIME
);

-- CreateTable
CREATE TABLE "HuntRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "query" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "zip" TEXT NOT NULL,
    "radiusMiles" REAL NOT NULL,
    "deadline" TEXT NOT NULL,
    "budget" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'pending'
);

-- CreateTable
CREATE TABLE "ProofEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "previousHash" TEXT NOT NULL,
    "hash" TEXT NOT NULL
);

-- CreateIndex
CREATE INDEX "Deal_category_idx" ON "Deal"("category");

-- CreateIndex
CREATE INDEX "Deal_tags_idx" ON "Deal"("tags");

-- CreateIndex
CREATE INDEX "Deal_tevScore_idx" ON "Deal"("tevScore");
