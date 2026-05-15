const STORAGE_KEY = 'water-drunk-state'

function getDefaultState() {
  return {
    goal: 2,
    glassSize: 250,
    bottleSize: 500,
    days: {}
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...getDefaultState(), ...JSON.parse(raw) }
  } catch {}
  return getDefaultState()
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function todayKey() {
  const d = new Date()
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0')
}

function getTodayAmount(state) {
  const key = todayKey()
  return state.days[key] || 0
}

const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

function formatDate(dateStr) {
  const parts = dateStr.split('-')
  const d = new Date(+parts[0], +parts[1] - 1, +parts[2])
  return DAY_NAMES[d.getDay()] + ' ' + +parts[2] + ' ' +
    ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()]
}

function getHistory(state) {
  const today = todayKey()
  return Object.keys(state.days)
    .filter(k => k !== today)
    .sort()
    .reverse()
    .slice(0, 7)
    .map(k => ({
      date: k,
      label: formatDate(k),
      amount: state.days[k],
      pct: Math.min(100, Math.round((state.days[k] / (state.goal * 1000)) * 100))
    }))
}

function addSplash(goalMet) {
  const el = document.createElement('div')
  el.className = 'splash' + (goalMet ? ' goal' : '')
  const size = 120 + Math.random() * 100
  el.style.width = size + 'px'
  el.style.height = size + 'px'
  el.style.left = (20 + Math.random() * 60) + '%'
  el.style.top = (20 + Math.random() * 40) + '%'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 700)
}

const app = document.getElementById('app')

function render() {
  const state = loadState()
  const amount = getTodayAmount(state)
  const goalMl = state.goal * 1000
  const pct = Math.min(100, (amount / goalMl) * 100)
  const goalMet = amount >= goalMl

  const waterClass = 'glass-water' + (goalMet ? ' goal-met' : '')
  const pctClass = 'progress-percent' + (goalMet ? ' goal-met' : '')
  const fillClass = 'progress-bar-fill' + (goalMet ? ' goal-met' : '')
  const subClass = 'progress-subtext' + (goalMet ? ' goal-met' : '')
  const amountClass = 'glass-amount' + (goalMet ? ' goal-met' : '')
  const glowClass = 'glass-goal-glow' + (goalMet ? ' active' : '')

  const history = getHistory(state)

  const bubbleHTML = [30, 55, 75, 40, 65].map((x, i) => {
    const sizes = [7, 11, 5, 9, 6]
    const delays = [0, 1.5, 3, 0.8, 2.5]
    const durs = [4.5, 5.5, 3.5, 6, 4]
    return `<span class="bubble${goalMet ? ' goal-met' : ''}" style="--x: ${x}%; --s: ${sizes[i]}px; --d: ${delays[i]}s; --dur: ${durs[i]}s"></span>`
  }).join('')

  app.innerHTML = `
    <header class="header">
      <h1 class="logo">Water Drunk</h1>
      <button class="btn-icon" id="btn-settings" aria-label="Ajustes" title="Ajustes">&#9881;</button>
    </header>

    <main>
      <section class="glass-section fade-in">
        <div class="glass-container">
          <div class="glass">
            <div class="glass-top"></div>
            <div class="glass-shine"></div>
            <div class="glass-shine-secondary"></div>
            <div class="${waterClass}" style="height: ${pct}%"></div>
            <div class="bubbles">${bubbleHTML}</div>
            <div class="${amountClass}">
              <span class="amount-value">${amount}</span>
              <span class="amount-label">de ${goalMl} ml</span>
            </div>
          </div>
          <div class="glass-base"></div>
          <div class="${glowClass}"></div>
        </div>
      </section>

      <section class="controls fade-in">
        <button class="btn-add" data-action="add" data-ml="${state.glassSize}">
          <span class="btn-add-value">${state.glassSize}</span>
          <span class="btn-add-label">ml &middot; vaso</span>
        </button>
        <button class="btn-add" data-action="add" data-ml="${state.bottleSize}">
          <span class="btn-add-value">${state.bottleSize}</span>
          <span class="btn-add-label">ml &middot; botella</span>
        </button>
      </section>

      <section class="progress-section fade-in" style="animation-delay: 0.05s">
        <div class="progress-card">
          <div class="progress-header">
            <span class="progress-label">Progreso diario</span>
            <span class="${pctClass}">${Math.round(pct)}%</span>
          </div>
          <div class="progress-bar-track">
            <div class="${fillClass}" style="width: ${Math.min(pct, 100)}%"></div>
          </div>
          <div class="${subClass}">
            ${goalMet ? 'Objetivo superado' : (amount > 0 ? 'Bebe un poco mas para llegar a tu meta' : 'Empieza a beber agua')}
          </div>
        </div>
      </section>

      <section class="history-section fade-in" style="animation-delay: 0.1s">
        <div class="history-title">Historial</div>
        ${history.length === 0
          ? '<div class="history-empty">Aun no hay datos de dias anteriores</div>'
          : '<div class="history-list">' + history.map(item => {
              const barClass = item.pct >= 100 ? 'history-bar-fill full'
                : item.pct >= 60 ? 'history-bar-fill high'
                : 'history-bar-fill'
              return `
                <div class="history-item">
                  <span class="history-date">${item.label}</span>
                  <div class="history-bar-track">
                    <div class="${barClass}" style="width: ${item.pct}%"></div>
                  </div>
                  <span class="history-pct">${item.pct}%</span>
                </div>
              `
            }).join('') + '</div>'}
      </section>
    </main>

    <div class="modal-overlay" id="modal-settings">
      <div class="modal">
        <h2>Ajustes</h2>
        <div class="form-group">
          <label for="input-goal">Objetivo diario</label>
          <input type="number" id="input-goal" min="0.5" max="10" step="0.1"
            value="${state.goal}">
          <span class="hint">En litros</span>
        </div>
        <div class="form-group">
          <label for="input-glass">Vaso</label>
          <input type="number" id="input-glass" min="50" max="1000" step="10"
            value="${state.glassSize}">
          <span class="hint">En mililitros</span>
        </div>
        <div class="form-group">
          <label for="input-bottle">Botella</label>
          <input type="number" id="input-bottle" min="100" max="2000" step="50"
            value="${state.bottleSize}">
          <span class="hint">En mililitros</span>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="btn-cancel-settings">Cancelar</button>
          <button class="btn btn-primary" id="btn-save-settings">Guardar</button>
        </div>
      </div>
    </div>
  `

  attachEvents(state)
}

function attachEvents(state) {
  document.querySelectorAll('[data-action="add"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ml = parseInt(btn.dataset.ml, 10)
      addWater(ml)
    })
  })

  const btnSettings = document.getElementById('btn-settings')
  if (btnSettings) {
    btnSettings.addEventListener('click', () => {
      document.getElementById('modal-settings').classList.add('open')
    })
  }

  const btnCancel = document.getElementById('btn-cancel-settings')
  if (btnCancel) {
    btnCancel.addEventListener('click', () => {
      document.getElementById('modal-settings').classList.remove('open')
    })
  }

  const btnSave = document.getElementById('btn-save-settings')
  if (btnSave) {
    btnSave.addEventListener('click', () => {
      const goal = parseFloat(document.getElementById('input-goal').value)
      const glassSize = parseInt(document.getElementById('input-glass').value, 10)
      const bottleSize = parseInt(document.getElementById('input-bottle').value, 10)

      if (isNaN(goal) || goal < 0.5) return
      if (isNaN(glassSize) || glassSize < 50) return
      if (isNaN(bottleSize) || bottleSize < 100) return

      const s = loadState()
      s.goal = goal
      s.glassSize = glassSize
      s.bottleSize = bottleSize
      saveState(s)

      document.getElementById('modal-settings').classList.remove('open')
      render()
    })
  }

  const modalOverlay = document.getElementById('modal-settings')
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('open')
      }
    })
  }
}

function addWater(ml) {
  const state = loadState()
  const key = todayKey()
  const prev = state.days[key] || 0
  state.days[key] = prev + ml
  const goalMet = state.days[key] >= state.goal * 1000
  saveState(state)

  addSplash(goalMet)
  render()
}

render()
