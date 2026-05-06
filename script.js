// ============================================
// CONFIGURAÇÕES
// ============================================
const API_KEY  = 'SUA_CHAVE_AQUI'
const BASE_URL = 'https://api.themoviedb.org/3'
const IMG_URL  = 'https://image.tmdb.org/t/p/w500'

// ============================================
// ELEMENTOS DA TELA
// ============================================
const inputBusca    = document.getElementById('input-busca')
const btnBuscar     = document.getElementById('btn-buscar')
const grade         = document.getElementById('grade')
const mensagem      = document.getElementById('mensagem')
const modalOverlay  = document.getElementById('modal-overlay')
const modalConteudo = document.getElementById('modal-conteudo')
const fecharModal   = document.getElementById('fechar-modal')
const abas          = document.querySelectorAll('.aba')
const buscaContainer = document.getElementById('busca-container')

// ============================================
// ESTADO
// ============================================
let favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]')
let abaAtual  = 'busca'

// ============================================
// BUSCA DE FILMES
// ============================================
async function buscarFilmes(termo) {
  mensagem.textContent = 'Buscando...'
  grade.innerHTML = ''

  try {
    const resposta = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(termo)}&language=pt-BR`
    )
    const dados = await resposta.json()

    if (dados.results.length === 0) {
      mensagem.textContent = 'Nenhum filme encontrado.'
      return
    }

    mensagem.textContent = `${dados.results.length} filmes encontrados para "${termo}"`
    renderizarFilmes(dados.results)

  } catch (erro) {
    mensagem.textContent = 'Erro ao buscar filmes. Verifique sua API Key.'
  }
}

// ============================================
// RENDERIZAR CARDS
// ============================================
function renderizarFilmes(filmes) {
  grade.innerHTML = ''

  filmes.forEach(filme => {
    const isFavorito = favoritos.some(f => f.id === filme.id)

    const card = document.createElement('div')
    card.classList.add('card')
    card.innerHTML = `
      ${filme.poster_path
        ? `<img src="${IMG_URL}${filme.poster_path}" alt="${filme.title}" />`
        : `<div class="card-sem-poster">🎬</div>`
      }
      <button class="btn-favorito" data-id="${filme.id}">
        ${isFavorito ? '❤️' : '🤍'}
      </button>
      <div class="card-info">
        <div class="card-titulo">${filme.title}</div>
        <div class="card-nota">⭐ ${filme.vote_average.toFixed(1)}</div>
      </div>
    `

    // Clique no card → abre modal
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-favorito')) return
      abrirModal(filme)
    })

    // Clique no favorito
    card.querySelector('.btn-favorito').addEventListener('click', () => {
      alternarFavorito(filme)
      card.querySelector('.btn-favorito').textContent =
        favoritos.some(f => f.id === filme.id) ? '❤️' : '🤍'
    })

    grade.appendChild(card)
  })
}

// ============================================
// MODAL DE DETALHES
// ============================================
function abrirModal(filme) {
  const isFavorito = favoritos.some(f => f.id === filme.id)
  const ano = filme.release_date ? filme.release_date.split('-')[0] : 'N/A'

  modalConteudo.innerHTML = `
    <div class="modal-interno">
      ${filme.poster_path
        ? `<img src="${IMG_URL}${filme.poster_path}" alt="${filme.title}" />`
        : ''
      }
      <div class="modal-texto">
        <h2>${filme.title}</h2>
        <div class="nota">⭐ ${filme.vote_average.toFixed(1)} / 10</div>
        <div class="ano">📅 ${ano}</div>
        <p>${filme.overview || 'Sem descrição disponível.'}</p>
        <button class="btn-fav-modal" id="btn-fav-modal">
          ${isFavorito ? '❤️ Remover dos favoritos' : '🤍 Adicionar aos favoritos'}
        </button>
      </div>
    </div>
  `

  document.getElementById('btn-fav-modal').addEventListener('click', () => {
    alternarFavorito(filme)
    const isFav = favoritos.some(f => f.id === filme.id)
    document.getElementById('btn-fav-modal').textContent =
      isFav ? '❤️ Remover dos favoritos' : '🤍 Adicionar aos favoritos'
  })

  modalOverlay.classList.add('aberto')
}

function fecharModalFn() {
  modalOverlay.classList.remove('aberto')
}

// ============================================
// FAVORITOS
// ============================================
function alternarFavorito(filme) {
  const index = favoritos.findIndex(f => f.id === filme.id)

  if (index === -1) {
    favoritos.push(filme)
  } else {
    favoritos.splice(index, 1)
  }

  localStorage.setItem('favoritos', JSON.stringify(favoritos))

  if (abaAtual === 'favoritos') {
    renderizarFavoritos()
  }
}

function renderizarFavoritos() {
  grade.innerHTML = ''
  buscaContainer.style.display = 'none'

  if (favoritos.length === 0) {
    mensagem.textContent = 'Você ainda não tem favoritos.'
    return
  }

  mensagem.textContent = `${favoritos.length} filme(s) favorito(s)`
  renderizarFilmes(favoritos)
}

// ============================================
// ABAS
// ============================================
abas.forEach(aba => {
  aba.addEventListener('click', () => {
    abas.forEach(a => a.classList.remove('active'))
    aba.classList.add('active')
    abaAtual = aba.dataset.aba

    if (abaAtual === 'favoritos') {
      renderizarFavoritos()
    } else {
      buscaContainer.style.display = 'flex'
      grade.innerHTML = ''
      mensagem.textContent = 'Digite um filme para começar!'
    }
  })
})

// ============================================
// EVENTOS
// ============================================
btnBuscar.addEventListener('click', () => {
  const termo = inputBusca.value.trim()
  if (termo) buscarFilmes(termo)
})

// Buscar ao pressionar Enter
inputBusca.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const termo = inputBusca.value.trim()
    if (termo) buscarFilmes(termo)
  }
})

// Fechar modal
fecharModal.addEventListener('click', fecharModalFn)
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) fecharModalFn()
})