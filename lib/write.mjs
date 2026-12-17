// Writes a card as YAML, with dates and version in quotes.
import { Document, isScalar, visit } from 'yaml';

const ORDER = ['appcard', 'name', 'purpose', 'department', 'category', 'entity', 'owner', 'maintainer', 'deputy', 'users', 'if_it_stops', 'costs', 'status', 'created', 'last_review', 'review_every_months', 'expires', 'approval', 'compliance', 'run', 'data', 'source', 'built_with'];
const clean = (v) => (Array.isArray(v) || typeof v !== 'object' || v === null ? v : Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== '').map(([k, x]) => [k, clean(x)])));

export function toYaml(card) {
  const c = clean(card), keys = [...ORDER.filter((k) => k in c), ...Object.keys(c).filter((k) => !ORDER.includes(k))];
  const doc = new Document(Object.fromEntries(keys.map((k) => [k, c[k]])));
  visit(doc, { Scalar(key, node) { if (key !== 'key' && isScalar(node) && typeof node.value === 'string' && /^\d[\d.-]*$/.test(node.value)) node.type = 'QUOTE_DOUBLE'; }, Seq(_, node) { node.flow = true; } });
  return doc.toString({ lineWidth: 0, flowCollectionPadding: false });
}
