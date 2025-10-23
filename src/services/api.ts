import type {
  CheckResponse,
  VoteResponse,
  ResultsResponse,
  AdminUploadResponse,
  AdminResetResponse,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Verifica se um RG é elegível e se já votou
 */
export async function checkEligibility(rg: string): Promise<CheckResponse> {
  const response = await fetch(`${API_URL}/auth-check`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ rg }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro ao verificar elegibilidade');
  }

  return response.json();
}

/**
 * Registra um voto
 */
export async function submitVote(rg: string, brandId: 'A' | 'B'): Promise<VoteResponse> {
  const response = await fetch(`${API_URL}/vote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ rg, brandId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao registrar voto');
  }

  return data;
}

/**
 * Busca os resultados da votação
 */
export async function getResults(): Promise<ResultsResponse> {
  const response = await fetch(`${API_URL}/results`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro ao buscar resultados');
  }

  return response.json();
}

/**
 * Upload de whitelist CSV (admin)
 */
export async function uploadWhitelist(file: File, adminKey: string): Promise<AdminUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/admin-whitelist`, {
    method: 'POST',
    headers: {
      'x-admin-key': adminKey,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao fazer upload da whitelist');
  }

  return data;
}

/**
 * Reset da votação (admin)
 */
export async function resetVoting(adminKey: string, clearWhitelist: boolean = false): Promise<AdminResetResponse> {
  const response = await fetch(`${API_URL}/admin-reset`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey,
    },
    body: JSON.stringify({ clearWhitelist }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao resetar votação');
  }

  return data;
}

/**
 * Exporta votos em CSV (admin)
 */
export async function exportVotes(adminKey: string): Promise<Blob> {
  const response = await fetch(`${API_URL}/admin-export`, {
    headers: {
      'x-admin-key': adminKey,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro ao exportar votos');
  }

  return response.blob();
}

