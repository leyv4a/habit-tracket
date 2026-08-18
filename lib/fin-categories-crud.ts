import { v4 as uuid } from "uuid";
import { db, ensureMigrated } from "./db";
import { FinCategory } from "./finance-types";

function rowToCategory(row: any): FinCategory {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    icon: row.icon,
    color: row.color,
    isDefault: !!row.is_default,
  };
}

export async function getFinCategoryById(id: string): Promise<FinCategory | null> {
  await ensureMigrated();
  const res = await db.execute({ sql: `SELECT * FROM fin_categories WHERE id=?`, args: [id] });
  return res.rows.length ? rowToCategory(res.rows[0]) : null;
}

export async function finCategoryName(id: string): Promise<string> {
  const cat = await getFinCategoryById(id);
  return cat?.name ?? "Categoría";
}

export async function createFinCategory(input: {
  name: string;
  kind: "income" | "expense";
  icon: string;
  color: string;
}): Promise<FinCategory> {
  await ensureMigrated();
  const id = uuid();
  await db.execute({
    sql: `INSERT INTO fin_categories (id, name, kind, icon, color, is_default, created_at) VALUES (?,?,?,?,?,0,?)`,
    args: [id, input.name, input.kind, input.icon, input.color, new Date().toISOString()],
  });
  const res = await db.execute({ sql: `SELECT * FROM fin_categories WHERE id=?`, args: [id] });
  return rowToCategory(res.rows[0]);
}

export async function updateFinCategory(
  id: string,
  input: { name: string; icon: string; color: string }
): Promise<void> {
  await db.execute({
    sql: `UPDATE fin_categories SET name=?, icon=?, color=? WHERE id=?`,
    args: [input.name, input.icon, input.color, id],
  });
}

export async function deleteFinCategory(id: string): Promise<void> {
  await db.execute({ sql: `DELETE FROM fin_categories WHERE id=?`, args: [id] });
}
