(() => {
  const dialog = document.getElementById('vipSurprise');
  const categories = [...dialog.querySelectorAll('[data-surprise]')];
  const cards = document.getElementById('vipSurpriseCards');
  const media = document.getElementById('vipSurpriseMedia');
  const select = document.getElementById('vipSurpriseSelect');
  const label = document.getElementById('vipSurpriseLabel');
  const pick = document.getElementById('vipSurprisePick');
  const player = document.getElementById('vipSurprisePlayer');
  const selectedTitle = document.getElementById('vipSurpriseSelected');
  const audio = document.getElementById('vipSurpriseAudio');
  const play = document.getElementById('vipSurprisePlay');
  const pause = document.getElementById('vipSurprisePause');
  const youtube = document.getElementById('vipSurpriseYoutube');
  const video = document.getElementById('vipSurpriseVideo');
  const status = document.getElementById('vipSurpriseStatus');
  const voice = document.getElementById('vipSurpriseVoice');
  const voiceButton = document.getElementById('vipSurpriseVoiceButton');
  const voiceLabel = document.getElementById('vipSurpriseVoiceLabel');
  const voiceStatus = document.getElementById('vipSurpriseVoiceStatus');
  const voiceFiles = [
    'assets/keren-surprise-01.mp3?v=2',
    'assets/keren-surprise-02.mp3?v=2',
    'assets/keren-surprise-03.mp3?v=2'
  ];
  const voiceKey = 'being-me-vip-next-voice';
  let nextVoice = 0;
  try {
    const saved = Number(localStorage.getItem(voiceKey));
    if (Number.isInteger(saved) && saved >= 0 && saved < voiceFiles.length) nextVoice = saved;
  } catch {}
  let voiceActive = false;
  let voiceRequest = 0;
  const lastChoice = { songs: -1, mantras: -1 };
  let category;
  let track;
  let opener;

  function stopVoice() {
    voiceRequest++;
    voiceActive = false;
    voice.pause();
    if (voice.currentTime > 0) voice.currentTime = 0;
    voiceLabel.textContent = 'לשמוע את קרן';
    voiceStatus.hidden = true;
  }

  function stopMedia() {
    stopVoice();
    audio.pause();
    video.replaceChildren();
    video.hidden = true;
    play.hidden = false;
    pause.hidden = true;
  }
  window.stopVipSurpriseMedia = stopMedia;

  voiceButton.addEventListener('click', async () => {
    if (voiceActive) {
      stopVoice();
      return;
    }
    stopMedia();
    const request = ++voiceRequest;
    voiceActive = true;
    voiceLabel.textContent = 'לעצור את ההקלטה';
    voice.src = voiceFiles[nextVoice];
    try {
      await voice.play();
      if (request !== voiceRequest) return;
      nextVoice = (nextVoice + 1) % voiceFiles.length;
      try { localStorage.setItem(voiceKey, String(nextVoice)); } catch {}
    } catch {
      if (request !== voiceRequest) return;
      stopVoice();
      voiceStatus.textContent = 'ההקלטה לא נטענה. אפשר לנסות שוב.';
      voiceStatus.hidden = false;
    }
  });
  voice.addEventListener('ended', stopVoice);

  function choose(index) {
    stopMedia();
    track = vipSurpriseCatalog[category][index];
    player.hidden = !track;
    status.textContent = '';
    audio.removeAttribute('src');
    if (!track) return;
    lastChoice[category] = index;
    select.value = String(index);
    selectedTitle.textContent = track.title;
    if (track.audio) audio.src = track.audio;
    youtube.hidden = !track.youtubeId;
    if (track.youtubeId) youtube.href = 'https://www.youtube.com/watch?v=' + track.youtubeId;
    else youtube.removeAttribute('href');
  }

  function showCategory(next) {
    stopMedia();
    category = next;
    cards.hidden = next !== 'cards';
    media.hidden = next !== 'songs' && next !== 'mantras';
    categories.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.surprise === next)));
    player.hidden = true;
    track = undefined;
    status.textContent = '';
    if (media.hidden) return;
    const noun = next === 'songs' ? 'שיר' : 'מנטרה';
    label.textContent = 'בחרי ' + noun + ' מהמאגר';
    const options = vipSurpriseCatalog[next].map(({title}, index) => {
      const option = new Option(title, String(index));
      option.dir = 'auto';
      return option;
    });
    select.replaceChildren(new Option('לבחירה', ''), ...options);
  }

  async function startPlayback() {
    if (!track) return;
    status.textContent = '';
    if (track.audio) {
      const requestedTrack = track;
      try {
        await audio.play();
      } catch (error) {
        if (dialog.open && track === requestedTrack && error.name !== 'AbortError') showAudioError();
      }
      return;
    }
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + track.youtubeId + '?autoplay=1&rel=0';
    frame.title = track.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    video.replaceChildren(frame);
    video.hidden = false;
    play.hidden = true;
    pause.textContent = 'עצירה';
    pause.hidden = false;
  }

  function showAudioError() {
    status.textContent = track?.youtubeId
      ? 'האודיו לא נטען. אפשר לפתוח את השיר ב-YouTube.'
      : 'האודיו לא נטען. אפשר לנסות שוב או לבחור משהו אחר.';
  }

  for (const id of ['vipSurpriseOpen', 'stageSurprise']) {
    const button = document.getElementById(id);
    button.addEventListener('click', () => {
      opener = button;
      showCategory();
      dialog.showModal();
      voiceButton.focus();
    });
  }
  for (const button of categories) {
    button.addEventListener('click', () => showCategory(button.dataset.surprise));
  }
  select.addEventListener('change', () => choose(select.value === '' ? -1 : Number(select.value)));
  pick.addEventListener('click', () => {
    const options = vipSurpriseCatalog[category];
    const previous = lastChoice[category];
    if (options.length === 1 || previous < 0) {
      choose(Math.floor(Math.random() * options.length));
      return;
    }
    const draw = Math.floor(Math.random() * (options.length - 1));
    choose(draw >= previous ? draw + 1 : draw);
  });
  play.addEventListener('click', startPlayback);
  pause.addEventListener('click', stopMedia);
  audio.addEventListener('playing', () => {
    play.hidden = true;
    pause.textContent = 'השהיה';
    pause.hidden = false;
  });
  for (const event of ['pause', 'ended']) {
    audio.addEventListener(event, () => {
      if (!video.hidden) return;
      play.hidden = false;
      pause.hidden = true;
    });
  }
  audio.addEventListener('error', showAudioError);
  dialog.querySelector('form[method="dialog"]').addEventListener('submit', stopMedia);
  dialog.addEventListener('cancel', stopMedia);
  dialog.addEventListener('close', () => {
    stopMedia();
    opener?.focus({ preventScroll: true });
  });
})();
