import { compareItems, type RankingInfo, rankItem } from '@tanstack/match-sorter-utils';
import { type FilterMeta, type Row, type RowData, sortingFns } from '@tanstack/react-table';

declare module '@tanstack/react-table' {
   /**
    * Registers the `'fuzzy'` filter by name (`filterFn: 'fuzzy'`, `globalFilterFn: 'fuzzy'`).
    * Because of this, every `useReactTable` call must pass `filterFns: { fuzzy: fuzzyFilter }`.
    */
   interface FilterFns {
      fuzzy: typeof fuzzyFilter;
   }

   interface FilterMeta {
      itemRank?: RankingInfo;
   }

   interface ColumnMeta<TData extends RowData, TValue> {
      /** Human-readable column name (column visibility menu etc.). Falls back to `column.id`. */
      label?: string;
      /** Render the header as a sort toggle button with a sort icon. */
      isFilterable?: boolean;
      /** Stick the column to the right edge (e.g. the actions column). */
      isSticky?: boolean;
   }
}

/** Fuzzy filter (match-sorter ranking). Stores the rank in the row's filter meta for `fuzzySort`. */
export function fuzzyFilter<TData extends RowData>(
   row: Row<TData>,
   columnId: string,
   value: unknown,
   addMeta: (meta: FilterMeta) => void,
): boolean {
   const itemRank = rankItem(row.getValue(columnId), String(value ?? ''));
   addMeta({ itemRank });
   return itemRank.passed;
}

/** Sort by fuzzy rank first (when a fuzzy filter is active), then alphanumerically. */
export function fuzzySort<TData extends RowData>(
   rowA: Row<TData>,
   rowB: Row<TData>,
   columnId: string,
): number {
   const rankA = rowA.columnFiltersMeta[columnId]?.itemRank;
   const rankB = rowB.columnFiltersMeta[columnId]?.itemRank;
   const dir = rankA && rankB ? compareItems(rankA, rankB) : 0;
   return dir === 0 ? sortingFns.alphanumeric(rowA, rowB, columnId) : dir;
}
