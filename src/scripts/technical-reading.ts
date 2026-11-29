export function setupTechnicalReading() {
  const article = document.querySelector<HTMLElement>('#article-prose');
  if (!article) return;
  const toc = document.querySelector<HTMLElement>('.article-toc');
  const links = [...(toc?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') || [])];
  if (links.length === 0) toc?.remove();
  const details = toc?.querySelector('details');
  if (details && matchMedia('(max-width: 800px)').matches) details.open = false;

  const targets = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((element): element is HTMLElement => !!element);
  const select = (target: HTMLElement) => {
    for (const link of links) {
      if (decodeURIComponent(link.hash.slice(1)) === target.id)
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  if (targets.length) {
    let scheduled = false;
    const update = () => {
      const current =
        targets.filter((target) => target.getBoundingClientRect().top <= 150).at(-1) || targets[0];
      select(current);
      scheduled = false;
    };
    addEventListener(
      'scroll',
      () => {
        if (!scheduled) {
          scheduled = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    addEventListener('resize', update);
    update();
  }

  for (const pre of article.querySelectorAll<HTMLPreElement>('pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'technical-code';
    const toolbar = document.createElement('div');
    toolbar.className = 'technical-code-toolbar';
    const label = document.createElement('span');
    label.textContent =
      pre.dataset.language || code.className.match(/language-([\w+-]+)/)?.[1] || '代码';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '复制代码';
    const status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    button.dataset.copyCode = '';
    pre.before(wrapper);
    toolbar.append(label, button, status);
    wrapper.append(toolbar, pre);
  }
  // Delegation also handles the copies of code blocks in immersive reading.
  const resets = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();
  document.addEventListener('click', async (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-copy-code]');
    if (!button) return;
    const wrapper = button.closest('.technical-code');
    const code = wrapper?.querySelector('pre code');
    const status = wrapper?.querySelector<HTMLElement>('[role="status"]');
    if (!code || !status) return;
    clearTimeout(resets.get(button));
    try {
      await navigator.clipboard.writeText(code.textContent || '');
      button.textContent = '已复制';
      status.textContent = '代码已复制到剪贴板';
    } catch {
      button.textContent = '请选中代码复制';
      status.textContent = '无法访问剪贴板，请选中代码手动复制';
    }
    resets.set(
      button,
      setTimeout(() => {
        button.textContent = '复制代码';
      }, 2500),
    );
  });
}
