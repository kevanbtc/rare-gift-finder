'use server';

import { HuntRequest, HuntResult } from '../../inventory/types';
import { processHuntRequest } from '../../lib/hunt';

export async function submitHunt(request: HuntRequest): Promise<HuntResult[]> {
  return await processHuntRequest(request);
}
