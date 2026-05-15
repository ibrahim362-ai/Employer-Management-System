import { excelImportService } from '../services/excel-import.service.js';
import { showToast } from '../utils/helpers.js';

export class ExcelImportComponent {
  private uploadArea: HTMLElement;
  private fileInput: HTMLInputElement;
  private previewDiv: HTMLElement;
  private mappingDiv: HTMLElement;
  private importBtn: HTMLElement;
  private currentData: any[] = [];
  private requiredFields = ['fullName', 'email', 'phone', 'age', 'department', 'position', 'salary', 'joinDate'];
  private fieldLabels: { [key: string]: string } = {
    'fullName': 'Full Name',
    'email': 'Email',
    'phone': 'Phone',
    'age': 'Age',
    'department': 'Department',
    'position': 'Position',
    'salary': 'Salary',
    'joinDate': 'Join Date'
  };

  constructor() {
    this.uploadArea = document.getElementById('excelUploadArea') as HTMLElement;
    this.fileInput = document.getElementById('excelFileInput') as HTMLInputElement;
    this.previewDiv = document.getElementById('excelPreview') as HTMLElement;
    this.mappingDiv = document.getElementById('columnMapping') as HTMLElement;
    this.importBtn = document.getElementById('excelImportBtn') as HTMLElement;

    this.init();
  }

  private init() {
    // Upload area click
    this.uploadArea.addEventListener('click', () => this.fileInput.click());

    // File input change
    this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

    // Drag and drop
    this.uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.uploadArea.classList.add('dragover');
    });

    this.uploadArea.addEventListener('dragleave', () => {
      this.uploadArea.classList.remove('dragover');
    });

    this.uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      this.uploadArea.classList.remove('dragover');
      if (e.dataTransfer?.files.length) {
        this.handleFiles(e.dataTransfer.files);
      }
    });

    // Import button
    this.importBtn.addEventListener('click', () => this.importData());

    // Cancel button
    const cancelBtn = document.getElementById('excelCancelBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        window.location.hash = '#employees';
      });
    }
  }

  private resetImportForm() {
    this.currentData = [];
    this.uploadArea.style.display = 'block';
    this.previewDiv.style.display = 'none';
    this.mappingDiv.style.display = 'none';
    this.importBtn.style.display = 'none';
    this.fileInput.value = '';
  }

  private handleFileSelect(e: Event) {
    const files = (e.target as HTMLInputElement).files;
    if (files?.length) {
      this.handleFiles(files);
    }
  }

  private async handleFiles(files: FileList) {
    const file = files[0];
    
    if (!file) return;

    const validTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
                       'application/vnd.ms-excel',
                       'text/csv'];
    
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      showToast('Please upload a valid Excel or CSV file', 'error');
      return;
    }

    try {
      showToast('Parsing Excel file...', 'info');
      const data = await excelImportService.parseExcelFile(file);

      this.currentData = data;
      
      // Log detected columns for debugging
      const detectedColumns = excelImportService.getExcelColumns();
      console.log('Detected Excel columns:', detectedColumns);
      console.log('Column mapping:', excelImportService.getColumnMapping());
      
      this.showMappingInterface();
      showToast(`Successfully parsed ${data.length} employees`, 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  }

  private showMappingInterface() {
    this.uploadArea.style.display = 'none';
    this.previewDiv.style.display = 'block';
    this.mappingDiv.style.display = 'none';

    excelImportService.displayPreview(this.currentData, 5);
    this.importBtn.style.display = 'block';
  }

  private async importData() {
    if (this.currentData.length === 0) {
      showToast('No data to import', 'error');
      return;
    }

    // Validate data only (skip mapping validation)
    const dataValidation = excelImportService.validateData(this.currentData);
    if (!dataValidation.valid) {
      const errorMsg = dataValidation.errors.slice(0, 3).join('\n');
      showToast(`Validation errors:\n${errorMsg}`, 'error');
      return;
    }

    try {
      (this.importBtn as HTMLButtonElement).disabled = true;
      this.importBtn.innerHTML = '<i class="ph ph-spinner"></i> Importing...';

      const result = await excelImportService.importEmployees(this.currentData);

      if (result.success > 0) {
        showToast(`Successfully imported ${result.success} employees`, 'success');
      }

      if (result.failed > 0) {
        const errorMsg = result.errors.slice(0, 2).join('\n');
        showToast(`${result.failed} employees failed to import:\n${errorMsg}`, 'error');
      }

      if (result.success > 0) {
        setTimeout(() => {
          this.resetImportForm();
          window.location.hash = '#employees';
        }, 1500);
      }
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      (this.importBtn as HTMLButtonElement).disabled = false;
      this.importBtn.innerHTML = '<i class="ph ph-upload-simple"></i> Import Employees';
    }
  }
}

export const excelImportComponent = new ExcelImportComponent();

