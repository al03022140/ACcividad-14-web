import { computed, ref } from './vue.js';

const API_BASE = 'http://localhost:8000/api/robotics-kits';

export default {
  name: 'VistaDos',
  setup() {
    const kits = ref([
      { id: 'KIT-101', name: 'Alpha Explorer' },
      { id: 'KIT-205', name: 'Servo Master' },
      { id: 'KIT-310', name: 'Nano Rover' },
      { id: 'KIT-415', name: 'Aero Bot' },
    ]);
    const selectedKitId = ref(kits.value[0]?.id ?? '');
    const newKitName = ref('');
    const status = ref({ type: '', message: '' });
    const loading = ref(false);

    const selectedKit = computed(() => kits.value.find((kit) => kit.id === selectedKitId.value));

    const setStatus = (type, message) => {
      status.value = { type, message };
    };

    const updateKitNameLocally = (name) => {
      const kit = kits.value.find((item) => item.id === selectedKitId.value);
      if (kit) {
        kit.name = name;
      }
    };

    const updateKit = async () => {
      if (!selectedKitId.value) {
        setStatus('error', 'Selecciona un kit antes de actualizar.');
        return;
      }
      if (!newKitName.value.trim()) {
        setStatus('error', 'Escribe el nuevo nombre del kit.');
        return;
      }

      loading.value = true;
      setStatus('', '');

      try {
        const response = await fetch(`${API_BASE}/${encodeURIComponent(selectedKitId.value)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ name: newKitName.value.trim() }),
        });

        if (!response.ok) {
          throw new Error('No se pudo actualizar el kit. Revisa la API.');
        }

        const payload = await response.json().catch(() => ({}));
        const updatedName = payload?.name || newKitName.value.trim();
        updateKitNameLocally(updatedName);
        setStatus('success', `Kit ${selectedKitId.value} actualizado correctamente.`);
        newKitName.value = '';
      } catch (error) {

        const msg = (error && error.message) || String(error);
        const networkIndicators = ['Failed to fetch', 'NetworkError', 'network timeout', 'Network request failed'];
        const isNetwork = networkIndicators.some((frag) => msg.includes(frag));

        if (isNetwork) {
          setStatus(
            'error',
            'No se pudo conectar con la API en http://localhost:8000. Comprueba que Laravel esté levantado y que CORS permita tu origen.'
          );
        } else {
          setStatus('error', msg || 'Ocurrió un error con la API.');
        }
      } finally {
        loading.value = false;
      }
    };

    return {
      kits,
      selectedKitId,
      newKitName,
      status,
      loading,
      selectedKit,
      updateKit,
    };
  },
  template: `
    <section style="max-width: 560px;">
      <h1>Vista 2: Actualizar kit robótico</h1>
      <p>Selecciona el kit y asigna el nuevo nombre para enviar la actualización a tu API de Laravel.</p>

      <form @submit.prevent="updateKit" style="display: flex; flex-direction: column; gap: 12px; margin-top: 16px;">
        <label style="display: flex; flex-direction: column; gap: 6px;">
          Kit disponible
          <select v-model="selectedKitId" style="padding: 8px;">
            <option disabled value="">Selecciona un kit</option>
            <option v-for="kit in kits" :key="kit.id" :value="kit.id">
              {{ kit.id }} — {{ kit.name }}
            </option>
          </select>
        </label>

        <label style="display: flex; flex-direction: column; gap: 6px;">
          Nuevo nombre
          <input
            v-model="newKitName"
            type="text"
            placeholder="Ej. Rover autónomo"
            style="padding: 8px;"
          />
        </label>

        <button type="submit" :disabled="loading" style="padding: 10px 16px; align-self: flex-start;">
          {{ loading ? 'Actualizando…' : 'Actualizar kit' }}
        </button>
      </form>

      <div v-if="selectedKit" style="margin-top: 16px;">
        <strong>Kit seleccionado:</strong>
        <p>{{ selectedKit.id }} — {{ selectedKit.name }}</p>
      </div>

      <p
        v-if="status.message"
        :style="{
          color: status.type === 'success' ? '#0f8a14' : '#b42318',
          marginTop: '16px',
        }"
      >
        {{ status.message }}
      </p>
    </section>
  `,
};