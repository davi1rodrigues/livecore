const app = document.querySelector('#app');
const modes = ['Stream', 'Podcast', 'Esportivo', 'Igrejas', 'Educacional', 'Jornalístico', 'Eventos', 'Personalizado'];
let token = sessionStorage.getItem('token');
let stream = null;
let audio = null;
let recorder = null;
let animation = 0;

const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[character]));

const api = async (path, method = 'GET', body) => {
  const response = await fetch('/api' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });

  const data = await response.json().catch(() => {
    throw Error('Resposta inválida do servidor (HTTP ' + response.status + '). Execute npm start e use http://localhost:3000.');
  });

  if (!response.ok) throw Error(data.error || 'Falha na operação.');
  return data;
};

const stop = () => {
  if (recorder?.state === 'recording') recorder.stop();
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  audio?.close();
  audio = null;
  cancelAnimationFrame(animation);
};

const fail = error => alert(error.message);
const modeOptions = selected => modes.map(mode =>
  '<option value="' + esc(mode) + '"' + (mode === selected ? ' selected' : '') + '>' + esc(mode) + '</option>'
).join('');

function login(register = false) {
  stop();
  document.body.className = 'auth-view';

  const nameField = register
    ? '<div class="field"><label for="auth-name">Seu nome</label><input id="auth-name" name="name" placeholder="Como podemos chamar você?" autocomplete="name" required maxlength="100"></div>'
    : '';
  const title = register ? 'Crie sua conta' : 'Bem-vindo de volta';
  const subtitle = register
    ? 'Acesse seu espaço de produção em poucos segundos.'
    : 'Entre para continuar de onde sua equipe parou.';
  const action = register ? 'Criar minha conta' : 'Entrar no estúdio';
  const toggle = register ? 'Já tenho uma conta' : 'Criar conta gratuita';

  app.innerHTML =
    '<section class="auth-shell">' +
      '<div class="auth-hero">' +
        '<div class="auth-hero-brand"><span class="brand-mark" aria-hidden="true">L</span><span>LiveCore Studio</span></div>' +
        '<div class="auth-copy">' +
          '<span class="eyebrow">PRODUÇÃO AO VIVO, COM CLAREZA</span>' +
          '<h2>Seu estúdio começa <em>aqui.</em></h2>' +
          '<p>Organize cenas, prepare suas transmissões e grave seus melhores momentos em um espaço feito para criar.</p>' +
        '</div>' +
        '<div class="auth-foot"><span class="status-dot"></span> Ambiente local · Seus dados ficam no seu computador</div>' +
      '</div>' +
      '<div class="auth-card-wrap"><section class="auth-card">' +
        '<span class="eyebrow">' + (register ? 'NOVO ACESSO' : 'ACESSO AO ESTÚDIO') + '</span>' +
        '<h1>' + title + '</h1>' +
        '<p>' + subtitle + '</p>' +
        '<form id="auth" class="auth-form">' +
          nameField +
          '<div class="field"><label for="auth-email">E-mail</label><input id="auth-email" name="email" type="email" placeholder="voce@exemplo.com" autocomplete="email" required></div>' +
          '<div class="field"><label for="auth-password">Senha</label><input id="auth-password" name="password" type="password" minlength="8" placeholder="Mínimo de 8 caracteres" autocomplete="' + (register ? 'new-password' : 'current-password') + '" required></div>' +
          '<button class="primary" type="submit">' + action + '<span aria-hidden="true">→</span></button>' +
          '<p id="err" class="error" aria-live="polite"></p>' +
        '</form>' +
        '<button type="button" id="swap" class="switch-button">' + toggle + '</button>' +
      '</section></div>' +
    '</section>';

  document.querySelector('#swap').onclick = () => login(!register);
  document.querySelector('#auth').onsubmit = async event => {
    event.preventDefault();
    const errorBox = document.querySelector('#err');
    errorBox.textContent = '';
    try {
      const payload = Object.fromEntries(new FormData(event.target));
      const data = await api(register ? '/register' : '/login', 'POST', payload);
      if (register) {
        login(false);
        const nextErrorBox = document.querySelector('#err');
        if (nextErrorBox) {
          nextErrorBox.className = 'success-message';
          nextErrorBox.textContent = 'Conta criada. Entre com seus dados para continuar.';
        }
        return;
      }
      token = data.token;
      sessionStorage.setItem('token', token);
      home();
    } catch (error) {
      errorBox.textContent = error.message;
    }
  };
}

function productionCard(production, index) {
  const date = production.scheduled_at
    ? new Date(production.scheduled_at).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Sem agendamento';
  const id = esc(production.id);

  return '<article class="production-card panel">' +
    '<div class="production-card-top"><span class="count-pill">PRODUÇÃO ' + String(index + 1).padStart(2, '0') + '</span><span class="mode-pill">' + esc(production.mode) + '</span></div>' +
    '<h3>' + esc(production.title) + '</h3>' +
    '<p>◷ &nbsp;' + esc(date) + '</p>' +
    '<div class="production-card-bottom">' +
      '<button class="primary button-small" data-open="' + id + '">Abrir estúdio <span aria-hidden="true">→</span></button>' +
      '<div class="card-actions">' +
        '<button class="icon-button" data-edit="' + id + '" aria-label="Editar ' + esc(production.title) + '" title="Editar">✎</button>' +
        '<button class="icon-button danger-button" data-del="' + id + '" aria-label="Excluir ' + esc(production.title) + '" title="Excluir">×</button>' +
      '</div>' +
    '</div>' +
  '</article>';
}

async function home() {
  stop();
  if (!token) return login(false);
  document.body.className = 'workspace-view';

  try {
    const list = await api('/productions');
    const modeCount = new Set(list.map(item => item.mode)).size;
    const scheduledCount = list.filter(item => item.scheduled_at).length;
    const productionMarkup = list.length
      ? '<div class="production-grid">' + list.map(productionCard).join('') + '</div>'
      : '<section class="empty-state panel"><div><div class="empty-state-mark" aria-hidden="true">＋</div><h3>Seu próximo programa começa aqui</h3><p>Crie uma produção para organizar suas cenas e preparar o estúdio.</p><button class="secondary button-small" id="empty-create">Ir para nova produção ↓</button></div></section>';

    app.innerHTML =
      '<section class="page-heading">' +
        '<div class="page-heading-copy"><span class="eyebrow">PAINEL DO ESTÚDIO</span><h1>Suas produções,<br>em um só lugar.</h1><p>Prepare seu próximo ao vivo com as ferramentas certas e tudo à mão.</p></div>' +
        '<div class="heading-orbit" aria-hidden="true"><div class="orbit-core">◉</div></div>' +
      '</section>' +
      '<section class="stats-row" aria-label="Resumo das produções">' +
        '<article class="stat-card"><span class="stat-icon" aria-hidden="true">▦</span><div class="stat-copy"><span>Produções criadas</span><strong>' + list.length + '</strong></div></article>' +
        '<article class="stat-card"><span class="stat-icon" aria-hidden="true">✦</span><div class="stat-copy"><span>Modos utilizados</span><strong>' + modeCount + '</strong></div></article>' +
        '<article class="stat-card"><span class="stat-icon" aria-hidden="true">◷</span><div class="stat-copy"><span>Com horário definido</span><strong>' + scheduledCount + '</strong></div></article>' +
      '</section>' +
      '<section class="create-panel panel" id="create-panel">' +
        '<div class="create-copy"><span class="panel-kicker">COMECE UMA NOVA IDEIA</span><h2>Nova produção</h2><p>Escolha um nome e o formato para abrir seu espaço de trabalho.</p></div>' +
        '<form id="create" class="create-form">' +
          '<div class="field"><label for="production-title">Nome da produção</label><input id="production-title" name="title" placeholder="Ex.: Conversa de estúdio" required maxlength="120"></div>' +
          '<div class="field"><label for="production-mode">Formato</label><select id="production-mode" name="mode">' + modeOptions() + '</select></div>' +
          '<div class="field"><label for="production-date">Data e horário <span class="subtle">(opcional)</span></label><input id="production-date" name="scheduled_at" type="datetime-local"></div>' +
          '<button class="primary" type="submit">Criar produção <span aria-hidden="true">→</span></button>' +
        '</form>' +
      '</section>' +
      '<section class="section-heading"><div><span class="eyebrow">SEU ESPAÇO DE TRABALHO</span><h2>Minhas produções</h2><p>Abra, edite ou organize os programas que você criou.</p></div><span class="count-pill">' + list.length + (list.length === 1 ? ' ITEM' : ' ITENS') + '</span></section>' +
      productionMarkup;

    const emptyCreate = document.querySelector('#empty-create');
    if (emptyCreate) emptyCreate.onclick = () => document.querySelector('#production-title').focus();

    document.querySelector('#create').onsubmit = async event => {
      event.preventDefault();
      const button = event.submitter;
      button.disabled = true;
      button.textContent = 'Criando…';
      try {
        await api('/productions', 'POST', Object.fromEntries(new FormData(event.target)));
        await home();
      } catch (error) {
        fail(error);
        button.disabled = false;
        button.innerHTML = 'Criar produção <span aria-hidden="true">→</span>';
      }
    };

    for (const production of list) {
      document.querySelector('[data-open="' + production.id + '"]').onclick = () => studio(production).catch(fail);
      document.querySelector('[data-del="' + production.id + '"]').onclick = async () => {
        if (!confirm('Excluir esta produção?')) return;
        try {
          await api('/productions/' + production.id, 'DELETE');
          await home();
        } catch (error) {
          fail(error);
        }
      };
      document.querySelector('[data-edit="' + production.id + '"]').onclick = () => edit(production);
    }
  } catch (error) {
    app.innerHTML = '<section class="studio-error panel"><span class="eyebrow">NÃO FOI POSSÍVEL CARREGAR</span><h2>O painel não abriu.</h2><p>' + esc(error.message) + '</p><button class="secondary" id="retry">Tentar novamente</button></section>';
    document.querySelector('#retry').onclick = home;
  }
}

function edit(production) {
  document.body.className = 'workspace-view';
  const date = production.scheduled_at ? String(production.scheduled_at).slice(0, 16).replace(' ', 'T') : '';

  app.innerHTML =
    '<section class="form-page">' +
      '<button type="button" id="edit-cancel" class="icon-button">← Voltar às produções</button>' +
      '<section class="form-card panel" style="margin-top:15px">' +
        '<span class="eyebrow">DETALHES DO PROGRAMA</span><h1>Editar produção</h1><p>Atualize o formato e os dados principais do seu programa.</p>' +
        '<form id="edit" class="auth-form">' +
          '<div class="field"><label for="edit-title">Nome da produção</label><input id="edit-title" name="title" value="' + esc(production.title) + '" required maxlength="120"></div>' +
          '<div class="field"><label for="edit-mode">Formato</label><select id="edit-mode" name="mode">' + modeOptions(production.mode) + '</select></div>' +
          '<div class="field"><label for="edit-date">Data e horário <span class="subtle">(opcional)</span></label><input id="edit-date" name="scheduled_at" type="datetime-local" value="' + esc(date) + '"></div>' +
          '<div class="form-actions"><button type="button" class="secondary" id="edit-cancel-bottom">Cancelar</button><button class="primary" type="submit">Salvar alterações</button></div>' +
        '</form>' +
      '</section>' +
    '</section>';

  document.querySelector('#edit-cancel').onclick = home;
  document.querySelector('#edit-cancel-bottom').onclick = home;
  document.querySelector('#edit').onsubmit = async event => {
    event.preventDefault();
    try {
      await api('/productions/' + production.id, 'PUT', Object.fromEntries(new FormData(event.target)));
      await home();
    } catch (error) {
      fail(error);
    }
  };
}

const presets = {
  Stream: ['Gameplay', 'Webcam', 'Pausa'],
  Podcast: ['Abertura', 'Entrevista', 'Encerramento'],
  Esportivo: ['Partida', 'Intervalo', 'Encerramento'],
  Igrejas: ['Abertura', 'Louvor', 'Palavra'],
  Educacional: ['Aula', 'Slides', 'Perguntas'],
  Jornalístico: ['Estúdio', 'Reportagem', 'Entrevista'],
  Eventos: ['Abertura', 'Palco', 'Intervalo'],
  Personalizado: ['Cena principal']
};

async function studio(production) {
  stop();
  document.body.className = 'workspace-view';

  let scenes = await api('/productions/' + production.id + '/scenes');
  if (!scenes.length) {
    for (const name of presets[production.mode] || presets.Personalizado) {
      await api('/productions/' + production.id + '/scenes', 'POST', { name });
    }
    scenes = await api('/productions/' + production.id + '/scenes');
  }

  let selected = scenes[0].name;
  let program = selected;
  let overlay = '';
  let volume = 1;

  app.innerHTML =
    '<section class="studio-shell">' +
      '<div class="studio-header">' +
        '<button id="back" class="icon-button" type="button">← Produções</button>' +
        '<div class="studio-title"><span class="panel-kicker">ESTÚDIO DE PRODUÇÃO</span><h1>' + esc(production.title) + '</h1></div>' +
        '<div class="studio-actions"><span class="mode-pill">' + esc(production.mode) + '</span><select id="level" aria-label="Nível de exibição"><option value="Profissional">Profissional</option><option value="Essencial">Essencial</option></select></div>' +
      '</div>' +
      '<div class="studio-layout">' +
        '<aside class="scene-sidebar panel"><div class="panel-title-row"><div><span class="panel-kicker">ORGANIZAÇÃO</span><h2>Cenas</h2></div><span class="count-pill" id="scene-count">' + scenes.length + '</span></div><div id="scenes" class="scene-list"></div><button id="add" class="primary button-small" type="button">＋ Adicionar cena</button><div class="scene-actions"><button id="rename-scene" class="secondary button-small" type="button">Renomear selecionada</button><button id="delete-scene" class="secondary button-small" type="button">Excluir selecionada</button></div></aside>' +
        '<section class="stage-column panel">' +
          '<div class="stage-toolbar"><span class="stage-label"><span class="live-dot"></span> PROGRAMA LOCAL</span><span class="program-name" id="program"></span></div>' +
          '<div class="monitor"><canvas id="canvas" width="1280" height="720"></canvas></div>' +
          '<video id="video" autoplay muted playsinline hidden></video>' +
          '<div class="stage-controls"><button id="camera" class="secondary" type="button">◉ Câmera</button><button id="screen" class="secondary" type="button">▣ Compartilhar tela</button><button id="record" class="secondary" type="button">● Gravar localmente</button><button id="take" class="primary" type="button">Corte para programa →</button></div>' +
          '<p id="notice" class="stage-note"><span class="status-dot"></span> Nenhuma transmissão externa conectada.</p>' +
        '</section>' +
        '<aside class="inspector panel" id="advanced">' +
          '<div class="panel-title-row"><div><span class="panel-kicker">PERSONALIZAÇÃO</span><h2>Fontes</h2></div></div>' +
          '<div class="source-empty"><span class="source-icon" aria-hidden="true">✦</span>Captura de câmera ou tela</div>' +
          '<label for="overlay">Texto sobreposto</label><input id="overlay" placeholder="Identificação, placar ou aviso">' +
          '<div class="mixer"><div class="panel-title-row"><div><span class="panel-kicker">ÁUDIO</span><h2>Mixer</h2></div><span class="soft-pill">LOCAL</span></div><label for="volume">Volume da gravação</label><input id="volume" type="range" min="0" max="1" step=".01" value="1"><meter id="meter" min="0" max="1" value="0" aria-label="Nível de áudio"></meter></div>' +
        '</aside>' +
      '</div>' +
      '<div class="studio-bottom">' +
        '<section class="studio-info-card panel"><span class="panel-kicker">PRÉVIA DA CENA</span><h3 id="preview" class="preview-name"></h3><p>Selecione uma cena e use “Corte para programa” para colocá-la no monitor. Nesta versão, as cenas compartilham a mesma captura.</p></section>' +
        '<section class="studio-info-card panel"><span class="panel-kicker">ESTADO DA PRODUÇÃO</span><h3>Gravação local pronta</h3><p>A gravação é salva neste dispositivo. RTMP, convidados remotos e intercom ainda não estão disponíveis.</p></section>' +
      '</div>' +
    '</section>';

  const $ = selector => document.querySelector(selector);
  const canvas = $('#canvas');
  const context = canvas.getContext('2d');
  const video = $('#video');
  let gain;
  let analyser;
  let destination;

  const render = () => {
    $('#scenes').innerHTML = scenes.map((scene, index) =>
      '<button class="scene ' + (scene.name === selected ? 'active' : '') + '" data-i="' + index + '" type="button">' +
        '<span class="scene-index">' + String(index + 1).padStart(2, '0') + '</span><span class="scene-name">' + esc(scene.name) + '</span>' +
      '</button>'
    ).join('');

    document.querySelectorAll('[data-i]').forEach(button => {
      button.onclick = () => {
        selected = scenes[Number(button.dataset.i)].name;
        render();
      };
    });

    $('#preview').textContent = selected;
    $('#program').textContent = 'NO AR · ' + program;
    $('#scene-count').textContent = scenes.length;
  };

  render();
  $('#back').onclick = home;
  $('#level').onchange = event => { $('#advanced').hidden = event.target.value === 'Essencial'; };
  $('#overlay').oninput = event => { overlay = event.target.value; };
  $('#volume').oninput = event => {
    volume = Number(event.target.value);
    if (gain) gain.gain.value = volume;
  };
  $('#take').onclick = () => { program = selected; render(); };

  $('#add').onclick = async () => {
    const name = prompt('Nome da cena');
    if (!name) return;
    try {
      await api('/productions/' + production.id + '/scenes', 'POST', { name });
      scenes = await api('/productions/' + production.id + '/scenes');
      render();
    } catch (error) {
      fail(error);
    }
  };

  $('#rename-scene').onclick = async () => {
    const scene = scenes.find(item => item.name === selected);
    if (!scene) return;
    const name = prompt('Novo nome da cena', scene.name);
    if (!name || !name.trim()) return;
    try {
      await api('/scenes/' + scene.id, 'PATCH', { name: name.trim() });
      const oldName = scene.name;
      scenes = await api('/productions/' + production.id + '/scenes');
      selected = name.trim();
      if (program === oldName) program = selected;
      render();
    } catch (error) { fail(error); }
  };

  $('#delete-scene').onclick = async () => {
    if (scenes.length <= 1) return alert('Mantenha pelo menos uma cena na produção.');
    const scene = scenes.find(item => item.name === selected);
    if (!scene || !confirm('Excluir a cena “' + scene.name + '”?')) return;
    try {
      await api('/scenes/' + scene.id, 'DELETE');
      scenes = await api('/productions/' + production.id + '/scenes');
      if (selected === scene.name) selected = scenes[0].name;
      if (program === scene.name) program = selected;
      render();
    } catch (error) { fail(error); }
  };

  async function capture(screen) {
    if (recorder?.state === 'recording') return alert('Encerre a gravação antes de trocar a captura.');
    try {
      const next = screen
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

      stream?.getTracks().forEach(track => track.stop());
      await audio?.close();
      stream = next;
      video.srcObject = stream;
      audio = new AudioContext();
      destination = audio.createMediaStreamDestination();

      if (stream.getAudioTracks().length) {
        gain = audio.createGain();
        gain.gain.value = volume;
        analyser = audio.createAnalyser();
        audio.createMediaStreamSource(stream).connect(gain).connect(analyser).connect(destination);
      } else {
        gain = null;
        analyser = null;
      }

      await audio.resume();
      $('#notice').innerHTML = '<span class="status-dot"></span> Captura local ativa.';
    } catch (error) {
      fail(error);
    }
  }

  $('#camera').onclick = () => capture(false);
  $('#screen').onclick = () => capture(true);

  function draw() {
    const gradient = context.createLinearGradient(0, 0, 1280, 720);
    gradient.addColorStop(0, '#0d1920');
    gradient.addColorStop(.55, '#101623');
    gradient.addColorStop(1, '#19182a');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1280, 720);

    if (video.readyState >= 2) {
      const scale = Math.min(1280 / video.videoWidth, 720 / video.videoHeight);
      const width = video.videoWidth * scale;
      const height = video.videoHeight * scale;
      context.drawImage(video, (1280 - width) / 2, (720 - height) / 2, width, height);
    } else {
      context.fillStyle = 'rgba(94, 225, 191, .09)';
      context.beginPath();
      context.arc(640, 286, 150, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#70e8c8';
      context.font = '700 18px system-ui';
      context.textAlign = 'center';
      context.fillText('PRÉVIA DO PROGRAMA', 640, 344);
      context.fillStyle = '#f0f7f6';
      context.font = '700 46px system-ui';
      context.fillText('LiveCore Studio', 640, 403);
      context.fillStyle = '#a4b8b7';
      context.font = '16px system-ui';
      context.fillText('Sua captura aparecerá aqui', 640, 441);
    }

    context.textAlign = 'left';
    context.fillStyle = 'rgba(8, 17, 22, .78)';
    context.beginPath();
    context.roundRect(28, 28, Math.min(1030, 48 + program.length * 19), 58, 15);
    context.fill();
    context.fillStyle = '#5ee1bf';
    context.beginPath();
    context.arc(52, 57, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f4fbf9';
    context.font = '600 23px system-ui';
    context.fillText(program, 68, 65, 930);

    if (overlay) {
      context.fillStyle = 'rgba(12, 23, 28, .82)';
      context.fillRect(28, 610, 1224, 80);
      context.fillStyle = '#70e8c8';
      context.fillRect(28, 610, 5, 80);
      context.fillStyle = '#fff';
      context.font = '700 32px system-ui';
      context.fillText(overlay, 52, 660, 1160);
    }

    if (analyser) {
      const values = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(values);
      $('#meter').value = Math.sqrt(values.reduce((sum, value) => sum + value * value, 0) / values.length);
    }
    animation = requestAnimationFrame(draw);
  }
  draw();

  $('#record').onclick = () => {
    try {
      if (recorder?.state === 'recording') {
        recorder.stop();
        $('#record').textContent = '● Gravar localmente';
        return;
      }

      const output = canvas.captureStream(30);
      destination?.stream.getAudioTracks().forEach(track => output.addTrack(track));
      const chunks = [];
      recorder = new MediaRecorder(output);
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'livecore.' + (recorder.mimeType.includes('mp4') ? 'mp4' : 'webm');
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        output.getVideoTracks().forEach(track => track.stop());
      };
      recorder.start();
      $('#record').textContent = '■ Parar gravação';
    } catch (error) {
      fail(error);
    }
  };
}

document.querySelector('.brand').onclick = event => {
  event.preventDefault();
  if (token) home();
};
document.querySelector('#home').onclick = home;
document.querySelector('#logout').onclick = () => {
  sessionStorage.removeItem('token');
  token = null;
  login(false);
};
document.querySelector('#profile').onclick = async () => {
  if (!token) return login(false);
  stop();
  document.body.className = 'workspace-view';
  try {
    const profile = await api('/profile');
    const initial = esc((profile.name || 'P').trim().charAt(0).toUpperCase());
    app.innerHTML =
      '<section class="form-page">' +
        '<button type="button" id="profile-back" class="icon-button">← Voltar às produções</button>' +
        '<section class="form-card panel" style="margin-top:15px">' +
          '<span class="eyebrow">SUA CONTA</span><h1>Perfil</h1><p>Gerencie os dados que identificam você no estúdio.</p>' +
          '<div class="profile-summary"><span class="profile-avatar">' + initial + '</span><div><strong>' + esc(profile.name) + '</strong><small>' + esc(profile.email) + '</small></div></div>' +
          '<form id="profileForm" class="auth-form"><div class="field"><label for="profile-name">Nome</label><input id="profile-name" name="name" value="' + esc(profile.name) + '" required maxlength="100"></div><div class="form-actions"><button class="primary" type="submit">Salvar alterações</button></div></form>' +
        '</section>' +
      '</section>';

    document.querySelector('#profile-back').onclick = home;
    document.querySelector('#profileForm').onsubmit = async event => {
      event.preventDefault();
      try {
        await api('/profile', 'PATCH', Object.fromEntries(new FormData(event.target)));
        await home();
      } catch (error) {
        fail(error);
      }
    };
  } catch (error) {
    fail(error);
  }
};

home();
