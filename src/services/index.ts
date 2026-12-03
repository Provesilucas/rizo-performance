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

export const financialService = {
  getData: async (period: PeriodRange = DEFAULT_PERIOD) => {
    const result = await getDataProvider().getFinancialData(period);
    const revenueByInfluencer = result.data.revenueByInfluencer.filter(
      (item) => !isHiddenInfluencer(item.name),
    );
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
