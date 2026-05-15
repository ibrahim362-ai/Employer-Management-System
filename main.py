#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Employer Management System - Cross-platform (Desktop/Android)
Offline HR system with employee management, file uploads, Excel import/export.
"""

import os
import shutil
import sqlite3
import datetime
import uuid
import json
from functools import partial

# ---------------------------
# Notification Helper
# ---------------------------
def show_message(message, duration=2):
    """Show a simple notification message using Snackbar"""
    try:
        from kivy.core.window import Window
        from kivy.metrics import dp
        snackbar = Snackbar(
            size_hint_x=0.9,
            pos_hint={"center_x": 0.5, "center_y": 0.1},
            duration=duration
        )
        # Add a label to the snackbar
        from kivy.uix.label import Label
        label = Label(text=message, size_hint_x=1)
        snackbar.add_widget(label)
        snackbar.open()
    except Exception as e:
        print(f"Message: {message}")

# ---------------------------
# Theme Manager
# ---------------------------


# ---------------------------
# Analytics Helper
# ---------------------------
class AnalyticsHelper:
    """Helper for analytics and statistics"""
    
    @staticmethod
    def get_salary_statistics(employees):
        """Calculate salary statistics"""
        if not employees:
            return {'avg': 0, 'min': 0, 'max': 0, 'total': 0}
        
        salaries = [e.get('salary', 0) for e in employees if e.get('salary')]
        if not salaries:
            return {'avg': 0, 'min': 0, 'max': 0, 'total': 0}
        
        return {
            'avg': sum(salaries) / len(salaries),
            'min': min(salaries),
            'max': max(salaries),
            'total': sum(salaries)
        }
    
    @staticmethod
    def get_department_distribution(employees):
        """Get employee distribution by department"""
        distribution = {}
        for emp in employees:
            dept = emp.get('department', 'Unknown')
            distribution[dept] = distribution.get(dept, 0) + 1
        return distribution
    
    @staticmethod
    def get_position_distribution(employees):
        """Get employee distribution by position"""
        distribution = {}
        for emp in employees:
            pos = emp.get('position', 'Unknown')
            distribution[pos] = distribution.get(pos, 0) + 1
        return distribution

# ---------------------------
# Core Imports
# ---------------------------
from kivy.lang import Builder
from kivy.core.window import Window
from kivy.uix.screenmanager import ScreenManager, Screen
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.floatlayout import FloatLayout
from kivy.uix.modalview import ModalView
from kivy.uix.popup import Popup
from kivy.uix.label import Label
from kivy.uix.button import Button
from kivy.uix.image import Image
from kivy.uix.gridlayout import GridLayout
from kivy.uix.scrollview import ScrollView
from kivy.clock import Clock
from kivy.utils import platform
from kivy.metrics import dp
from kivy.graphics import Color, Rectangle

Window.size = (1200, 800)

# KivyMD imports
from kivymd.app import MDApp
from kivymd.uix.screen import MDScreen
from kivymd.uix.card import MDCard
from kivymd.uix.button import MDRaisedButton, MDFlatButton, MDRectangleFlatButton, MDIconButton
from kivymd.uix.textfield import MDTextField
from kivymd.uix.label import MDLabel
from kivymd.uix.toolbar import MDTopAppBar
from kivymd.uix.navigationdrawer import MDNavigationDrawer, MDNavigationDrawerMenu, MDNavigationDrawerHeader, MDNavigationDrawerLabel, MDNavigationDrawerItem
from kivymd.uix.list import OneLineListItem, TwoLineAvatarIconListItem, IconLeftWidget, IconRightWidget
from kivymd.uix.dialog import MDDialog
from kivymd.uix.menu import MDDropdownMenu
from kivymd.uix.selectioncontrol import MDSwitch
from kivymd.uix.snackbar import Snackbar
from kivymd.uix.datatables import MDDataTable
from kivymd.uix.filemanager import MDFileManager
from kivymd.uix.spinner import MDSpinner
from kivymd.uix.pickers import MDDatePicker
from kivymd.uix.segmentedbutton import MDSegmentedButton

# Excel & File processing
import pandas as pd
import openpyxl
from utils import Validator, FileHelper, Formatter

# ---------------------------
# Configuration
# ---------------------------
if platform == 'android':
    from android.permissions import request_permissions, Permission
    from android.storage import primary_external_storage_path
    request_permissions([Permission.READ_EXTERNAL_STORAGE, Permission.WRITE_EXTERNAL_STORAGE])
    APP_DIR = os.path.join(primary_external_storage_path(), 'EmployerManagement')
else:
    APP_DIR = os.path.join(os.path.expanduser("~"), "EmployerManagement")

UPLOADS_DIR = os.path.join(APP_DIR, 'uploads')
IMAGES_DIR = os.path.join(APP_DIR, 'images')
DB_PATH = os.path.join(APP_DIR, 'employer.db')

# Ensure directories exist
os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(IMAGES_DIR, exist_ok=True)

# ---------------------------
# Database Setup
# ---------------------------
class Database:
    def __init__(self):
        self.conn = sqlite3.connect(DB_PATH)
        self.cursor = self.conn.cursor()
        self.create_tables()

    def create_tables(self):
        # Employees table
        self.cursor.execute('''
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
        self.cursor.execute('''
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
        # Users table for authentication
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE,
                password TEXT,
                is_admin INTEGER DEFAULT 0
            )
        ''')
        # Insert default admin if not exists
        self.cursor.execute("SELECT * FROM users WHERE username = 'admin'")
        if not self.cursor.fetchone():
            self.cursor.execute("INSERT INTO users (id, username, password, is_admin) VALUES (?, ?, ?, ?)",
                              (str(uuid.uuid4()), 'admin', 'admin123', 1))
        self.conn.commit()

    def execute_query(self, query, params=()):
        self.cursor.execute(query, params)
        self.conn.commit()
        return self.cursor

    def fetch_all(self, query, params=()):
        self.cursor.execute(query, params)
        return self.cursor.fetchall()

    def fetch_one(self, query, params=()):
        self.cursor.execute(query, params)
        return self.cursor.fetchone()

    def close(self):
        self.conn.close()

db = Database()

# ---------------------------
# Services
# ---------------------------
class EmployeeService:
    @staticmethod
    def add_employee(data):
        emp_id = str(uuid.uuid4())
        now = datetime.datetime.now().isoformat()
        db.execute_query('''
            INSERT INTO employees (id, full_name, age, position, salary, department, phone, email, employee_image, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (emp_id, data['full_name'], data['age'], data['position'], data['salary'],
              data['department'], data['phone'], data['email'], data.get('employee_image'), now, now))
        return emp_id

    @staticmethod
    def update_employee(emp_id, data):
        now = datetime.datetime.now().isoformat()
        db.execute_query('''
            UPDATE employees SET full_name=?, age=?, position=?, salary=?, department=?, phone=?, email=?, employee_image=?, updated_at=?
            WHERE id=?
        ''', (data['full_name'], data['age'], data['position'], data['salary'],
              data['department'], data['phone'], data['email'], data.get('employee_image'), now, emp_id))

    @staticmethod
    def delete_employee(emp_id):
        # Delete associated documents first
        docs = db.fetch_all("SELECT file_path FROM documents WHERE employee_id=?", (emp_id,))
        for doc in docs:
            try:
                if doc[0] and os.path.exists(doc[0]):
                    os.remove(doc[0])
            except:
                pass
        db.execute_query("DELETE FROM documents WHERE employee_id=?", (emp_id,))
        db.execute_query("DELETE FROM employees WHERE id=?", (emp_id,))

    @staticmethod
    def get_all_employees():
        rows = db.fetch_all('SELECT * FROM employees ORDER BY created_at DESC')
        employees = []
        for row in rows:
            employees.append({
                'id': row[0], 'full_name': row[1], 'age': row[2], 'position': row[3],
                'salary': row[4], 'department': row[5], 'phone': row[6], 'email': row[7],
                'employee_image': row[8], 'created_at': row[9], 'updated_at': row[10]
            })
        return employees

    @staticmethod
    def get_employee(emp_id):
        row = db.fetch_one('SELECT * FROM employees WHERE id=?', (emp_id,))
        if row:
            return {'id': row[0], 'full_name': row[1], 'age': row[2], 'position': row[3],
                    'salary': row[4], 'department': row[5], 'phone': row[6], 'email': row[7],
                    'employee_image': row[8], 'created_at': row[9], 'updated_at': row[10]}
        return None

    @staticmethod
    def search_employees(search_term, department=None, min_salary=None, max_salary=None):
        query = "SELECT * FROM employees WHERE 1=1"
        params = []
        if search_term:
            query += " AND (full_name LIKE ? OR position LIKE ? OR department LIKE ?)"
            params.extend([f'%{search_term}%']*3)
        if department and department != 'All':
            query += " AND department = ?"
            params.append(department)
        if min_salary:
            query += " AND salary >= ?"
            params.append(float(min_salary))
        if max_salary:
            query += " AND salary <= ?"
            params.append(float(max_salary))
        query += " ORDER BY created_at DESC"
        rows = db.fetch_all(query, params)
        employees = []
        for row in rows:
            employees.append({
                'id': row[0], 'full_name': row[1], 'age': row[2], 'position': row[3],
                'salary': row[4], 'department': row[5], 'phone': row[6], 'email': row[7],
                'employee_image': row[8], 'created_at': row[9], 'updated_at': row[10]
            })
        return employees

class FileService:
    @staticmethod
    def save_file(employee_id, file_path, file_name=None):
        if not file_name:
            file_name = os.path.basename(file_path)
        ext = os.path.splitext(file_name)[1].lower()
        safe_name = f"{uuid.uuid4().hex}{ext}"
        dest_path = os.path.join(UPLOADS_DIR, safe_name)
        shutil.copy2(file_path, dest_path)
        doc_id = str(uuid.uuid4())
        db.execute_query('''
            INSERT INTO documents (id, employee_id, file_name, file_path, file_type, uploaded_at)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (doc_id, employee_id, file_name, dest_path, ext[1:] if ext else 'unknown', datetime.datetime.now().isoformat()))
        return dest_path

    @staticmethod
    def get_documents(employee_id):
        rows = db.fetch_all("SELECT id, file_name, file_path, file_type, uploaded_at FROM documents WHERE employee_id=?", (employee_id,))
        docs = []
        for row in rows:
            docs.append({'id': row[0], 'file_name': row[1], 'file_path': row[2], 'file_type': row[3], 'uploaded_at': row[4]})
        return docs

    @staticmethod
    def delete_document(doc_id, file_path):
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except:
            pass
        db.execute_query("DELETE FROM documents WHERE id=?", (doc_id,))

class ExcelService:
    @staticmethod
    def import_employees(file_path):
        df = pd.read_excel(file_path)
        required_cols = ['full_name', 'age', 'position', 'salary', 'department', 'phone', 'email']
        imported = 0
        errors = []
        for idx, row in df.iterrows():
            try:
                data = {}
                for col in required_cols:
                    if col in df.columns:
                        data[col] = row[col] if pd.notna(row[col]) else ('' if col != 'age' and col != 'salary' else 0)
                    else:
                        data[col] = ''
                if not data['full_name']:
                    errors.append(f"Row {idx+2}: Missing full_name")
                    continue
                EmployeeService.add_employee(data)
                imported += 1
            except Exception as e:
                errors.append(f"Row {idx+2}: {str(e)}")
        return imported, errors

    @staticmethod
    def export_employees():
        employees = EmployeeService.get_all_employees()
        df = pd.DataFrame(employees)
        if df.empty:
            return None
        # Select relevant columns
        cols = ['full_name', 'age', 'position', 'salary', 'department', 'phone', 'email']
        df = df[cols] if all(c in df.columns for c in cols) else df
        export_path = os.path.join(APP_DIR, f"employees_export_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx")
        df.to_excel(export_path, index=False)
        return export_path

# ---------------------------
# Screens
# ---------------------------
class LoginScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.dialog = None
        
        # Main layout
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        # Add spacing at top
        layout.add_widget(Label(size_hint_y=0.15))
        
        # Card container for login form
        card = MDCard(
            orientation='vertical',
            padding=dp(40),
            spacing=dp(25),
            size_hint=(0.7, None),
            height=dp(450),
            pos_hint={'center_x': 0.5},
            elevation=15,
            radius=[dp(25)],
            md_bg_color=(1, 1, 1, 1)
        )
        
        # Title
        title = MDLabel(
            text='HR Management System',
            font_style="H4",
            halign='center',
            size_hint_y=None,
            height=dp(70),
            theme_text_color="Primary"
        )
        card.add_widget(title)
        
        # Subtitle
        subtitle = MDLabel(
            text='Employee Management Platform',
            font_style="Body2",
            halign='center',
            size_hint_y=None,
            height=dp(35),
            theme_text_color="Secondary"
        )
        card.add_widget(subtitle)
        
        card.add_widget(Label(size_hint_y=None, height=dp(15)))
        
        # Username field
        self.username = MDTextField(
            hint_text='Username',
            mode='rectangle',
            size_hint_y=None,
            height=dp(65),
            icon_left='account',
            line_color_focus=(0.2, 0.6, 1, 1)
        )
        card.add_widget(self.username)
        
        # Password field
        self.password = MDTextField(
            hint_text='Password',
            password=True,
            mode='rectangle',
            size_hint_y=None,
            height=dp(65),
            icon_left='lock',
            line_color_focus=(0.2, 0.6, 1, 1)
        )
        card.add_widget(self.password)
        
        card.add_widget(Label(size_hint_y=None, height=dp(15)))
        
        # Login button
        login_btn = MDRaisedButton(
            text='Sign In',
            size_hint_y=None,
            height=dp(65),
            on_release=self.do_login,
            md_bg_color=(0.2, 0.6, 1, 1),
            font_size='18sp'
        )
        card.add_widget(login_btn)
        
        # Demo credentials hint
        hint = MDLabel(
            text='Demo: admin / admin123',
            font_style="Caption",
            halign='center',
            size_hint_y=None,
            height=dp(30),
            theme_text_color="Secondary"
        )
        card.add_widget(hint)
        
        layout.add_widget(card)
        layout.add_widget(Label(size_hint_y=0.15))
        
        self.add_widget(layout)

    def do_login(self, *args):
        username = self.username.text
        password = self.password.text
        user = db.fetch_one("SELECT * FROM users WHERE username=? AND password=?", (username, password))
        if user:
            self.manager.current = 'dashboard'
            self.username.text = ''
            self.password.text = ''
        else:
            self.dialog = MDDialog(title="Login Failed", text="Invalid username or password", buttons=[MDFlatButton(text="OK", on_release=self.close_dialog)])
            self.dialog.open()

    def close_dialog(self, obj):
        if self.dialog:
            self.dialog.dismiss()

class DashboardScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        # Header with theme toggle
        header_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        title = MDLabel(
            text='Dashboard',
            font_style="H4",
            halign='left',
            size_hint_x=0.8,
            theme_text_color="Primary"
        )
        header_layout.add_widget(title)
        
        # Theme toggle button
        self.theme_btn = MDIconButton(
            icon="moon",
            icon_size="28sp",
            on_release=self.toggle_theme,
            size_hint_x=0.2
        )
        header_layout.add_widget(self.theme_btn)
        layout.add_widget(header_layout)
        
        # Stats cards layout
        stats_layout = BoxLayout(orientation='horizontal', spacing=dp(20), size_hint_y=None, height=dp(140))
        
        # Total employees card
        card1 = MDCard(
            orientation='vertical',
            padding=dp(20),
            spacing=dp(10),
            size_hint=(0.33, 1),
            elevation=5,
            radius=[dp(15)],
            md_bg_color=(0.2, 0.6, 1, 0.1)
        )
        card1.add_widget(MDLabel(text='👥 Total Employees', font_style='Body2', halign='center', theme_text_color="Secondary"))
        self.total_employees = MDLabel(text='0', font_style='H3', halign='center', theme_text_color="Primary")
        card1.add_widget(self.total_employees)
        stats_layout.add_widget(card1)
        
        # Departments card
        card2 = MDCard(
            orientation='vertical',
            padding=dp(20),
            spacing=dp(10),
            size_hint=(0.33, 1),
            elevation=5,
            radius=[dp(15)],
            md_bg_color=(0.2, 0.8, 0.2, 0.1)
        )
        card2.add_widget(MDLabel(text='🏢 Departments', font_style='Body2', halign='center', theme_text_color="Secondary"))
        self.total_departments = MDLabel(text='0', font_style='H3', halign='center', theme_text_color="Primary")
        card2.add_widget(self.total_departments)
        stats_layout.add_widget(card2)
        
        # Recent hires card
        card3 = MDCard(
            orientation='vertical',
            padding=dp(20),
            spacing=dp(10),
            size_hint=(0.33, 1),
            elevation=5,
            radius=[dp(15)],
            md_bg_color=(1, 0.6, 0.2, 0.1)
        )
        card3.add_widget(MDLabel(text='⭐ Recent Hires', font_style='Body2', halign='center', theme_text_color="Secondary"))
        self.recent_hires = MDLabel(text='0', font_style='H3', halign='center', theme_text_color="Primary")
        card3.add_widget(self.recent_hires)
        stats_layout.add_widget(card3)
        
        layout.add_widget(stats_layout)
        
        # Advanced stats section
        advanced_layout = BoxLayout(orientation='horizontal', spacing=dp(20), size_hint_y=None, height=dp(120))
        
        # Average salary card
        card4 = MDCard(
            orientation='vertical',
            padding=dp(15),
            spacing=dp(8),
            size_hint=(0.5, 1),
            elevation=3,
            radius=[dp(12)],
            md_bg_color=(0.9, 0.9, 0.9, 1)
        )
        card4.add_widget(MDLabel(text='💰 Average Salary', font_style='Body2', halign='center', theme_text_color="Secondary"))
        self.avg_salary = MDLabel(text='₹0', font_style='H6', halign='center', theme_text_color="Primary")
        card4.add_widget(self.avg_salary)
        advanced_layout.add_widget(card4)
        
        # Total payroll card
        card5 = MDCard(
            orientation='vertical',
            padding=dp(15),
            spacing=dp(8),
            size_hint=(0.5, 1),
            elevation=3,
            radius=[dp(12)],
            md_bg_color=(0.9, 0.9, 0.9, 1)
        )
        card5.add_widget(MDLabel(text='📊 Total Payroll', font_style='Body2', halign='center', theme_text_color="Secondary"))
        self.total_payroll = MDLabel(text='₹0', font_style='H6', halign='center', theme_text_color="Primary")
        card5.add_widget(self.total_payroll)
        advanced_layout.add_widget(card5)
        
        layout.add_widget(advanced_layout)
        
        # Menu buttons
        menu_layout = BoxLayout(orientation='horizontal', spacing=dp(15), size_hint_y=None, height=dp(70))
        
        btn1 = MDRaisedButton(
            text='👥 Employees',
            on_release=lambda x: self.go_to('employee_list'),
            md_bg_color=(0.2, 0.6, 1, 1)
        )
        menu_layout.add_widget(btn1)
        
        btn2 = MDRaisedButton(
            text='➕ Add Employee',
            on_release=lambda x: self.go_to('employee_form'),
            md_bg_color=(0.2, 0.8, 0.2, 1)
        )
        menu_layout.add_widget(btn2)
        
        btn3 = MDRaisedButton(
            text='⚙️ Settings',
            on_release=lambda x: self.go_to('settings'),
            md_bg_color=(1, 0.6, 0.2, 1)
        )
        menu_layout.add_widget(btn3)
        
        btn4 = MDRaisedButton(
            text='🚪 Logout',
            on_release=self.logout,
            md_bg_color=(1, 0.2, 0.2, 1)
        )
        menu_layout.add_widget(btn4)
        
        layout.add_widget(menu_layout)
        
        # Add spacing
        layout.add_widget(Label(size_hint_y=1))
        
        self.add_widget(layout)
    
    def on_enter(self):
        self.update_stats()
    
    def update_stats(self):
        employees = EmployeeService.get_all_employees()
        total = len(employees)
        depts = set(e['department'] for e in employees if e['department'])
        recent = sum(1 for e in employees if e.get('created_at', '') > (datetime.datetime.now() - datetime.timedelta(days=30)).isoformat())
        
        # Advanced statistics
        salary_stats = AnalyticsHelper.get_salary_statistics(employees)
        
        self.total_employees.text = str(total)
        self.total_departments.text = str(len(depts))
        self.recent_hires.text = str(recent)
        self.avg_salary.text = f"₹{salary_stats['avg']:,.0f}"
        self.total_payroll.text = f"₹{salary_stats['total']:,.0f}"
    
    def toggle_theme(self, *args):
        """Toggle between light and dark theme"""
        app = MDApp.get_running_app()
        if app.theme_cls.theme_style == "Light":
            app.theme_cls.theme_style = "Dark"
        else:
            app.theme_cls.theme_style = "Light"
        show_message(f"Theme updated to {app.theme_cls.theme_style}")
    
    def go_to(self, screen, *args):
        if screen == 'employee_form':
            self.manager.get_screen('employee_form').clear_form()
        self.manager.current = screen
    
    def logout(self, *args):
        self.manager.current = 'login'

class EmployeeListScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.employees = []
        self.filtered = []
        
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        # Title and Back button layout
        title_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        back_btn = MDRaisedButton(text='Back', size_hint_x=0.2, on_release=self.go_back)
        title_layout.add_widget(back_btn)
        title = MDLabel(text='Employees', font_style="H4", halign='center', size_hint_x=0.8)
        title_layout.add_widget(title)
        layout.add_widget(title_layout)
        
        # Search layout
        search_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        self.search_field = MDTextField(hint_text='Search...', mode='rectangle', size_hint_x=0.6)
        search_layout.add_widget(self.search_field)
        search_btn = MDRaisedButton(text='Search', size_hint_x=0.4, on_release=self.search_employees)
        search_layout.add_widget(search_btn)
        layout.add_widget(search_layout)
        
        # Employee list container
        scroll = ScrollView(size_hint=(1, 1))
        self.employee_list_container = GridLayout(cols=1, spacing=dp(10), size_hint_y=None, padding=dp(10))
        self.employee_list_container.bind(minimum_height=self.employee_list_container.setter('height'))
        scroll.add_widget(self.employee_list_container)
        layout.add_widget(scroll)
        
        self.add_widget(layout)

    def go_back(self, *args):
        self.manager.current = 'dashboard'

    def on_enter(self):
        self.load_employees()

    def load_employees(self, search='', department='All', min_salary='', max_salary=''):
        min_s = float(min_salary) if min_salary else None
        max_s = float(max_salary) if max_salary else None
        self.employees = EmployeeService.search_employees(search, department if department != 'All' else None, min_s, max_s)
        self.filtered = self.employees[:]
        self.update_list()

    def update_list(self):
        self.employee_list_container.clear_widgets()
        for emp in self.filtered:
            card = MDCard(
                orientation='vertical',
                size_hint_y=None,
                height=dp(160),
                padding=dp(15),
                spacing=dp(10),
                elevation=2,
                radius=[dp(10)]
            )
            name_label = MDLabel(text=f"{emp['full_name']}", font_style="H6", size_hint_y=None, height=dp(30))
            dept_pos = MDLabel(text=f"{emp['department']} - {emp['position']}", font_style="Body2", theme_text_color="Secondary", size_hint_y=None, height=dp(20))
            salary_text = Formatter.format_currency(emp['salary']) if emp['salary'] else "Salary: N/A"
            salary = MDLabel(text=salary_text, font_style="Body2", theme_text_color="Primary", size_hint_y=None, height=dp(20))
            
            btn_layout = BoxLayout(size_hint_y=None, height=dp(40), spacing=dp(10))
            edit_btn = MDRaisedButton(text="Edit", size_hint_x=0.5, md_bg_color=(0.2, 0.6, 1, 1), on_release=lambda x, e=emp: self.edit_employee(e['id']))
            delete_btn = MDRaisedButton(text="Delete", size_hint_x=0.5, md_bg_color=(1, 0.2, 0.2, 1), on_release=lambda x, e=emp: self.confirm_delete(e['id']))
            btn_layout.add_widget(edit_btn)
            btn_layout.add_widget(delete_btn)
            
            card.add_widget(name_label)
            card.add_widget(dept_pos)
            card.add_widget(salary)
            card.add_widget(btn_layout)
            self.employee_list_container.add_widget(card)

    def edit_employee(self, emp_id, *args):
        self.manager.current = 'employee_form'
        form_screen = self.manager.get_screen('employee_form')
        form_screen.load_employee(emp_id)

    def confirm_delete(self, emp_id, *args):
        dialog = MDDialog(title="Delete Employee", text="Are you sure you want to delete this employee?", 
                          buttons=[MDFlatButton(text="Cancel", on_release=lambda x: dialog.dismiss()),
                                   MDRaisedButton(text="Delete", on_release=lambda x: self.delete_employee(emp_id, dialog))])
        dialog.open()

    def delete_employee(self, emp_id, dialog, *args):
        EmployeeService.delete_employee(emp_id)
        dialog.dismiss()
        self.load_employees()
        show_message("Employee deleted successfully")

    def search_employees(self, *args):
        search = self.search_field.text
        self.load_employees(search)

class EmployeeFormScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.editing_id = None
        self.image_path = None
        
        # Create layout
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(15))
        
        # Title and Back button layout
        title_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        back_btn = MDRaisedButton(text='Back', size_hint_x=0.2, on_release=self.cancel)
        title_layout.add_widget(back_btn)
        title = MDLabel(text='Employee Form', font_style="H4", halign='center', size_hint_x=0.8)
        title_layout.add_widget(title)
        layout.add_widget(title_layout)
        
        # Scroll view for form fields
        scroll = ScrollView(size_hint=(1, 1))
        form_layout = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None, padding=dp(10))
        form_layout.bind(minimum_height=form_layout.setter('height'))
        
        # Full Name
        self.full_name = MDTextField(hint_text='Full Name', mode='rectangle', size_hint_y=None, height=dp(50))
        form_layout.add_widget(self.full_name)
        
        # Age
        self.age = MDTextField(hint_text='Age', mode='rectangle', size_hint_y=None, height=dp(50), input_filter='int')
        form_layout.add_widget(self.age)
        
        # Position
        self.position = MDTextField(hint_text='Position', mode='rectangle', size_hint_y=None, height=dp(50))
        form_layout.add_widget(self.position)
        
        # Salary
        self.salary = MDTextField(hint_text='Salary', mode='rectangle', size_hint_y=None, height=dp(50), input_filter='float')
        form_layout.add_widget(self.salary)
        
        # Department
        self.department = MDTextField(hint_text='Department', mode='rectangle', size_hint_y=None, height=dp(50))
        form_layout.add_widget(self.department)
        
        # Phone
        self.phone = MDTextField(hint_text='Phone', mode='rectangle', size_hint_y=None, height=dp(50))
        form_layout.add_widget(self.phone)
        
        # Email
        self.email = MDTextField(hint_text='Email', mode='rectangle', size_hint_y=None, height=dp(50))
        form_layout.add_widget(self.email)
        
        # Image selection button
        image_btn = MDRaisedButton(text='Select Image', size_hint_y=None, height=dp(50), on_release=self.select_image)
        form_layout.add_widget(image_btn)
        
        scroll.add_widget(form_layout)
        layout.add_widget(scroll)
        
        # Buttons layout
        btn_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        save_btn = MDRaisedButton(text='Save', on_release=self.save_employee)
        cancel_btn = MDFlatButton(text='Cancel', on_release=self.cancel)
        btn_layout.add_widget(save_btn)
        btn_layout.add_widget(cancel_btn)
        layout.add_widget(btn_layout)
        
        self.add_widget(layout)

    def load_employee(self, emp_id):
        self.editing_id = emp_id
        emp = EmployeeService.get_employee(emp_id)
        if emp:
            self.full_name.text = emp['full_name']
            self.age.text = str(emp['age']) if emp['age'] else ''
            self.position.text = emp['position']
            self.salary.text = str(emp['salary']) if emp['salary'] else ''
            self.department.text = emp['department']
            self.phone.text = emp['phone']
            self.email.text = emp['email']
            self.image_path = emp.get('employee_image')
        else:
            self.clear_form()

    def clear_form(self):
        self.editing_id = None
        self.image_path = None
        self.full_name.text = ''
        self.age.text = ''
        self.position.text = ''
        self.salary.text = ''
        self.department.text = ''
        self.phone.text = ''
        self.email.text = ''

    def save_employee(self, *args):
        data = {
            'full_name': self.full_name.text.strip(),
            'age': int(self.age.text) if self.age.text.isdigit() else 0,
            'position': self.position.text.strip(),
            'salary': float(self.salary.text) if self.salary.text else 0.0,
            'department': self.department.text.strip(),
            'phone': self.phone.text.strip(),
            'email': self.email.text.strip(),
            'employee_image': self.image_path
        }
        
        if not Validator.is_valid_name(data['full_name']):
            show_message("Valid full name is required (2-100 chars)")
            return
        if data['email'] and not Validator.is_valid_email(data['email']):
            show_message("Invalid email format")
            return
        if data['phone'] and not Validator.is_valid_phone(data['phone']):
            show_message("Invalid phone format (min 10 digits)")
            return
        if self.age.text and not Validator.is_valid_age(self.age.text):
            show_message("Valid age is required (18-100)")
            return
        if self.salary.text and not Validator.is_valid_salary(self.salary.text):
            show_message("Valid salary is required")
            return

        if self.editing_id:
            EmployeeService.update_employee(self.editing_id, data)
            show_message("Employee updated successfully")
        else:
            EmployeeService.add_employee(data)
            show_message("Employee added successfully")
        self.clear_form()
        self.manager.current = 'employee_list'

    def cancel(self, *args):
        self.clear_form()
        self.manager.current = 'employee_list'

    def select_image(self, *args):
        # For simplicity, we use file manager for image selection
        file_manager = MDFileManager(
            select_path=self.set_image_path,
            preview=True
        )
        file_manager.show(os.path.expanduser("~"))

    def set_image_path(self, path):
        if path and os.path.isfile(path):
            ext = os.path.splitext(path)[1].lower()
            if ext in ['.jpg', '.jpeg', '.png', '.gif']:
                self.image_path = path
                show_message("Image selected")
            else:
                show_message("Please select a valid image file")

class EmployeeDetailScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.employee = None
        self.documents = []
        
        # Create layout
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(15))
        
        # Title and Back button layout
        title_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        back_btn = MDRaisedButton(text='Back', size_hint_x=0.2, on_release=self.go_back)
        title_layout.add_widget(back_btn)
        title = MDLabel(text='Employee Details', font_style="H4", halign='center', size_hint_x=0.8)
        title_layout.add_widget(title)
        layout.add_widget(title_layout)
        
        # Scroll view for details
        scroll = ScrollView(size_hint=(1, 0.7))
        details_layout = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None, padding=dp(10))
        details_layout.bind(minimum_height=details_layout.setter('height'))
        
        # Employee details
        self.name_detail = MDLabel(text='Name: N/A', font_style="H6", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.name_detail)
        
        self.age_detail = MDLabel(text='Age: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.age_detail)
        
        self.position_detail = MDLabel(text='Position: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.position_detail)
        
        self.salary_detail = MDLabel(text='Salary: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.salary_detail)
        
        self.dept_detail = MDLabel(text='Department: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.dept_detail)
        
        self.phone_detail = MDLabel(text='Phone: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.phone_detail)
        
        self.email_detail = MDLabel(text='Email: N/A', font_style="Body1", size_hint_y=None, height=dp(40))
        details_layout.add_widget(self.email_detail)
        
        # Documents section
        doc_title = MDLabel(text='Documents', font_style="H6", size_hint_y=None, height=dp(40))
        details_layout.add_widget(doc_title)
        
        self.documents_container = GridLayout(cols=1, spacing=dp(5), size_hint_y=None, padding=dp(5))
        self.documents_container.bind(minimum_height=self.documents_container.setter('height'))
        details_layout.add_widget(self.documents_container)
        
        scroll.add_widget(details_layout)
        layout.add_widget(scroll)
        
        # Buttons layout
        btn_layout = BoxLayout(orientation='horizontal', spacing=dp(10), size_hint_y=None, height=dp(60))
        upload_btn = MDRaisedButton(text='Upload Document', on_release=self.upload_document)
        back_btn = MDFlatButton(text='Back', on_release=self.go_back)
        btn_layout.add_widget(upload_btn)
        btn_layout.add_widget(back_btn)
        layout.add_widget(btn_layout)
        
        self.add_widget(layout)

    def load_employee(self, emp_id):
        self.employee = EmployeeService.get_employee(emp_id)
        self.documents = FileService.get_documents(emp_id)
        self.update_ui()

    def update_ui(self):
        if not self.employee:
            return
        self.name_detail.text = f"Name: {self.employee['full_name']}"
        self.age_detail.text = f"Age: {self.employee['age']}"
        self.position_detail.text = f"Position: {self.employee['position']}"
        self.salary_detail.text = f"Salary: {Formatter.format_currency(self.employee['salary'])}" if self.employee['salary'] else "Salary: N/A"
        self.dept_detail.text = f"Department: {self.employee['department']}"
        self.phone_detail.text = f"Phone: {self.employee['phone']}"
        self.email_detail.text = f"Email: {self.employee['email']}"
        
        # Documents list
        self.documents_container.clear_widgets()
        for doc in self.documents:
            card = MDCard(size_hint_y=None, height=dp(50), padding=dp(5), spacing=dp(5), orientation='horizontal', elevation=1)
            label = MDLabel(text=doc['file_name'], size_hint_x=0.7)
            open_btn = MDIconButton(icon="eye", on_release=lambda x, p=doc['file_path']: self.open_file(p), size_hint_x=0.15)
            del_btn = MDIconButton(icon="delete", on_release=lambda x, d=doc['id'], p=doc['file_path']: self.delete_document(d, p), size_hint_x=0.15)
            card.add_widget(label)
            card.add_widget(open_btn)
            card.add_widget(del_btn)
            self.documents_container.add_widget(card)

    def open_file(self, path):
        if platform == 'android':
            # Android open intent would require pyjnius; for simplicity show message
            show_message("Opening file on Android requires external app")
        else:
            import subprocess
            try:
                if os.name == 'nt':
                    os.startfile(path)
                else:
                    subprocess.call(('xdg-open', path))
            except:
                show_message("Cannot open file")

    def delete_document(self, doc_id, file_path):
        FileService.delete_document(doc_id, file_path)
        self.documents = FileService.get_documents(self.employee['id'])
        self.update_ui()
        show_message("Document deleted")

    def upload_document(self, *args):
        file_manager = MDFileManager(
            select_path=self.handle_upload,
            ext=[".pdf", ".docx", ".xlsx", ".jpg", ".jpeg", ".png"]
        )
        file_manager.show(os.path.expanduser("~"))

    def handle_upload(self, path):
        if path and self.employee:
            if not FileHelper.is_allowed_file(os.path.basename(path)):
                show_message("File type not allowed")
                return
            FileService.save_file(self.employee['id'], path)
            self.documents = FileService.get_documents(self.employee['id'])
            self.update_ui()
            show_message("Document uploaded")
    
    def go_back(self, *args):
        self.manager.current = 'employee_list'

class SettingsScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.file_manager = None
        
        # Create layout
        layout = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        # Title
        title = MDLabel(text='Settings', font_style="H4", halign='center', size_hint_y=None, height=dp(60))
        layout.add_widget(title)
        
        # Settings options
        settings_layout = BoxLayout(orientation='vertical', spacing=dp(15), size_hint_y=None, height=dp(300))
        
        # Export Excel button
        export_btn = MDRaisedButton(text='Export Employees to Excel', size_hint_y=None, height=dp(60), on_release=self.export_excel)
        settings_layout.add_widget(export_btn)
        
        # Import Excel button
        import_btn = MDRaisedButton(text='Import Employees from Excel', size_hint_y=None, height=dp(60), on_release=self.import_excel)
        settings_layout.add_widget(import_btn)
        
        # Backup Database button
        backup_btn = MDRaisedButton(text='Backup Database', size_hint_y=None, height=dp(60), on_release=self.backup_database)
        settings_layout.add_widget(backup_btn)
        
        layout.add_widget(settings_layout)
        
        # Add spacing
        layout.add_widget(Label(size_hint_y=1))
        
        # Back button
        back_btn = MDFlatButton(text='Back to Dashboard', size_hint_y=None, height=dp(60), on_release=self.go_back)
        layout.add_widget(back_btn)
        
        self.add_widget(layout)

    def export_excel(self, *args):
        path = ExcelService.export_employees()
        if path:
            show_message(f"Exported to {path}")
        else:
            show_message("No employees to export")

    def import_excel(self, *args):
        self.file_manager = MDFileManager(select_path=self.handle_import, ext=[".xlsx", ".xls"])
        self.file_manager.show(os.path.expanduser("~"))

    def handle_import(self, path):
        if path:
            imported, errors = ExcelService.import_employees(path)
            msg = f"Imported {imported} employees."
            if errors:
                msg += f" Errors: {errors[:2]}..."
            show_message(msg)
            self.manager.get_screen('employee_list').load_employees()

    def backup_database(self, *args):
        backup_path = os.path.join(APP_DIR, f"backup_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.db")
        shutil.copy2(DB_PATH, backup_path)
        show_message(f"Database backed up to {backup_path}")
    
    def go_back(self, *args):
        self.manager.current = 'dashboard'

# ---------------------------
# Main App
# ---------------------------
class EmployerManagementApp(MDApp):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.theme_cls.theme_style = "Light"
        self.theme_cls.primary_palette = "Blue"
        self.theme_cls.primary_hue = "500"
        self.theme_cls.accent_palette = "Amber"

    def build(self):
        self.title = "Employer Management System"
        Window.size = (1400, 900)
        
        # Create main layout with sidebar
        main_layout = BoxLayout(orientation='horizontal')
        
        # Create screen manager
        self.sm = ScreenManager()
        self.sm.add_widget(LoginScreen(name='login'))
        self.sm.add_widget(DashboardScreen(name='dashboard'))
        self.sm.add_widget(EmployeeListScreen(name='employee_list'))
        self.sm.add_widget(EmployeeFormScreen(name='employee_form'))
        self.sm.add_widget(EmployeeDetailScreen(name='employee_detail'))
        self.sm.add_widget(SettingsScreen(name='settings'))
        
        main_layout.add_widget(self.sm)
        
        return main_layout

    def nav_to(self, screen_name):
        self.sm.current = screen_name
        if screen_name == 'employee_list':
            self.sm.get_screen('employee_list').load_employees()

    def nav_to_add_employee(self):
        self.sm.get_screen('employee_form').clear_form()
        self.sm.current = 'employee_form'

    def logout(self, *args):
        self.sm.current = 'login'

    def toggle_theme(self, switch):
        if switch.active:
            self.theme_cls.theme_style = "Dark"
        else:
            self.theme_cls.theme_style = "Light"

if __name__ == '__main__':
    EmployerManagementApp().run()