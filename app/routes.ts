import {
  type RouteConfig,
  index,
  route,
  layout,
} from "@react-router/dev/routes";

export default [
  // Auth routes (not wrapped in layout)
  route("auth/login", "routes/auth.login.tsx"),
  route("auth/register", "routes/auth.register.tsx"),
  route("auth/changepassword", "routes/auth.changepassword.tsx"),

  // API routes
  route("health", "routes/health.ts"),
  route("api/auth/login", "routes/api.auth.login.ts"),
  route("api/auth/refresh", "routes/api.auth.refresh.ts"),
  route("api/auth/logout", "routes/api.auth.logout.ts"),

  // Main layout wrapping home and admin routes
  layout("layouts/main-layout.tsx", [
    index("routes/home.tsx"),
    // Admin routes
    route("user-management", "features/user-management/index.tsx"),
    route("user-management/create", "features/user-management/create.tsx"),
    route("user-management/edit", "features/user-management/edit.tsx"),
    route("user-management/view", "features/user-management/view.tsx", [
      route("deactivate", "features/user-management/deactivate.tsx"),
      route("activate", "features/user-management/activate.tsx"),
      route("delete", "features/user-management/delete.tsx"),
    ]),

    // Customer management routes
    route("customer-management", "features/customer-management/index.tsx"),
    route(
      "customer-management/create",
      "features/customer-management/create.tsx"
    ),
    route("customer-management/edit", "features/customer-management/edit.tsx"),
    route("customer-management/view", "features/customer-management/view.tsx", [
      route("delete", "features/customer-management/delete.tsx"),
      route("attach-files", "features/customer-management/attach-files.tsx"),
    ]),
    route(
      "customer-management/view-files",
      "features/customer-management/view-files.tsx"
    ),
    route(
      "customer-management/api/preview-file",
      "features/customer-management/api.preview-file.ts"
    ),
    route(
      "customer-management/api/download-file",
      "features/customer-management/api.download-file.ts"
    ),
    // Order management routes
    route("order-management", "features/order-management/index.tsx"),
    route("order-management/create", "features/order-management/create.tsx"),
    route("order-management/view", "features/order-management/view.tsx"),
    route("order-management/edit", "features/order-management/edit.tsx"),
    route("order-management/delete", "features/order-management/delete.tsx"),
    route(
      "api/order-management/order-grid",
      "features/order-management/order-grid/api.ts"
    ),
    // Product management routes
    route("product-management", "features/product-management/index.tsx"),
    route("product-management/view", "features/product-management/view.tsx"),
    route("product-management/edit", "features/product-management/edit.tsx"),
    route(
      "product-management/delete",
      "features/product-management/delete.tsx"
    ),
    route(
      "api/product-management/product-grid",
      "features/product-management/product-grid/api.ts"
    ),
  ]),
] satisfies RouteConfig;
