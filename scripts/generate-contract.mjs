import fs from 'node:fs';
import YAML from 'yaml';

const spec = YAML.parse(fs.readFileSync(new URL('../contracts/openapi.yml', import.meta.url), 'utf8'));
const boilerplate = 'فیلدهایی که هندلر Go';

function simpleProp(prop = {}) {
  const out = { type: prop.type || (prop.$ref ? 'string' : 'string') };
  if (prop.format) out.format = prop.format;
  if (prop.enum) out.enum = prop.enum;
  if (prop.items) out.itemsType = prop.items.type || 'string';
  if (prop.description && !prop.description.startsWith(boilerplate)) out.description = prop.description;
  if (prop.type === 'object' && prop.additionalProperties && typeof prop.additionalProperties === 'object' && prop.additionalProperties.properties) {
    out.valueProps = Object.fromEntries(Object.entries(prop.additionalProperties.properties).map(([k, v]) => [k, simpleProp(v)]));
  }
  return out;
}

function bodyInfo(rb) {
  if (!rb) return null;
  const content = rb.content || {};
  const mediaTypes = Object.keys(content);
  const info = { required: Boolean(rb.required), mediaTypes, json: null, multipart: null };
  for (const [mt, type] of mediaTypes.length ? mediaTypes.map((m) => [m, content[m]]) : []) {
    const schema = type.schema || {};
    const props = Object.fromEntries(Object.entries(schema.properties || {}).map(([k, v]) => [k, simpleProp(v)]));
    const normalized = {
      type: schema.type || 'object',
      properties: props,
      required: schema.required || [],
      open: schema.additionalProperties === true && Object.keys(props).length === 0,
      description: typeof schema.description === 'string' && !schema.description.startsWith(boilerplate) ? schema.description : undefined,
    };
    if (schema.additionalProperties && typeof schema.additionalProperties === 'object' && schema.additionalProperties.properties) {
      normalized.mapValueProps = Object.fromEntries(
        Object.entries(schema.additionalProperties.properties).map(([k, v]) => [k, simpleProp(v)]),
      );
      const match = typeof schema.description === 'string' && schema.description.match(/کلیدها:\s*([^\(]+)\(/);
      if (match) normalized.mapKeys = match[1].split('،').flatMap((s) => s.split(',')).map((s) => s.trim()).filter(Boolean);
    }
    if (mt === 'multipart/form-data') info.multipart = normalized;
    else if (mt === 'application/json') info.json = normalized;
  }
  return info;
}

function responseInfo(op) {
  const entries = Object.entries(op.responses || {}).filter(([code]) => String(code).startsWith('2'));
  const [code, response] = entries[0] || ['200', {}];
  const content = response.content || {};
  if (content['text/plain']) return { status: Number(code), kind: 'text' };
  if (!Object.keys(content).length) return { status: Number(code), kind: 'empty' };
  const schema = content['application/json']?.schema || {};
  if (schema.$ref?.endsWith('/TokenPair')) return { status: Number(code), kind: 'tokens' };
  if (schema.$ref?.endsWith('/CaptchaResponse')) return { status: Number(code), kind: 'captcha' };
  if (schema.properties?.ok) return { status: Number(code), kind: 'health' };
  let dataShape = 'generic';
  for (const part of schema.allOf || []) {
    const ref = part.properties?.data?.$ref || '';
    const mapped = {
      DRFPage: 'drf',
      ItemsPage: 'items',
      User: 'user',
      Poll: 'poll',
      WalletBalance: 'walletBalance',
      WalletTransaction: 'walletTransaction',
      ContextSwitchData: 'contextSwitch',
    };
    for (const [name, kind] of Object.entries(mapped)) if (ref.endsWith('/' + name)) dataShape = kind;
  }
  return { status: Number(code), kind: schema.$ref?.endsWith('StandardResponseEnvelope') || schema.allOf ? 'envelope' : 'raw', dataShape };
}

const operations = {};
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, op] of Object.entries(methods)) {
    if (method.startsWith('x-') || typeof op !== 'object' || !op.operationId) continue;
    const params = op.parameters || [];
    const id = op.operationId;
    operations[id] = {
      id,
      method: method.toUpperCase(),
      path,
      tag: op.tags?.[0] || 'Other',
      summary: op.summary || id,
      security: op.security ? op.security.length > 0 : true,
      pathParams: params.filter((p) => p.in === 'path').map((p) => ({ name: p.name, required: Boolean(p.required), type: p.schema?.type || 'string' })),
      queryParams: params.filter((p) => p.in === 'query').map((p) => ({ name: p.name, required: Boolean(p.required), type: p.schema?.type || 'string', default: p.schema?.default, minimum: p.schema?.minimum, maximum: p.schema?.maximum, description: p.description })),
      body: bodyInfo(op.requestBody),
      response: responseInfo(op),
      ws: path.startsWith('/ws/'),
    };
  }
}

const contract = {
  title: spec.info.title,
  version: spec.info.version,
  // پیشوند API از محیط خوانده می‌شود؛ منبع نهایی آدرس‌ها همان BASE_URL در src/api/config.js است.
  basePath: (process.env.VITE_API_PREFIX || '/api/v1').replace(/\/+$/, '') || '/api/v1',
  roles: ['manager', 'owner', 'resident', 'super_admin'],
  tags: (spec.tags || []).map((t) => t.name),
  totalOperations: Object.keys(operations).length,
  operations,
};

fs.mkdirSync(new URL('../src/api', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../src/api/contractData.js', import.meta.url), '// Auto-generated from contracts/openapi.yml by scripts/generate-contract.mjs\nexport default ' + JSON.stringify(contract, null, 2) + ';\n');
console.log(`Generated contract.json with ${contract.totalOperations} operations.`);
