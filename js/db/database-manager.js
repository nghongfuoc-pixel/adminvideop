import { CONFIG } from "../config.js";
import { loadDatabaseBytes, saveDatabaseBytes } from "./idb-storage.js";

let sqlJsPromise = null;

function getSqlJs() {
  if (!sqlJsPromise) {
    sqlJsPromise = window.initSqlJs({ locateFile: () => CONFIG.sqlWasmPath });
  }
  return sqlJsPromise;
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load ${url}`);
  return response.text();
}

export class DatabaseManager {
  constructor({ name, schemaUrl, seedUrl }) {
    this.name = name;
    this.schemaUrl = schemaUrl;
    this.seedUrl = seedUrl;
    this.db = null;
    this.SQL = null;
    this.ready = null;
  }

  init() {
    if (!this.ready) this.ready = this._init();
    return this.ready;
  }

  async _init() {
    this.SQL = await getSqlJs();
    const existing = await loadDatabaseBytes(this.name);

    if (existing) {
      this.db = new this.SQL.Database(new Uint8Array(existing));
      return;
    }

    this.db = new this.SQL.Database();
    const schemaSql = await fetchText(this.schemaUrl);
    this.db.run(schemaSql);

    if (this.seedUrl) {
      const seedSql = await fetchText(this.seedUrl);
      this.db.run(seedSql);
    }

    await this.save();
  }

  query(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  queryOne(sql, params = []) {
    const rows = this.query(sql, params);
    return rows.length ? rows[0] : null;
  }

  execute(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    stmt.step();
    stmt.free();
    const changes = this.db.getRowsModified();
    const lastRow = this.queryOne("SELECT last_insert_rowid() AS id");
    return { changes, lastInsertRowId: lastRow ? lastRow.id : null };
  }

  async save() {
    const bytes = this.db.export();
    await saveDatabaseBytes(this.name, bytes);
  }

  exportToFile() {
    const bytes = this.db.export();
    const blob = new Blob([bytes], { type: "application/x-sqlite3" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = this.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async importFromFile(file) {
    const buffer = await file.arrayBuffer();
    this.db = new this.SQL.Database(new Uint8Array(buffer));
    await this.save();
  }
}

export const usersDb = new DatabaseManager(CONFIG.databases.users);
export const videosDb = new DatabaseManager(CONFIG.databases.videos);

export async function initDatabases() {
  await Promise.all([usersDb.init(), videosDb.init()]);
}
