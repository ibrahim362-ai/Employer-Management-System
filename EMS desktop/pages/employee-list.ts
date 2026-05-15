import { employeeService } from '../services/employee.service.js';
import { CardComponent } from '../components/cards.js';
import { showToast } from '../utils/helpers.js';

export class EmployeeListPage {
  private container: HTMLElement;
  private currentView: 'grid' | 'table' = 'grid';

  constructor() {
    this.container = document.getElementById('employeesContainer') as HTMLElement;
    this.init();
    employeeService.subscribe(() => this.renderEmployees());
  }

  private init() {
    // Add Employee Button
    document.getElementById('addEmployeeBtn')?.addEventListener('click', () => {
      window.location.hash = '#add-employee';
    });

    // View Toggle
    const gridBtn = document.getElementById('gridViewBtn');
    const tableBtn = document.getElementById('tableViewBtn');

    gridBtn?.addEventListener('click', () => {
      this.currentView = 'grid';
      gridBtn.classList.add('active');
      tableBtn?.classList.remove('active');
      this.renderEmployees();
    });

    tableBtn?.addEventListener('click', () => {
      this.currentView = 'table';
      tableBtn.classList.add('active');
      gridBtn?.classList.remove('active');
      this.renderEmployees();
    });

    // Filters
    const filterElements = [
      'filterName',
      'filterDepartment',
      'filterPosition',
      'filterSalaryMin',
      'filterSalaryMax'
    ];

    filterElements.forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => this.renderEmployees());
    });

    // Salary Display update
    const filterSalaryMin = document.getElementById('filterSalaryMin') as HTMLInputElement;
    const filterSalaryMax = document.getElementById('filterSalaryMax') as HTMLInputElement;
    const salaryMinDisplay = document.getElementById('salaryMinDisplay');
    const salaryMaxDisplay = document.getElementById('salaryMaxDisplay');

    filterSalaryMin?.addEventListener('input', (e) => {
      if (salaryMinDisplay) salaryMinDisplay.textContent = `$${parseInt((e.target as HTMLInputElement).value).toLocaleString()}`;
    });
    
    filterSalaryMax?.addEventListener('input', (e) => {
      if (salaryMaxDisplay) salaryMaxDisplay.textContent = `$${parseInt((e.target as HTMLInputElement).value).toLocaleString()}`;
    });

    // Reset Filters
    document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
      const nameInput = document.getElementById('filterName') as HTMLInputElement;
      if (nameInput) nameInput.value = '';

      const deptSelect = document.getElementById('filterDepartment') as HTMLSelectElement;
      if (deptSelect) deptSelect.value = '';

      const posSelect = document.getElementById('filterPosition') as HTMLSelectElement;
      if (posSelect) posSelect.value = '';

      if (filterSalaryMin) {
        filterSalaryMin.value = '0';
        if (salaryMinDisplay) salaryMinDisplay.textContent = '$0';
      }
      
      if (filterSalaryMax) {
        filterSalaryMax.value = '500000';
        if (salaryMaxDisplay) salaryMaxDisplay.textContent = '$500,000';
      }

      this.renderEmployees();
    });

    this.renderEmployees();
  }

  private updateFilterOptions() {
    const employees = employeeService.getEmployees();
    const departments = Array.from(new Set(employees.map(e => e.department))).filter(Boolean);
    const positions = Array.from(new Set(employees.map(e => e.position))).filter(Boolean);

    const deptSelect = document.getElementById('filterDepartment') as HTMLSelectElement;
    if (deptSelect) {
      const currentValue = deptSelect.value;
      deptSelect.innerHTML = '<option value="">All Departments</option>' + 
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
      deptSelect.value = currentValue;
    }

    const posSelect = document.getElementById('filterPosition') as HTMLSelectElement;
    if (posSelect) {
      const currentValue = posSelect.value;
      posSelect.innerHTML = '<option value="">All Positions</option>' + 
        positions.map(p => `<option value="${p}">${p}</option>`).join('');
      posSelect.value = currentValue;
    }
  }

  private renderEmployees() {
    if (!this.container) return;

    this.updateFilterOptions();

    const name = (document.getElementById('filterName') as HTMLInputElement)?.value || '';
    const dept = (document.getElementById('filterDepartment') as HTMLSelectElement)?.value || '';
    const pos = (document.getElementById('filterPosition') as HTMLSelectElement)?.value || '';
    const minSal = parseInt((document.getElementById('filterSalaryMin') as HTMLInputElement)?.value || '0');
    const maxSal = parseInt((document.getElementById('filterSalaryMax') as HTMLInputElement)?.value || '500000');

    const filtered = employeeService.searchAndFilter(name, dept, pos, minSal, maxSal);

    if (filtered.length === 0) {
      this.container.innerHTML = '<p class="empty-state">No employees found matching the filters.</p>';
      this.container.className = 'employees-grid'; // Reset class
      return;
    }

    if (this.currentView === 'grid') {
      this.container.className = 'employees-grid';
      this.container.innerHTML = filtered.map(emp => CardComponent.createEmployeeCard(emp)).join('');
    } else {
      this.container.className = 'employees-table-container';
      this.container.innerHTML = `
        <table class="employees-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Position</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(emp => CardComponent.createEmployeeTableRow(emp)).join('')}
          </tbody>
        </table>
      `;
    }

    // Attach event listeners
    this.container.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
        if (id) {
          window.location.hash = '#employee-detail';
          document.dispatchEvent(new CustomEvent('viewEmployee', { detail: id }));
        }
      });
    });

    this.container.querySelectorAll('.edit-row-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
        if (id) {
          window.location.hash = '#employee-detail';
          document.dispatchEvent(new CustomEvent('viewEmployee', { detail: id }));
          // After navigation, the detail page will show edit form
          setTimeout(() => {
            const editBtn = document.querySelector('#editProfileBtn') as HTMLElement;
            if (editBtn) editBtn.click();
          }, 100);
        }
      });
    });

    this.container.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
        if (id) {
          window.location.hash = '#employee-detail';
          document.dispatchEvent(new CustomEvent('viewEmployee', { detail: id }));
        }
      });
    });

    this.container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
        if (id) {
          if (confirm('Are you sure you want to delete this employee?')) {
            employeeService.deleteEmployee(id);
            showToast('Employee deleted successfully', 'success');
          }
        }
      });
    });
  }
}
