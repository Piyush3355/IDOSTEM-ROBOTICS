import os
import sqlite3
import json
import random
import string
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'idostem.db')

app = Flask(__name__, static_folder=BASE_DIR, static_url_path='')
CORS(app)

SPACEDUX_DB_PATH = os.path.join(BASE_DIR, 'spacedux.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def get_spacedux_db():
    conn = sqlite3.connect(SPACEDUX_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Helper to format order ID
def generate_order_id():
    digits = ''.join(random.choices(string.digits, k=6))
    return f"IDOSTEM-DB-{digits}"

def generate_rzp_id():
    chars = ''.join(random.choices(string.ascii_letters + string.digits, k=14))
    return f"order_rzp_{chars}"

def generate_spx_id(prefix):
    digits = ''.join(random.choices(string.digits, k=6))
    return f"SPX-{prefix}-{digits}"

# ───── API ENDPOINTS ───── #

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "online",
        "brand": "SPACEDUX Aerospace & Robotics Education Labs",
        "database": "SQLite 3",
        "server": "SPACEDUX Backend Core Engine v3.0",
        "payment_gateway": "Razorpay Simulated SDK"
    })

# ───── SPACEDUX API ROUTES ───── #

@app.route('/api/spacedux/courses', methods=['GET'])
def get_spacedux_courses():
    conn = get_spacedux_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM courses")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        c = dict(r)
        c['highlights'] = json.loads(c['highlights'])
        result.append(c)
    return jsonify(result)

@app.route('/api/spacedux/bookings', methods=['POST'])
def create_spacedux_booking():
    data = request.json or {}
    student_name = data.get('student_name', 'Student Innovator')
    email = data.get('email', '')
    phone = data.get('phone', '')
    institution = data.get('institution', 'School/College')
    course_name = data.get('course_name', 'FPV Drone Piloting')
    batch_date = data.get('batch_date', 'Upcoming Weekend Batch')
    amount = int(data.get('amount', 4999))

    booking_ref = generate_spx_id('BOOK')

    conn = get_spacedux_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO bookings (booking_ref, student_name, email, phone, institution, course_name, batch_date, amount, payment_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED')
    ''', (booking_ref, student_name, email, phone, institution, course_name, batch_date, amount))
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "booking_ref": booking_ref,
        "student_name": student_name,
        "course_name": course_name,
        "batch_date": batch_date,
        "amount": amount,
        "message": "Seat successfully reserved & stored in SPACEDUX database!"
    })

@app.route('/api/spacedux/proposals', methods=['POST'])
def create_spacedux_proposal():
    data = request.json or {}
    institution_name = data.get('institution_name', 'Delhi Public School')
    institution_type = data.get('institution_type', 'K-12 School')
    contact_person = data.get('contact_person', 'Principal')
    email = data.get('email', '')
    phone = data.get('phone', '')
    city = data.get('city', 'New Delhi')
    lab_type = data.get('lab_type', 'Robotics & Drone Innovation Lab')
    student_capacity = int(data.get('student_capacity', 50))
    estimated_budget = int(data.get('estimated_budget', 250000))

    proposal_ref = generate_spx_id('LAB')

    conn = get_spacedux_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO lab_proposals (proposal_ref, institution_name, institution_type, contact_person, email, phone, city, lab_type, student_capacity, estimated_budget)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (proposal_ref, institution_name, institution_type, contact_person, email, phone, city, lab_type, student_capacity, estimated_budget))
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "proposal_ref": proposal_ref,
        "institution_name": institution_name,
        "lab_type": lab_type,
        "student_capacity": student_capacity,
        "estimated_budget": estimated_budget,
        "message": "Lab setup proposal generated & stored in SPACEDUX database!"
    })

@app.route('/api/spacedux/leads', methods=['POST'])
def create_spacedux_lead():
    data = request.json or {}
    name = data.get('name', 'Interested Student/Parent')
    email = data.get('email', '')
    phone = data.get('phone', '')
    interest = data.get('interest', 'Drone & Space Lab Guidebook PDF')

    conn = get_spacedux_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO leads (name, email, phone, interest)
    VALUES (?, ?, ?, ?)
    ''', (name, email, phone, interest))
    lead_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "lead_id": f"SPX-LEAD-{lead_id:04d}",
        "message": "Lead magnet download link sent to phone & recorded in database!"
    })

@app.route('/api/spacedux/admin', methods=['GET'])
def get_spacedux_admin():
    conn = get_spacedux_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM bookings ORDER BY id DESC")
    bookings = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM lab_proposals ORDER BY id DESC")
    proposals = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM leads ORDER BY id DESC")
    leads = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM courses")
    courses = [dict(r) for r in cursor.fetchall()]

    conn.close()

    return jsonify({
        "database_file": SPACEDUX_DB_PATH,
        "total_bookings": len(bookings),
        "total_proposals": len(proposals),
        "total_leads": len(leads),
        "total_courses": len(courses),
        "bookings": bookings,
        "lab_proposals": proposals,
        "leads": leads,
        "courses": courses
    })

# 1. GET ALL PRODUCTS
@app.route('/api/products', methods=['GET'])
def get_products():
    category = request.args.get('category')
    conn = get_db()
    cursor = conn.cursor()
    
    if category and category != 'all':
        cursor.execute("SELECT * FROM products WHERE category = ?", (category,))
    else:
        cursor.execute("SELECT * FROM products")
        
    rows = cursor.fetchall()
    conn.close()

    result = []
    for row in rows:
        p = dict(row)
        p['highlights'] = json.loads(p['highlights'])
        p['origPrice'] = p['orig_price']
        p['borderColor'] = p['border_color']
        del p['orig_price']
        del p['border_color']
        result.append(p)

    return jsonify(result)

# 2. GET SINGLE PRODUCT
@app.route('/api/products/<int:prod_id>', methods=['GET'])
def get_product(prod_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM products WHERE id = ?", (prod_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return jsonify({"error": "Product not found"}), 404

    p = dict(row)
    p['highlights'] = json.loads(p['highlights'])
    p['origPrice'] = p['orig_price']
    p['borderColor'] = p['border_color']
    del p['orig_price']
    del p['border_color']
    return jsonify(p)

# 3. CREATE ORDER & INITIALISE RAZORPAY / COD
@app.route('/api/orders/create', methods=['POST'])
def create_order():
    data = request.json or {}
    customer_name = data.get('name', 'Valued Customer')
    phone = data.get('phone', '')
    address = data.get('address', '')
    item_name = data.get('item_name', 'DIY Robotics Kit')
    amount = int(data.get('amount', 999))
    quantity = int(data.get('quantity', 1))
    payment_method = data.get('payment_method', 'UPI')

    order_id = generate_order_id()
    rzp_order_id = generate_rzp_id() if payment_method != 'COD' else None
    payment_status = 'COD_CONFIRMED' if payment_method == 'COD' else 'PENDING'

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO orders (order_id, customer_name, phone, address, item_name, amount, quantity, payment_method, payment_status, razorpay_order_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (order_id, customer_name, phone, address, item_name, amount, quantity, payment_method, payment_status, rzp_order_id))
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "order_id": order_id,
        "amount": amount,
        "currency": "INR",
        "payment_method": payment_method,
        "payment_status": payment_status,
        "razorpay_order_id": rzp_order_id,
        "razorpay_key_id": "rzp_test_IDOSTEM998877",
        "customer_name": customer_name,
        "phone": phone
    })

# 4. VERIFY RAZORPAY PAYMENT
@app.route('/api/orders/verify-payment', methods=['POST'])
def verify_payment():
    data = request.json or {}
    order_id = data.get('order_id')
    razorpay_payment_id = data.get('razorpay_payment_id', f"pay_{generate_rzp_id()}")

    if not order_id:
        return jsonify({"success": False, "error": "Order ID required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
    UPDATE orders SET payment_status = 'SUCCESS', razorpay_payment_id = ? WHERE order_id = ?
    ''', (razorpay_payment_id, order_id))
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "order_id": order_id,
        "payment_status": "SUCCESS",
        "message": "Payment successfully verified and order recorded in Database!"
    })

# 5. TRACK ORDER
@app.route('/api/orders/track/<order_id>', methods=['GET'])
def track_order(order_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM orders WHERE order_id = ?", (order_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return jsonify({"success": False, "error": "Order not found"}), 404

    order = dict(row)
    order['tracking_status'] = 'Dispatched — Express Delivery' if order['payment_status'] in ['SUCCESS', 'COD_CONFIRMED'] else 'Pending Payment'
    order['estimated_delivery'] = 'Within 3-4 Business Days'
    return jsonify({"success": True, "order": order})

# 6. JOB APPLICATION SUBMISSION
@app.route('/api/careers', methods=['POST'])
def submit_career():
    data = request.json or {}
    name = data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    position = data.get('position')
    experience = data.get('experience')
    resume_name = data.get('resume_name', 'Resume.pdf')

    if not name or not email or not position:
        return jsonify({"success": False, "error": "Missing required fields"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO job_applications (name, email, phone, position, experience, resume_name)
    VALUES (?, ?, ?, ?, ?, ?)
    ''', (name, email, phone, position, experience, resume_name))
    app_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "application_id": f"APP-STEM-{app_id:04d}",
        "message": "Application stored in database successfully."
    })

# 7. CONTACT MESSAGE SUBMISSION
@app.route('/api/contact', methods=['POST'])
def submit_contact():
    data = request.json or {}
    name = data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    enquiry_type = data.get('enquiry_type', 'General')
    message = data.get('message')

    if not name or not email or not message:
        return jsonify({"success": False, "error": "Missing required fields"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO contact_messages (name, email, phone, enquiry_type, message)
    VALUES (?, ?, ?, ?, ?)
    ''', (name, email, phone, enquiry_type, message))
    msg_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message_id": f"MSG-STEM-{msg_id:04d}",
        "message": "Enquiry saved in database successfully."
    })

# 8. COMMUNITY FORUM POSTS
@app.route('/api/community/posts', methods=['GET', 'POST'])
def handle_community():
    conn = get_db()
    cursor = conn.cursor()

    if request.method == 'POST':
        data = request.json or {}
        author = data.get('author', 'Anonymous Innovator')
        category = data.get('category', 'Projects Showcase')
        title = data.get('title', 'Untitled Build')
        content = data.get('content', '')

        cursor.execute('''
        INSERT INTO community_posts (author, category, title, content, likes, replies_count)
        VALUES (?, ?, ?, ?, 1, 0)
        ''', (author, category, title, content))
        conn.commit()
        conn.close()
        return jsonify({"success": True, "message": "Discussion topic published!"})

    cursor.execute("SELECT * FROM community_posts ORDER BY id DESC")
    posts = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return jsonify(posts)

# 9. SCHOOL STEM LAB QUOTATIONS
@app.route('/api/quotes/create', methods=['POST'])
def create_quote():
    data = request.json or {}
    institution_name = data.get('institution_name', 'STEM School')
    contact_name = data.get('contact_name', 'Lab Coordinator')
    email = data.get('email', '')
    phone = data.get('phone', '')
    student_capacity = int(data.get('student_capacity', 50))
    tier = data.get('tier', 'Robotics & AI Masterpack')

    # Price formula: base tier cost per student
    rate_per_student = 1499 if 'Basic' in tier else (2499 if 'Robotics' in tier else 3999)
    total_amount = student_capacity * rate_per_student
    quote_ref = f"QUOTE-STEM-{random.randint(100000, 999999)}"

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO lab_quotes (quote_ref, institution_name, contact_name, email, phone, student_capacity, tier, total_amount)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (quote_ref, institution_name, contact_name, email, phone, student_capacity, tier, total_amount))
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "quote_ref": quote_ref,
        "institution_name": institution_name,
        "student_capacity": student_capacity,
        "tier": tier,
        "total_amount": total_amount,
        "rate_per_student": rate_per_student,
        "message": "Official STEM Lab Quotation generated."
    })

# 10. ADMIN DATABASE DATA INSPECTOR
@app.route('/api/admin/data', methods=['GET'])
def get_admin_data():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM orders ORDER BY id DESC")
    orders = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM job_applications ORDER BY id DESC")
    careers = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM contact_messages ORDER BY id DESC")
    contacts = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM lab_quotes ORDER BY id DESC")
    quotes = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM products")
    products = [dict(r) for r in cursor.fetchall()]

    conn.close()

    return jsonify({
        "database_file": DB_PATH,
        "total_orders": len(orders),
        "total_applications": len(careers),
        "total_enquiries": len(contacts),
        "total_quotes": len(quotes),
        "total_products": len(products),
        "orders": orders,
        "job_applications": careers,
        "contact_messages": contacts,
        "lab_quotes": quotes
    })

# ───── STATIC FILE ROUTES ───── #

@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join(BASE_DIR, path)):
        return send_from_directory(BASE_DIR, path)
    return send_from_directory(BASE_DIR, 'index.html')

if __name__ == '__main__':
    print("Starting IDOSTEM LABS Backend Server on port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=True)
