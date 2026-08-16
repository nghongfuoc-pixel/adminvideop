export const CONFIG = {
  sqlWasmPath: "vendor/sql.js/sql-wasm.wasm",
  databases: {
    users: {
      name: "users.db",
      schemaUrl: "database/schema-users.sql",
      seedUrl: "database/seed-users.sql",
    },
    videos: {
      name: "videos.db",
      schemaUrl: "database/schema-videos.sql",
      seedUrl: "database/seed-videos.sql",
    },
  },
  pageSize: 8,
};
