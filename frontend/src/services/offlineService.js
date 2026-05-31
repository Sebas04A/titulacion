const DB_NAME = 'reportes-quito-db';
const DB_VERSION = 1;

let dbInstance = null;

const getDB = () => {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Store para reportes consultados (caché de lectura)
      if (!db.objectStoreNames.contains('reports')) {
        db.createObjectStore('reports', { keyPath: 'properties.id' });
      }

      // Store para reportes pendientes de sincronizar (cola de escritura)
      if (!db.objectStoreNames.contains('pending_reports')) {
        db.createObjectStore('pending_reports', { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

/**
 * Servicio para gestionar la base de datos local IndexedDB y almacenar reportes offline.
 */
const offlineService = {
  /**
   * Guarda una lista de reportes en la caché local de IndexedDB.
   * @param {Array} reportsList - Array de reportes en formato GeoJSON o JSON plano.
   */
  async saveCachedReports(reportsList) {
    if (!reportsList || !Array.isArray(reportsList)) return;
    const db = await getDB();
    
    return new Promise((resolve, reject) => {
      const tx = db.transaction('reports', 'readwrite');
      const store = tx.objectStore('reports');
      
      reportsList.forEach(report => {
        store.put(report);
      });

      // Limitar a los últimos 100 reportes para cumplir con el RF-5.3
      const countRequest = store.count();
      countRequest.onsuccess = () => {
        if (countRequest.result > 100) {
          const openCursor = store.openCursor();
          let deleted = 0;
          const toDelete = countRequest.result - 100;
          
          openCursor.onsuccess = (e) => {
            const cursor = e.target.result;
            if (cursor && deleted < toDelete) {
              cursor.delete();
              deleted++;
              cursor.continue();
            }
          };
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  /**
   * Obtiene todos los reportes almacenados en la caché local.
   * @returns {Promise<Array>} Array de reportes
   */
  async getCachedReports() {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('reports', 'readonly');
      const store = tx.objectStore('reports');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Guarda un reporte nuevo pendiente en la cola IndexedDB.
   * @param {Object} reportData - JSON con titulo, descripcion, category_id, lat, lng, es_anonimo
   * @param {Blob} fotoBlob - Blob de la imagen comprimida (opcional)
   */
  async savePendingReport(reportData, fotoBlob) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pending_reports', 'readwrite');
      const store = tx.objectStore('pending_reports');
      
      store.add({
        data: reportData,
        foto: fotoBlob,
        timestamp: Date.now()
      });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  /**
   * Obtiene todos los reportes pendientes de sincronización.
   * @returns {Promise<Array>}
   */
  async getPendingReports() {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pending_reports', 'readonly');
      const store = tx.objectStore('pending_reports');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  /**
   * Elimina un reporte pendiente por su ID local una vez sincronizado.
   * @param {number} id - ID autoincremental de la cola
   */
  async deletePendingReport(id) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pending_reports', 'readwrite');
      const store = tx.objectStore('pending_reports');
      store.delete(id);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
};

export default offlineService;
