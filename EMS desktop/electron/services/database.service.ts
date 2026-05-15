import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';
import { Employee } from '../../models/employee.model';

export class DatabaseService {
  private dbPath: string;
  private dataFile: string;

  constructor() {
    this.dbPath = path.join(app.getPath('userData'), 'ems-data');
    this.dataFile = path.join(this.dbPath, 'employees.json');
  }

  /**
   * Initialize the database
   */
  initialize(): void {
    try {
      // Create directory if it doesn't exist
      if (!fs.existsSync(this.dbPath)) {
        fs.mkdirSync(this.dbPath, { recursive: true });
      }

      // Create empty data file if it doesn't exist
      if (!fs.existsSync(this.dataFile)) {
        fs.writeFileSync(this.dataFile, JSON.stringify([], null, 2));
      }

      console.log('Database initialized successfully at:', this.dbPath);
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  /**
   * Get all employees
   */
  async getAllEmployees(): Promise<Employee[]> {
    try {
      const data = fs.readFileSync(this.dataFile, 'utf-8');
      return JSON.parse(data) as Employee[];
    } catch (error) {
      console.error('Error fetching all employees:', error);
      return [];
    }
  }

  /**
   * Get single employee by ID
   */
  async getEmployee(id: string): Promise<Employee | null> {
    try {
      const employees = await this.getAllEmployees();
      return employees.find(e => e.id === id) || null;
    } catch (error) {
      console.error('Error fetching employee:', error);
      throw error;
    }
  }

  /**
   * Create a new employee
   */
  async createEmployee(employee: Employee): Promise<Employee> {
    try {
      const employees = await this.getAllEmployees();
      const now = Date.now();
      const newEmployee = { ...employee, createdAt: now, updatedAt: now };
      employees.push(newEmployee);
      this.saveData(employees);
      return newEmployee;
    } catch (error) {
      console.error('Error creating employee:', error);
      throw error;
    }
  }

  /**
   * Update an existing employee
   */
  async updateEmployee(id: string, employee: Partial<Employee>): Promise<Employee> {
    try {
      const employees = await this.getAllEmployees();
      const index = employees.findIndex(e => e.id === id);

      if (index === -1) {
        throw new Error('Employee not found');
      }

      const now = Date.now();
      const updated = { ...employees[index], ...employee, updatedAt: now };
      employees[index] = updated;
      this.saveData(employees);

      return updated;
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  }

  /**
   * Delete an employee
   */
  async deleteEmployee(id: string): Promise<void> {
    try {
      const employees = await this.getAllEmployees();
      const filtered = employees.filter(e => e.id !== id);
      this.saveData(filtered);
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  }

  /**
   * Bulk import employees
   */
  async bulkImportEmployees(employees: Employee[]): Promise<number> {
    try {
      const existing = await this.getAllEmployees();
      const now = Date.now();

      const newEmployees = employees.map(emp => ({
        ...emp,
        createdAt: now,
        updatedAt: now
      }));

      const combined = [...existing, ...newEmployees];
      this.saveData(combined);

      return newEmployees.length;
    } catch (error) {
      console.error('Error bulk importing employees:', error);
      throw error;
    }
  }

  /**
   * Clear all employees
   */
  async clearAllEmployees(): Promise<void> {
    try {
      this.saveData([]);
    } catch (error) {
      console.error('Error clearing employees:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<{ totalEmployees: number; totalSalary: number; avgSalary: number }> {
    try {
      const employees = await this.getAllEmployees();
      const totalEmployees = employees.length;
      const totalSalary = employees.reduce((sum, e) => sum + (e.salary || 0), 0);
      const avgSalary = totalEmployees > 0 ? totalSalary / totalEmployees : 0;

      return { totalEmployees, totalSalary, avgSalary };
    } catch (error) {
      console.error('Error getting stats:', error);
      throw error;
    }
  }

  /**
   * Save data to file
   */
  private saveData(data: any[]): void {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  }

  /**
   * Close database connection (no-op for JSON storage)
   */
  close(): void {
    // No-op for JSON storage
  }
}
