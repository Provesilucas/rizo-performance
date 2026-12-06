'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ExternalHubMonthlyComparison } from '@/interfaces';
import {
  formatCurrency,
  formatCurrencyAxis,
  formatCurrencyCompact,
  formatPercent,
} from '@/lib/format';

type Metric = 'agencyCommission' | 'grossClosed';

const METRICS: { value: Metric; label: string; description: string }[] = [
  {
    value: 'agencyCommission',
    label: 'Comissão da agência',
    description: 'Quanto a agência ganhou de comissão em cada frente.',
  },
  {
    value: 'grossClosed',
    label: 'Faturamento bruto',
    description: 'Valor bruto fechado em cada frente.',
  },
];

const INTERNAL_COLOR = 'hsl(var(--chart-2))'; // neutro: casting interno
const EXTERNAL_COLOR = 'hsl(var(--chart-1))'; // magenta: aposta estratégica

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

/** Tooltip com interno, externo, total e participação do externo. */
function ComparisonTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
}) {
  if (!active || !payload?.length) return null;
  const internal =
    payload.find((p) => p.dataKey === 'internal')?.value ?? 0;
  const external =
    payload.find((p) => p.dataKey === 'external')?.value ?? 0;
  const total = internal + external;
  const share = total > 0 ? (external / total) * 100 : 0;

  return (
    <div className="min-w-[190px] rounded-lg border border-border/70 bg-popover p-3 shadow-elevated">
      <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: INTERNAL_COLOR }}
            />
            Casting interno
          </span>
          <span className="font-medium tabular-nums text-foreground">
            {formatCurrency(internal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: EXTERNAL_COLOR }}
            />
            Hub externo
          </span>
          <span className="font-medium tabular-nums text-foreground">
            {formatCurrency(external)}
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-4 border-t border-border/60 pt-1.5 text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatCurrency(total)}
            <span className="ml-1.5 text-xs font-normal text-primary">
              {formatPercent(share, 0)} externo
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({ label, value, hint }: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-base font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function InternalExternalComparison({
  data,
}: {
  data: ExternalHubMonthlyComparison[];
}) {
  const [metric, setMetric] = React.useState<Metric>('agencyCommission');
  const option = METRICS.find((m) => m.value === metric) ?? METRICS[0]!;

  // Achata a métrica escolhida em { label, internal, external } por mês.
  const chartData = React.useMemo(
    () =>
      data.map((m) => ({
        label: m.label,
        internal: m[metric].internal,
        external: m[metric].external,
      })),
    [data, metric],
  );

  // Totais acumulados do ano para a métrica escolhida.
  const totals = React.useMemo(() => {
    const internal = chartData.reduce((s, m) => s + m.internal, 0);
    const external = chartData.reduce((s, m) => s + m.external, 0);
    const total = internal + external;
    return {
      internal,
      external,
      total,
      share: total > 0 ? (external / total) * 100 : 0,
    };
  }, [chartData]);

  return (
    <Card>
      <CardHeader className="gap-4 border-b border-border/60 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <CardTitle>Casting interno × Hub externo</CardTitle>
          <CardDescription>{option.description}</CardDescription>
        </div>
        <Tabs
          value={metric}
          onValueChange={(v) => setMetric(v as Metric)}
          className="shrink-0"
        >
          <TabsList>
            {METRICS.map((m) => (
              <TabsTrigger key={m.value} value={m.value}>
                {m.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="pt-6">
        <div style={{ height: 280 }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                dy={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(value: number) => formatCurrencyAxis(value)}
              />
              <Tooltip
                content={<ComparisonTooltip />}
                cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
              />
              <Bar
                dataKey="internal"
                name="Casting interno"
                stackId="metric"
                fill={INTERNAL_COLOR}
                maxBarSize={38}
              />
              <Bar
                dataKey="external"
                name="Hub externo"
                stackId="metric"
                fill={EXTERNAL_COLOR}
                radius={[6, 6, 0, 0]}
                maxBarSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: INTERNAL_COLOR }}
            />
            Casting interno
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: EXTERNAL_COLOR }}
            />
            Hub externo
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border/60 pt-4 sm:grid-cols-4">
          <SummaryStat
            label="Interno (ano)"
            value={formatCurrencyCompact(totals.internal)}
          />
          <SummaryStat
            label="Externo (ano)"
            value={formatCurrencyCompact(totals.external)}
          />
          <SummaryStat
            label="Total (ano)"
            value={formatCurrencyCompact(totals.total)}
          />
          <SummaryStat
            label="Participação externa"
            value={formatPercent(totals.share, 0)}
            hint="do total do ano"
          />
        </div>
      </CardContent>
    </Card>
  );
}
