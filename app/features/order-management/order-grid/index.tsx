import { useMemo, useCallback, useRef, useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import { order } from "~/database/schema";
import {
  AllCommunityModule,
  ModuleRegistry,
  type ColDef,
  type GridReadyEvent,
  type IDatasource,
} from "ag-grid-community";
import type { APIResponse } from "./api";
import { lightTheme, darkTheme } from "~/components/grid/theme";
import {
  ActionIcon,
  Center,
  Menu,
  Group,
  TextInput,
  Select,
  Button,
  Box,
} from "@mantine/core";
import { FaEllipsis, FaEye, FaPencil, FaTrash } from "react-icons/fa6";
import { FaSearch } from "react-icons/fa";
import { useColorScheme } from "~/theme/ColorSchemeProvider";
import { useNavigate } from "react-router";
import { formatDateOnly } from "~/utils/date-formatting";

ModuleRegistry.registerModules([AllCommunityModule]);
type Order = typeof order.$inferSelect;

// Cell renderer for actions menu
const ActionsCellRenderer = (params: any) => {
  const navigate = useNavigate();

  const handleView = () => {
    navigate(`/order-management/view?orderId=${params.data.id}`);
  };

  const handleEdit = () => {
    navigate(`/order-management/edit?orderId=${params.data.id}`);
  };

  const handleDelete = () => {
    navigate(`/order-management/delete?orderId=${params.data.id}`);
  };

  return (
    <Center>
      <Menu position="left-start" shadow="md" width={120}>
        <Menu.Target>
          <ActionIcon size="xs" variant="subtle" color="gray">
            <FaEllipsis size={12} />
          </ActionIcon>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Item leftSection={<FaEye size={14} />} onClick={handleView}>
            View
          </Menu.Item>
          <Menu.Item leftSection={<FaPencil size={14} />} onClick={handleEdit}>
            Edit
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item
            leftSection={<FaTrash size={14} />}
            color="red"
            onClick={handleDelete}
          >
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Center>
  );
};

// Column Order Defs
const columnDefs: ColDef<Order>[] = [
  { field: "id", headerName: "ID", hide: true },
  { field: "order_number", headerName: "Order Number", sortable: true },
  { field: "customer_id", headerName: "Customer ID", sortable: true },
  { field: "description", headerName: "Description", sortable: true },
  {
    field: "total_amount",
    headerName: "Total Amount",
    sortable: true,
    valueFormatter: (params) =>
      params.value ? `$${parseFloat(params.value).toFixed(2)}` : "",
  },
  { field: "status", headerName: "Status" },
  {
    field: "ship_date",
    headerName: "Ship Date",
    sortable: true,
    valueFormatter: (params) => formatDateOnly(params.value),
  },
  {
    field: "created_at",
    headerName: "Created At",
    sortable: true,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString() : "",
  },
  {
    headerName: "Actions",
    pinned: "right",
    cellRenderer: ActionsCellRenderer,
    sortable: false,
    filter: false,
  },
];

export default function OrderGrid() {
  const gridRef = useRef<AgGridReact<Order>>(null);
  const { resolvedColorScheme, isLoading } = useColorScheme();
  const isDark = resolvedColorScheme === "dark";

  // New filter state
  const [q, setQ] = useState<string>("");
  const [debouncedQ, setDebouncedQ] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState<string | null>(null);
  const [dateTo, setDateTo] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const onGridReady = useCallback((params: GridReadyEvent) => {
    // Only adjust column sizes here; datasource is applied by the effect below
    params.api.sizeColumnsToFit();
  }, []);

  // When filters change, purge infinite cache to force reload with new filters
  useEffect(() => {
    const api = gridRef.current?.api;
    if (api && api.purgeInfiniteCache) {
      api.purgeInfiniteCache();
    } else if (api && api.refreshInfiniteCache) {
      api.refreshInfiniteCache();
    }
  }, [debouncedQ, statusFilter, dateFrom, dateTo]);

  const getRows = useCallback(
    async (params: any) => {
      const { startRow, endRow, successCallback, failCallback } = params;
      try {
        const limit = Math.max(1, endRow - startRow);
        const offset = Math.max(0, startRow);
        const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const query = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
        });
        if (debouncedQ) query.set("q", debouncedQ);
        if (statusFilter) query.set("status", statusFilter);
        if (dateFrom && isoDateRegex.test(dateFrom)) query.set("date_from", dateFrom);
        if (dateTo && isoDateRegex.test(dateTo)) query.set("date_to", dateTo);

        const sortModel = params.sortModel;
        if (Array.isArray(sortModel) && sortModel.length > 0) {
          const s = sortModel[0];
          if (s.colId) query.set("sort_field", s.colId);
          if (s.sort) query.set("sort_dir", s.sort);
        }

        const response: APIResponse = await fetch(
          `/api/order-management/order-grid?${query.toString()}`
        ).then((res) => res.json());

        successCallback(response.data, response.rowCount);
      } catch (error) {
        console.error("Error fetching orders:", error);
        failCallback();
      }
    },
    [debouncedQ, statusFilter, dateFrom, dateTo]
  );

  // Recreate datasource when getRows changes (filters changed)
  const datasource: IDatasource = useMemo(
    () => ({
      getRows,
      destroy: () => {},
    }),
    [getRows]
  );

  // When filters change, tell AG Grid to use the new datasource (reload)
  useEffect(() => {
    const api = gridRef.current?.api;
    if (api) {
      // For Infinite Row Model, refresh the infinite cache to reload data when filters change
      api.refreshInfiniteCache();
    }
  }, [datasource]);

  // Show loading state while color scheme is being determined
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "500px",
          height: "500px",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading...
      </div>
    );
  }

  const grid = (
    <div>
      {/* Toolbar: search + filters */}
      <Box mb="sm">
        <Group gap="sm" align="center">
          <TextInput
            leftSection={<FaSearch size={14} />}
            placeholder="Search orders (number, description, customer...)"
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
            style={{ minWidth: 320 }}
            size="sm"
          />
          <Select
            placeholder="All statuses"
            data={[
              { value: "", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "processing", label: "Processing" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
            ]}
            value={statusFilter ?? ""}
            onChange={(v) => setStatusFilter(v || null)}
            size="sm"
            style={{ width: 160 }}
          />
          <TextInput
            placeholder="From Ship Date (YYYY-MM-DD)"
            value={dateFrom ?? ""}
            onChange={(e) => setDateFrom(e.currentTarget.value || null)}
            size="sm"
            style={{ width: 180 }}
          />
          <TextInput
            placeholder="To Ship Date (YYYY-MM-DD)"
            value={dateTo ?? ""}
            onChange={(e) => setDateTo(e.currentTarget.value || null)}
            size="sm"
            style={{ width: 180 }}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setQ("");
              setDebouncedQ("");
              setStatusFilter(null);
              setDateFrom(null);
              setDateTo(null);
            }}
          >
            Reset
          </Button>
        </Group>
      </Box>

      <div style={{ minHeight: "500px", height: "500px", width: "100%" }}>
        <AgGridReact<Order>
          ref={gridRef}
          rowModelType="infinite"
          cacheBlockSize={50}
          datasource={datasource}
          columnDefs={columnDefs}
          onGridReady={onGridReady}
          theme={isDark ? darkTheme : lightTheme}
        />
      </div>
    </div>
  );

  return grid;
}
