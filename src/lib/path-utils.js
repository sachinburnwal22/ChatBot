// Minimal deep get/set with array index support like path "a.b[0].c"
export function getAtPath(obj, path) {
  if (!obj) return undefined;
  const tokens = tokenize(path);
  let cur = obj;
  for (const t of tokens) {
    if (cur == null) return undefined;
    cur = cur[t];
  }
  return cur;
}

export function setAtPath(obj, path, value) {
  const tokens = tokenize(path);
  let cur = obj;
  for (let i = 0; i < tokens.length; i++) {
    const key = tokens[i];
    const nextKey = tokens[i + 1];
    if (i === tokens.length - 1) {
      cur[key] = value;
    } else {
      if (cur[key] == null) {
        if (typeof nextKey === "number") cur[key] = [];
        else cur[key] = {};
      }
      cur = cur[key];
    }
  }
}

export function deepClone(v) {
  return JSON.parse(JSON.stringify(v));
}

function tokenize(path) {
  const parts = [];
  const regex = /([^[.\]]+)|\[(\d+)\]/g;
  let m;
  while ((m = regex.exec(path)) !== null) {
    if (m[1] !== undefined) parts.push(m[1]);
    else if (m[2] !== undefined) parts.push(Number(m[2]));
  }
  return parts;
}
