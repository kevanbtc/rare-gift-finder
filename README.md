# Rare Gift Finder

This is a **Rare Gift Intelligence System** built with [Next.js](https://nextjs.org), designed to help users find high-demand, hard-to-find items (like GPUs, Consoles, and specific Toys) in local stores (specifically Micro Center).

## Project Structure

- **`src/scrapers`**: Contains logic for scraping retailer websites (e.g., Micro Center).
- **`src/inventory`**: Contains types and logic for managing deal data.
- **`src/app`**: The Next.js App Router application.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- **Local Inventory Tracking**: Focuses on physical store availability (e.g., Micro Center Marietta/Duluth).
- **Real-time Updates**: Designed to provide up-to-the-minute stock information.
- **Trust-First Design**: Prioritizes verified stock over "maybe" deals.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Linting**: ESLint

## Scrapers

The scraper logic is located in `src/scrapers`. Currently includes a placeholder for Micro Center.

## Deployment

Deploy on Vercel or any Node.js hosting provider.
