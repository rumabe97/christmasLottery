import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import styles from './Charts.module.css';

/** A chart's values as text: one row per mark, its name in the first cell. */
interface ChartTable {
  columns: readonly string[];
  rows: readonly { key: string; cells: readonly string[] }[];
}

interface ChartFigureProps {
  /** Which chart this is, for the end-to-end suites: `ring`, `tickets`, `types`, `history`. */
  chart: 'ring' | 'tickets' | 'types' | 'history';
  title: string;
  /** The words of the toggle that shows the table on screen. */
  showTable: string;
  /** Said instead of the chart while it has nothing to draw: what will appear, and when. No empty axes. */
  empty?: string | undefined;
  table: ChartTable;
  /** The drawing (its SVG hidden from assistive technology) and its legend. */
  children: ReactNode;
}

/**
 * The frame every chart shares: a heading, the drawing, and the same values as a table. The
 * table is always in the page for a screen reader; a person can also show it on screen.
 */
export function ChartFigure({ chart, title, showTable, empty, table, children }: ChartFigureProps) {
  const headingId = useId();
  const [shown, setShown] = useState(false);

  return (
    <figure className={styles.figure} aria-labelledby={headingId} data-chart={chart}>
      <div className={styles.caption}>
        <h3 id={headingId}>{title}</h3>
        {empty === undefined ? (
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={shown}
            aria-describedby={headingId}
            onClick={() => {
              setShown(!shown);
            }}
          >
            {showTable}
          </button>
        ) : null}
      </div>
      {empty === undefined ? (
        <>
          {children}
          {/* Hidden on the wrapper, not the table: a clipped table keeps its content's width and would
              widen the page. Shown, the wrapper scrolls sideways as the last resort at 200 % text. */}
          <div
            className={shown ? styles.tableScroll : 'visually-hidden'}
            role={shown ? 'region' : undefined}
            aria-labelledby={shown ? headingId : undefined}
            tabIndex={shown ? 0 : undefined}
            data-chart-table-frame={shown ? 'shown' : 'hidden'}
          >
            {/* Roles stated: a narrow figure lays the rows out as blocks, which can drop the
                implicit table roles in some browsers. */}
            <table className={styles.table} role="table" aria-labelledby={headingId} data-chart-table>
              <thead role="rowgroup">
                <tr role="row">
                  {table.columns.map(column => (
                    <th key={column} scope="col" role="columnheader">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {table.rows.map(row => (
                  <tr key={row.key} role="row">
                    {row.cells.map((cell, index) =>
                      index === 0 ? (
                        <th key={table.columns[index]} scope="row" role="rowheader">
                          {cell}
                        </th>
                      ) : (
                        <td key={table.columns[index]} role="cell" data-label={table.columns[index]}>
                          {cell}
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className={styles.empty}>{empty}</p>
      )}
    </figure>
  );
}
