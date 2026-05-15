import { Employee } from '../models/employee.model.js';
import { generateId } from '../utils/helpers.js';

// Define the shape of global variables added by CDNs
declare const XLSX: any;
declare const saveAs: any;

/**
 * Electron-enhanced Excel Service
 * Uses native Electron file dialogs for save/open operations
 * Falls back to browser APIs for web version
 */
export class ExcelService {
  private isElectron: boolean;

  constructor() {
    this.isElectron = !!(window as any).electronAPI;
  }

  /**
   * Export employees to Excel with native file dialog (Electron)
   * or browser download (Web)
   */
  async exportToExcel(employees: Employee[], filename = 'employees_export.xlsx'): Promise<void> {
    if (employees.length === 0) {
      console.warn('No employees to export');
      return;
    }

    const dataToExport = employees.map(emp => ({
      'Name': emp.fullName,
      'Email': emp.email,
      'Phone': emp.phone,
      'Age': emp.age,
      'Department': emp.department,
      'Position': emp.position,
      'Salary': emp.salary,
      'Join Date': emp.joinDate
    }));

    if (this.isElectron) {
      await this.exportToExcelElectron(dataToExport, filename);
    } else {
      this.exportToExcelWeb(dataToExport, filename);
    }
  }

  /**
   * Export to Excel using Electron native dialog
   */
  private async exportToExcelElectron(data: any[], filename: string): Promise<void> {
    try {
      const result = await (window as any).electronAPI.file.saveExcel(data, filename);

      if (result.success) {
        console.log('Excel file saved to:', result.filePath);
        // Show success notification
        this.showNotification('success', `File saved successfully to ${result.filePath}`);
      } else if (result.canceled) {
        console.log('Export canceled by user');
      }
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      this.showNotification('error', 'Failed to export Excel file');
      throw error;
    }
  }

  /**
   * Export to Excel using browser download
   */
  private exportToExcelWeb(data: any[], filename: string): void {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
      });

      saveAs(blob, filename);
      console.log('Excel file downloaded');
      this.showNotification('success', 'Excel file downloaded successfully');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      this.showNotification('error', 'Failed to export Excel file');
      throw error;
    }
  }

  /**
   * Import employees from Excel file
   */
  async importFromExcel(file?: File): Promise<Employee[]> {
    if (this.isElectron && !file) {
      return this.importFromExcelElectron();
    } else if (file) {
      return this.importFromExcelFile(file);
    } else {
      throw new Error('No file provided for import');
    }
  }

  /**
   * Import from Excel using Electron file dialog
   */
  private async importFromExcelElectron(): Promise<Employee[]> {
    try {
      const result = await (window as any).electronAPI.file.openFile({
        title: 'Import Employees from Excel',
        filters: [
          { name: 'Excel Files', extensions: ['xlsx', 'xls', 'csv'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (result.success && result.filePath) {
        const fileData = await (window as any).electronAPI.file.readFile(result.filePath);
        return this.parseExcelData(fileData);
      } else if (result.canceled) {
        console.log('Import canceled by user');
        return [];
      }

      throw new Error('Failed to open file');
    } catch (error) {
      console.error('Error importing from Excel:', error);
      this.showNotification('error', 'Failed to import Excel file');
      throw error;
    }
  }

  /**
   * Import from Excel file (web version)
   */
  private async importFromExcelFile(file: File): Promise<Employee[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

          const employees = this.parseExcelData(jsonData);
          resolve(employees);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Parse Excel data into Employee objects
   */
  private parseExcelData(jsonData: any[]): Employee[] {
    return jsonData
      .map(row => ({
        id: generateId(),
        fullName: row['Name'] || row['name'] || row['Full Name'] || row['full name'] || '',
        email: row['Email'] || row['email'] || '',
        phone: String(row['Phone'] || row['phone'] || ''),
        age: Number(row['Age'] || row['age'] || 0),
        department: row['Department'] || row['department'] || '',
        position: row['Position'] || row['position'] || '',
        salary: Number(row['Salary'] || row['salary'] || 0),
        joinDate: row['Join Date'] || row['joinDate'] || row['join date'] || new Date().toISOString().split('T')[0],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }))
      .filter(emp => emp.fullName !== '');
  }

  /**
   * Export all data as JSON backup
   */
  async exportAsJson(employees: Employee[], filename = 'employees_backup.json'): Promise<void> {
    if (this.isElectron) {
      await this.exportAsJsonElectron(employees, filename);
    } else {
      this.exportAsJsonWeb(employees, filename);
    }
  }

  /**
   * Export JSON using Electron native dialog
   */
  private async exportAsJsonElectron(data: Employee[], filename: string): Promise<void> {
    try {
      const result = await (window as any).electronAPI.file.exportJson(data, filename);

      if (result.success) {
        console.log('JSON backup saved to:', result.filePath);
        this.showNotification('success', `Backup saved successfully to ${result.filePath}`);
      } else if (result.canceled) {
        console.log('Export canceled by user');
      }
    } catch (error) {
      console.error('Error exporting JSON:', error);
      this.showNotification('error', 'Failed to export backup');
      throw error;
    }
  }

  /**
   * Export JSON using browser download
   */
  private exportAsJsonWeb(data: Employee[], filename: string): void {
    try {
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      saveAs(blob, filename);
      console.log('JSON backup downloaded');
      this.showNotification('success', 'Backup downloaded successfully');
    } catch (error) {
      console.error('Error exporting JSON:', error);
      this.showNotification('error', 'Failed to export backup');
      throw error;
    }
  }

  /**
   * Import from JSON backup
   */
  async importFromJson(file?: File): Promise<Employee[]> {
    if (this.isElectron && !file) {
      return this.importFromJsonElectron();
    } else if (file) {
      return this.importFromJsonFile(file);
    } else {
      throw new Error('No file provided for import');
    }
  }

  /**
   * Import JSON using Electron file dialog
   */
  private async importFromJsonElectron(): Promise<Employee[]> {
    try {
      const result = await (window as any).electronAPI.file.openFile({
        title: 'Import Backup from JSON',
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (result.success && result.filePath) {
        const data = await (window as any).electronAPI.file.readFile(result.filePath);
        return Array.isArray(data) ? data : [];
      } else if (result.canceled) {
        console.log('Import canceled by user');
        return [];
      }

      throw new Error('Failed to open file');
    } catch (error) {
      console.error('Error importing JSON:', error);
      this.showNotification('error', 'Failed to import backup');
      throw error;
    }
  }

  /**
   * Import from JSON file (web version)
   */
  private async importFromJsonFile(file: File): Promise<Employee[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          const data = JSON.parse(e.target.result);
          resolve(Array.isArray(data) ? data : []);
        } catch (error) {
          reject(new Error('Invalid JSON file'));
        }
      };

      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  }

  /**
   * Show notification (placeholder - integrate with your notification system)
   */
  private showNotification(type: 'success' | 'error' | 'info', message: string): void {
    // This should integrate with your existing notification system
    console.log(`[${type.toUpperCase()}] ${message}`);
    // You can dispatch a custom event or call your notification service here
  }
}

export const excelService = new ExcelService();
