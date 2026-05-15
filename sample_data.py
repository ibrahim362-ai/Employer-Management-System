#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sample Data Generator for Employer Management System
Populates the database with sample employees for testing
"""

import sqlite3
import os
import uuid
import datetime

# Database path
APP_DIR = os.path.join(os.path.expanduser("~"), "EmployerManagement")
DB_PATH = os.path.join(APP_DIR, 'employer.db')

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

def add_sample_data():
    """Add sample employees to the database"""
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        return False
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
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
        conn.close()
        print(f"✓ Successfully added {added} sample employees to the database")
        return True
    except Exception as e:
        print(f"✗ Error adding sample data: {str(e)}")
        return False

if __name__ == '__main__':
    print("Employer Management System - Sample Data Generator")
    print("=" * 50)
    add_sample_data()
