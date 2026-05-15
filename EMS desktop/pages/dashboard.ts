import { employeeService } from '../services/employee.service.js';
import { excelService } from '../services/excel.service.js';
import { formatCurrency, showToast } from '../utils/helpers.js';
import { CardComponent } from '../components/cards.js';

export class DashboardPage {
  constructor() {
    this.init();
    employeeService.subscribe(() => this.updateDashboard());
  }

  private init() {
    this.updateDashboard();

    // Quick Actions
    document.getElementById('quickAddBtn')?.addEventListener('click', () => {
      window.location.hash = '#add-employee';
    });

    document.getElementById('quickExportBtn')?.addEventListener('click', () => {
      const employees = employeeService.getEmployees();
      if (employees.length > 0) {
        excelService.exportToExcel(employees);
        showToast('Employees exported successfully', 'success');
      } else {
        showToast('No employees to export', 'error');
      }
    });

    const quickImportBtn = document.getElementById('quickImportBtn');
    if (quickImportBtn) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.xlsx, .xls';
      input.style.display = 'none';
      document.body.appendChild(input);

      quickImportBtn.addEventListener('click', () => input.click());

      input.addEventListener('change', async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          try {
            const newEmployees = await excelService.importFromExcel(file);
            await employeeService.importEmployees(newEmployees);
            showToast(`Successfully imported ${newEmployees.length} employees`, 'success');
          } catch (error) {
            showToast('Failed to import Excel file', 'error');
            console.error(error);
          }
        }
      });
    }

    document.getElementById('quickBackupBtn')?.addEventListener('click', () => {
      const employees = employeeService.getEmployees();
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(employees));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "ems_backup.json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      showToast('Backup downloaded successfully', 'success');
    });
  }

  private updateDashboard() {
    const stats = employeeService.getStats();
    const employees = employeeService.getEmployees();

    const elTotalEmp = document.getElementById('totalEmployees');
    if (elTotalEmp) elTotalEmp.textContent = stats.totalEmployees.toString();

    const elTotalDept = document.getElementById('totalDepartments');
    if (elTotalDept) elTotalDept.textContent = stats.totalDepartments.toString();

    const elTotalSal = document.getElementById('totalSalary');
    if (elTotalSal) elTotalSal.textContent = formatCurrency(stats.totalSalary);

    const elAvgSal = document.getElementById('avgSalary');
    if (elAvgSal) elAvgSal.textContent = formatCurrency(stats.avgSalary);

    // Recent Employees
    const recentEmployeesContainer = document.getElementById('recentEmployees');
    if (recentEmployeesContainer) {
      const recent = [...employees].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
      if (recent.length > 0) {
        recentEmployeesContainer.innerHTML = recent.map(emp => CardComponent.createCompactCard(emp)).join('');
        
        // Add event listeners for the view buttons
        recentEmployeesContainer.querySelectorAll('.view-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
            if (id) {
              window.location.hash = '#employee-detail';
              // Set the employee ID somewhere global or emit event, 
              // for simplicity we'll dispatch a custom event
              document.dispatchEvent(new CustomEvent('viewEmployee', { detail: id }));
            }
          });
        });

        recentEmployeesContainer.querySelectorAll('.edit-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
            if (id) {
              window.location.hash = '#add-employee';
              document.dispatchEvent(new CustomEvent('editEmployee', { detail: id }));
            }
          });
        });

        recentEmployeesContainer.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
            if (id) {
              if (confirm('Are you sure you want to delete this employee?')) {
                employeeService.deleteEmployee(id);
                showToast('Employee deleted', 'success');
              }
            }
          });
        });

      } else {
        recentEmployeesContainer.innerHTML = '<p class="empty-state">No employees yet. Add your first employee!</p>';
      }
    }
  }
}
