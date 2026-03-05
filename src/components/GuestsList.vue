<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import JsonbaseService from '../services/jsonbase.service.ts'
import type { GuestsDB, Guest } from '../services/jsonbase.service.ts'

const props = defineProps<{ tipo: 'boyfriend' | 'girlfriend' }>()
const emit = defineEmits(['volver'])

const datos = ref<GuestsDB>({ girlfriend: [], boyfriend: [] })
const nuevoNombre = ref('')
const nuevoGenero = ref<'Dama' | 'Caballero' | ''>('')

// Lógica de Familia
const isFamilyMode = ref(false)
const currentFamilyId = ref<string | null>(null)

// --- PUNTO 3: MIGRACIÓN/LIMPIEZA AL CARGAR ---
onMounted(async () => {
  const rawData = await JsonbaseService.cargarInvitados()
  const limpiarLista = (lista: any[]) => lista.map(g => ({
    ...g, 
    gender: g.gender || '' 
  }))

  datos.value = {
    girlfriend: limpiarLista(rawData.girlfriend || []),
    boyfriend: limpiarLista(rawData.boyfriend || [])
  }
})

// --- PUNTO 2: COMPUTED SEGURO ---
// Usamos este computed en el v-for de la tabla en lugar de "datos[tipo]"
const listaFiltradaSegura = computed(() => {
  const lista = datos.value[props.tipo] || []
  return lista.map(invitado => ({
    ...invitado,
    gender: invitado.gender || '' // Doble validación por seguridad
  }))
})

// Contadores dinámicos actualizados para que siempre lean del estado actual
const counterMines = computed(() => listaFiltradaSegura.value.length)
const counterTotal = computed(() => datos.value.boyfriend.length + datos.value.girlfriend.length)

const toggleFamilyMode = () => {
  isFamilyMode.value = !isFamilyMode.value
  currentFamilyId.value = isFamilyMode.value ? `fam-${Date.now()}` : null
}

const agregar = async () => {
  if (!nuevoNombre.value.trim()) return;

  // 1. Normalizar el nombre para la búsqueda (quitar espacios y pasar a minúsculas)
  const nombreBusqueda = nuevoNombre.value.trim().toLowerCase();

  // 2. Verificar si ya existe en cualquiera de las dos listas
  const existeEnGirlfriend = datos.value.girlfriend.some(g => g.name.toLowerCase() === nombreBusqueda);
  const existeEnBoyfriend = datos.value.boyfriend.some(b => b.name.toLowerCase() === nombreBusqueda);

  if (existeEnGirlfriend || existeEnBoyfriend) {
    alert(`⚠️ El invitado "${nuevoNombre.value}" ya está en la lista.`);
    return; // Detenemos la ejecución aquí
  }

  // 3. Si no existe, procedemos con el guardado normal
  const nuevo: Guest = { 
    id: JsonbaseService.generarId(), 
    name: nuevoNombre.value.trim(), // Guardamos el nombre limpio
    gender: nuevoGenero.value,
    familyId: currentFamilyId.value || undefined 
  };

  datos.value[props.tipo].push(nuevo);
  const exito = await JsonbaseService.guardarInvitados(datos.value);
  
  if (exito) {
    nuevoNombre.value = '';
  } else {
    alert("Hubo un error al guardar en la base de datos.");
  }
};

const eliminar = async (id: number) => {
  datos.value[props.tipo] = datos.value[props.tipo].filter(i => i.id !== id)
  await JsonbaseService.guardarInvitados(datos.value)
}

const getFamilyStyle = (familyId?: string) => {
  if (!familyId) return {}
  const hash = familyId.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0)
  // Usamos un fondo muy sutil para agrupar familias
  return { backgroundColor: `hsla(${hash % 360}, 40%, 30%, 0.2)` }
}
</script>

<template>
  <div class="view">
    <button class="btn-back" @click="$emit('volver')">← Volver</button>
    
    <div class="row">
      <h1>Invitados de {{ tipo === 'boyfriend' ? 'Oliver' : 'Analucía' }}</h1>
      <div class="circle-box-info">
        <div class="circle-info">
          <h2>{{ counterMines }}</h2>
          <p>Miembros</p>
        </div>
        <div class="circle-info">
          <h2>{{ counterTotal }}</h2>
          <p>Total</p>
        </div>
      </div>
    </div>
    
    <div class="form" :class="{ 'family-active': isFamilyMode }">
      <div class="input-group">
        <input v-model="nuevoNombre" placeholder="Nombre del invitado" @keyup.enter="agregar" class="input-name">
        
        <select v-model="nuevoGenero" class="select-gender">
          <option value=""  >Sin Especificar</option>
          <option value="Dama">Dama</option>
          <option value="Caballero">Caballero</option>
        </select>
        
        <button @click="agregar" class="btn-add">Agregar</button>
      </div>

      <div class="family-controls">
        <button @click="toggleFamilyMode" :class="isFamilyMode ? 'btn-fam-on' : 'btn-fam-off'">
          {{ isFamilyMode ? '📌 Modo Familia Activo' : '👥 Empezar Familia' }}
        </button>
        <small v-if="isFamilyMode"> Todos los agregados ahora serán del mismo grupo.</small>
      </div>
    </div>

    <table class="table">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Tipo</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="invitado in listaFiltradaSegura" :key="invitado.id" :style="getFamilyStyle(invitado.familyId)">
          <td>
            <span :class="['dot', (invitado.gender || 'Dama').toLowerCase()]"></span>
            {{ invitado.name }}
            <small v-if="invitado.familyId" class="fam-tag">🏠 Familia</small>
          </td>
          <td>{{ invitado.gender }}</td>
          <td><button class="btn-del" @click="eliminar(invitado.id)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* Tus estilos aquí */
.view{
  height: 100vh;
  width: 100%;
}

.input-name{
  padding: 0.6em;
  font-size: 1em;
  margin-right: 0.5em;
  border-radius: 0.5em;
  width: 60%;
}

.form{
  background: #141212;
  padding: 1em;
  border-radius: 0.5em;
  margin: 1em 0;
}

.row{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2em;
  gap: 2em;
}

.circle-box-info{
  display: flex;
  gap: 1em;
}

.circle-info{
  background: #141212;
  padding: 1em;
  border-radius: 50%;
  width: 5em;
  height: 5em;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.circle-info h2{
  margin: 0;
}

.circle-info p{
  margin: 0;
  font-size: 0.9em;
}

.circle-info:nth-child(1){
  background: #ff4d4d;
}



.btn-back { margin-bottom: 1em; border: none; font-size: 1.2em; cursor: pointer; float: left;
  background: #141212;
}


.btn-del {  border: none;  cursor: pointer; 
  background: transparent;
  color: #ff4d4d;
}


/* pretty table styles*/
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th, .table td {
  padding: 0.75em;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.table tbody tr:hover {
  background-color: #1a1a1a;
  cursor: pointer;
}


.family-active {
  border: 2px dashed #ff4d4d;
  background: #1a1a1a !important;
}

.select-gender {
  padding: 0.6em;
  border-radius: 0.5em;
  margin-right: 0.5em;
  background: #222;
  color: white;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
}
.dot.dama { background: #ff4d91; }
.dot.caballero { background: #4d91ff; }

.fam-tag {
  background: #333;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.7em;
  margin-left: 10px;
}

.family-controls {
  margin-top: 10px;
}

.btn-fam-on { background: #ff4d4d; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
.btn-fam-off { background: #444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }








</style>
