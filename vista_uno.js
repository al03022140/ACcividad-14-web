import { ref } from './vue.js';

const API_BASE = 'https://pokeapi.co/api/v2/pokemon/';

export default {
  name: 'VistaUno',
  setup() {
    const pokemonQuery = ref('');
    const pokemonData = ref(null);
    const loading = ref(false);
    const errorMessage = ref('');

    const normalizeName = (value) => value.trim().toLowerCase();

    const fetchPokemon = async () => {
      const query = normalizeName(pokemonQuery.value);
      if (!query) {
        errorMessage.value = 'Escribe el nombre de un Pokémon.';
        pokemonData.value = null;
        return;
      }

      loading.value = true;
      errorMessage.value = '';
      pokemonData.value = null;

      try {
        const response = await fetch(`${API_BASE}${encodeURIComponent(query)}`);
        if (!response.ok) {
          throw new Error('No se encontró ese Pokémon.');
        }
        const payload = await response.json();
        const officialArtwork = payload?.sprites?.other?.['official-artwork']?.front_default;
        const fallbackImage = payload?.sprites?.front_default;
        pokemonData.value = {
          displayName: payload?.name ? payload.name.charAt(0).toUpperCase() + payload.name.slice(1) : query,
          image: officialArtwork || fallbackImage || '',
        };
      } catch (error) {
        errorMessage.value = error.message || 'Algo salió mal consultando el Pokémon.';
      } finally {
        loading.value = false;
      }
    };

    return {
      pokemonQuery,
      pokemonData,
      loading,
      errorMessage,
      fetchPokemon,
    };
  },
  template: `
    <section style="max-width: 520px;">
      <h1>Vista 1: Buscador de Pokémon</h1>
      <p>Escribe el nombre oficial (en inglés) del Pokémon que quieres consultar.</p>
      <form @submit.prevent="fetchPokemon" style="display: flex; gap: 12px; margin-top: 12px;">
        <input
          type="text"
          v-model="pokemonQuery"
          style="flex: 1; padding: 8px;"
        />
        <button type="submit" :disabled="loading" style="padding: 8px 16px;">
          {{ loading ? 'Buscando...' : 'Buscar' }}
        </button>
      </form>
      <p v-if="errorMessage" style="color: #b42318; margin-top: 12px;">{{ errorMessage }}</p>
      <div v-else-if="pokemonData" style="margin-top: 16px; text-align: center;">
        <h2 style="margin-bottom: 8px;">{{ pokemonData.displayName }}</h2>
        <img
          v-if="pokemonData.image"
          :src="pokemonData.image"
          :alt="pokemonData.displayName"
          style="max-width: 320px; width: 100%;"
        />
        <p v-else>No hay imagen disponible para este registro.</p>
      </div>
    </section>
  `,
};