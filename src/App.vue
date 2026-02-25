<script setup lang="ts">
import { ref } from 'vue'
import ListaInvitados from './components/GuestsList.vue'

// null = home, 'boyfriend' = lista Oliver, 'girlfriend' = lista Analucia
const vistaActiva = ref<'boyfriend' | 'girlfriend' | null>(null)

const navegarA = (tipo: 'boyfriend' | 'girlfriend' | null) => {
  vistaActiva.value = tipo
}
</script>

<template>
  <div v-if="!vistaActiva" class="box-container">
    <div class="box boyfriend" @click="navegarA('boyfriend')">
      <h2 class="box-title">OLIVER</h2>
    </div>
    <div class="box girlfriend" @click="navegarA('girlfriend')">
      <h2 class="box-title">ANALUCIA</h2>
    </div>
  </div>

  <ListaInvitados 
    v-else 
    :tipo="vistaActiva" 
    @volver="navegarA(null)" 
  />
</template>

<style scoped>
/* Aquí mantén tus estilos de .box-container y .box que ya tenías */
.box-container { display: flex; gap: 4em; justify-content: center; align-items: center; height: 100vh; }
.box { width: 15em; height: 15em; border-radius: 1em; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.3s; }
.box:hover { transform: scale(1.1); }
.boyfriend { background: black; color: white; }
.girlfriend { background: white; color: black; border: 1px solid #ddd; }
</style>
