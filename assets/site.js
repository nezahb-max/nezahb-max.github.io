/* Menu: bring the current page into view when the links scroll sideways on a phone. */
addEventListener('DOMContentLoaded', () => {
  const links = document.querySelector('header .links');
  const current = links?.querySelector('[aria-current]');
  if (current && links.scrollWidth > links.clientWidth) {
    const a = links.getBoundingClientRect(), b = current.getBoundingClientRect();
    links.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: 'instant' });
  }

  /* Simulation videos: play while visible, with a pause button. They stay still when the
     visitor asks for reduced motion or data saving. Without this script the native controls show. */
  const he = document.documentElement.lang === 'he';
  const label = playing => he ? (playing ? 'עצירת האנימציה' : 'הפעלת האנימציה')
                              : (playing ? 'Pause animation' : 'Play animation');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 600px)');
  for (const video of document.querySelectorAll('video.sim')) {
    if (video.dataset.narrow) {   // stacked version on phones, also after the screen is rotated
      const source = video.querySelector('source');
      const full = [video.width, video.height, video.poster, source.src];
      const fit = () => {
        [video.width, video.height, video.poster, source.src] = narrow.matches
          ? [...video.dataset.narrowSize.split(' '), video.dataset.narrow + '-poster.jpg', video.dataset.narrow + '.mp4'] : full;
        video.load();
      };
      if (narrow.matches) fit();
      narrow.addEventListener('change', () => { fit(); update(); });
    }
    video.controls = false;
    let wanted = !still.matches && !navigator.connection?.saveData;
    let visible = false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sim-toggle';
    const update = () => {
      button.textContent = label(wanted);
      if (wanted && visible) video.play().catch(e => { if (e.name === 'NotAllowedError') { wanted = false; button.textContent = label(false); } });
      else video.pause();
    };
    button.addEventListener('click', () => { wanted = !wanted; visible = true; update(); });
    still.addEventListener('change', e => { if (e.matches) { wanted = false; update(); } });
    (video.closest('.wide') || video).after(button);
    update();
    if ('IntersectionObserver' in window)
      new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; update(); }, { threshold: .2 }).observe(video);
    else { visible = true; update(); }
  }
});
