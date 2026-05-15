import { Sidebar } from './components/sidebar.js';
import { Navbar } from './components/navbar.js';
import { ExcelImportComponent } from './components/excel-import.js';
import { DashboardPage } from './pages/dashboard.js';
import { EmployeeListPage } from './pages/employee-list.js';
import { EmployeeFormPage } from './pages/employee-form.js';
import { EmployeeDetailPage } from './pages/employee-detail.js';
import { storageService } from './services/storage.service.js';
import { employeeService } from './services/employee.service.js';
import { fileService } from './services/file.service.js';
import { excelService } from './services/excel.service.js';
import { showToast } from './utils/helpers.js';

class App {
  async init() {
    try {
      // Initialize services
      await storageService.init();
      await employeeService.loadEmployees();
      
      await fileService.init();
      await fileService.loadDocuments();

      // Initialize UI Components
      new Sidebar();
      new Navbar();
      new ExcelImportComponent();
      
      // Initialize Pages
      new DashboardPage();
      new EmployeeListPage();
      new EmployeeFormPage();
      new EmployeeDetailPage();

      // Setup other page specific logic that wasn't encapsulated
      this.setupDocumentPage();
      this.setupSettingsPage();

      // Remove loading state if any
      console.log('App initialized successfully');

    } catch (error) {
      console.error('Failed to initialize app', error);
      showToast('Failed to initialize application', 'error');
    }
  }

  private setupDocumentPage() {
    const uploadBtn = document.getElementById('uploadDocBtn');
    const uploadArea = document.getElementById('documentUploadArea');
    const fileInput = document.getElementById('documentInput') as HTMLInputElement;

    const handleFiles = async (files: FileList) => {
      for (let i = 0; i < files.length; i++) {
        try {
          await fileService.addDocument(files[i]);
          showToast(`Uploaded ${files[i].name}`, 'success');
        } catch (err) {
          showToast(`Failed to upload ${files[i].name}`, 'error');
        }
      }
    };

    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', () => fileInput.click());
      
      if (uploadArea) {
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
          e.preventDefault();
          uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
          uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
          e.preventDefault();
          uploadArea.classList.remove('dragover');
          if (e.dataTransfer?.files.length) {
            handleFiles(e.dataTransfer.files);
          }
        });
      }

      fileInput.addEventListener('change', (e) => {
        const files = (e.target as HTMLInputElement).files;
        if (files?.length) {
          handleFiles(files);
        }
      });
    }

    const renderDocuments = () => {
      const container = document.getElementById('documentsContainer');
      if (!container) return;

      const docs = fileService.getDocuments();
      if (docs.length === 0) {
        container.innerHTML = '<p class="empty-state">No documents uploaded yet</p>';
        return;
      }

      container.innerHTML = docs.map(doc => {
        let iconHtml = '<i class="ph-duotone ph-file-text"></i>';
        if (doc.type.includes('pdf')) iconHtml = '<i class="ph-duotone ph-file-pdf" style="color: var(--accent-red)"></i>';
        else if (doc.type.includes('sheet') || doc.type.includes('xls') || doc.type.includes('csv')) iconHtml = '<i class="ph-duotone ph-file-xls" style="color: var(--accent-green)"></i>';
        else if (doc.type.includes('image') || ['jpg','jpeg','png','svg'].includes(doc.type.toLowerCase())) iconHtml = '<i class="ph-duotone ph-image" style="color: var(--accent-purple)"></i>';
        else if (doc.type.includes('doc') || doc.type.includes('word')) iconHtml = '<i class="ph-duotone ph-file-doc" style="color: var(--accent-blue)"></i>';

        const sizeMB = (doc.size / (1024 * 1024)).toFixed(2);

        return `
          <div class="doc-card">
            <div class="doc-icon">${iconHtml}</div>
            <div class="doc-info">
              <div class="doc-name" title="${doc.name}">${doc.name}</div>
              <div class="doc-size">${sizeMB} MB • ${new Date(doc.uploadDate).toLocaleDateString()}</div>
            </div>
            <div class="doc-actions">
              <button class="action-icon-btn download-doc-btn" data-id="${doc.id}" title="Download">
                <i class="ph ph-download-simple"></i>
              </button>
              <button class="action-icon-btn danger delete-doc-btn" data-id="${doc.id}" title="Delete">
                <i class="ph ph-trash"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.download-doc-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
          if (id) fileService.downloadDocument(id);
        });
      });

      container.querySelectorAll('.delete-doc-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
          if (id && confirm('Delete this document?')) {
            await fileService.deleteDocument(id);
            showToast('Document deleted', 'success');
          }
        });
      });
    };

    fileService.subscribe(renderDocuments);
  }

  private setupSettingsPage() {
    // Export Data as Excel
    document.getElementById('exportDataBtn')?.addEventListener('click', async () => {
      try {
        const employees = employeeService.getEmployees();
        
        // Create workbook with employee data
        const ws = (window as any).XLSX.utils.json_to_sheet(employees.map(emp => ({
          'Employee ID': emp.id,
          'Full Name': emp.fullName,
          'Email': emp.email,
          'Phone': emp.phone,
          'Age': emp.age,
          'Department': emp.department,
          'Position': emp.position,
          'Salary': emp.salary,
          'Join Date': emp.joinDate
        })));

        const wb = (window as any).XLSX.utils.book_new();
        (window as any).XLSX.utils.book_append_sheet(wb, ws, 'Employees');
        
        // Write the file
        (window as any).XLSX.writeFile(wb, 'employees_export.xlsx');
        showToast('Data exported to Excel successfully', 'success');
      } catch (error) {
        showToast('Failed to export data', 'error');
        console.error(error);
      }
    });

    // Import Data
    const importBtn = document.getElementById('importDataBtn');
    const importInput = document.getElementById('importDataInput') as HTMLInputElement;
    
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => importInput.click());
      
      importInput.addEventListener('change', (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = async (ev) => {
            try {
              const content = ev.target?.result as string;
              const data = JSON.parse(content);
              
              if (data.employees && Array.isArray(data.employees)) {
                await employeeService.importEmployees(data.employees);
                showToast('Data imported successfully', 'success');
              } else {
                showToast('Invalid backup file', 'error');
              }
            } catch (err) {
              showToast('Failed to parse backup file', 'error');
            }
          };
          reader.readAsText(file);
        }
      });
    }

    // Clear Data
    document.getElementById('clearDataBtn')?.addEventListener('click', async () => {
      if (confirm('WARNING: This will permanently delete ALL employees and documents. Are you sure?')) {
        if (confirm('Are you absolutely sure? This action cannot be undone.')) {
          await employeeService.clearAll();
          showToast('All data has been cleared', 'success');
          window.location.hash = '#dashboard';
        }
      }
    });
  }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
