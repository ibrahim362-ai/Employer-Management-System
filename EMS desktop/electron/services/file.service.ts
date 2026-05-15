import * as fs from 'fs/promises';
import * as path from 'path';
import * as XLSX from 'xlsx';

export class FileService {
  /**
   * Save Excel file
   */
  async saveExcelFile(filePath: string, data: any[]): Promise<void> {
    try {
      // Ensure directory exists
      const dir = path.dirname(filePath);
      await fs.mkdir(dir, { recursive: true });

      // Create workbook
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');

      // Write file
      XLSX.writeFile(workbook, filePath);
      console.log('Excel file saved successfully:', filePath);
    } catch (error) {
      console.error('Error saving Excel file:', error);
      throw error;
    }
  }

  /**
   * Save JSON file
   */
  async saveJsonFile(filePath: string, data: any): Promise<void> {
    try {
      // Ensure directory exists
      const dir = path.dirname(filePath);
      await fs.mkdir(dir, { recursive: true });

      // Write file
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log('JSON file saved successfully:', filePath);
    } catch (error) {
      console.error('Error saving JSON file:', error);
      throw error;
    }
  }

  /**
   * Read file
   */
  async readFile(filePath: string): Promise<any> {
    try {
      const ext = path.extname(filePath).toLowerCase();

      if (ext === '.json') {
        const content = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(content);
      } else if (ext === '.xlsx' || ext === '.xls') {
        const buffer = await fs.readFile(filePath);
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        return XLSX.utils.sheet_to_json(worksheet);
      } else if (ext === '.csv') {
        const buffer = await fs.readFile(filePath);
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        return XLSX.utils.sheet_to_json(worksheet);
      } else {
        const content = await fs.readFile(filePath, 'utf-8');
        return content;
      }
    } catch (error) {
      console.error('Error reading file:', error);
      throw error;
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
      console.log('File deleted successfully:', filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  /**
   * Get file size
   */
  async getFileSize(filePath: string): Promise<number> {
    try {
      const stats = await fs.stat(filePath);
      return stats.size;
    } catch (error) {
      console.error('Error getting file size:', error);
      throw error;
    }
  }
}
