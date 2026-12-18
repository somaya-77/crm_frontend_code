'use client';
// Imports
import {
  Cell,
  Updater,
  ColumnDef,
  flexRender,
  SortingState,
  useReactTable,
  getCoreRowModel,
  PaginationState,
  VisibilityState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import {
  X,
  ArrowUp,
  Columns3,
  ArrowDown,
  ArrowUpDown,
  ChevronLeft,
  MoreVertical,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RowAction, ServerTable, TableFilter, TableLabels } from '@/lib/types';

// export type { RowAction, ServerTable, TableFilter, TableLabels };
// Types
interface Props<T> {
  data: T[]; columns: ColumnDef<T, any>[]; labels: TableLabels; loading?: boolean;
  filters?: TableFilter[]; rowActions?: RowAction<T>[]; pageSizeOptions?: number[];
  onRowClick?: (row: T) => void;
  /** Hide the built-in search box (when a toolbar already provides one). */
  hideSearch?: boolean;
  /** When provided, paging/search/filters are controlled by the server (URL) instead of the browser. */
  server?: ServerTable;
}

/** Per-row dropdown; closes on outside click, aligned to the inline-end edge (RTL safe). */
function ActionsMenu<T>({ row, actions }: { row: T; actions: RowAction<T>[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div ref={ref} className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button aria-label="actions" className="rounded-lg p-2 hover:bg-slate-200/70 dark:hover:bg-slate-800" onClick={() => setOpen(!open)}><MoreVertical size={16} /></button>
      {open && (
        <ul className="absolute end-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {actions.map((a) => (
            <li key={a.label}><button className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${a.danger ? 'text-rose-500' : ''}`} onClick={() => { setOpen(false); a.onClick(row); }}>{a.icon}{a.label}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Responsive data table (table on md+, stacked cards below).
 * Client mode: search/filter/paginate in the browser. Server mode (`server` prop): the parent owns
 * page, pageSize, search and filters; this component only reports changes through `server.onChange`.
 */
export function DataTable<T>({ data, columns, labels, loading, filters = [], rowActions, pageSizeOptions = [10, 20, 50], onRowClick, hideSearch, server }: Props<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [search, setSearch] = useState(server?.search ?? '');

  // Server mode: debounce the search box (400ms) before reporting it.
  useEffect(() => {
    if (!server || search === server.search) return;
    const id = setTimeout(() => server.onChange({ search, page: 1 }), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onPaginationChange = (u: Updater<PaginationState>) => {
    if (!server) return;
    const prev = { pageIndex: server.page - 1, pageSize: server.pageSize };
    const next = typeof u === 'function' ? u(prev) : u;
    server.onChange({ page: next.pageSize !== prev.pageSize ? 1 : next.pageIndex + 1, pageSize: next.pageSize });
  };

  const table = useReactTable({
    data, columns,
    state: { sorting, columnVisibility, ...(server ? { pagination: { pageIndex: server.page - 1, pageSize: server.pageSize } } : { globalFilter, columnFilters }) },
    onSortingChange: setSorting, onGlobalFilterChange: setGlobalFilter, onColumnFiltersChange: setColumnFilters, onColumnVisibilityChange: setColumnVisibility,
    ...(server && { onPaginationChange }),
    manualPagination: !!server, manualFiltering: !!server,
    pageCount: server ? Math.max(1, Math.ceil(server.total / server.pageSize)) : undefined,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(), getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: pageSizeOptions[0] } },
  });

  const { pageIndex, pageSize } = table.getState().pagination;
  const total = server ? server.total : table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const from = total === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(total, (pageIndex + 1) * pageSize);
  const start = Math.max(0, Math.min(pageIndex - 2, pageCount - 5));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, i) => start + i);

  const filterValue = (id: string) => server ? server.filterValues[id] ?? '' : (columnFilters.find((f) => f.id === id)?.value as string) ?? '';
  const setFilter = (id: string, v: string) => server ? server.onChange({ filters: { ...server.filterValues, [id]: v }, page: 1 }) : table.getColumn(id)?.setFilterValue(v || undefined);
  const hasFilters = server ? search !== '' || Object.values(server.filterValues).some(Boolean) : globalFilter !== '' || columnFilters.length > 0;
  const reset = () => {
    if (server) { setSearch(''); server.onChange({ search: '', page: 1, filters: Object.fromEntries(filters.map((f) => [f.columnId, ''])) }); }
    else { setGlobalFilter(''); setColumnFilters([]); }
  };

  const searchValue = server ? search : globalFilter;
  const onSearch = (v: string) => (server ? setSearch(v) : setGlobalFilter(v));
  const cellText = (c: Cell<T, unknown>) => flexRender(c.column.columnDef.cell, c.getContext());
  const navBtn = 'rounded-lg p-2 hover:bg-slate-200/70 disabled:opacity-30 dark:hover:bg-slate-800';

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {/* {!hideSearch && (
          <div className="relative flex-1 md:max-w-xs">
            <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input ps-9" placeholder={labels.search} value={searchValue} onChange={(e) => onSearch(e.target.value)} />
          </div>
        )} */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* {filters.map((f) => (
            <select key={f.columnId} aria-label={f.label} className="input w-auto" value={filterValue(f.columnId)} onChange={(e) => setFilter(f.columnId, e.target.value)}>
              <option value="">{f.label}: {labels.all}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))} */}
          {hasFilters && <button className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800" onClick={reset}><X size={14} />{labels.reset}</button>}
          <details className="relative ms-auto">
            <summary className="input flex cursor-pointer list-none items-center gap-1"><Columns3 size={16} />{labels.columns}</summary>
            <div className="absolute end-0 z-20 mt-1 w-44 space-y-1 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {table.getAllLeafColumns().map((c) => (<label key={c.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={c.getIsVisible()} onChange={c.getToggleVisibilityHandler()} />{String(c.columnDef.header ?? c.id)}</label>))}
            </div>
          </details>
        </div>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  return (
                    <th key={h.id} className="whitespace-nowrap p-3 text-start font-medium text-slate-500">
                      <button className="inline-flex items-center gap-1" onClick={h.column.getToggleSortingHandler()}>
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {sorted === 'asc' ? <ArrowUp size={12} /> : sorted === 'desc' ? <ArrowDown size={12} /> : <ArrowUpDown size={12} className="opacity-40" />}
                      </button>
                    </th>
                  );
                })}
                {rowActions && <th className="w-12 p-3"><span className="sr-only">{labels.actions}</span></th>}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading && Array.from({ length: 5 }).map((_, i) => (<tr key={i}><td colSpan={columns.length + 1} className="p-2"><div className="h-8 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" /></td></tr>))}
            {!loading && table.getRowModel().rows.map((r) => (
              <tr key={r.id} onClick={() => onRowClick?.(r.original)} className={`border-t border-slate-200/60 transition hover:bg-indigo-50/50 dark:border-slate-800 dark:hover:bg-slate-800/40 ${onRowClick ? 'cursor-pointer' : ''}`}>
                {r.getVisibleCells().map((c) => <td key={c.id} className="p-3">{cellText(c)}</td>)}
                {rowActions && <td className="p-3 text-end"><ActionsMenu row={r.original} actions={rowActions} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {loading && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />)}
        {!loading && table.getRowModel().rows.map((r) => (
          <div key={r.id} onClick={() => onRowClick?.(r.original)} className="rounded-2xl border border-slate-200/70 p-3 dark:border-slate-800">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                {r.getVisibleCells().map((c) => (
                  <div key={c.id} className="flex justify-between gap-3 text-sm">
                    <span className="shrink-0 text-slate-500">{String(c.column.columnDef.header ?? c.column.id)}</span>
                    <span className="min-w-0 truncate text-end">{cellText(c)}</span>
                  </div>
                ))}
              </div>
              {rowActions && <ActionsMenu row={r.original} actions={rowActions} />}
            </div>
          </div>
        ))}
      </div>

      {!loading && total === 0 && <p className="py-10 text-center text-slate-500">{labels.empty}</p>}

      <div className="flex flex-col items-center gap-3 border-t border-slate-200/60 pt-3 text-sm dark:border-slate-800 md:flex-row md:justify-between">
        <div className="flex items-center gap-3 text-slate-500">
          <span>{labels.showing} {from}–{to} {labels.of} {total}</span>
          <select aria-label={labels.perPage} className="input w-auto py-1" value={pageSize} onChange={(e) => table.setPageSize(Number(e.target.value))}>
            {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1" dir="ltr">
          <button aria-label={labels.first} className={navBtn} disabled={!table.getCanPreviousPage()} onClick={() => table.setPageIndex(0)}><ChevronsLeft size={16} /></button>
          <button aria-label={labels.prev} className={navBtn} disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft size={16} /></button>
          {pages.map((p) => (<button key={p} onClick={() => table.setPageIndex(p)} className={`h-8 min-w-8 rounded-lg px-2 ${p === pageIndex ? 'bg-indigo-500 text-white' : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'}`}>{p + 1}</button>))}
          <button aria-label={labels.next} className={navBtn} disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight size={16} /></button>
          <button aria-label={labels.last} className={navBtn} disabled={!table.getCanNextPage()} onClick={() => table.setPageIndex(pageCount - 1)}><ChevronsRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}