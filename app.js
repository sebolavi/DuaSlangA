
const state = {
  uiLang: localStorage.getItem('duoslango_ui_lang') || 'fr',
  selectedLang: localStorage.getItem('duoslango_ui_lang') || null,
  currentView: 'home',
  mode: 'auto',
  gap: Number(localStorage.getItem('duoslango_gap') || 2000),
  random: false,
  voiceMode: localStorage.getItem('duoslango_voice_mode') || 'maleFemale',
  playlistId: null,
  queue: [],
  queueIndex: 0,
  playing: false,
  currentAudio: null,
  phraseMap: new Map(),
  phraseAudioEndedHandler: null,
  quizDirection: 'indoToNative',
  quizIndex: 0,
  quizOrder: [],
  quizReveal: false,
  examOrder: [],
  examIndex: 0,
  examReplaysUsed: 0,
  examScore: 0,
  examAnswered: false,
  examCurrentWord: null,
  settingsOpen: false,
  conversationId: null,
  conversationIndex: 0,
  conversationSwap: false,
  conversationPlaying: false,
  vocabMode: 'cards',
};

const dataStore = {
  i18n: {},
  phrases: [],
  playlists: [],
  conversations: [],
  dictionary: [],
};

const els = {
  languageScreen: document.getElementById('language-screen'),
  mainApp: document.getElementById('main-app'),
  view: document.getElementById('view'),
  brandSubtitle: document.getElementById('brand-subtitle'),
  homeBtn: document.getElementById('home-btn'),
  settingsBtn: document.getElementById('settings-btn'),
  navBtns: Array.from(document.querySelectorAll('.nav-btn')),
};

let toastEl;

function t(key){
  const pack = dataStore.i18n[state.uiLang] || dataStore.i18n.fr || {};
  return pack[key] || key;
}

function getLangPack(code){
  return dataStore.i18n[code] || dataStore.i18n.fr || {};
}

function saveSetting(key, value){
  localStorage.setItem(key, value);
}

function showToast(text){
  if(!toastEl){
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

function translationFor(item){
  if(!item) return '';
  return item.translations?.[state.uiLang] || item.translations?.fr || '';
}

function dictionaryTranslation(item){
  return item?.translations?.[state.uiLang] || item?.fr || '';
}

function renderLanguageScreen(){
  const packs = ['fr','en','es','de','ru','it','nl','ja'].map(code => ({ code, ...getLangPack(code)}));
  els.languageScreen.innerHTML = `
    <div class="lang-title">
      <div class="selamat">Selamat DuoSlangO</div>
      <div class="sub">${t('chooseLanguage')}</div>
    </div>
    <div class="lang-list">
      ${packs.map(pack => `
        <button class="lang-btn ${state.selectedLang === pack.code ? 'active':''}" data-lang="${pack.code}">
          <span class="flag">${pack.flag}</span>
          <span class="label">${pack.name}</span>
        </button>
      `).join('')}
    </div>
    <button class="go-cta full-width" id="go-slango">${t('go')}</button>
  `;

  els.languageScreen.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedLang = btn.dataset.lang;
      state.uiLang = btn.dataset.lang;
      renderLanguageScreen();
    });
  });
  els.languageScreen.querySelector('#go-slango').addEventListener('click', () => {
    state.uiLang = state.selectedLang || 'fr';
    saveSetting('duoslango_ui_lang', state.uiLang);
    openApp();
  });
}

function openApp(){
  els.languageScreen.classList.remove('active');
  els.mainApp.classList.add('active');
  setBrandSubtitle();
  renderView(state.currentView);
}

function setBrandSubtitle(){
  els.brandSubtitle.textContent = t(state.currentView === 'home' ? 'choosePlaylist' : state.currentView);
}

function setNavActive(view){
  els.navBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.nav === view));
}

function renderView(view){
  state.currentView = view;
  setBrandSubtitle();
  setNavActive(view === 'home' ? 'home' : view);

  if(view === 'home') return renderHome();
  if(view === 'phrases') return renderPhrasesHome();
  if(view === 'conversations') return renderConversationsHome();
  if(view === 'vocabulary') return renderVocabularyHome();
}

function renderHome(){
  els.view.innerHTML = `
    <section class="hero card">
      <h1>Selamat DuoSlangO</h1>
      <p>${t('translationFallback')}</p>
      <div class="action-grid">
        <button class="action-card" data-open="phrases">
          <div class="emoji">🎧</div>
          <div><div class="title">${t('phrases')}</div><div class="desc">${t('themes')} • slang • random • audio</div></div>
        </button>
        <button class="action-card" data-open="conversations">
          <div class="emoji">💬</div>
          <div><div class="title">${t('conversations')}</div><div class="desc">false discussions • ${t('swapRoles').toLowerCase()}</div></div>
        </button>
        <button class="action-card" data-open="vocabulary">
          <div class="emoji">🧠</div>
          <div><div class="title">${t('vocabulary')}</div><div class="desc">${t('cards')} • ${t('vocabQuiz')} • ${t('audioExam')}</div></div>
        </button>
      </div>
    </section>

    <section class="section card">
      <div class="section-header"><h2>${t('settings')}</h2></div>
      ${renderSettingsInner()}
    </section>
  `;
  els.view.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click', () => renderView(btn.dataset.open)));
  bindSettings();
}

function renderSettingsInner(){
  return `
    <div class="inline-selects">
      <div class="select-wrap">
        <label>${t('voiceMode')}</label>
        <select id="voice-mode-select">
          <option value="male"${state.voiceMode==='male'?' selected':''}>${t('male')}</option>
          <option value="female"${state.voiceMode==='female'?' selected':''}>${t('female')}</option>
          <option value="maleFemale"${state.voiceMode==='maleFemale'?' selected':''}>${t('maleFemale')}</option>
          <option value="maleUser"${state.voiceMode==='maleUser'?' selected':''}>${t('maleUser')}</option>
          <option value="femaleUser"${state.voiceMode==='femaleUser'?' selected':''}>${t('femaleUser')}</option>
          <option value="all"${state.voiceMode==='all'?' selected':''}>${t('allVoices')}</option>
        </select>
      </div>
      <div class="select-wrap">
        <label>${t('pauseGap')}</label>
        <select id="gap-select">
          <option value="2000"${state.gap===2000?' selected':''}>${t('plus2')}</option>
          <option value="3000"${state.gap===3000?' selected':''}>${t('plus3')}</option>
        </select>
      </div>
    </div>
  `;
}

function bindSettings(){
  const voice = document.getElementById('voice-mode-select');
  const gap = document.getElementById('gap-select');
  if(voice){
    voice.addEventListener('change', e => {
      state.voiceMode = e.target.value;
      saveSetting('duoslango_voice_mode', state.voiceMode);
    });
  }
  if(gap){
    gap.addEventListener('change', e => {
      state.gap = Number(e.target.value);
      saveSetting('duoslango_gap', state.gap);
    });
  }
}

function renderPhrasesHome(){
  els.view.innerHTML = `
    <section class="card">
      <div class="section-header"><h2>${t('choosePlaylist')}</h2></div>
      <div class="playlist-list">
        ${dataStore.playlists.map(pl => `
          <button class="playlist-card" data-playlist="${pl.id}">
            <div><strong>${pl.title}</strong></div>
            <div class="meta">${themeLabel(pl.theme)} • ${pl.phraseIds.length} phrases</div>
          </button>
        `).join('')}
      </div>
    </section>
    <section class="section card">
      <div class="section-header"><h2>${t('settings')}</h2></div>
      ${renderSettingsInner()}
    </section>
  `;
  els.view.querySelectorAll('[data-playlist]').forEach(btn => {
    btn.addEventListener('click', () => openPlaylist(btn.dataset.playlist));
  });
  bindSettings();
}

function themeLabel(theme){
  const map = {
    social:'social',
    daily:'daily',
    emotion:'emotion',
    flirt:'flirt',
    creepy:'gombal / creepy',
    gossip:'girl talk',
    all:'all',
    multi:t('multiTheme')
  };
  return map[theme] || theme;
}

function createQueue(ids){
  const queue = ids.map(id => Number(id));
  if(state.random){
    return shuffle(queue);
  }
  return queue;
}

function openPlaylist(id){
  const playlist = dataStore.playlists.find(p => p.id === id);
  if(!playlist) return;
  stopCurrentAudio();
  state.playlistId = id;
  state.queue = createQueue(playlist.phraseIds);
  state.queueIndex = 0;
  state.playing = false;
  renderPhrasePlayer();
}

function currentPhrase(){
  const id = state.queue[state.queueIndex];
  return dataStore.phrases.find(p => p.id === id);
}

function renderPhrasePlayer(){
  const playlist = dataStore.playlists.find(p => p.id === state.playlistId);
  const phrase = currentPhrase();
  if(!playlist || !phrase){
    renderPhrasesHome();
    return;
  }

  els.view.innerHTML = `
    <section class="card player-card">
      <div class="section-header">
        <h2>${playlist.title}</h2>
        <button class="ghost-btn" id="back-to-playlists">←</button>
      </div>

      <div class="counter">${state.queueIndex + 1} / ${state.queue.length}</div>

      <div class="bubble-wrap">
        <div class="bubble">
          <div class="speaker-label">INDO</div>
          <div class="indo-line">${escapeHtml(phrase.indo)}</div>
          <div class="translation-line">${escapeHtml(translationFor(phrase))}</div>
        </div>
      </div>

      <div class="inline-selects">
        <div class="select-wrap">
          <label>${t('mode')}</label>
          <select id="phrase-mode">
            <option value="auto"${state.mode==='auto'?' selected':''}>${t('auto')}</option>
            <option value="manual"${state.mode==='manual'?' selected':''}>${t('manual')}</option>
            <option value="loop"${state.mode==='loop'?' selected':''}>${t('loop')}</option>
          </select>
        </div>
        <div class="select-wrap">
          <label>${t('voiceMode')}</label>
          <select id="voice-mode-select-inline">
            <option value="male"${state.voiceMode==='male'?' selected':''}>${t('male')}</option>
            <option value="female"${state.voiceMode==='female'?' selected':''}>${t('female')}</option>
            <option value="maleFemale"${state.voiceMode==='maleFemale'?' selected':''}>${t('maleFemale')}</option>
            <option value="maleUser"${state.voiceMode==='maleUser'?' selected':''}>${t('maleUser')}</option>
            <option value="femaleUser"${state.voiceMode==='femaleUser'?' selected':''}>${t('femaleUser')}</option>
            <option value="all"${state.voiceMode==='all'?' selected':''}>${t('allVoices')}</option>
          </select>
        </div>
      </div>

      <div class="pill-row" style="margin-top:14px">
        <button class="toggle-chip ${state.random ? 'active' : ''}" id="toggle-random">${t('random')}</button>
        <button class="toggle-chip ${state.gap===2000 ? 'active' : ''}" data-gap="2000">${t('plus2')}</button>
        <button class="toggle-chip ${state.gap===3000 ? 'active' : ''}" data-gap="3000">${t('plus3')}</button>
      </div>

      <div class="player-controls">
        <button class="player-btn" id="prev-btn">←</button>
        <button class="player-btn primary" id="play-btn">${state.playing ? t('pause') : (state.mode === 'manual' ? t('start') : t('start'))}</button>
        <button class="player-btn" id="next-btn">→</button>
        <button class="player-btn" id="replay-btn">↺</button>
        <button class="player-btn" id="stop-btn">${t('stop')}</button>
      </div>
      <div class="small-footer">${t('translationFallback')}</div>
    </section>
  `;

  document.getElementById('back-to-playlists').addEventListener('click', () => { stopCurrentAudio(); renderPhrasesHome(); });
  document.getElementById('phrase-mode').addEventListener('change', e => { state.mode = e.target.value; state.playing = false; stopCurrentAudio(); renderPhrasePlayer(); });
  document.getElementById('voice-mode-select-inline').addEventListener('change', e => { state.voiceMode = e.target.value; saveSetting('duoslango_voice_mode', state.voiceMode); stopCurrentAudio(); renderPhrasePlayer(); });
  document.getElementById('toggle-random').addEventListener('click', () => {
    state.random = !state.random;
    const playlist = dataStore.playlists.find(p => p.id === state.playlistId);
    state.queue = createQueue(playlist.phraseIds);
    state.queueIndex = 0;
    stopCurrentAudio();
    renderPhrasePlayer();
  });
  document.querySelectorAll('[data-gap]').forEach(btn => btn.addEventListener('click', () => {
    state.gap = Number(btn.dataset.gap);
    saveSetting('duoslango_gap', state.gap);
    renderPhrasePlayer();
  }));
  document.getElementById('prev-btn').addEventListener('click', prevPhrase);
  document.getElementById('next-btn').addEventListener('click', nextPhrase);
  document.getElementById('replay-btn').addEventListener('click', () => playPhraseAudio(phrase, true));
  document.getElementById('stop-btn').addEventListener('click', () => {
    state.playing = false;
    stopCurrentAudio();
    renderPhrasePlayer();
  });
  document.getElementById('play-btn').addEventListener('click', () => {
    if(state.playing){
      state.playing = false;
      stopCurrentAudio();
      renderPhrasePlayer();
    } else {
      state.playing = true;
      playPhraseAudio(phrase);
      renderPhrasePlayer();
    }
  });
}

function nextPhrase(){
  stopCurrentAudio();
  const atEnd = state.queueIndex >= state.queue.length - 1;
  if(atEnd){
    state.playing = false;
    renderPlaylistEnded();
    return;
  }
  state.queueIndex += 1;
  renderPhrasePlayer();
  if(state.playing || state.mode === 'manual') {
    if(state.mode !== 'manual' || state.playing) playPhraseAudio(currentPhrase());
  }
}

function prevPhrase(){
  stopCurrentAudio();
  state.queueIndex = Math.max(0, state.queueIndex - 1);
  renderPhrasePlayer();
  if(state.playing || state.mode === 'manual') playPhraseAudio(currentPhrase());
}

function renderPlaylistEnded(){
  const idx = dataStore.playlists.findIndex(p => p.id === state.playlistId);
  const nextPl = dataStore.playlists[(idx + 1) % dataStore.playlists.length];
  els.view.innerHTML = `
    <section class="card">
      <h2>${t('playlistEnded')}</h2>
      <div class="list">
        <button class="playlist-card" id="replay-playlist">${t('replayPlaylist')}</button>
        <button class="playlist-card" id="next-playlist">${t('nextPlaylist')} • ${nextPl.title}</button>
        <button class="playlist-card" id="back-home">${t('home')}</button>
      </div>
    </section>
  `;
  document.getElementById('replay-playlist').addEventListener('click', ()=>openPlaylist(state.playlistId));
  document.getElementById('next-playlist').addEventListener('click', ()=>openPlaylist(nextPl.id));
  document.getElementById('back-home').addEventListener('click', ()=>renderView('home'));
}

function voiceSequenceForMode(){
  switch(state.voiceMode){
    case 'male': return ['male'];
    case 'female': return ['female'];
    case 'maleFemale': return ['male','female'];
    case 'maleUser': return ['male','user'];
    case 'femaleUser': return ['female','user'];
    case 'all': return ['male','female','user'];
    default: return ['male','female'];
  }
}

async function playPhraseAudio(phrase, forceOnce=false){
  stopCurrentAudio();
  const seq = voiceSequenceForMode();
  const key = phrase.audioKey;
  const mode = forceOnce ? 'manual' : state.mode;
  await playAudioSequence(seq.map(v=> audioPath('phrases', v, key)), mode);
}

function audioPath(kind, voice, key){
  return `audio/${kind}/${voice}/${key}.mp3`;
}

function stopCurrentAudio(){
  if(state.currentAudio){
    state.currentAudio.pause();
    state.currentAudio.currentTime = 0;
    state.currentAudio = null;
  }
  if(state.phraseAudioEndedHandler){
    state.phraseAudioEndedHandler = null;
  }
}

function loadAudio(src){
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.src = src;
    audio.preload = 'auto';
    audio.addEventListener('canplaythrough', () => resolve(audio), { once:true });
    audio.addEventListener('error', () => reject(new Error('missing audio')), { once:true });
  });
}

async function playAudioSequence(paths, mode='auto'){
  const existingAudios = [];
  for(const path of paths){
    try {
      const audio = await loadAudio(path);
      existingAudios.push(audio);
    } catch(e){}
  }
  if(!existingAudios.length){
    showToast(t('noAudio'));
    return;
  }

  let idx = 0;
  const playCurrent = () => {
    const audio = existingAudios[idx];
    state.currentAudio = audio;
    audio.currentTime = 0;
    audio.play().catch(()=>{});
    audio.onended = () => {
      idx += 1;
      if(idx < existingAudios.length){
        setTimeout(playCurrent, 250);
      } else {
        state.currentAudio = null;
        if(mode === 'loop' && state.playing){
          setTimeout(() => playAudioSequence(paths, 'loop'), state.gap);
        } else if(mode === 'auto' && state.playing){
          setTimeout(() => nextPhrase(), state.gap);
        } else {
          state.playing = false;
          renderPhrasePlayer();
        }
      }
    };
  };
  playCurrent();
}

function renderConversationsHome(){
  els.view.innerHTML = `
    <section class="card">
      <div class="section-header"><h2>${t('conversations')}</h2></div>
      <div class="playlist-list">
        ${dataStore.conversations.map(conv => `
          <button class="playlist-card" data-conversation="${conv.id}">
            <div><strong>${conv.title}</strong></div>
            <div class="meta">${themeLabel(conv.theme)} • ${conv.items.length} lignes</div>
          </button>
        `).join('')}
      </div>
    </section>
  `;
  els.view.querySelectorAll('[data-conversation]').forEach(btn => btn.addEventListener('click', ()=>openConversation(btn.dataset.conversation)));
}

function openConversation(id){
  stopCurrentAudio();
  state.conversationId = id;
  state.conversationIndex = 0;
  state.conversationSwap = false;
  state.conversationPlaying = false;
  renderConversationPlayer();
}

function currentConversation(){
  return dataStore.conversations.find(c => c.id === state.conversationId);
}

function conversationSpeakerLabel(speaker){
  const pack = dataStore.i18n[state.uiLang] || {};
  if(speaker === 'user') return pack.user || 'User';
  if(speaker === 'male') return pack.male || 'Male';
  if(speaker === 'female') return pack.female || 'Female';
  return speaker;
}

function renderConversationPlayer(){
  const conv = currentConversation();
  if(!conv) return renderConversationsHome();
  const renderedItems = conv.items.map((line, index) => {
    const phrase = dataStore.phrases.find(p => p.id === line.phraseId);
    const isRight = state.conversationSwap ? line.speaker !== 'user' : line.speaker === 'user';
    return `
      <div class="bubble ${isRight ? 'right':''}">
        <div class="speaker-label">${conversationSpeakerLabel(line.speaker)}</div>
        <div class="indo-line">${escapeHtml(phrase.indo)}</div>
        <div class="translation-line">${escapeHtml(translationFor(phrase))}</div>
      </div>
    `;
  }).join('');
  els.view.innerHTML = `
    <section class="card player-card">
      <div class="section-header">
        <h2>${conv.title}</h2>
        <button class="ghost-btn" id="back-to-conv">←</button>
      </div>
      <div class="bubble-wrap">${renderedItems}</div>
      <div class="player-controls">
        <button class="player-btn" id="swap-btn">${t('swapRoles')}</button>
        <button class="player-btn primary" id="play-conv">${state.conversationPlaying ? t('pause') : t('start')}</button>
        <button class="player-btn" id="stop-conv">${t('stop')}</button>
      </div>
    </section>
  `;
  document.getElementById('back-to-conv').addEventListener('click', ()=>{ stopCurrentAudio(); renderConversationsHome();});
  document.getElementById('swap-btn').addEventListener('click', ()=>{ state.conversationSwap = !state.conversationSwap; renderConversationPlayer(); });
  document.getElementById('stop-conv').addEventListener('click', ()=>{ state.conversationPlaying = false; stopCurrentAudio(); renderConversationPlayer(); });
  document.getElementById('play-conv').addEventListener('click', ()=>{
    if(state.conversationPlaying){
      state.conversationPlaying = false;
      stopCurrentAudio();
      renderConversationPlayer();
    } else {
      state.conversationPlaying = true;
      playConversation(conv);
      renderConversationPlayer();
    }
  });
}

async function playConversation(conv){
  for(const item of conv.items){
    if(!state.conversationPlaying) return;
    const phrase = dataStore.phrases.find(p => p.id === item.phraseId);
    const primaryVoice = item.speaker === 'user' ? 'user' : item.speaker;
    const path = audioPath('phrases', primaryVoice, phrase.audioKey);
    try{
      const audio = await loadAudio(path);
      state.currentAudio = audio;
      await new Promise((resolve) => {
        audio.onended = resolve;
        audio.play().catch(resolve);
      });
      await new Promise(res => setTimeout(res, state.gap));
    } catch(e){}
  }
  state.conversationPlaying = false;
  renderConversationPlayer();
}

function renderVocabularyHome(){
  els.view.innerHTML = `
    <section class="card">
      <div class="section-header"><h2>${t('vocabulary')}</h2></div>
      <div class="action-grid">
        <button class="action-card" data-vocab="cards">
          <div class="emoji">🪪</div>
          <div><div class="title">${t('cards')}</div><div class="desc">${t('tapToReveal')}</div></div>
        </button>
        <button class="action-card" data-vocab="quiz">
          <div class="emoji">🧠</div>
          <div><div class="title">${t('vocabQuiz')}</div><div class="desc">${t('random')} • ${t('indoToNative')} / ${t('nativeToIndo')}</div></div>
        </button>
        <button class="action-card" data-vocab="exam">
          <div class="emoji">🎧</div>
          <div><div class="title">${t('audioExam')}</div><div class="desc">3 / 2 / 1 / 0</div></div>
        </button>
      </div>
    </section>
  `;
  els.view.querySelectorAll('[data-vocab]').forEach(btn => btn.addEventListener('click', () => {
    if(btn.dataset.vocab === 'cards') startCards();
    if(btn.dataset.vocab === 'quiz') startQuiz();
    if(btn.dataset.vocab === 'exam') startExam();
  }));
}

function makeRandomOrder(size){
  const arr = Array.from({length:size}, (_,i)=>i);
  return shuffle(arr);
}

function startCards(){
  state.vocabMode = 'cards';
  state.quizDirection = 'indoToNative';
  state.quizOrder = makeRandomOrder(dataStore.dictionary.length);
  state.quizIndex = 0;
  state.quizReveal = false;
  renderCardQuiz();
}

function startQuiz(){
  state.vocabMode = 'quiz';
  state.quizDirection = 'indoToNative';
  state.quizOrder = makeRandomOrder(dataStore.dictionary.length);
  state.quizIndex = 0;
  state.quizReveal = false;
  renderCardQuiz();
}

function currentQuizWord(){
  return dataStore.dictionary[state.quizOrder[state.quizIndex]];
}

function renderCardQuiz(){
  const word = currentQuizWord();
  if(!word) return renderVocabularyHome();
  const front = state.quizDirection === 'indoToNative' ? word.indo : dictionaryTranslation(word);
  const back = state.quizDirection === 'indoToNative' ? dictionaryTranslation(word) : word.indo;

  els.view.innerHTML = `
    <section class="card">
      <div class="section-header">
        <h2>${state.vocabMode === 'cards' ? t('cards') : t('vocabQuiz')}</h2>
        <button class="ghost-btn" id="back-vocab">←</button>
      </div>
      <div class="pill-row">
        <button class="toggle-chip ${state.quizDirection==='indoToNative'?'active':''}" id="dir-itn">${t('indoToNative')}</button>
        <button class="toggle-chip ${state.quizDirection==='nativeToIndo'?'active':''}" id="dir-nti">${t('nativeToIndo')}</button>
        <button class="toggle-chip" id="play-word-audio">🔊</button>
      </div>
      <div class="card quiz-card" id="quiz-card">
        <div class="quiz-word">${escapeHtml(front)}</div>
        ${state.quizReveal ? `<div class="quiz-translation">${escapeHtml(back)}</div>` : `<div class="quiz-translation muted">${t('tapToReveal')}</div>`}
      </div>
      <div class="quiz-bottom">
        <span class="status-chip">${state.quizIndex + 1} / ${state.quizOrder.length}</span>
        <button class="ghost-btn" id="next-card">→</button>
      </div>
    </section>
  `;

  const nextHandler = () => {
    if(!state.quizReveal){
      state.quizReveal = true;
      renderCardQuiz();
    } else {
      state.quizReveal = false;
      state.quizIndex = (state.quizIndex + 1) % state.quizOrder.length;
      renderCardQuiz();
    }
  };

  document.getElementById('back-vocab').addEventListener('click', ()=>renderVocabularyHome());
  document.getElementById('quiz-card').addEventListener('click', nextHandler);
  document.getElementById('next-card').addEventListener('click', nextHandler);
  document.getElementById('dir-itn').addEventListener('click', ()=>{state.quizDirection='indoToNative'; state.quizReveal=false; renderCardQuiz();});
  document.getElementById('dir-nti').addEventListener('click', ()=>{state.quizDirection='nativeToIndo'; state.quizReveal=false; renderCardQuiz();});
  document.getElementById('play-word-audio').addEventListener('click', ()=>playDictionaryWord(word));
}

async function playDictionaryWord(word){
  const key = String(word.id).padStart(3,'0');
  const paths = voiceSequenceForMode().filter(v=>v!=='user').map(v=>audioPath('vocab', v, key));
  try {
    await playAudioSequence(paths, 'manual');
  } catch(e){
    showToast(t('noAudio'));
  }
}

function startExam(){
  state.examOrder = shuffle(dataStore.dictionary.filter(w=>w.audioPriority).map(w=>w.id));
  state.examIndex = 0;
  state.examReplaysUsed = 0;
  state.examScore = 0;
  state.examAnswered = false;
  renderExam();
}

function currentExamWord(){
  const id = state.examOrder[state.examIndex];
  return dataStore.dictionary.find(w=>w.id === id);
}

function renderExam(){
  const word = currentExamWord();
  if(!word){
    return renderExamSummary();
  }
  state.examCurrentWord = word;
  const history = JSON.parse(localStorage.getItem('duoslango_exam_history') || '[]');
  const best = history.length ? Math.max(...history) : 0;
  const avg10 = history.length ? (history.slice(-10).reduce((a,b)=>a+b,0)/Math.min(history.length,10)).toFixed(1) : '0';

  els.view.innerHTML = `
    <section class="card">
      <div class="section-header">
        <h2>${t('audioExam')}</h2>
        <button class="ghost-btn" id="back-exam">←</button>
      </div>
      <div class="exam-prompt">${t('listeningLeft')}: ${3 - state.examReplaysUsed}</div>
      <div class="player-controls">
        <button class="player-btn primary" id="exam-play">${t('start')}</button>
        <button class="player-btn" id="exam-replay">${t('replay')}</button>
      </div>
      <input id="exam-input" class="exam-input" placeholder="${t('submit')}" autocomplete="off" />
      <div class="player-controls">
        <button class="player-btn primary" id="exam-submit">${t('submit')}</button>
        <button class="player-btn" id="exam-skip">→</button>
      </div>
      <div class="metrics">
        <div class="metric-card"><div class="num">${state.examScore}</div><div class="lbl">${t('score')}</div></div>
        <div class="metric-card"><div class="num">${best}</div><div class="lbl">${t('bestScore')}</div></div>
        <div class="metric-card"><div class="num">${avg10}</div><div class="lbl">${t('avg10')}</div></div>
        <div class="metric-card"><div class="num">${state.examIndex + 1}/${state.examOrder.length}</div><div class="lbl">${t('sessionStats')}</div></div>
      </div>
    </section>
  `;
  document.getElementById('back-exam').addEventListener('click', ()=>renderVocabularyHome());
  document.getElementById('exam-play').addEventListener('click', ()=>playExamWord());
  document.getElementById('exam-replay').addEventListener('click', ()=>playExamWord(true));
  document.getElementById('exam-submit').addEventListener('click', submitExamAnswer);
  document.getElementById('exam-skip').addEventListener('click', nextExamWord);
  document.getElementById('exam-input').addEventListener('keydown', e => { if(e.key === 'Enter') submitExamAnswer(); });
}

async function playExamWord(isReplay=false){
  if(isReplay && state.examReplaysUsed >= 2){
    showToast('0');
    return;
  }
  if(isReplay) state.examReplaysUsed += 1;
  const key = String(state.examCurrentWord.id).padStart(3,'0');
  const primary = state.voiceMode.includes('female') ? 'female' : 'male';
  try{
    await playAudioSequence([audioPath('vocab', primary, key)], 'manual');
    renderExam();
  } catch(e){ showToast(t('noAudio')); }
}

function normalizeText(s){
  return (s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
}

function submitExamAnswer(){
  const input = document.getElementById('exam-input');
  const guess = normalizeText(input.value);
  const target = normalizeText(dictionaryTranslation(state.examCurrentWord));
  if(!guess){
    showToast('…');
    return;
  }
  let points = 0;
  if(guess && (target.includes(guess) || guess.includes(target) || guess === target)){
    points = 3 - state.examReplaysUsed;
    if(points < 1) points = 1;
    state.examScore += points;
    showToast(`+${points}`);
  } else {
    showToast('0');
  }
  nextExamWord();
}

function nextExamWord(){
  state.examIndex += 1;
  state.examReplaysUsed = 0;
  renderExam();
}

function renderExamSummary(){
  const history = JSON.parse(localStorage.getItem('duoslango_exam_history') || '[]');
  history.push(state.examScore);
  localStorage.setItem('duoslango_exam_history', JSON.stringify(history.slice(-20)));
  const best = Math.max(...history, state.examScore);
  const avg10 = (history.slice(-10).reduce((a,b)=>a+b,0)/Math.min(history.length,10)).toFixed(1);

  els.view.innerHTML = `
    <section class="card">
      <h2>${t('finish')}</h2>
      <div class="metrics">
        <div class="metric-card"><div class="num">${state.examScore}</div><div class="lbl">${t('score')}</div></div>
        <div class="metric-card"><div class="num">${best}</div><div class="lbl">${t('bestScore')}</div></div>
        <div class="metric-card"><div class="num">${avg10}</div><div class="lbl">${t('avg10')}</div></div>
      </div>
      <div class="list" style="margin-top:16px">
        <button class="playlist-card" id="restart-exam">${t('audioExam')}</button>
        <button class="playlist-card" id="return-vocab">${t('vocabulary')}</button>
      </div>
    </section>
  `;
  document.getElementById('restart-exam').addEventListener('click', startExam);
  document.getElementById('return-vocab').addEventListener('click', renderVocabularyHome);
}

function escapeHtml(str=''){
  return str
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

function shuffle(arr){
  const copy = [...arr];
  for(let i = copy.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function attachGlobalEvents(){
  els.navBtns.forEach(btn => btn.addEventListener('click', ()=>{
    stopCurrentAudio();
    renderView(btn.dataset.nav === 'home' ? 'home' : btn.dataset.nav);
  }));
  els.homeBtn.addEventListener('click', ()=>{ stopCurrentAudio(); renderView('home'); });
  els.settingsBtn.addEventListener('click', ()=>{ stopCurrentAudio(); renderView('home'); });
}

async function loadData(){
  const [i18n, phrases, playlists, conversations, dictionary] = await Promise.all([
    fetch('data/i18n.json').then(r=>r.json()),
    fetch('data/phrases.json').then(r=>r.json()),
    fetch('data/playlists.json').then(r=>r.json()),
    fetch('data/conversations.json').then(r=>r.json()),
    fetch('data/dictionary.json').then(r=>r.json()),
  ]);
  dataStore.i18n = i18n;
  dataStore.phrases = phrases;
  dataStore.playlists = playlists;
  dataStore.conversations = conversations;
  dataStore.dictionary = dictionary;
  phrases.forEach(p => state.phraseMap.set(p.id, p));
}

async function init(){
  await loadData();
  attachGlobalEvents();
  renderLanguageScreen();
  if(localStorage.getItem('duoslango_ui_lang')){
    state.selectedLang = state.uiLang;
    openApp();
  }
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js').catch(()=>{});
  }
}

init();
