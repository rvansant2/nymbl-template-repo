# Feature Grid

A feature grid folder should have an `index.tsx` with the AgGrid implementation, and it should contain any API calls and logic used by the grid for fetching data. This implementation uses Ag-Grid with infinite scrolling and server-side pagination.

## Features

- Infinite scrolling for large datasets
- Server-side pagination
- Responsive column sizing
- TypeScript support
- Inline editing with real-time updates (configurable per field)

## API Pattern

**Fetch Endpoint:** `GET /{feature-name}/api/{resource}`

**Query Parameters:**

- `limit` (optional): Records per page, default: 10
- `offset` (optional): Starting position, default: 0

**Response:**

```typescript
{
  data: T[],
  rowCount: number
}
```

**Update Endpoint:** `PATCH /{feature-name}/api/{resource}` (for inline cell updates)

**Request Body:**

```typescript
{
  id: number,
  [field]: value
}
```

**Response (Success):**

```typescript
{
  success: true,
  message: "Updated successfully"
}
```

**Response (Error):**

```typescript
{
  error: "Missing required fields" | "Update failed";
}
```

## Dependencies

- `ag-grid-react` & `ag-grid-community`
- `drizzle-orm`
- React & React Router

## Configuration

Customize columns in `index.tsx`:

```typescript
const columnDefs: ColDef<T>[] = [
  { field: "id", headerName: "ID", hide: true },
  // Add your feature-specific columns here
];
```

## Structure

A feature grid folder should contain:

- `index.tsx` - Main AgGrid implementation
- `api.ts` - API calls and data fetching logic
- `README.md` - Documentation (this file)
