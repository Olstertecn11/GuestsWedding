// // src/test-jsonbase.ts
// import jsonbaseService from '../services/jsonbase.service';
//
// async function test() {
//   console.log('🔍 Probando conexión a jsonbase...');
//
//   // 1. Probar conexión
//   const conecta = await jsonbaseService.probarConexion();
//   console.log('📡 Conexión:', conecta ? '✅ OK' : '❌ FALLO');
//
//   // 2. Cargar datos actuales
//   const datos = await jsonbaseService.cargarInvitados();
//   console.log('📥 Datos actuales:', datos);
//
//   // 3. Guardar datos de prueba
//   const datosPrueba = {
//     girlfriend: [{ id: 1, name: 'Invitada de prueba' }],
//     boyfriend: []
//   };
//
//   const guardado = await jsonbaseService.guardarInvitados(datosPrueba);
//   console.log('💾 Guardado:', guardado ? '✅ OK' : '❌ FALLO');
//
//   // 4. Verificar que se guardó
//   const datosVerificacion = await jsonbaseService.cargarInvitados();
//   console.log('📤 Datos verificados:', datosVerificacion);
// }
//
// // Ejecutar la prueba
// test().catch(console.error);
