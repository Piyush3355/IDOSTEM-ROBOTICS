import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'spacedux.db')

def init_spacedux_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Training Courses / Workshops
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        duration TEXT NOT NULL,
        level TEXT NOT NULL,
        price INTEGER NOT NULL,
        badge TEXT NOT NULL,
        image TEXT NOT NULL,
        description TEXT NOT NULL,
        highlights TEXT NOT NULL
    )
    ''')

    # 2. Workshop Registrations & Training Bookings
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_ref TEXT UNIQUE NOT NULL,
        student_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        institution TEXT NOT NULL,
        course_name TEXT NOT NULL,
        batch_date TEXT NOT NULL,
        amount INTEGER NOT NULL,
        payment_status TEXT DEFAULT 'CONFIRMED',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # 3. School & College Lab Proposals (B2B Leads)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS lab_proposals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        proposal_ref TEXT UNIQUE NOT NULL,
        institution_name TEXT NOT NULL,
        institution_type TEXT NOT NULL,
        contact_person TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        city TEXT NOT NULL,
        lab_type TEXT NOT NULL,
        student_capacity INTEGER NOT NULL,
        estimated_budget INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # 4. Marketing Ad & Lead Magnet Downloads
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        interest TEXT NOT NULL,
        lead_source TEXT DEFAULT 'Website Ad Banner',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Seed Courses
    courses_data = [
      {
        "slug": "fpv-drone-pilot",
        "title": "FPV Drone Piloting & Racing Masterclass",
        "category": "drone",
        "duration": "3 Days (18 Hours)",
        "level": "Beginner to Pro",
        "price": 4999,
        "badge": "MOST POPULAR",
        "image": "assets/images/real_students_drone_flight.jpg",
        "description": "Master FPV acrobatic flight, transmitter goggle setup, brushless motor tuning, and simulator maneuvers with DGCA-certified mentors.",
        "highlights": ["FPV Goggles & Transmitter Training", "Carbon Fiber Frame Assembly", "Flight Simulator + Live Field Flying", "Certification of Completion"]
      },
      {
        "slug": "agri-mapping-drone",
        "title": "Commercial UAV Mapping & Agri-Drone Engineering",
        "category": "drone",
        "duration": "5 Days (30 Hours)",
        "level": "Intermediate",
        "price": 8999,
        "badge": "CAREER BOOST",
        "image": "assets/images/prod_gps_drone.png",
        "description": "Learn Pixhawk autonomous mission planning, LiDAR elevation mapping, multispectral crop health analytics, and commercial drone operation.",
        "highlights": ["Pixhawk Autopilot & Mission Planner", "Photogrammetry 3D Terrain Mesh", "Agricultural Spray Payload Systems", "Government Recognized Certificate"]
      },
      {
        "slug": "robotics-ai-lab",
        "title": "Autonomous Robotics & Embedded AI Workshop",
        "category": "robotics",
        "duration": "2 Days (12 Hours)",
        "level": "All Grade Levels",
        "price": 2999,
        "badge": "BEST SELLER",
        "image": "assets/images/real_students_building_robocar.jpg",
        "description": "Hands-on build of 4WD obstacle-avoiding rovers, OpenCV AI camera tracking, and ESP32 WiFi telemetry for students & enthusiasts.",
        "highlights": ["Arduino + ESP32 Hardware Kit Included", "OpenCV Vision & Line Tracking", "Mobile App Telemetry Interface", "Keep Your Hardware Kit"]
      },
      {
        "slug": "cansat-satellite-tech",
        "title": "CanSat Satellite & Space Science Expedition",
        "category": "space",
        "duration": "2 Days (14 Hours)",
        "level": "Class 8 to University",
        "price": 3999,
        "badge": "NEW & EXCLUSIVE",
        "image": "assets/images/prod_fpv_drone.png",
        "description": "Build a mini drink-can sized satellite equipped with atmospheric sensors, telemetry radio transmitter, and parachute recovery payload.",
        "highlights": ["Atmospheric Temperature/Altitude Sensors", "RF 433MHz Ground Station Link", "Parachute Drop Simulation Test", "Space Science Pioneer Certificate"]
      }
    ]

    cursor.execute('DELETE FROM courses')
    for c in courses_data:
        cursor.execute('''
        INSERT INTO courses (slug, title, category, duration, level, price, badge, image, description, highlights)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            c['slug'], c['title'], c['category'], c['duration'], c['level'], c['price'],
            c['badge'], c['image'], c['description'], json.dumps(c['highlights'])
        ))

    conn.commit()
    conn.close()
    print("SPACEDUX database seeded successfully at:", DB_PATH)

if __name__ == '__main__':
    init_spacedux_db()
