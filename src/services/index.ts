import { getDataProvider } from '@/providers';
import type { PeriodRange } from '@/interfaces';

/**
 * Camada de serviços: a fachada que os Server Components consomem.
 *
 * Hoje delega direto ao `DataProvider`, mas é o lugar certo para
 * orquestração futura (cache, agregações cross-domínio, tratamento de
 * erro, telemetria) sem acoplar a UI ao provider.
 */

const DEFAULT_PERIOD: PeriodRange = 'this-month';

/**
 * Comerciais que não devem aparecer no painel (ex.: nomes genéricos ou
 * inativos devolvidos pela API). Comparação por substring, sem acento/caixa.
 */
const HIDDEN_SALESPEOPLE = ['bruna', 'giovanna'];

/**
 * Influenciadores a excluir das listas e distribuições do front (ex.: a
 * influenciadora da própria casa, que distorce rankings e totais).
 * Observação: os agregados de agência (faturamento, comissão, previsão) são
 * calculados no servidor e ainda incluem essas pessoas — isso é no dev.
 */
const HIDDEN_INFLUENCERS = ['yasmin castilho'];

const isHiddenInfluencer = (name: string) =>
  HIDDEN_INFLUENCERS.some((hidden) => name.toLowerCase().includes(hidden));

export const dashboardService = {
  getOverview: (period: PeriodRange = DEFAULT_PERIOD) =>
    getDataProvider().getDashboardOverview(period),
};

export const commercialService = {
  getData: async (period: PeriodRange = DEFAULT_PERIOD) => {
    const result = await getDataProvider().getCommercialData(period);
    const salespeople = result.data.salespeople.filter(
      (s) =>
        !HIDDEN_SALESPEOPLE.some((hidden) =>
          s.name.toLowerCase().includes(hidden),
        ),
    );
    return { ...result, data: { ...result.data, salespeople } };
  },
};

const normalize = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

const isOthersBucket = (name: string) =>
  ['outros', 'outras', 'others'].includes(normalize(name));

export const financialService = {
  getData: async (period: PeriodRange = DEFAULT_PERIOD) => {
    const provider = getDataProvider();
    const [result, influencers] = await Promise.all([
      provider.getFinancialData(period),
      provider.getInfluencers(period).catch(() => null),
    ]);

    const fromFinancial = result.data.revenueByInfluencer.filter(
      (item) => !isHiddenInfluencer(item.name),
    );

    // A API agrupa a cauda em "Outros". Para mostrar todos os
    // influenciadores, montamos a lista a partir de /influencers (receita
    // individual de cada um no período). Itens do financeiro que não
    // existem nessa lista (ex.: hub externo) são mantidos. Se /influencers
    // falhar, volta ao comportamento anterior.
    let revenueByInfluencer = fromFinancial;
    if (influencers && influencers.data.length) {
      const all = influencers.data
        .filter((i) => !isHiddenInfluencer(i.name) && i.revenue > 0)
        .map((i) => ({ id: i.id, name: i.name, value: i.revenue }));
      const known = new Set(all.map((i) => normalize(i.name)));
      const extras = fromFinancial.filter(
        (item) => !isOthersBucket(item.name) && !known.has(normalize(item.name)),
      );
      revenueByInfluencer = [...all, ...extras].sort(
        (a, b) => b.value - a.value,
      );
    }

    return { ...result, data: { ...result.data, revenueByInfluencer } };
  },
};

export const contractsService = {
  list: (period: PeriodRange = DEFAULT_PERIOD) =>
    getDataProvider().getContracts(period),
};

export const receivablesService = {
  list: (period: PeriodRange = DEFAULT_PERIOD) =>
    getDataProvider().getReceivables(period),
};

export const influencersService = {
  list: async (period: PeriodRange = DEFAULT_PERIOD) => {
    const result = await getDataProvider().getInfluencers(period);
    const data = result.data.filter((i) => !isHiddenInfluencer(i.name));
    return { ...result, data };
  },
};

export const brandsService = {
  list: (period: PeriodRange = DEFAULT_PERIOD) =>
    getDataProvider().getBrands(period),
};

export const productionService = {
  getData: (period: PeriodRange = DEFAULT_PERIOD) =>
    getDataProvider().getContentProduction(period),
};
