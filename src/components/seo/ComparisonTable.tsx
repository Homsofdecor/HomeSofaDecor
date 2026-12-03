import { ReactNode } from 'react';

interface ComparisonTableProps {
  caption?: string;
  headers: string[];
  rows: (string | number | ReactNode)[][];
  /** Highlight the first column with a stronger label style */
  emphasizeFirstColumn?: boolean;
}

const ComparisonTable = ({ caption, headers, rows, emphasizeFirstColumn = true }: ComparisonTableProps) => (
  <div className="my-8 overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
    <table className="w-full text-sm">
      {caption && (
        <caption className="caption-top text-left p-4 font-heading text-base font-semibold text-foreground bg-muted/40">
          {caption}
        </caption>
      )}
      <thead className="bg-primary text-primary-foreground">
        <tr>
          {headers.map((h, i) => (
            <th key={i} className="px-4 py-3 text-left font-semibold tracking-wide text-xs uppercase">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((row, ri) => (
          <tr key={ri} className="hover:bg-muted/30 transition-colors">
            {row.map((cell, ci) => (
              <td
                key={ci}
                className={`px-4 py-3 align-top ${
                  emphasizeFirstColumn && ci === 0
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default ComparisonTable;