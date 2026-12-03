// Datos de la LLM Architecture Gallery de Sebastian Raschka, https://sebastianraschka.com/llm-architecture-gallery/
// El JSON lo genera scripts/build-data.mjs. Los módulos del laboratorio lo leen de window.GALLERY.
import galeria from '@/data/galeria.json';

window.GALLERY = galeria;
