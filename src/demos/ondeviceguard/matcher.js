// The only network request is for the pinned, static module. No input leaves the page.
let loading;
export async function loadMatcher() {
  if (!loading) {
    loading = fetch('/guard/profanity.wasm?v=3')
      .then((response) => {
        if (!response.ok) throw new Error('Matcher unavailable');
        return response.arrayBuffer();
      })
      .then(compileMatcher)
      .catch((error) => {
        loading = undefined;
        throw error;
      });
  }
  return loading;
}

export async function compileMatcher(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes);
  const { buffer, memory, check_chat } = instance.exports;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  function scan(message, { english = true, terms = [], exceptions = [] } = {}) {
    if (message.length > 240 || !message.isWellFormed()) throw new Error('Invalid input');
    const input = encoder.encode(JSON.stringify([english, terms, exceptions]) + '\n' + message);
    if (input.length > 32768) throw new RangeError('Policy too large');
    const offset = buffer();
    new Uint8Array(memory.buffer, offset, input.length).set(input);
    const length = check_chat(input.length);
    // The Rust allocator may grow memory during scanning.
    if (length < 0) throw new RangeError('Check terms and exceptions');
    const result = new Uint8Array(memory.buffer, offset, length);
    const output = decoder.decode(result);
    result.fill(0);
    return JSON.parse(output);
  }
  // Plain-text convenience call for the default English policy.
  return Object.assign((message) => scan(message).text, { scan });
}
