#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Database initialization script
Creates database and adds sample data
"""

import os
import sqlite3
import uuid
import datetime

# Database path
APP_DIR = os.path.join(os.path.expanduser("~"), "EmployerManagement")
DB_PATH = os.path.join(APP_DIR, 'employer.db')

# Ensure directories exist
os.makedirs(APP_DIR, exist_ok=True)
os.makedirs(os.path.join(APP_DIR, 'uploads'), exist_ok=True)
os.makedirs(os.path.join(APP_DIR, 'images'), exist_ok=True)

# Sample employees data
SAMPLE_EMPLOYEES = [
    {
        'full_name': 'Rajesh Kumar',
        'age': 32,
        'position': 'Senior Developer',
        'salary': 85000,
        'department': 'IT',
        'phone': '9876543210',
        'email': 'rajesh.kumar@company.com'
    },
    {
        'full_name': 'Priya Sharma',
        'age': 28,
        'position': 'UI/UX Designer',
        'salary': 65000,
        'department': 'Design',
        'phone': '9876543211',
        'email': 'priya.sharma@company.com'
    },
    {
        'full_name': 'Amit Patel',
        'age': 35,
        'position': 'Project Manager',
        'salary': 75000,
        'department': 'Management',
        'phone': '9876543212',
        'email': 'amit.patel@company.com'
    },
    {
        'full_name': 'Neha Singh',
        'age': 26,
        'position': 'Junior Developer',
        'salary': 45000,
        'department': 'IT',
        'phone': '9876543213',
        'email': 'neha.singh@company.com'
    },
    {
        'full_name': 'Vikram Reddy',
        'age': 40,
        'position': 'HR Manager',
        'salary': 70000,
        'department': 'Human Resources',
        'phone': '9876543214',
        'email': 'vikram.reddy@company.com'
    },
    {
        'full_name': 'Anjali Verma',
        'age': 29,
        'position': 'Marketing Executive',
        'salary': 55000,
        'department': 'Marketing',
        'phone': '9876543215',
        'email': 'anjali.verma@company.com'
    },
    {
        'full_name': 'Sanjay Gupta',
        'age': 38,
        'position': 'Finance Manager',
        'salary': 80000,
        'department': 'Finance',
        'phone': '9876543216',
        'email': 'sanjay.gupta@company.com'
    },
    {
        'full_name': 'Deepika Nair',
        'age': 31,
        'position': 'QA Engineer',
        'salary': 60000,
        'department': 'Quality Assurance',
        'phone': '9876543217',
        'email': 'deepika.nair@company.com'
    },
    {
        'full_name': 'Rohit Joshi',
        'age': 27,
        'position': 'Data Analyst',
        'salary': 58000,
        'department': 'Analytics',
        'phone': '9876543218',
        'email': 'rohit.joshi@company.com'
    },
    {
        'full_name': 'Sneha Desai',
        'age': 33,
        'position': 'Business Analyst',
        'salary': 72000,
        'department': 'Business',
        'phone': '9876543219',
        'email': 'sneha.desai@company.com'
    },
]

def create_database():
    """Create database and tables"""
    print("Creating database...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Employees table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS employees (
            id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL,
            age INTEGER,
            position TEXT,
            salary REAL,
            department TEXT,
            phone TEXT,
            email TEXT,
            employee_image TEXT,
            created_at TEXT,
            updated_at TEXT
        )
    ''')
    
    # Documents table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            employee_id TEXT,
            file_name TEXT,
            file_path TEXT,
            file_type TEXT,
            uploaded_at TEXT,
            FOREIGN KEY(employee_id) REFERENCES employees(id) ON DELETE CASCADE
        )
    ''')
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE,
            password TEXT,
            is_admin INTEGER DEFAULT 0
        )
    ''')
    
    # Insert default admin
    cursor.execute("SELECT * FROM users WHERE username = 'admin'")
    if not cursor.fetchone():
        cursor.execute("INSERT INTO users (id, username, password, is_admin) VALUES (?, ?, ?, ?)",
                      (str(uuid.uuid4()), 'admin', 'admin123', 1))
    
    conn.commit()
    print("✓ Database created successfully")
    return conn, cursor

def add_sample_data(conn, cursor):
    """Add sample employees to database"""
    print("Adding sample employees...")
    added = 0
    
    for emp in SAMPLE_EMPLOYEES:
        emp_id = str(uuid.uuid4())
        now = datetime.datetime.now().isoformat()
        
        cursor.execute('''
            INSERT INTO employees (id, full_name, age, position, salary, department, phone, email, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (emp_id, emp['full_name'], emp['age'], emp['position'], emp['salary'],
              emp['department'], emp['phone'], emp['email'], now, now))
        added += 1
    
    conn.commit()
    print(f"✓ Added {added} sample employees")

def main():
    print("=" * 60)
    print("Employer Management System - Database Initialization")
    print("=" * 60)
    print(f"\nDatabase path: {DB_PATH}")
    print(f"App directory: {APP_DIR}\n")
    
    try:
        conn, cursor = create_database()
        add_sample_data(conn, cursor)
        conn.close()
        
        print("\n" + "=" * 60)
        print("✓ Database initialization completed successfully!")
        print("=" * 60)
        print("\nYou can now run the application:")
        print("  python main.py")
        print("\nDefault login credentials:")
        print("  Username: admin")
        print("  Password: admin123")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
        return False
    
    return True

if __name__ == '__main__':
    import sys
    success = main()
    sys.exit(0 if success else 1)
