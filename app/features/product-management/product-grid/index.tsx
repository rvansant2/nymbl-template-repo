import { useMemo, useCallback, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import { product } from "~/database/schema";
import {
  AllCommunityModule,
  ModuleRegistry,
  type ColDef,
  type GridReadyEvent,
  type IDatasource,
  type CellValueChangedEvent,
} from "ag-grid-community";
import type { APIResponse } from "./api";
import { lightTheme, darkTheme } from "~/components/grid/theme";
import { ActionIcon, Center, Menu, useMantineColorScheme } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { FaEllipsis, FaEye, FaPencil, FaTrash } from "react-icons/fa6";
import { useColorScheme } from "~/theme/ColorSchemeProvider";
import { useNavigate } from "react-router";

ModuleRegistry.registerModules([AllCommunityModule]);
type Product = typeof product.$inferSelect; // For selecting/querying products

// Cell renderer for actions menu
const ActionsCellRenderer = (params: any) => {
  const navigate = useNavigate();

  const handleView = () => {
    navigate(`/product-management/view?productId=${params.data.id}`);
  };

  const handleEdit = () => {
    navigate(`/product-management/edit?productId=${params.data.id}`);
  };

  const handleDelete = () => {
    navigate(`/product-management/delete?productId=${params.data.id}`);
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

// Column Product Defs
const columnDefs: ColDef<Product>[] = [
  { field: "id", headerName: "ID", hide: true },
  { field: "name", headerName: "Name" },
  { field: "description", headerName: "Description" },
  {
    field: "price",
    headerName: "Price",
    editable: true,
    valueFormatter: (params) =>
      params.value ? `$${parseFloat(params.value).toFixed(2)}` : "",
  },
  {
    headerName: "Actions",
    width: 20,
    pinned: "right",
    cellRenderer: ActionsCellRenderer,
    sortable: false,
    filter: false,
  },
];

export default function ProductGrid() {
  const gridRef = useRef<AgGridReact<Product>>(null);
  const { resolvedColorScheme, isLoading } = useColorScheme();
  const isDark = resolvedColorScheme === "dark";

  const onGridReady = useCallback((params: GridReadyEvent) => {
    params.api.sizeColumnsToFit();
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent<Product>) => {
      if (event.colDef.field === "price" && event.data) {
        try {
          const response = await fetch("/api/product-management/product-grid", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: event.data.id,
              price: event.newValue,
            }),
          });

          if (!response.ok) {
            throw new Error("Failed to update price");
          }

          notifications.show({
            title: "Success",
            message: "Price updated successfully",
            color: "green"
          });
        } catch (error) {
          console.error("Error updating price:", error);
          notifications.show({
            title: "Error",
            message: "Failed to update price. Please try again.",
            color: "red",
          });
          // Revert the change in the grid
          event.node.setDataValue(event.colDef.field, event.oldValue);
        }
      }
    },
    []
  );

  const getRows = useCallback(async (params: any) => {
    const { startRow, endRow, successCallback, failCallback } = params;
    try {
      const limit = endRow - startRow;
      const offset = startRow;
      const response: APIResponse = await fetch(
        `/api/product-management/product-grid?limit=${limit}&offset=${offset}`
      ).then((res) => res.json());

      successCallback(response.data, response.rowCount);
    } catch (error) {
      console.error("Error fetching products:", error);
      notifications.show({
        title: "Error",
        message: "Failed to load products. Please refresh the page.",
        color: "red",
      });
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
      <AgGridReact<Product>
        ref={gridRef}
        rowModelType="infinite"
        cacheBlockSize={50}
        datasource={datasource}
        columnDefs={columnDefs}
        onGridReady={onGridReady}
        onCellValueChanged={onCellValueChanged}
        theme={isDark ? darkTheme : lightTheme}
        //theme={darkTheme}
      />
    </div>
  );

  return grid;
}
