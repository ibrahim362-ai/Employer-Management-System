import { generateId } from '../utils/helpers.js';

export interface AppDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string;
  uploadDate: number;
}

export class FileService {
  private documents: AppDocument[] = [];
  private dbName = 'EmployerDocsDB';
  private storeName = 'documents';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;
  private listeners: Array<() => void> = [];

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);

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

  async loadDocuments(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('DB not initialized'));
        return;
      }
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        this.documents = request.result;
        this.notifyListeners();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  getDocuments(): AppDocument[] {
    return this.documents;
  }

  async addDocument(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const doc: AppDocument = {
          id: generateId(),
          name: file.name,
          size: file.size,
          type: file.type || file.name.split('.').pop() || 'unknown',
          dataUrl: reader.result as string,
          uploadDate: Date.now()
        };

        try {
          if (!this.db) throw new Error('DB not initialized');
          const transaction = this.db.transaction([this.storeName], 'readwrite');
          const store = transaction.objectStore(this.storeName);
          store.put(doc);
          
          transaction.oncomplete = () => {
            this.documents.push(doc);
            this.notifyListeners();
            resolve();
          };
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsDataURL(file);
    });
  }

  async deleteDocument(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('DB not initialized'));
        return;
      }
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.documents = this.documents.filter(d => d.id !== id);
        this.notifyListeners();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  downloadDocument(id: string): void {
    const doc = this.documents.find(d => d.id === id);
    if (!doc) return;

    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l());
  }
}

export const fileService = new FileService();
