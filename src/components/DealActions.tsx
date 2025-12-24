'use client';

import { useState } from 'react';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import { PriceAlertModal } from './PriceAlertModal';

interface DealActionsProps {
  dealId: string;
  dealUrl: string;
  currentPrice: number;
}

export function DealActions({ dealId, dealUrl, currentPrice }: DealActionsProps) {
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  return (
    <>
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <a
          href={dealUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex justify-center items-center px-4 py-3 border border-transparent text-base font-bold rounded-md text-black bg-green-500 hover:bg-green-400 transition-colors mb-3"
        >
          Buy Now <ExternalLink className="w-4 h-4 ml-2" />
        </a>
        <button 
          onClick={() => setIsAlertOpen(true)}
          className="w-full flex justify-center items-center px-4 py-3 border border-gray-600 text-base font-bold rounded-md text-white bg-gray-700 hover:bg-gray-600 transition-colors"
        >
          Set Price Alert <AlertTriangle className="w-4 h-4 ml-2" />
        </button>
      </div>

      <PriceAlertModal 
        isOpen={isAlertOpen} 
        onClose={() => setIsAlertOpen(false)} 
        dealId={dealId}
        currentPrice={currentPrice}
      />
    </>
  );
}
