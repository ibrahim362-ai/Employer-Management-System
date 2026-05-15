import { Employee } from '../models/employee.model.js';
import { storageService } from './storage.service.js';

export class EmployeeService {
  private employees: Employee[] = [];
  private listeners: Array<() => void> = [];

  async loadEmployees(): Promise<void> {
    try {
      this.employees = await storageService.getAll<Employee>();
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to load employees', error);
    }
  }

  getEmployees(): Employee[] {
    return this.employees;
  }

  getEmployeeById(id: string): Employee | undefined {
    return this.employees.find(emp => emp.id === id);
  }

  async addEmployee(employee: Employee): Promise<void> {
    await storageService.save(employee);
    this.employees.push(employee);
    this.notifyListeners();
  }

  async updateEmployee(updatedEmployee: Employee): Promise<void> {
    await storageService.save(updatedEmployee);
    const index = this.employees.findIndex(emp => emp.id === updatedEmployee.id);
    if (index !== -1) {
      this.employees[index] = updatedEmployee;
      this.notifyListeners();
    }
  }

  async deleteEmployee(id: string): Promise<void> {
    await storageService.delete(id);
    this.employees = this.employees.filter(emp => emp.id !== id);
    this.notifyListeners();
  }

  async importEmployees(newEmployees: Employee[]): Promise<void> {
    const existingIds = new Set(this.employees.map(e => e.id));
    const toAdd = newEmployees.filter(e => !existingIds.has(e.id));
    
    for (const emp of toAdd) {
      await storageService.save(emp);
      this.employees.push(emp);
    }
    this.notifyListeners();
  }

  async clearAll(): Promise<void> {
    await storageService.clear();
    this.employees = [];
    this.notifyListeners();
  }

  getStats() {
    const totalSalary = this.employees.reduce((sum, emp) => sum + emp.salary, 0);
    const departments = new Set(this.employees.map(emp => emp.department));
    
    return {
      totalEmployees: this.employees.length,
      totalDepartments: departments.size,
      totalSalary,
      avgSalary: this.employees.length > 0 ? totalSalary / this.employees.length : 0
    };
  }

  searchAndFilter(query: string, department: string, position: string, minSalary: number, maxSalary: number): Employee[] {
    return this.employees.filter(emp => {
      const matchName = emp.fullName.toLowerCase().includes(query.toLowerCase());
      const matchDept = department ? emp.department === department : true;
      const matchPos = position ? emp.position === position : true;
      const matchSalary = emp.salary >= minSalary && emp.salary <= maxSalary;
      return matchName && matchDept && matchPos && matchSalary;
    });
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener());
  }
}

export const employeeService = new EmployeeService();
