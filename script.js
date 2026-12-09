document.addEventListener('DOMContentLoaded', function () {
  // IMPORTANTE: gere uma chave nova no OpenWeatherMap e cole aqui.
  // Evite publicar a chave em repositório público.
  const API_KEY = '72175e911f70b5793a1eae6a4f7f8f3b';

  const form = document.getElementById('searchForm');
  const input = document.getElementById('cityInput');
  const button = document.getElementById('searchButton');
  const weatherDiv = document.getElementById('weather');

  const weatherConditions = {
    clear:        { emoji: '☀️', noite: '🌙' },
    clouds:       { emoji: '☁️' },
    rain:         { emoji: '🌧️' },
    drizzle:      { emoji: '🌦️', tema: 'rain' },
    thunderstorm: { emoji: '⛈️' },
    snow:         { emoji: '❄️' },
    mist:         { emoji: '🌫️' },
    fog:          { emoji: '🌫️', tema: 'mist' },
    haze:         { emoji: '🌫️', tema: 'mist' },
    smoke:        { emoji: '🌫️', tema: 'mist' }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function mostrarMensagem(classe, texto) {
    weatherDiv.replaceChildren(el('p', classe, texto));
  }

  function detalhe(rotulo, valor) {
    const wrap = el('div');
    wrap.append(el('dt', null, rotulo), el('dd', null, valor));
    return wrap;
  }

  function renderizar(data) {
    const principal = data.weather[0].main.toLowerCase();
    const info = weatherConditions[principal] || { emoji: '🌡️' };
    const noite = data.weather[0].icon.endsWith('n');

    document.body.dataset.clima = info.tema || (weatherConditions[principal] ? principal : 'padrao');
    if (noite) document.body.setAttribute('data-noite', '');
    else document.body.removeAttribute('data-noite');

    const emoji = noite && info.noite ? info.noite : info.emoji;

    const resultado = el('div', 'resultado');

    const topo = el('div', 'topo');
    const local = el('div');
    local.append(el('h2', 'cidade', data.name), el('p', 'pais', data.sys.country));
    topo.append(local, el('span', 'emoji', emoji));

    const temp = el('p', 'temp', String(Math.round(data.main.temp)));
    temp.append(el('small', null, '°C'));

    const condicao = el('p', 'condicao', data.weather[0].description);

    const detalhes = el('dl', 'detalhes');
    detalhes.append(
      detalhe('Sensação', Math.round(data.main.feels_like) + '°C'),
      detalhe('Umidade', data.main.humidity + '%'),
      detalhe('Vento', Math.round(data.wind.speed * 3.6) + ' km/h')
    );

    resultado.append(topo, temp, condicao, detalhes);
    weatherDiv.replaceChildren(resultado);
  }

  async function buscar(cidade) {
    button.disabled = true;
    mostrarMensagem('carregando', 'Buscando o tempo...');
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${API_KEY}&units=metric&lang=pt_br`;
      const response = await fetch(url);
      if (response.status === 404) {
        mostrarMensagem('erro', 'Não encontramos essa cidade. Confira o nome e tente de novo.');
        return;
      }
      if (response.status === 401) {
        mostrarMensagem('erro', 'Chave da API inválida. Confira a API_KEY no script.js.');
        return;
      }
      if (!response.ok) throw new Error('Erro na solicitação à API.');
      const data = await response.json();
      renderizar(data);
      try { localStorage.setItem('ultimaCidade', cidade); } catch (e) {}
    } catch (error) {
      console.error('Erro ao obter dados meteorológicos:', error);
      mostrarMensagem('erro', 'Não deu para buscar o tempo agora. Verifique sua conexão e tente de novo.');
    } finally {
      button.disabled = false;
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const cidade = input.value.trim();
    if (!cidade) {
      mostrarMensagem('erro', 'Digite o nome de uma cidade para buscar.');
      input.focus();
      return;
    }
    buscar(cidade);
  });

  // Reabre a última cidade pesquisada
  try {
    const ultima = localStorage.getItem('ultimaCidade');
    if (ultima && API_KEY !== 'COLOQUE_SUA_CHAVE_AQUI') {
      input.value = ultima;
      buscar(ultima);
    }
  } catch (e) {}
});
