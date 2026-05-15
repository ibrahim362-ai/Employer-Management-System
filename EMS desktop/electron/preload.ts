import { contextBridge, ipcRenderer } from 'electron';

// Expose secure IPC API to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  db: {
    getAllEmployees: () => ipcRenderer.invoke('db:get-all-employees'),
    getEmployee: (id: string) => ipcRenderer.invoke('db:get-employee', id),
    createEmployee: (employee: any) => ipcRenderer.invoke('db:create-employee', employee),
    updateEmployee: (id: string, employee: any) => ipcRenderer.invoke('db:update-employee', id, employee),
    deleteEmployee: (id: string) => ipcRenderer.invoke('db:delete-employee', id),
    bulkImportEmployees: (employees: any[]) => ipcRenderer.invoke('db:bulk-import-employees', employees),
    clearAllEmployees: () => ipcRenderer.invoke('db:clear-all-employees'),
  },

  // File operations
  file: {
    saveExcel: (data: any, filename: string) => ipcRenderer.invoke('file:save-excel', data, filename),
    openFile: (options: any) => ipcRenderer.invoke('file:open-file', options),
    readFile: (filePath: string) => ipcRenderer.invoke('file:read-file', filePath),
    exportJson: (data: any, filename: string) => ipcRenderer.invoke('file:export-json', data, filename),
  },

  // App info
  app: {
    getVersion: () => ipcRenderer.invoke('app:get-version'),
    getPath: (name: string) => ipcRenderer.invoke('app:get-path', name),
  },
});

// Type definitions for TypeScript
declare global {
  interface Window {
    electronAPI: {
      db: {
        getAllEmployees: () => Promise<any[]>;
        getEmployee: (id: string) => Promise<any>;
        createEmployee: (employee: any) => Promise<any>;
        updateEmployee: (id: string, employee: any) => Promise<any>;
        deleteEmployee: (id: string) => Promise<void>;
        bulkImportEmployees: (employees: any[]) => Promise<number>;
        clearAllEmployees: () => Promise<void>;
      };
      file: {
        saveExcel: (data: any, filename: string) => Promise<{ success: boolean; filePath?: string; canceled?: boolean }>;
        openFile: (options: any) => Promise<{ success: boolean; filePath?: string; canceled?: boolean }>;
        readFile: (filePath: string) => Promise<any>;
        exportJson: (data: any, filename: string) => Promise<{ success: boolean; filePath?: string; canceled?: boolean }>;
      };
      app: {
        getVersion: () => Promise<string>;
        getPath: (name: string) => Promise<string>;
      };
    };
  }
}

export {};
