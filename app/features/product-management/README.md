# Product Management

A comprehensive CRUD feature for managing product records with a grid interface and full lifecycle operations.

**Features:**

- Display products in an AG Grid with infinite scrolling
- Inline price editing within the grid
- View detailed product information
- Edit products with full form validation
- Delete products with confirmation modal
- Status management (active/inactive)
- Responsive UI with proper form validation

**Data Model:**

- Name (required)
- Description (optional)
- Price (numeric, 2 decimal places)
- Category (optional)
- Status (active/inactive)
- Created/Updated timestamps

**Components:**

- `product-grid/` - AG Grid implementation with actions menu
- `view.tsx` - Detailed product view page
- `edit.tsx` - Product editing form
- `delete.tsx` - Product deletion confirmation modal

**Service:**

- `productService.ts` - Database operations for products (CRUD, search, statistics)
