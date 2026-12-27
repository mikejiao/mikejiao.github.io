/* The way home. Add this one line to any project page, whatever it looks like and wherever it is hosted:
   <script src="https://www.mikejiao.com/play/home.js" defer></script>
   A little man peeks out of a corner and links back to the playground.
   Optional, on the script tag: data-color="#fff" sets the line color, data-side="right" moves him to the right,
   data-top hangs him from the top edge. A page can hide or fade him through #home-man. */
(() => {
  const me = document.currentScript, color = me.dataset.color || '#2b1fd1';
  const host = document.createElement('div');
  host.id = 'home-man';
  const side = me.dataset.side === 'right' ? 'right' : 'left', top = 'top' in me.dataset;
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
    a{position:fixed;${side}:18px;${top ? 'top:0;transform:scaleY(-1)' : 'bottom:0'};z-index:2147483000;width:84px;height:92px;color:${color};display:block;overflow:hidden}
    svg{position:absolute;inset:0;transform:translateY(26px);transition:transform .22s steps(4)}
    a:hover svg,a:focus-visible svg{transform:none}
    a:focus-visible{outline:4px solid #ff4fa0;outline-offset:-4px}
    @media(prefers-reduced-motion:reduce){svg{transition:none}}
  </style><a href="${new URL('./', me.src).pathname === '/play/' ? new URL('./', me.src) : new URL('./index.html', me.src)}" aria-label="Back to Mike's playground"><svg viewBox="0 0 84 92" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M42 24c10 0 16 7 16 16s-7 16-16 16-17-7-16-17 7-15 17-15"/>
    <path d="M25 36c0-9 7-17 18-16 9 0 14 6 15 13l14 2-14 2z" fill="currentColor"/>
    <path d="M42 56c1 12 0 24 0 40M42 66C32 68 24 60 14 42M42 66c8 6 14 12 20 26"/></svg></a>`;
  document.body.append(host);
})();
