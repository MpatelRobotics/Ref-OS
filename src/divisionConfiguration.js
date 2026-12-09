// Imported IDs stay stable so renaming never moves match or incident records.
const genericDivisionName = value => /^(?:default(?: division)?|division(?: \d+)?)$/i.test(String(value || '').trim());
// Grow a catalog without replacing imported IDs or existing customization.
export function expandDivisions(rows, total) {
  const count = Number(total);
  if (!Number.isSafeInteger(count) || count < rows.length || count < 1 || count > 1000) throw Error('Choose a whole-number total between the current division count and 1,000.');
  const result = [...rows];
  const names = new Set(rows.map(row => String(row.name || '').trim().toLowerCase()));
  let id = Math.max(0, ...rows.map(row => Number(row.id))) + 1;
  let number = rows.length + 1;
  while (result.length < count) {
    while (names.has(`division ${number}`)) number++;
    const name = `Division ${number++}`;
    names.add(name.toLowerCase());
    result.push({id:id++, name, customName:true, fieldCount:3, fieldNames:{'Field 1':'Field 1','Field 2':'Field 2','Field 3':'Field 3'}});
  }
  return result;
}
export function mergeDivisions(saved = [], discovered = []) {
  const rows = new Map(saved.map(row => [Number(row.id), row]));
  for (const source of discovered) {
    const old = rows.get(Number(source.id));
    rows.set(Number(source.id), {...old, ...source,
      ...(source.name && (!old?.name || (!old.customName && !genericDivisionName(source.name))) ? {name:source.name,customName:false} : old?.name ? {name:old.name,customName:old.customName} : {}),
      ...(old?.fieldNames ? {fieldNames: old.fieldNames, fieldCount: old.fieldCount} : {}),
    });
  }
  return [...rows.values()];
}
export function validateDivisions(rows) {
  if (!rows.length) throw Error('Keep at least one division.');
  const ids = new Set(), names = new Set();
  return rows.map(row => {
    const id = Number(row.id), name = String(row.name || '').trim();
    if (!Number.isSafeInteger(id) || id < 0 || ids.has(id)) throw Error('Each division needs a unique nonnegative ID.');
    if (!name || name.length > 500 || names.has(name.toLowerCase())) throw Error('Give each division a different name, up to 500 characters.');
    ids.add(id); names.add(name.toLowerCase());
    const fieldCount = Number(row.fieldCount ?? 3);
    if (![1,2,3].includes(fieldCount)) throw Error('Choose one, two, or three fields per division.');
    const fieldNames = {...row.fieldNames}, used = new Set();
    for (let n=1; n<=fieldCount; n++) {
      const key = `Field ${n}`, value = String(fieldNames[key] || '').trim();
      if (!value || value.length > 80 || used.has(value.toLowerCase())) throw Error(`${name}: give each active field a different name, up to 80 characters.`);
      used.add(value.toLowerCase()); fieldNames[key] = value;
    }
    return {...row, id, name, customName:true, fieldCount, fieldNames};
  });
}
// Display overrides survive schedule refreshes; stored match field identities stay unchanged.
export function divisionFieldNames(division, scheduled = []) {
  return {...(division?.fieldNames || {})};
}
