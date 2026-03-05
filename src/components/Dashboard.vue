<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import JsonbaseService from '../services/jsonbase.service'
import type { GuestsDB, Guest } from '../services/jsonbase.service'

const datos = ref<GuestsDB>({ girlfriend: [], boyfriend: [] })
const filtroBusqueda = ref('')

onMounted(async () => {
  datos.value = await JsonbaseService.cargarInvitados()
})

// Unimos todas las listas para el dashboard
const todosLosInvitados = computed(() => [
  ...datos.value.girlfriend.map(g => ({ ...g, lado: 'Novia' })),
  ...datos.value.boyfriend.map(b => ({ ...b, lado: 'Novio' }))
])

// Filtramos por el buscador
const invitadosFiltrados = computed(() => {
  const query = filtroBusqueda.value.toLowerCase().trim()
  return todosLosInvitados.value.filter(inv => 
    inv.name.toLowerCase().includes(query)
  )
})

// AGRUPACIÓN POR FAMILIAS
const gruposDeFamilia = computed(() => {
  const grupos: Record<string, any[]> = {}
  
  invitadosFiltrados.value.forEach(inv => {
    const key = inv.familyId || 'sin-familia'
    if (!grupos[key]) grupos[key] = []
    grupos[key].push(inv)
  })
  
  return grupos
})

// FUNCIÓN PARA EXPORTAR A EXCEL (CSV)
const exportarCSV = () => {
  const encabezados = ['Nombre', 'Genero', 'Lado', 'Familia ID']
  const filas = todosLosInvitados.value.map(inv => [
    inv.name,
    inv.gender || 'N/A',
    inv.lado,
    inv.familyId || 'Individual'
  ])

  const contenido = [encabezados, ...filas]
    .map(e => e.join(","))
    .join("\n")

  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", "lista_invitados_boda.csv")
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div class="dashboard">
    <div class="header-dash">
      <h2>📊 Resumen de Invitados</h2>
      <div class="actions">
        <input v-model="filtroBusqueda" placeholder="Buscar invitado..." class="search-input">
        <button @click="exportarCSV" class="btn-export">📥 Exportar CSV</button>
        <button @click="$emit('volver')" class="btn-close">Cerrar</button>
      </div>
    </div>

    <div class="cards-grid">
      <div v-for="(miembros, key) in gruposDeFamilia" :key="key" class="family-card">
        <h3 class="family-title">
          {{ key === 'sin-familia' ? '👤 Individuales' : '🏠 Grupo Familiar' }}
          <span v-if="key !== 'sin-familia' && miembros[0].name.includes(' ')" class="surname">
            ({{ miembros[0].name.split(' ').slice(-1)[0] }})
          </span>
        </h3>
        <ul class="family-list">
          <li v-for="inv in miembros" :key="inv.id" :class="inv.gender.toLowerCase()">
            <span class="side-badge" :class="inv.lado.toLowerCase()">{{ inv.lado[0] }}</span>
            {{ inv.name }}
          </li>
        </ul>
        <div class="footer-card">Total: {{ miembros.length }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard { padding: 2rem; background: #0a0a0a; min-height: 100vh; color: white; }
.actions{
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-dash {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.search-input {
  padding: 0.6rem;
  border-radius: 8px;
  border: 1px solid #333;
  background: #1a1a1a;
  color: white;
  width: 250px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.family-card {
  background: #1a1a1a;
  border-radius: 12px;
  padding: 1.2rem;
  border-left: 5px solid #ff4d4d;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
}

.family-title { font-size: 0.9rem; color: #888; text-transform: uppercase; margin-bottom: 1rem; }

.family-list { list-style: none; padding: 0; margin: 0; }

.family-list li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #2a2a2a;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.side-badge {
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: bold;
}
.side-badge.novia { background: #ff4d91; color: white; }
.side-badge.novio { background: #4d91ff; color: white; }

.btn-export { background: #27ae60; color: white; border: none; padding: 0.6rem 1rem; border-radius: 8px; cursor: pointer; margin-right: 10px; }
.btn-close { background: #444; color: white; border: none; padding: 0.6rem 1rem; border-radius: 8px; cursor: pointer; }

.footer-card { margin-top: 1rem; font-size: 0.8rem; color: #555; text-align: right; }
</style>
