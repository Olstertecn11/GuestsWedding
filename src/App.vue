<script setup lang="ts">
import { ref } from 'vue'
import Dashboard from './components/Dashboard.vue'
import GuestsList from './components/GuestsList.vue'

const vistaActiva = ref<'boyfriend' | 'girlfriend' | 'dashboard' | null>(null)
</script>

<template>
  <div v-if="!vistaActiva" class="home">
    <div class="content-container">

     <div class="box-container">
        <div @click="vistaActiva = 'boyfriend'" class="box boyfriend">OLIVER</div>
        <div @click="vistaActiva = 'girlfriend'" class="box girlfriend">ANALUCIA</div>
     </div>
        <button @click="vistaActiva = 'dashboard'" class="btn-dash-main">📊 Ver Dashboard Global</button>
    </div>
  </div>

  <Dashboard v-else-if="vistaActiva === 'dashboard'" @volver="vistaActiva = null" />
  <GuestsList v-else :tipo="vistaActiva" @volver="vistaActiva = null" />
</template>

<style scoped>
/* Aquí mantén tus estilos de .box-container y .box que ya tenías */
.content-container{
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.btn-dash-main{
  margin-top: 3em;
  padding: 0.8em 1.5em;
  font-size: 1.2em;
  border-radius: 0.5em;
  background: #141212;
  color: white;
  border: none;
  cursor: pointer;
}
.box-container { display: flex; gap: 4em; justify-content: center; align-items: center;  }
.box { width: 15em; height: 15em; border-radius: 1em; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.3s; }
.box:hover { transform: scale(1.1); }
.boyfriend { background: black; color: white; }
.girlfriend { background: white; color: black; border: 1px solid #ddd; }
</style>
