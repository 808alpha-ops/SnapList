import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import type { SearchCandidate } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export function useSearchCandidates() {
  return useMutation({
    mutationFn: async (query: string) => {
      const response = await api.get<SearchCandidate[]>('/api/search', {
        params: { q: query },
      });
      return response.data;
    },
  });
}
