// The editor owns these collections, including deletions. Only structural cards
// missing from the editor retain their checked-in baseline.
const editorKinds = new Set(['projects', 'articles', 'videos','tools','work','career','greetings']);
export function mergeReleaseSource(baseline, frozen) {
  if (!Array.isArray(frozen?.items) || !Array.isArray(frozen?.modules) || frozen.demo)
    throw new Error('Invalid frozen release payload.');
  const key = item => item.kind + '|' + item.slug;
  const incoming = new Map(frozen.items.map(item => [key(item), item]));
  if (incoming.size !== frozen.items.length) throw new Error('Duplicate release entries.');
  const modules=[...frozen.modules,...(baseline.modules||[]).filter(module=>module.kind==='tools'&&!frozen.modules.some(current=>current.kind==='tools'))];
  return {demo:false, modules, items:[
    ...baseline.items.filter(item => !editorKinds.has(item.kind) && !incoming.has(key(item))),
    ...frozen.items
  ]};
}
