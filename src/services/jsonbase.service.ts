export interface Guest {
  id: number;
  name: string;
  gender: 'Dama' | 'Caballero' | ''; // Nuevo campo
  familyId?: string;           // Nuevo campo para agrupar
}

export interface GuestsDB {
  girlfriend: Guest[];
  boyfriend: Guest[];
}

// Configuración para Firebase REST API
const CONFIG = {
  // La URL debe terminar en .json para que Firebase acepte la petición REST
  databaseURL: 'https://wedding-474e1-default-rtdb.firebaseio.com/invitados.json'
};

class JsonbaseService {

  // Prepara las opciones básicas para fetch (sin necesidad de secretos)
  private getFetchOptions(method: string, body?: any): RequestInit {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    return options;
  }

  // Cargar todos los invitados
  async cargarInvitados(): Promise<GuestsDB> {
    try {
      console.log('Cargando datos desde Firebase...');

      const response = await fetch(CONFIG.databaseURL);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      // Firebase devuelve null si la base de datos está vacía
      if (!data) {
        return { girlfriend: [], boyfriend: [] };
      }

      console.log('Datos recibidos:', data);

      return {
        girlfriend: data.girlfriend || [],
        boyfriend: data.boyfriend || []
      };
    } catch (error) {
      console.error('Error al cargar:', error);
      return { girlfriend: [], boyfriend: [] };
    }
  }

  // Guardar todos los invitados (Sobrescribe el nodo /invitados)
  async guardarInvitados(invitados: GuestsDB): Promise<boolean> {
    try {
      console.log('Guardando datos en Firebase...');

      const response = await fetch(
        CONFIG.databaseURL,
        this.getFetchOptions('PUT', invitados) // PUT reemplaza los datos actuales
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Respuesta de Firebase:', result);
      console.log('✅ Guardado exitoso en Firebase');
      return true;
    } catch (error) {
      console.error('❌ Error al guardar:', error);
      return false;
    }
  }

  // Probar la conexión
  async probarConexion(): Promise<boolean> {
    try {
      const response = await fetch(CONFIG.databaseURL);
      return response.ok;
    } catch {
      return false;
    }
  }

  generarId(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
  }
}

export default new JsonbaseService();
