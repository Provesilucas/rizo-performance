'use client';

import * as React from 'react';
import { GitCompareArrows } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ChartTooltip } from '@/components/charts/chart-tooltip';
import { Button } from '@/components/ui/button';
import type { MonthlyRevenuePoint } from '@/interfaces';
import { formatCurrencyAxis } from '@/lib/format';

/** Ano anterior ao dos dados (para o rótulo do comparativo). */
function previousYearLabel(data: MonthlyRevenuePoint[]): string {
  const year = data[0] ? new Date(data[0].date).getFullYear() : 0;
  return String(year - 1);
}

type RevenueVariant = 'received' | 'commission';

/**
 * Gráfico de receita mensal.
 * - `received` (padrão): barras (recebido) + linha (previsto), comparativo opcional.
 * - `commission`: barras (comissão da agência) + linha (valor fechado bruto). É a
 *   leitura de "Faturamento da agência" — o que a agência de fato ganha.
 */
export function RevenueChart({
  data,
  variant = 'received',
}: {
  data: MonthlyRevenuePoint[];
  variant?: RevenueVariant;
}) {
  const [compare, setCompare] = React.useState(false);
  const prevYear = previousYearLabel(data);
  const isCommission = variant === 'commission';

  return (
    <div className="space-y-3">
      {isCommission ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-sm bg-chart-1" />
            Comissão da agência
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2 w-4 rounded-full bg-chart-4" />
            Valor fechado (bruto)
          </span>
        </div>
      ) : (
        <div className="flex justify-end">
          <Button
            variant={compare ? 'default' : 'outline'}
            size="sm"
            className="h-8 gap-1.5"
            aria-pressed={compare}
            onClick={() => setCompare((v) => !v)}
          >
            <GitCompareArrows className="h-4 w-4" />
            Comparar {prevYear}
          </Button>
        </div>
      )}

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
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
            {isCommission ? (
              <>
                {/* Eixo esquerdo: comissão (métrica principal). Direito: fechado. */}
                <YAxis
                  yAxisId="left"
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tick={{ fontSize: 12, fill: 'hsl(var(--chart-1))' }}
                  tickFormatter={(value: number) => formatCurrencyAxis(value)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value: number) => formatCurrencyAxis(value)}
                />
              </>
            ) : (
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(value: number) => formatCurrencyAxis(value)}
              />
            )}
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
            />
            {isCommission ? (
              <>
                <Bar
                  yAxisId="left"
                  dataKey="agencyCommission"
                  name="Comissão da agência"
                  fill="hsl(var(--chart-1))"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="grossClosed"
                  name="Valor fechado"
                  stroke="hsl(var(--chart-4))"
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'hsl(var(--chart-4))', strokeWidth: 0 }}
                />
              </>
            ) : (
              <>
                <Bar
                  dataKey="received"
                  name="Recebido"
                  fill="hsl(var(--chart-1))"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  name="Previsto"
                  stroke="hsl(var(--chart-4))"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ r: 3, fill: 'hsl(var(--chart-4))', strokeWidth: 0 }}
                />
                {compare && (
                  <Line
                    type="monotone"
                    dataKey="receivedPrevYear"
                    name={`Recebido ${prevYear}`}
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    dot={false}
                  />
                )}
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
