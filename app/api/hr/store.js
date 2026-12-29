import { initial, calendar, uid, normalizeIdentifiers } from "../../model.mjs";
import { assert } from "../../operations.mjs";
export async function store(db, key, user, day, demo) {
  const sql = (q, ...args) => db.prepare(q).bind(...args);
  const read = () =>
    db.batch([
      sql("SELECT * FROM workspaces WHERE key=?", key),
      sql(
        "SELECT body FROM workspace_parts WHERE workspace=? ORDER BY sequence",
        key,
      ),
    ]);
  let [head, parts] = await read();
  if (!head.results.length && demo) {
    await sql(
      "INSERT OR IGNORE INTO workspaces VALUES (?,?,1,?)",
      key,
      user.userId,
      JSON.stringify(initial(day, true)),
    ).run();
    [head, parts] = await read();
  }
  const row = head.results[0];
  if (!row) return null;
  const s = JSON.parse(
    parts.results.length ? parts.results.map((x) => x.body).join("") : row.body,
  );
  normalizeIdentifiers(s);
  if (!demo) s.day = calendar(new Date(), s.zone);
  const commit = async () => {
    const json = JSON.stringify(s),
      token = uid(),
      chunks = [];
    for (let i = 0; i < json.length; ) {
      let end = Math.min(i + 320000, json.length);
      if (/[\uD800-\uDBFF]/.test(json[end - 1])) end--;
      chunks.push(json.slice(i, end));
      i = end;
    }
    const guard = " EXISTS(SELECT 1 FROM workspaces WHERE key=? AND body=?)";
    const results = await db.batch([
      sql(
        "UPDATE workspaces SET body=?, revision=revision+1 WHERE key=? AND revision=?",
        token,
        key,
        row.revision,
      ),
      sql(
        "DELETE FROM workspace_parts WHERE workspace=? AND" + guard,
        key,
        key,
        token,
      ),
      ...chunks.map((part, i) =>
        sql(
          "INSERT INTO workspace_parts (key,workspace,sequence,body) SELECT ?,?,?,? WHERE" +
            guard,
          key + ":" + i,
          key,
          i,
          part,
          key,
          token,
        ),
      ),
      sql(
        "UPDATE organizations SET name=? WHERE id=? AND" + guard,
        s.org,
        key,
        key,
        token,
      ),
    ]);
    assert(
      results[0].meta.changes === 1,
      "Another session saved changes. Refresh and try again.",
    );
    row.revision++;
  };
  return { row, s, commit };
}
