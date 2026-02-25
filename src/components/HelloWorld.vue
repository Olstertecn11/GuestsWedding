<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ msg: string }>()

const count = ref(0)
</script>

<template>

  <div class="box-container">
    <div class="box boyfriend">
      <h2 class="box-title">OLIVER</h2>
    </div>
    <div class="box girlfriend">
      <h2 class="box-title">ANALUCIA</h2>
    </div>
  </div>


</template>

<style scoped>

/* for all use em, rem, vw, vh for responsive design*/
.box-container{
  display: flex;
  gap: 8em;
}
.box{
  width: 20em;
  height: 20em;
  border-radius: 1em;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
}

.box.girlfriend{
  background-color: white;
  color: black;
}
.box.boyfriend{
  background-color: black;
  color: white;
}

</style>
