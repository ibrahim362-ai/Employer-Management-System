import { Employee } from '../models/employee.model.js';
import { generateId } from '../utils/helpers.js';

// Define the shape of global variables added by CDNs
declare const XLSX: any;
declare const saveAs: any;

export class ExcelService {
  exportToExcel(employees: Employee[], filename = 'employees_export.xlsx'): void {
    if (employees.length === 0) {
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

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    
    saveAs(data, filename);
  }

  async importFromExcel(file: File): Promise<Employee[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

          const employees: Employee[] = jsonData.map(row => ({
            id: generateId(),
            fullName: row['Name'] || row['name'] || '',
            email: row['Email'] || row['email'] || '',
            phone: String(row['Phone'] || row['phone'] || ''),
            age: Number(row['Age'] || row['age'] || 0),
            department: row['Department'] || row['department'] || '',
            position: row['Position'] || row['position'] || '',
            salary: Number(row['Salary'] || row['salary'] || 0),
            joinDate: row['Join Date'] || row['joinDate'] || new Date().toISOString().split('T')[0],
            createdAt: Date.now(),
            updatedAt: Date.now()
          })).filter(emp => emp.fullName !== '');

          resolve(employees);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }
}

export const excelService = new ExcelService();
