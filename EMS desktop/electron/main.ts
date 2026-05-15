import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import * as path from 'path';
import isDev from './is-dev';
import { DatabaseService } from './services/database.service';
import { FileService } from './services/file.service';

let mainWindow: BrowserWindow | null = null;
const databaseService = new DatabaseService();
const fileService = new FileService();

// Create the browser window
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    show: false,
  });

  // Start maximized
  mainWindow.maximize();

  // Load the app
  const startUrl = isDev
    ? `file://${path.join(__dirname, '../index.html')}`
    : `file://${path.join(__dirname, '../index.html')}`;

  mainWindow.loadURL(startUrl);

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App event listeners
app.on('ready', () => {
  // Disable CSP warning in development (it will be fixed when packaged)
  if (isDev) {
    process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';
  }
  
  databaseService.initialize();
  createWindow();
  createMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Create application menu
function createMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// ============================================
// IPC Handlers for Database Operations
// ============================================

// Get all employees
ipcMain.handle('db:get-all-employees', async () => {
  try {
    return await databaseService.getAllEmployees();
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
});

// Get single employee
ipcMain.handle('db:get-employee', async (_event: any, id: string) => {
  try {
    return await databaseService.getEmployee(id);
  } catch (error) {
    console.error('Error fetching employee:', error);
    throw error;
  }
});

// Create employee
ipcMain.handle('db:create-employee', async (_event: any, employee: any) => {
  try {
    return await databaseService.createEmployee(employee);
  } catch (error) {
    console.error('Error creating employee:', error);
    throw error;
  }
});

// Update employee
ipcMain.handle('db:update-employee', async (_event: any, id: string, employee: any) => {
  try {
    return await databaseService.updateEmployee(id, employee);
  } catch (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
});

// Delete employee
ipcMain.handle('db:delete-employee', async (_event: any, id: string) => {
  try {
    return await databaseService.deleteEmployee(id);
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
});

// Bulk import employees
ipcMain.handle('db:bulk-import-employees', async (_event: any, employees: any[]) => {
  try {
    return await databaseService.bulkImportEmployees(employees);
  } catch (error) {
    console.error('Error bulk importing employees:', error);
    throw error;
  }
});

// Clear all employees
ipcMain.handle('db:clear-all-employees', async () => {
  try {
    return await databaseService.clearAllEmployees();
  } catch (error) {
    console.error('Error clearing employees:', error);
    throw error;
  }
});

// ============================================
// IPC Handlers for File Operations
// ============================================

// Save Excel file with dialog
ipcMain.handle('file:save-excel', async (_event: any, data: any, filename: string) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: 'Save Excel File',
      defaultPath: filename,
      filters: [
        { name: 'Excel Files', extensions: ['xlsx'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (!result.canceled && result.filePath) {
      await fileService.saveExcelFile(result.filePath, data);
      return { success: true, filePath: result.filePath };
    }

    return { success: false, canceled: true };
  } catch (error) {
    console.error('Error saving Excel file:', error);
    throw error;
  }
});

// Open file dialog
ipcMain.handle('file:open-file', async (_event: any, options: any) => {
  try {
    const result = await dialog.showOpenDialog(mainWindow!, {
      title: options.title || 'Open File',
      filters: options.filters || [{ name: 'All Files', extensions: ['*'] }],
      properties: ['openFile'],
    });

    if (!result.canceled && result.filePaths.length > 0) {
      return { success: true, filePath: result.filePaths[0] };
    }

    return { success: false, canceled: true };
  } catch (error) {
    console.error('Error opening file dialog:', error);
    throw error;
  }
});

// Read file
ipcMain.handle('file:read-file', async (_event: any, filePath: string) => {
  try {
    return await fileService.readFile(filePath);
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
});

// Export data as JSON
ipcMain.handle('file:export-json', async (_event: any, data: any, filename: string) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: 'Export Data',
      defaultPath: filename,
      filters: [
        { name: 'JSON Files', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (!result.canceled && result.filePath) {
      await fileService.saveJsonFile(result.filePath, data);
      return { success: true, filePath: result.filePath };
    }

    return { success: false, canceled: true };
  } catch (error) {
    console.error('Error exporting JSON:', error);
    throw error;
  }
});

// ============================================
// IPC Handlers for App Info
// ============================================

ipcMain.handle('app:get-version', () => {
  return app.getVersion();
});

ipcMain.handle('app:get-path', (_event: any, name: string) => {
  return app.getPath(name as any);
});
