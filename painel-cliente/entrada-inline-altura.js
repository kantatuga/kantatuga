/* Ajusta só a altura visível do formulário à soma das suas linhas. */
(() => {
  const panel = document.querySelector('main');
  const frame = window.frameElement;
  if (!frame || !panel) return;
  const fit = () => {
    const height = Math.ceil(panel.getBoundingClientRect().height);
    if (height > 0) frame.style.height = height + 'px';
  };
  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(panel);
  else new MutationObserver(fit).observe(panel,{childList:true,subtree:true,attributes:true,characterData:true});
  fit();
})();
