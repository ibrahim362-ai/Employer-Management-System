import { Employee } from '../models/employee.model.js';

/**
 * Electron-based Storage Service
 * Uses SQLite via Electron IPC for desktop persistence
 * Falls back to IndexedDB for web version
 */
export class StorageService {
  private isElectron: boolean;
  private dbName = 'EmployerManagementDB';
  private storeName = 'employees';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  constructor() {
    // Check if running in Electron
    this.isElectron = !!(window as any).electronAPI;
  }

  async init(): Promise<void> {
    if (this.isElectron) {
      // Electron version - database is initialized in main process
      console.log('Using Electron SQLite storage');
    } else {
      // Web version - use IndexedDB
      console.log('Using IndexedDB storage');
      await this.initIndexedDB();
    }
  }

  private async initIndexedDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
    });
  }

  async getAll<T>(): Promise<T[]> {
    if (this.isElectron) {
      try {
        return await (window as any).electronAPI.db.getAllEmployees();
      } catch (error) {
        console.error('Error fetching employees from Electron:', error);
        throw error;
      }
    } else {
      return this.getAllIndexedDB<T>();
    }
  }

  private async getAllIndexedDB<T>(): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async save<T extends { id: string }>(item: T): Promise<void> {
    if (this.isElectron) {
      try {
        await (window as any).electronAPI.db.createEmployee(item);
      } catch (error) {
        console.error('Error saving employee to Electron:', error);
        throw error;
      }
    } else {
      return this.saveIndexedDB(item);
    }
  }

  private async saveIndexedDB<T>(item: T): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(item);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async saveAll<T extends { id: string }>(items: T[]): Promise<void> {
    if (this.isElectron) {
      try {
        await (window as any).electronAPI.db.bulkImportEmployees(items);
      } catch (error) {
        console.error('Error bulk importing employees to Electron:', error);
        throw error;
      }
    } else {
      return this.saveAllIndexedDB(items);
    }
  }

  private async saveAllIndexedDB<T>(items: T[]): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      items.forEach(item => store.put(item));

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async delete(id: string): Promise<void> {
    if (this.isElectron) {
      try {
        await (window as any).electronAPI.db.deleteEmployee(id);
      } catch (error) {
        console.error('Error deleting employee from Electron:', error);
        throw error;
      }
    } else {
      return this.deleteIndexedDB(id);
    }
  }

  private async deleteIndexedDB(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear(): Promise<void> {
    if (this.isElectron) {
      try {
        await (window as any).electronAPI.db.clearAllEmployees();
      } catch (error) {
        console.error('Error clearing employees from Electron:', error);
        throw error;
      }
    } else {
      return this.clearIndexedDB();
    }
  }

  private async clearIndexedDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update an existing employee
   */
  async update<T extends { id: string }>(id: string, item: Partial<T>): Promise<void> {
    if (this.isElectron) {
      try {
        await (window as any).electronAPI.db.updateEmployee(id, item);
      } catch (error) {
        console.error('Error updating employee in Electron:', error);
        throw error;
      }
    } else {
      // For IndexedDB, we need to get the existing item, merge, and put it back
      return new Promise((resolve, reject) => {
        if (!this.db) {
          reject(new Error('Database not initialized'));
          return;
        }

        const transaction = this.db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const getRequest = store.get(id);

        getRequest.onsuccess = () => {
          const existing = getRequest.result;
          if (existing) {
            const updated = { ...existing, ...item };
            const putRequest = store.put(updated);
            putRequest.onsuccess = () => resolve();
            putRequest.onerror = () => reject(putRequest.error);
          } else {
            reject(new Error('Item not found'));
          }
        };

        getRequest.onerror = () => reject(getRequest.error);
      });
    }
  }
}

export const storageService = new StorageService();
