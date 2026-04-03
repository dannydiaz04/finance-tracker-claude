"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from "@tanstack/react-table";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { Transaction, CategoryHierarchy } from "@/lib/data/types";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categorizer/rules";
import { TransactionDetailModal } from "./transaction-detail-modal";

interface Props {
  initialData: Transaction[];
  total: number;
  categoryHierarchy: CategoryHierarchy[];
}

const columnHelper = createColumnHelper<Transaction>();

export function TransactionsClient({ initialData, categoryHierarchy }: Props) {
  const [data] = useState(initialData);
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);

  const columns = useMemo(
    () => [
      columnHelper.accessor("date", {
        header: "Date",
        cell: (info) => (
          <span className="font-mono text-zinc-400 text-xs">
            {formatDate(info.getValue())}
          </span>
        ),
        sortingFn: "text",
      }),
      columnHelper.accessor("merchant_clean", {
        header: "Merchant",
        cell: (info) => (
          <span className="text-zinc-200 text-sm font-medium">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("description_raw", {
        header: "Description",
        cell: (info) => (
          <span className="text-zinc-500 text-xs truncate max-w-[200px] block">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("category_l1", {
        header: "Category",
        cell: (info) => {
          const row = info.row.original;
          return (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
              style={{
                backgroundColor: `${CATEGORY_COLORS[info.getValue()] ?? "#71717a"}15`,
                color: CATEGORY_COLORS[info.getValue()] ?? "#71717a",
              }}
            >
              {info.getValue()}
              <span className="text-zinc-600">/ {row.category_l2}</span>
            </span>
          );
        },
        filterFn: (row, _, filterValue) =>
          !filterValue || row.original.category_l1 === filterValue,
      }),
      columnHelper.accessor("amount", {
        header: "Amount",
        cell: (info) => {
          const val = info.getValue();
          return (
            <span
              className={`font-mono text-sm font-medium ${
                val >= 0 ? "text-flux-green" : "text-zinc-300"
              }`}
            >
              {val >= 0 ? "+" : ""}
              {formatCurrency(val)}
            </span>
          );
        },
      }),
      columnHelper.accessor("transaction_type", {
        header: "Type",
        cell: (info) => (
          <span className="text-xs text-zinc-500 capitalize">{info.getValue()}</span>
        ),
        filterFn: (row, _, filterValue) =>
          !filterValue || row.original.transaction_type === filterValue,
      }),
      columnHelper.accessor("confidence_score", {
        header: "Confidence",
        cell: (info) => {
          const score = info.getValue();
          const color =
            score >= 0.9 ? "#00ff88" : score >= 0.7 ? "#fbbf24" : "#ff3366";
          return (
            <div className="flex items-center gap-1.5">
              <div className="w-10 h-1 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${score * 100}%`, backgroundColor: color }}
                />
              </div>
              <span className="text-[10px] text-zinc-500 font-mono">
                {(score * 100).toFixed(0)}%
              </span>
            </div>
          );
        },
      }),
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, columnFilters: [
      ...(categoryFilter ? [{ id: "category_l1", value: categoryFilter }] : []),
      ...(typeFilter ? [{ id: "transaction_type", value: typeFilter }] : []),
    ] },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
  });

  const categories = categoryHierarchy.map((c) => c.l1);
  const hasActiveFilters = categoryFilter || typeFilter;

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-xl font-semibold text-white">Transactions</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search transactions..."
              className="h-9 pl-9 pr-4 rounded-lg bg-white/5 border border-white/[0.06] text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-flux-cyan/30 w-64 transition-colors"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`h-9 px-3 rounded-lg flex items-center gap-2 text-sm transition-colors cursor-pointer ${
              showFilters || hasActiveFilters
                ? "bg-flux-cyan/10 text-flux-cyan border border-flux-cyan/20"
                : "bg-white/5 text-zinc-400 border border-white/[0.06] hover:text-zinc-200"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span className="w-4 h-4 rounded-full bg-flux-cyan text-[10px] flex items-center justify-center text-flux-bg font-bold">
                {(categoryFilter ? 1 : 0) + (typeFilter ? 1 : 0)}
              </span>
            )}
          </button>
        </div>
      </motion.div>

      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="glass rounded-xl p-4 flex items-center gap-4 flex-wrap"
        >
          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 px-3 rounded-md bg-white/5 border border-white/[0.06] text-xs text-zinc-300 focus:outline-none focus:border-flux-cyan/30"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-8 px-3 rounded-md bg-white/5 border border-white/[0.06] text-xs text-zinc-300 focus:outline-none focus:border-flux-cyan/30"
            >
              <option value="">All Types</option>
              <option value="debit">Debit</option>
              <option value="credit">Credit</option>
              <option value="transfer">Transfer</option>
              <option value="fee">Fee</option>
            </select>
          </div>
          {hasActiveFilters && (
            <button
              onClick={() => { setCategoryFilter(""); setTypeFilter(""); }}
              className="h-8 px-3 rounded-md text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-white/[0.06]">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className="text-left px-4 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider cursor-pointer hover:text-zinc-300 transition-colors select-none"
                    >
                      <div className="flex items-center gap-1.5">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === "asc" ? (
                          <ArrowUp className="w-3 h-3 text-flux-cyan" />
                        ) : header.column.getIsSorted() === "desc" ? (
                          <ArrowDown className="w-3 h-3 text-flux-cyan" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-30" />
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedTxn(row.original)}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06]">
          <p className="text-xs text-zinc-500">
            Showing {table.getRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} transactions
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-zinc-500 font-mono">
              {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {selectedTxn && (
        <TransactionDetailModal
          transaction={selectedTxn}
          onClose={() => setSelectedTxn(null)}
        />
      )}
    </div>
  );
}
