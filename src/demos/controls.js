export function controls(root) {
  const q = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s)),
    icon = (name) => '<svg class="ico" aria-hidden="true"><use href="#of-' + name + '"/></svg>';
  function radio(group, callback) {
    const btns = all(group + ' button');
    btns.forEach(
      (button, i) =>
        (button.onclick = () => {
          btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
          callback(i);
        }),
    );
  }
  return { q, all, radio, icon };
}
