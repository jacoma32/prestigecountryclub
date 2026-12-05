(() => {
  const golf = document.getElementById('gameplay');
  const village = document.getElementById('villageFilm');
  let active = golf;
  let nextVisit = 10;
  let starting = false;
  let available = true;
  golf.muted = village.muted = true;

  function resume() {
    if (!document.hidden && active.paused) active.play().catch(() => {});
  }
  function returnToCourse() {
    active = golf;
    village.style.opacity = '0';
    village.pause();
    nextVisit = golf.currentTime + 18;
    resume();
  }
  golf.addEventListener('timeupdate', async () => {
    if (active !== golf || !available || starting || document.hidden || golf.currentTime < nextVisit) return;
    starting = true;
    active = village;
    try {
      village.currentTime = 0;
      await village.play();
      if (active === village) {
        village.style.opacity = '1';
        golf.pause();
      }
    } catch {
      returnToCourse();
    } finally {
      starting = false;
    }
  });
  // A short original film may wrap before the next scheduled village visit.
  golf.addEventListener('seeked', () => {
    if (golf.currentTime < 1) nextVisit = Math.min(4, golf.duration / 2);
  });
  village.addEventListener('ended', returnToCourse);
  village.addEventListener('error', () => { available = false; returnToCourse(); });
  for (const film of [golf, village]) {
    film.addEventListener('canplay', resume);
    film.addEventListener('pause', () => { if (film === active && !film.ended) resume(); });
  }
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  window.addEventListener('click', resume, true);
  window.addEventListener('keyup', resume, true);
  resume();
})();
