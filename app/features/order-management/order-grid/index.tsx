import { useMemo, useCallback, useRef } from "react";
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
import { ActionIcon, Center, Menu } from "@mantine/core";
import { FaEllipsis, FaEye, FaPencil, FaTrash } from "react-icons/fa6";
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
  { field: "order_number", headerName: "Order Number" },
  { field: "customer_id", headerName: "Customer ID" },
  { field: "description", headerName: "Description" },
  {
    field: "total_amount",
    headerName: "Total Amount",
    valueFormatter: (params) =>
      params.value ? `$${parseFloat(params.value).toFixed(2)}` : "",
  },
  { field: "status", headerName: "Status" },
  {
    field: "ship_date",
    headerName: "Ship Date",
    valueFormatter: (params) => formatDateOnly(params.value),
  },
  {
    field: "created_at",
    headerName: "Created At",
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

  const onGridReady = useCallback((params: GridReadyEvent) => {
    params.api.sizeColumnsToFit();
  }, []);

  const getRows = useCallback(async (params: any) => {
    const { startRow, endRow, successCallback, failCallback } = params;
    try {
      const limit = endRow - startRow;
      const offset = startRow;
      const response: APIResponse = await fetch(
        `/api/order-management/order-grid?limit=${limit}&offset=${offset}`
      ).then((res) => res.json());

      successCallback(response.data, response.rowCount);
    } catch (error) {
      console.error("Error fetching orders:", error);
      failCallback();
    }
  }, []);

  const datasource: IDatasource = useMemo(
    () => ({
      getRows,
      destroy: () => {},
    }),
    [getRows]
  );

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
  );

  return grid;
}
