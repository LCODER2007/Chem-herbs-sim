import type { Chemical, NigerianHerb, Equipment, Reaction } from '../types';

const DB_NAME = 'ChemLabDatabase';
const DB_VERSION = 1;

class DatabaseService {
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores
        if (!db.objectStoreNames.contains('chemicals')) {
          db.createObjectStore('chemicals', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('herbs')) {
          db.createObjectStore('herbs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('equipment')) {
          db.createObjectStore('equipment', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('reactions')) {
          db.createObjectStore('reactions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('experiments')) {
          db.createObjectStore('experiments', { keyPath: 'id' });
        }
      };
    });
  }

  async addChemical(chemical: Chemical): Promise<void> {
    return this.put('chemicals', chemical);
  }

  async addChemicals(chemicals: Chemical[]): Promise<void> {
    const store = this.getObjectStore('chemicals', 'readwrite');
    for (const chemical of chemicals) {
      await new Promise((resolve, reject) => {
        const request = store.put(chemical);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(undefined);
      });
    }
  }

  async getChemical(id: string): Promise<Chemical | null> {
    return this.get('chemicals', id) as Promise<Chemical | null>;
  }

  async getAllChemicals(): Promise<Chemical[]> {
    return this.getAll('chemicals') as Promise<Chemical[]>;
  }

  async addHerb(herb: NigerianHerb): Promise<void> {
    return this.put('herbs', herb);
  }

  async addHerbs(herbs: NigerianHerb[]): Promise<void> {
    const store = this.getObjectStore('herbs', 'readwrite');
    for (const herb of herbs) {
      await new Promise((resolve, reject) => {
        const request = store.put(herb);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(undefined);
      });
    }
  }

  async getHerb(id: string): Promise<NigerianHerb | null> {
    return this.get('herbs', id) as Promise<NigerianHerb | null>;
  }

  async getAllHerbs(): Promise<NigerianHerb[]> {
    return this.getAll('herbs') as Promise<NigerianHerb[]>;
  }

  async addEquipment(equipment: Equipment): Promise<void> {
    return this.put('equipment', equipment);
  }

  async addEquipments(equipments: Equipment[]): Promise<void> {
    const store = this.getObjectStore('equipment', 'readwrite');
    for (const eq of equipments) {
      await new Promise((resolve, reject) => {
        const request = store.put(eq);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(undefined);
      });
    }
  }

  async getEquipment(id: string): Promise<Equipment | null> {
    return this.get('equipment', id) as Promise<Equipment | null>;
  }

  async getAllEquipment(): Promise<Equipment[]> {
    return this.getAll('equipment') as Promise<Equipment[]>;
  }

  async addReaction(reaction: Reaction): Promise<void> {
    return this.put('reactions', reaction);
  }

  async addReactions(reactions: Reaction[]): Promise<void> {
    const store = this.getObjectStore('reactions', 'readwrite');
    for (const rx of reactions) {
      await new Promise((resolve, reject) => {
        const request = store.put(rx);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(undefined);
      });
    }
  }

  async getReaction(id: string): Promise<Reaction | null> {
    return this.get('reactions', id) as Promise<Reaction | null>;
  }

  async getAllReactions(): Promise<Reaction[]> {
    return this.getAll('reactions') as Promise<Reaction[]>;
  }

  private put(storeName: string, value: unknown): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getObjectStore(storeName, 'readwrite');
      const request = store.put(value);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(undefined);
    });
  }

  private get(storeName: string, key: string): Promise<unknown | null> {
    return new Promise((resolve, reject) => {
      const store = this.getObjectStore(storeName, 'readonly');
      const request = store.get(key);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  private getAll(storeName: string): Promise<unknown[]> {
    return new Promise((resolve, reject) => {
      const store = this.getObjectStore(storeName, 'readonly');
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  private getObjectStore(storeName: string, mode: IDBTransactionMode): IDBObjectStore {
    if (!this.db) throw new Error('Database not initialized');
    const transaction = this.db.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }
}

export const databaseService = new DatabaseService();
