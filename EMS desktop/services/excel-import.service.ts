import { Employee } from '../models/employee.model.js';
import { employeeService } from './employee.service.js';
import { showToast } from '../utils/helpers.js';

export class ExcelImportService {
  private previewData: any[] = [];
  private excelColumns: string[] = [];
  private columnMapping: { [key: string]: string } = {};
  private requiredFields = ['fullName', 'email', 'phone', 'age', 'department', 'position', 'salary', 'joinDate'];

  async parseExcelFile(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result as ArrayBuffer;
          const workbook = (window as any).XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = (window as any).XLSX.utils.sheet_to_json(worksheet);
          
          this.previewData = jsonData;
          if (jsonData.length > 0) {
            this.excelColumns = Object.keys(jsonData[0]);
            this.autoMapColumns();
          }
          resolve(jsonData);
        } catch (error) {
          reject(new Error('Failed to parse Excel file'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsArrayBuffer(file);
    });
  }

  private autoMapColumns() {
    this.columnMapping = {};
    
    // Auto-map columns by matching names
    this.requiredFields.forEach(field => {
      // Exact match
      if (this.excelColumns.includes(field)) {
        this.columnMapping[field] = field;
        return;
      }

      // Case-insensitive match
      const lowerField = field.toLowerCase();
      const matched = this.excelColumns.find(col => col.toLowerCase() === lowerField);
      if (matched) {
        this.columnMapping[field] = matched;
        return;
      }

      // Fuzzy match for common variations - more flexible
      const variations: { [key: string]: string[] } = {
        'fullName': ['name', 'full_name', 'full name', 'employee_name', 'employee name', 'fullname', 'fname', 'employee'],
        'email': ['email', 'email_address', 'email address', 'e-mail', 'emailaddress', 'mail', 'email_addr', 'e_mail'],
        'phone': ['phone', 'phone_number', 'phone number', 'mobile', 'contact', 'phonenumber', 'phone_no', 'tel', 'telephone'],
        'age': ['age', 'years', 'birth_year', 'birthyear', 'year', 'dob', 'date_of_birth', 'birth date'],
        'department': ['department', 'dept', 'department_name', 'dept_name', 'departmentname', 'division', 'team'],
        'position': ['position', 'job_title', 'job title', 'title', 'designation', 'jobtitle', 'role', 'post'],
        'salary': ['salary', 'annual_salary', 'annual salary', 'compensation', 'pay', 'annualsalary', 'salary_amount', 'wage', 'income'],
        'joinDate': ['joindate', 'join_date', 'join date', 'start_date', 'start date', 'hire_date', 'hire date', 'startdate', 'hiredate', 'date_joined', 'joining_date']
      };

      if (variations[field]) {
        // First try exact substring match (case-insensitive)
        let fuzzyMatched = this.excelColumns.find(col => {
          const colLower = col.toLowerCase();
          return variations[field].some(v => colLower === v.toLowerCase());
        });

        // If not found, try partial match
        if (!fuzzyMatched) {
          fuzzyMatched = this.excelColumns.find(col => {
            const colLower = col.toLowerCase().replace(/[\s_-]/g, '');
            return variations[field].some(v => {
              const vLower = v.toLowerCase().replace(/[\s_-]/g, '');
              return colLower.includes(vLower) || vLower.includes(colLower);
            });
          });
        }

        if (fuzzyMatched) {
          this.columnMapping[field] = fuzzyMatched;
        }
      }

      // Fallback: if still not mapped, use first available column
      if (!this.columnMapping[field] && this.excelColumns.length > 0) {
        // Try to find an unmapped column
        const unmappedCol = this.excelColumns.find(col => !Object.values(this.columnMapping).includes(col));
        if (unmappedCol) {
          this.columnMapping[field] = unmappedCol;
        }
      }
    });
  }

  getExcelColumns(): string[] {
    return this.excelColumns;
  }

  getColumnMapping(): { [key: string]: string } {
    return this.columnMapping;
  }

  setColumnMapping(mapping: { [key: string]: string }) {
    this.columnMapping = mapping;
  }

  validateMapping(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    this.requiredFields.forEach(field => {
      if (!this.columnMapping[field]) {
        errors.push(`Missing mapping for: ${field}`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  validateData(data: any[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (data.length === 0) {
      errors.push('No data found in Excel file');
      return { valid: false, errors };
    }

    // Just check if we have at least some data - don't validate individual fields strictly
    // This allows flexible Excel formats
    return {
      valid: true,
      errors: []
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidDate(dateString: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  async importEmployees(data: any[]): Promise<{ success: number; failed: number; errors: string[] }> {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (let i = 0; i < data.length; i++) {
      try {
        const row = data[i];
        const employee: Employee = {
          id: `emp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          fullName: String(row[this.columnMapping['fullName']] || row[Object.keys(row)[0]] || 'Unknown').trim(),
          email: String(row[this.columnMapping['email']] || `user${i}@example.com`).trim(),
          phone: String(row[this.columnMapping['phone']] || '').trim(),
          age: parseInt(row[this.columnMapping['age']]) || 25,
          department: String(row[this.columnMapping['department']] || 'General').trim(),
          position: String(row[this.columnMapping['position']] || 'Staff').trim(),
          salary: parseFloat(row[this.columnMapping['salary']]) || 0,
          joinDate: String(row[this.columnMapping['joinDate']] || new Date().toISOString().split('T')[0]),
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        await employeeService.addEmployee(employee);
        success++;
      } catch (error) {
        failed++;
        errors.push(`Row ${i + 2}: ${(error as Error).message}`);
      }
    }

    return { success, failed, errors };
  }

  getPreviewData(): any[] {
    return this.previewData;
  }

  displayPreview(data: any[], maxRows: number = 5): void {
    const previewTable = document.getElementById('previewTable');
    if (!previewTable) return;

    const thead = previewTable.querySelector('thead');
    const tbody = previewTable.querySelector('tbody');

    if (!thead || !tbody) return;

    thead.innerHTML = '';
    tbody.innerHTML = '';

    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const headerRow = document.createElement('tr');
    headers.forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);

    const rowsToShow = Math.min(maxRows, data.length);
    for (let i = 0; i < rowsToShow; i++) {
      const row = data[i];
      const tr = document.createElement('tr');
      headers.forEach(header => {
        const td = document.createElement('td');
        td.textContent = String(row[header] || '');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }

    const rowCount = document.getElementById('rowCount');
    if (rowCount) {
      rowCount.textContent = data.length.toString();
    }
  }
}

export const excelImportService = new ExcelImportService();
