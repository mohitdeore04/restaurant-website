import sqlite3
from flask import Flask, render_template, request, jsonify, g
from datetime import datetime

app = Flask(__name__)
DATABASE = 'database.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db():
    with app.app_context():
        db = get_db()
        db.execute('''
            CREATE TABLE IF NOT EXISTS reservations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT,
                phone TEXT NOT NULL,
                guests INTEGER NOT NULL,
                res_date TEXT NOT NULL,
                res_time TEXT NOT NULL,
                special_requests TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        db.commit()

init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu')
def menu():
    return render_template('menu.html')

@app.route('/admin/reservations')
def reservations():
    db = get_db()
    cur = db.execute('SELECT * FROM reservations ORDER BY res_date DESC, res_time DESC')
    reservations_list = cur.fetchall()
    return render_template('reservations.html', reservations=reservations_list)

@app.route('/api/reservations', methods=['POST'])
def make_reservation():
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email', '')
        phone = data.get('phone')
        guests = data.get('guests')
        res_date = data.get('date')
        res_time = data.get('time')
        special_requests = data.get('requests', '')

        if not all([name, phone, guests, res_date, res_time]):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400

        db = get_db()
        db.execute(
            'INSERT INTO reservations (name, email, phone, guests, res_date, res_time, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (name, email, phone, guests, res_date, res_time, special_requests)
        )
        db.commit()

        return jsonify({'success': True, 'message': 'Reservation confirmed successfully!'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
