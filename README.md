# Employer Management System

A comprehensive cross-platform (Desktop/Android) HR management system built with Kivy and KivyMD. Manage employees, upload documents, and handle Excel import/export operations offline.

## Features

### Core Features
- **Employee Management**: Add, edit, delete, and search employees
- **Document Management**: Upload and manage employee documents
- **Excel Operations**: Import employees from Excel and export to Excel
- **Database Backup**: Backup your database with a single click
- **Authentication**: Secure login system with admin credentials
- **Dashboard**: View key statistics (total employees, departments, recent hires)

### Advanced Features
- **Search & Filter**: Search employees by name, position, department
- **Salary Filtering**: Filter employees by salary range
- **Department Management**: Organize employees by department
- **File Management**: Upload multiple documents per employee
- **Data Export**: Export employee data to Excel format
- **Data Import**: Bulk import employees from Excel files
- **Responsive UI**: Works on desktop and Android devices

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Quick Setup

1. **Clone or download the project**
   ```bash
   cd "Employer Management System"
   ```

2. **Run the setup script** (Recommended)
   ```bash
   python setup.py
   ```
   
   This will:
   - Install all dependencies
   - Initialize the database
   - Add sample employee data

3. **Or install manually**
   ```bash
   pip install -r requirements.txt
   python sample_data.py
   ```

## Running the Application

```bash
python main.py
```

### Default Login Credentials
- **Username**: `admin`
- **Password**: `admin123`

## Project Structure

```
Employer Management System/
├── main.py                 # Main application file
├── app.kv                  # Kivy UI definitions
├── sample_data.py          # Sample data generator
├── setup.py                # Setup and initialization script
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## Database Structure

### Tables

#### employees
- `id` (TEXT, PRIMARY KEY): Unique employee ID
- `full_name` (TEXT): Employee's full name
- `age` (INTEGER): Employee's age
- `position` (TEXT): Job position
- `salary` (REAL): Annual salary
- `department` (TEXT): Department name
- `phone` (TEXT): Contact phone number
- `email` (TEXT): Email address
- `employee_image` (TEXT): Path to employee image
- `created_at` (TEXT): Creation timestamp
- `updated_at` (TEXT): Last update timestamp

#### documents
- `id` (TEXT, PRIMARY KEY): Unique document ID
- `employee_id` (TEXT, FOREIGN KEY): Associated employee
- `file_name` (TEXT): Original file name
- `file_path` (TEXT): Path to stored file
- `file_type` (TEXT): File extension
- `uploaded_at` (TEXT): Upload timestamp

#### users
- `id` (TEXT, PRIMARY KEY): Unique user ID
- `username` (TEXT, UNIQUE): Login username
- `password` (TEXT): Login password
- `is_admin` (INTEGER): Admin flag (0 or 1)

## Usage Guide

### Adding an Employee
1. Click "Add Employee" from the navigation menu
2. Fill in all employee details
3. Click "Save"

### Editing an Employee
1. Go to "Employees" screen
2. Click on an employee card
3. Click "Edit" button
4. Modify details and click "Save"

### Deleting an Employee
1. Go to "Employees" screen
2. Click on an employee card
3. Click "Delete" button
4. Confirm deletion

### Searching Employees
1. Go to "Employees" screen
2. Enter search term (name, position, or department)
3. Click "Search"

### Uploading Documents
1. Go to employee details
2. Click "Upload Document"
3. Select a file (PDF, DOCX, XLSX, JPG, PNG)
4. Document will be saved to the employee's profile

### Exporting to Excel
1. Go to "Settings"
2. Click "Export to Excel"
3. File will be saved to your home directory

### Importing from Excel
1. Go to "Settings"
2. Click "Import from Excel"
3. Select an Excel file with employee data
4. Employees will be imported into the system

### Backing Up Database
1. Go to "Settings"
2. Click "Backup Database"
3. Backup file will be created in the app directory

## Data Storage

- **Database**: `~/EmployerManagement/employer.db`
- **Uploads**: `~/EmployerManagement/uploads/`
- **Images**: `~/EmployerManagement/images/`
- **Backups**: `~/EmployerManagement/backup_*.db`

## Excel Import Format

When importing employees from Excel, ensure your file has the following columns:
- `full_name` (Required)
- `age` (Optional)
- `position` (Optional)
- `salary` (Optional)
- `department` (Optional)
- `phone` (Optional)
- `email` (Optional)

## Troubleshooting

### Application won't start
- Ensure all dependencies are installed: `pip install -r requirements.txt`
- Check Python version: `python --version` (should be 3.8+)

### Database errors
- Delete the database file and restart: `rm ~/EmployerManagement/employer.db`
- Run setup again: `python setup.py`

### Import/Export issues
- Ensure Excel file has correct column names
- Check file permissions in the app directory
- Verify pandas and openpyxl are installed

### UI not displaying correctly
- Update KivyMD: `pip install --upgrade kivymd`
- Clear Kivy cache: `rm -rf ~/.kivy/`

## Dependencies

- **Kivy** (2.3.0): Cross-platform Python UI framework
- **KivyMD** (1.2.0): Material Design components for Kivy
- **pandas** (2.2.0): Data manipulation and analysis
- **openpyxl** (3.11.0): Excel file handling
- **kivy-deps**: Platform-specific dependencies

## Platform Support

- **Windows**: Fully supported
- **macOS**: Fully supported
- **Linux**: Fully supported
- **Android**: Supported (requires Buildozer)

## Building for Android

To build an APK for Android:

```bash
pip install buildozer cython
buildozer android debug
```

## License

This project is provided as-is for educational and commercial use.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Ensure all dependencies are correctly installed

## Version History

### v1.0.0 (Current)
- Initial release
- Employee management
- Document upload
- Excel import/export
- Database backup
- Authentication system

---

**Last Updated**: May 2026
