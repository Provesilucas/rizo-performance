'use server';

import { revalidatePath } from 'next/cache';

import { env } from '@/lib/env';

/** Resultado de uma gravação de meta (nunca lança — a UI trata o erro). */
export type GoalMutationResult = { ok: true } | { ok: false; error: string };

/**
 * Grava uma meta na API oficial (PUT). Roda só no servidor, então o
 * `RIZO_API_TOKEN` nunca chega ao browser. `month` é 1–12 (mês calendário).
 */
async function putGoal(
  path: string,
  body: Record<string, unknown>,
): Promise<GoalMutationResult> {
  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, {
      method: 'PUT',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(env.apiToken ? { Authorization: `Bearer ${env.apiToken}` } : {}),
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      let error = `Não foi possível salvar a meta (${res.status}).`;
      try {
        const json = (await res.json()) as {
          statusText?: string;
          errors?: Record<string, string[]>;
        };
        if (json.statusText) {
          error = json.statusText;
        } else {
          const first = json.errors && Object.values(json.errors)[0]?.[0];
          if (first) error = first;
        }
      } catch {
        // Resposta sem corpo JSON — mantém a mensagem padrão.
      }
      return { ok: false, error };
    }

    // Revalida as telas que exibem metas para refletir o novo valor.
    revalidatePath('/');
    revalidatePath('/comercial');
    return { ok: true };
  } catch {
    return { ok: false, error: 'Falha de conexão ao salvar a meta.' };
  }
}

/** Meta mensal de um comercial específico. */
export async function updateSalespersonGoal(
  userId: string,
  year: number,
  month: number,
  value: number,
): Promise<GoalMutationResult> {
  return putGoal(`/goals/salesperson/${userId}`, { year, month, value });
}

/** Meta mensal da agência (tenant). O consolidado é a soma dos meses. */
export async function updateTenantGoal(
  year: number,
  month: number,
  value: number,
): Promise<GoalMutationResult> {
  return putGoal('/goals/tenant', { year, month, value });
}
