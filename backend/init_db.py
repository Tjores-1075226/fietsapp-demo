#!/usr/bin/env python3
"""
Database initialisatie script voor Fietsweer App
"""

import os
import sqlite3
from app import app
from model.model import get_db

def init_database():
    """Initialiseer de database met het schema"""
    try:
        # Maak database directory als deze niet bestaat
        db_dir = os.path.join(os.path.dirname(__file__), 'database')
        os.makedirs(db_dir, exist_ok=True)
        
        with app.app_context():
            # Maak database verbinding
            db = get_db()
            cursor = db.cursor()
            
            # Lees schema bestand
            schema_path = os.path.join(db_dir, 'schema.sql')
            with open(schema_path, 'r', encoding='utf-8') as f:
                schema = f.read()
            
            # Voer schema uit
            cursor.executescript(schema)
            db.commit()
            
            print("✅ Database succesvol geïnitialiseerd!")
            print(f"📁 Database locatie: {os.path.join(db_dir, 'database.db')}")
            
            # Test de database
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = cursor.fetchall()
            print(f"📊 Tabellen aangemaakt: {[table[0] for table in tables]}")
        
    except Exception as e:
        print(f"❌ Fout bij initialiseren database: {e}")
        return False
    
    return True

if __name__ == "__main__":
    print("🗄️  Initialiseren database...")
    init_database()
