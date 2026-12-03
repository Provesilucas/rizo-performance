import type { FinancialData, MonthlyRevenuePoint } from '@/interfaces';

const baseMonthlyRevenue = [
  {
    label: 'Fev',
    date: '2026-02-01',
    received: 780_000,
    receivedPrevYear: 640_000,
    forecast: 820_000,
    contracts: 11,
    averageTicket: 70_909,
  },
  {
    label: 'Mar',
    date: '2026-03-01',
    received: 910_000,
    receivedPrevYear: 720_000,
    forecast: 900_000,
    contracts: 13,
    averageTicket: 70_000,
  },
  {
    label: 'Abr',
    date: '2026-04-01',
    received: 1_020_000,
    receivedPrevYear: 810_000,
    forecast: 1_050_000,
    contracts: 15,
    averageTicket: 68_000,
  },
  {
    label: 'Mai',
    date: '2026-05-01',
    received: 1_140_000,
    receivedPrevYear: 950_000,
    forecast: 1_120_000,
    contracts: 16,
    averageTicket: 71_250,
  },
  {
    label: 'Jun',
    date: '2026-06-01',
    received: 1_310_000,
    receivedPrevYear: 1_060_000,
    forecast: 1_280_000,
    contracts: 19,
    averageTicket: 68_947,
  },
  {
    label: 'Jul',
    date: '2026-07-01',
    received: 1_240_000,
    receivedPrevYear: 1_120_000,
    forecast: 1_658_000,
    contracts: 18,
    averageTicket: 68_000,
  },
];

/** Deriva comissão da agência (~14%) e valor fechado bruto (~1,6x) por mês. */
const monthlyRevenue: MonthlyRevenuePoint[] = baseMonthlyRevenue.map((m) => ({
  ...m,
  agencyCommission: Math.round(m.received * 0.14),
  grossClosed: Math.round(m.received * 1.6),
}));

export const financialDataMock: FinancialData = {
  monthlyRevenue,
  revenueByInfluencer: [
    { id: 'i1', name: 'Júlia Prado', value: 420_000 },
    { id: 'i2', name: 'Lucas Franco', value: 360_000 },
    { id: 'i3', name: 'Aline Torres', value: 295_000 },
    { id: 'i4', name: 'Pedro Henrique', value: 240_000 },
    { id: 'i5', name: 'Mariana Lopes', value: 205_000 },
    { id: 'i6', name: 'Outros', value: 480_000 },
  ],
  revenueByBrand: [
    { id: 'b1', name: 'NovaTech', value: 380_000 },
    { id: 'b2', name: 'Bloom Beauty', value: 340_000 },
    { id: 'b3', name: 'FitLife', value: 285_000 },
    { id: 'b4', name: 'Urban Wear', value: 230_000 },
    { id: 'b5', name: 'CaféÔro', value: 190_000 },
    { id: 'b6', name: 'Outras', value: 575_000 },
  ],
  revenueBySector: [
    { id: 's1', name: 'Beleza', value: 620_000 },
    { id: 's2', name: 'Alimentos & Bebidas', value: 480_000 },
    { id: 's3', name: 'Varejo', value: 410_000 },
    { id: 's4', name: 'Tecnologia', value: 380_000 },
    { id: 's5', name: 'Saúde & Fitness', value: 300_000 },
    { id: 's6', name: 'Moda', value: 230_000 },
  ],
  receivableBuckets: [
    { label: 'A vencer', value: 720_000, count: 24, status: 'pending' },
    { label: '1–15 dias', value: 180_000, count: 7, status: 'overdue' },
    { label: '16–30 dias', value: 96_000, count: 4, status: 'overdue' },
    { label: '+30 dias', value: 54_000, count: 2, status: 'overdue' },
  ],
  totalReceivable: 720_000,
  totalOverdue: 330_000,
  yearRevenue: 8_400_000,
  yearRevenuePrevYear: 7_680_000,
};
