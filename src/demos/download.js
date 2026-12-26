export function save(filename, data, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([data], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function report(name, data) {
  save(name + '.json', JSON.stringify(data, null, 2), 'application/json');
}
export async function archive(name, files) {
  const { zipSync, strToU8 } = await import('fflate');
  const entries = Object.fromEntries(
    Object.entries(files).map(([path, source]) => [path, strToU8(source)]),
  );
  save(name + '.zip', zipSync(entries), 'application/zip');
}
