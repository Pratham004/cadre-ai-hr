"""
CADRE - Database Seed Script
Generates 1000+ realistic personnel records for the IAF-style defense workforce
"""

import sqlite3
import random
import json
import os
from datetime import datetime, timedelta
import math

random.seed(42)

# ──────────────────────────────────────────────
# REFERENCE DATA
# ──────────────────────────────────────────────

RANKS_OFFICER = [
    'Air Chief Marshal', 'Air Marshal', 'Air Vice Marshal',
    'Air Commodore', 'Group Captain', 'Wing Commander',
    'Squadron Leader', 'Flight Lieutenant', 'Flying Officer'
]

RANKS_JCO = ['Master Warrant Officer', 'Warrant Officer', 'Junior Warrant Officer']

RANKS_AIRMEN = [
    'Sergeant', 'Corporal', 'Leading Aircraftman', 'Aircraftman'
]

RANKS_AGNIVEER = ['Agniveer Vayu']

ALL_RANKS = RANKS_OFFICER + RANKS_JCO + RANKS_AIRMEN + RANKS_AGNIVEER

BRANCHES = ['Flying', 'Technical', 'Administration', 'Logistics', 'Medical']

FIRST_NAMES_MALE = [
    'Arjun', 'Vikram', 'Rahul', 'Amit', 'Sanjay', 'Rajesh', 'Suresh', 'Anil',
    'Deepak', 'Vijay', 'Manoj', 'Ravi', 'Ajay', 'Pradeep', 'Ashok', 'Nitin',
    'Sachin', 'Rohit', 'Kunal', 'Ankit', 'Gaurav', 'Harsh', 'Karan', 'Mohit',
    'Naveen', 'Pankaj', 'Saurabh', 'Tarun', 'Varun', 'Yash', 'Aarav', 'Dev',
    'Ishaan', 'Kabir', 'Lakshya', 'Manav', 'Parth', 'Reyansh', 'Shaurya', 'Vivaan',
    'Aditya', 'Dhruv', 'Jai', 'Krishn', 'Om', 'Pranav', 'Rudra', 'Surya', 'Tejas', 'Aryan'
]

FIRST_NAMES_FEMALE = [
    'Priya', 'Neha', 'Anjali', 'Pooja', 'Kavita', 'Sunita', 'Meera', 'Anita',
    'Divya', 'Sneha', 'Aisha', 'Bhavna', 'Chitra', 'Deepika', 'Ekta', 'Falguni',
    'Garima', 'Harshita', 'Isha', 'Jyoti', 'Kiara', 'Lavanya', 'Mansi', 'Nisha',
    'Pallavi', 'Radhika', 'Sakshi', 'Tanvi', 'Uma', 'Vidya'
]

LAST_NAMES = [
    'Sharma', 'Verma', 'Singh', 'Kumar', 'Gupta', 'Patel', 'Reddy', 'Nair',
    'Rao', 'Mishra', 'Joshi', 'Pillai', 'Deshmukh', 'Iyer', 'Chauhan', 'Pandey',
    'Tiwari', 'Saxena', 'Mehta', 'Shah', 'Bhat', 'Kulkarni', 'Choudhary', 'Das',
    'Mukherjee', 'Banerjee', 'Dubey', 'Yadav', 'Thakur', 'Malhotra', 'Kapoor',
    'Sinha', 'Agarwal', 'Bose', 'Dutta', 'Ghosh', 'Sen', 'Menon', 'Rajan', 'Patil'
]

UNIT_TEMPLATES = [
    ('No. 1 Squadron "Tigers"', 'SQN-001', 'Ambala', 'Fighter Squadron', 45),
    ('No. 3 Squadron "Cobras"', 'SQN-003', 'Pathankot', 'Fighter Squadron', 45),
    ('No. 7 Squadron "Battleaxes"', 'SQN-007', 'Pune', 'Fighter Squadron', 45),
    ('No. 17 Squadron "Golden Arrows"', 'SQN-017', 'Ambala', 'Fighter Squadron', 50),
    ('No. 21 Squadron "Ankush"', 'SQN-021', 'Bareilly', 'Fighter Squadron', 45),
    ('No. 44 Squadron "Mighty Darts"', 'SQN-044', 'Agra', 'Transport Squadron', 60),
    ('No. 12 Squadron "Javelins"', 'SQN-012', 'Jodhpur', 'Transport Squadron', 55),
    ('No. 104 HU "Firebirds"', 'HU-104', 'New Delhi', 'Helicopter Unit', 40),
    ('No. 110 HU "Eagles"', 'HU-110', 'Leh', 'Helicopter Unit', 40),
    ('1 BRD Chakeri', 'BRD-001', 'Kanpur', 'Maintenance Depot', 120),
    ('2 BRD Palam', 'BRD-002', 'New Delhi', 'Maintenance Depot', 100),
    ('Air Force Academy', 'AFA-001', 'Dundigal', 'Training Establishment', 80),
    ('ASTE Bangalore', 'ASTE-001', 'Bangalore', 'Training Establishment', 70),
    ('28 Air Defense Sector', 'ADS-028', 'Jamnagar', 'Air Defense', 50),
    ('31 Radar Unit', 'RU-031', 'Siliguri', 'Radar Unit', 35),
    ('WAC HQ', 'HQ-WAC', 'New Delhi', 'HQ Element', 80),
    ('EAC HQ', 'HQ-EAC', 'Shillong', 'HQ Element', 70),
    ('CAC HQ', 'HQ-CAC', 'Prayagraj', 'HQ Element', 65),
    ('AFMC Bangalore', 'MED-001', 'Bangalore', 'Medical Facility', 50),
    ('11 ASP Avadi', 'LOG-011', 'Chennai', 'Logistics Hub', 55),
]

LOCATIONS = [
    'Ambala', 'Pathankot', 'Pune', 'Agra', 'New Delhi', 'Leh', 'Kanpur',
    'Dundigal', 'Bangalore', 'Jamnagar', 'Siliguri', 'Shillong', 'Prayagraj',
    'Chennai', 'Jodhpur', 'Bareilly', 'Adampur', 'Gwalior', 'Halwara',
    'Hasimara', 'Tezpur', 'Kalaikunda', 'Thanjavur', 'Bidar', 'Jaisalmer'
]

SKILL_MAP = {
    'Flying': [
        ('Fighter Jet Operations', 'Operational'), ('Air-to-Air Combat', 'Operational'),
        ('Air-to-Ground Ops', 'Operational'), ('Night Flying', 'Operational'),
        ('Formation Flying', 'Operational'), ('Aerial Refueling', 'Technical'),
        ('Navigation Systems', 'Technical'), ('Cockpit Resource Mgmt', 'Leadership'),
    ],
    'Technical': [
        ('Avionics Maintenance', 'Technical'), ('Airframe Repair', 'Technical'),
        ('Engine Overhaul', 'Technical'), ('Radar Systems', 'Technical'),
        ('Electronic Warfare', 'Technical'), ('Weapons Systems', 'Technical'),
        ('Quality Assurance', 'Technical'), ('NDT Inspection', 'Technical'),
    ],
    'Administration': [
        ('Personnel Management', 'Administrative'), ('Policy Analysis', 'Administrative'),
        ('Budget Management', 'Administrative'), ('Logistics Planning', 'Administrative'),
        ('Cyber Security', 'Cyber'), ('IT Infrastructure', 'Technical'),
        ('Strategic Planning', 'Leadership'), ('Records Management', 'Administrative'),
    ],
    'Logistics': [
        ('Supply Chain Mgmt', 'Administrative'), ('Inventory Control', 'Administrative'),
        ('Transport Operations', 'Operational'), ('Warehouse Management', 'Administrative'),
        ('Procurement', 'Administrative'), ('Asset Tracking', 'Technical'),
        ('Distribution Planning', 'Administrative'), ('Fuel Management', 'Technical'),
    ],
    'Medical': [
        ('Aviation Medicine', 'Medical'), ('Emergency Medicine', 'Medical'),
        ('Clinical Psychology', 'Medical'), ('Dental Surgery', 'Medical'),
        ('Physiotherapy', 'Medical'), ('Radiology', 'Medical'),
        ('Pathology', 'Medical'), ('Occupational Health', 'Medical'),
    ]
}

TRAINING_COURSES = [
    ('Basic Military Training', 'Basic'), ('Officers Training', 'Basic'),
    ('Technical Trade Course', 'Basic'), ('Advanced Tactics', 'Advanced'),
    ('Weapons Systems Course', 'Advanced'), ('Staff College', 'Leadership'),
    ('Higher Air Command', 'Leadership'), ('Information Warfare', 'Specialization'),
    ('Cyber Defense Course', 'Specialization'), ('UAV Operations', 'Specialization'),
    ('NBC Defense', 'Refresher'), ('First Aid Refresher', 'Refresher'),
    ('Foreign Cooperation Program', 'Foreign Training'), ('Red Flag Exercise', 'Foreign Training'),
    ('Counter-Insurgency Ops', 'Advanced'), ('Survival Training', 'Refresher'),
    ('Leadership Development', 'Leadership'), ('Project Management', 'Advanced'),
]


def random_date(start_year, end_year):
    start = datetime(start_year, 1, 1)
    end = datetime(end_year, 12, 31)
    delta = (end - start).days
    return start + timedelta(days=random.randint(0, delta))


def get_rank_for_service_years(years, service_type):
    if service_type == 'Agniveer':
        return 'Agniveer Vayu'
    if years < 2:
        return random.choice(['Aircraftman', 'Flying Officer'])
    elif years < 5:
        return random.choice(['Leading Aircraftman', 'Flying Officer', 'Flight Lieutenant'])
    elif years < 10:
        return random.choice(['Corporal', 'Flight Lieutenant', 'Squadron Leader'])
    elif years < 15:
        return random.choice(['Sergeant', 'Squadron Leader', 'Wing Commander'])
    elif years < 20:
        return random.choice(['Junior Warrant Officer', 'Wing Commander', 'Group Captain'])
    elif years < 25:
        return random.choice(['Warrant Officer', 'Group Captain', 'Air Commodore'])
    elif years < 30:
        return random.choice(['Master Warrant Officer', 'Air Commodore', 'Air Vice Marshal'])
    else:
        return random.choice(['Air Vice Marshal', 'Air Marshal', 'Air Chief Marshal'])


def generate_service_id(index, rank):
    if rank in RANKS_OFFICER:
        prefix = 'OF'
    elif rank in RANKS_JCO:
        prefix = 'JC'
    elif rank in RANKS_AGNIVEER:
        prefix = 'AV'
    else:
        prefix = 'AM'
    return f'{prefix}-{100000 + index}'


def seed_database(db_path):
    # Remove existing DB
    if os.path.exists(db_path):
        os.remove(db_path)

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Read and execute schema
    schema_path = os.path.join(os.path.dirname(db_path), 'schema.sql')
    with open(schema_path, 'r') as f:
        cursor.executescript(f.read())

    # ──────────────────────────────────────────────
    # SEED USERS
    # ──────────────────────────────────────────────
    import hashlib

    def hash_pw(pw):
        return hashlib.sha256(pw.encode()).hexdigest()

    users = [
        ('admin', 'admin@cadre.mil.in', hash_pw('Admin@123'), 'admin', 'System Administrator'),
        ('commander', 'commander@cadre.mil.in', hash_pw('Cmdr@123'), 'commander', 'AVM Rajesh Kumar'),
        ('hr_officer', 'hr@cadre.mil.in', hash_pw('Hr@12345'), 'hr', 'Wg Cdr Priya Sharma'),
        ('medical', 'medical@cadre.mil.in', hash_pw('Med@1234'), 'medical', 'Gp Capt Dr. Amit Verma'),
    ]

    cursor.executemany(
        'INSERT INTO users (username, email, password_hash, role, full_name) VALUES (?, ?, ?, ?, ?)',
        users
    )

    # ──────────────────────────────────────────────
    # SEED UNITS
    # ──────────────────────────────────────────────
    for u in UNIT_TEMPLATES:
        cursor.execute(
            'INSERT INTO units (unit_name, unit_code, base_location, unit_type, authorized_strength) VALUES (?, ?, ?, ?, ?)',
            u
        )

    unit_ids = list(range(1, len(UNIT_TEMPLATES) + 1))

    # ──────────────────────────────────────────────
    # SEED PERSONNEL (1200 records)
    # ──────────────────────────────────────────────
    NUM_PERSONNEL = 1200

    personnel_data = []
    for i in range(NUM_PERSONNEL):
        gender = random.choices(['Male', 'Female'], weights=[85, 15])[0]
        first_name = random.choice(FIRST_NAMES_MALE if gender == 'Male' else FIRST_NAMES_FEMALE)
        last_name = random.choice(LAST_NAMES)

        service_type = random.choices(['Regular', 'Short Service', 'Agniveer'], weights=[60, 25, 15])[0]

        if service_type == 'Agniveer':
            doj = random_date(2022, 2025)
            years = (datetime(2026, 1, 1) - doj).days / 365.25
        elif service_type == 'Short Service':
            doj = random_date(2012, 2024)
            years = (datetime(2026, 1, 1) - doj).days / 365.25
        else:
            doj = random_date(1995, 2024)
            years = (datetime(2026, 1, 1) - doj).days / 365.25

        rank = get_rank_for_service_years(years, service_type)
        service_id = generate_service_id(i, rank)
        branch = random.choice(BRANCHES)
        unit_id = random.choice(unit_ids)
        posting_location = random.choice(LOCATIONS)

        age_at_join = random.randint(18, 25)
        dob = doj - timedelta(days=age_at_join * 365)

        marital_status = random.choices(
            ['Single', 'Married', 'Divorced', 'Widowed'],
            weights=[30, 60, 8, 2]
        )[0]

        education = random.choice([
            'B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'MBA', 'MBBS', 'B.A', '12th Pass', 'PhD'
        ])

        retirement_date = None
        if service_type == 'Regular' and rank in RANKS_OFFICER:
            retirement_date = dob + timedelta(days=54 * 365)
        elif service_type == 'Agniveer':
            retirement_date = doj + timedelta(days=4 * 365)

        status = random.choices(
            ['Active', 'On Leave', 'Training', 'Deployed', 'Medical Leave', 'Separated'],
            weights=[70, 8, 8, 8, 4, 2]
        )[0]

        # Attrition risk factors
        risk = 0.0
        if years < 3: risk += 0.15
        if service_type == 'Agniveer': risk += 0.25
        if marital_status == 'Divorced': risk += 0.1
        if years > 25: risk += 0.05
        risk += random.uniform(-0.1, 0.15)
        risk = max(0, min(1, risk))

        personnel_data.append((
            service_id, first_name, last_name, rank, branch, unit_id,
            posting_location, dob.strftime('%Y-%m-%d'), doj.strftime('%Y-%m-%d'),
            gender, marital_status, education, service_type, round(years, 1),
            retirement_date.strftime('%Y-%m-%d') if retirement_date else None,
            status, round(risk, 3)
        ))

    cursor.executemany('''
        INSERT INTO personnel (service_id, first_name, last_name, rank, branch, unit_id,
        posting_location, date_of_birth, date_of_joining, gender, marital_status,
        education_level, service_type, years_of_service, retirement_date, status, attrition_risk)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', personnel_data)

    # ──────────────────────────────────────────────
    # SEED SKILLS
    # ──────────────────────────────────────────────
    for pid in range(1, NUM_PERSONNEL + 1):
        branch = personnel_data[pid - 1][4]
        num_skills = random.randint(2, 5)
        available_skills = SKILL_MAP.get(branch, SKILL_MAP['Administration'])
        chosen = random.sample(available_skills, min(num_skills, len(available_skills)))

        for skill_name, skill_cat in chosen:
            proficiency = random.randint(1, 5)
            certified = random.choice([0, 1])
            cert_date = random_date(2018, 2025) if certified else None
            expiry = cert_date + timedelta(days=730) if cert_date else None

            cursor.execute('''
                INSERT INTO skills (personnel_id, skill_name, skill_category, proficiency_level,
                certified, certification_date, expiry_date)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (pid, skill_name, skill_cat, proficiency, certified,
                  cert_date.strftime('%Y-%m-%d') if cert_date else None,
                  expiry.strftime('%Y-%m-%d') if expiry else None))

    # ──────────────────────────────────────────────
    # SEED TRAINING RECORDS
    # ──────────────────────────────────────────────
    for pid in range(1, NUM_PERSONNEL + 1):
        num_training = random.randint(1, 4)
        for _ in range(num_training):
            course_name, course_type = random.choice(TRAINING_COURSES)
            institution = random.choice(['AFA Dundigal', 'ASTE Bangalore', 'Staff College Wellington', 'NDC New Delhi', 'Unit Training'])
            start = random_date(2018, 2025)
            duration = random.randint(14, 180)
            end = start + timedelta(days=duration)
            grade = random.choice(['A+', 'A', 'B+', 'B', 'C', 'D'])
            score = random.uniform(50, 98)
            status = random.choices(['Completed', 'In Progress', 'Scheduled'], weights=[70, 15, 15])[0]

            cursor.execute('''
                INSERT INTO training_records (personnel_id, course_name, course_type,
                institution, start_date, end_date, grade, score, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (pid, course_name, course_type, institution,
                  start.strftime('%Y-%m-%d'), end.strftime('%Y-%m-%d'),
                  grade, round(score, 1), status))

    # ──────────────────────────────────────────────
    # SEED MEDICAL RECORDS
    # ──────────────────────────────────────────────
    for pid in range(1, NUM_PERSONNEL + 1):
        med_cat = random.choices(
            ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'SHAPE-1', 'SHAPE-2'],
            weights=[25, 20, 15, 10, 10, 8, 7, 5]
        )[0]

        fitness = 'Fit' if med_cat in ['A1', 'A2', 'SHAPE-1'] else random.choice(['Fit', 'Temporarily Unfit', 'Under Review'])

        last_med = random_date(2024, 2025)
        next_med = last_med + timedelta(days=365)
        wellness = round(random.gauss(7.0, 1.5), 1)
        wellness = max(1, min(10, wellness))
        bmi = round(random.gauss(24, 3), 1)
        blood = random.choice(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'])
        chronic = random.choice([None, None, None, 'Hypertension', 'Diabetes', 'Asthma', 'Back Pain'])
        psych = random.choices(['Fit', 'Under Observation', 'Restricted'], weights=[85, 12, 3])[0]

        cursor.execute('''
            INSERT INTO medical_records (personnel_id, medical_category, fitness_status,
            last_medical_date, next_medical_due, wellness_score, bmi, blood_group,
            chronic_conditions, psychological_fitness)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (pid, med_cat, fitness, last_med.strftime('%Y-%m-%d'),
              next_med.strftime('%Y-%m-%d'), wellness, bmi, blood, chronic, psych))

    # ──────────────────────────────────────────────
    # SEED PERFORMANCE RECORDS
    # ──────────────────────────────────────────────
    for pid in range(1, NUM_PERSONNEL + 1):
        years_svc = personnel_data[pid - 1][13]
        num_years = min(int(years_svc), 5)
        for yr in range(max(1, 2026 - num_years), 2026):
            acr = round(random.gauss(7.0, 1.2), 1)
            acr = max(1, min(9, acr))
            branch = personnel_data[pid - 1][4]
            fh = round(random.uniform(50, 300), 1) if branch == 'Flying' else 0
            sim = round(random.uniform(20, 100), 1) if branch in ['Flying', 'Technical'] else 0
            tcr = round(random.gauss(82, 10), 1)
            tcr = max(40, min(100, tcr))
            ls = round(random.gauss(6.5, 1.5), 1)
            ls = max(1, min(10, ls))
            disc = random.choices(
                ['Exemplary', 'Good', 'Average', 'Below Average', 'Poor'],
                weights=[15, 45, 30, 8, 2]
            )[0]
            commendations = random.choices([0, 1, 2, 3], weights=[50, 30, 15, 5])[0]

            cursor.execute('''
                INSERT INTO performance_records (personnel_id, assessment_year, acr_rating,
                flight_hours, simulator_hours, task_completion_rate, leadership_score,
                discipline_record, commendations)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (pid, yr, acr, fh, sim, tcr, ls, disc, commendations))

    # ──────────────────────────────────────────────
    # SEED POSTING HISTORY
    # ──────────────────────────────────────────────
    for pid in range(1, NUM_PERSONNEL + 1):
        num_postings = random.randint(1, 4)
        doj = datetime.strptime(personnel_data[pid - 1][8], '%Y-%m-%d')

        for j in range(num_postings):
            uid = random.choice(unit_ids)
            loc = random.choice(LOCATIONS)
            ptype = random.choice(['Peace', 'Field', 'High Altitude', 'Forward', 'CI Ops', 'Deputation'])
            hardship = {'Peace': 2, 'Field': 5, 'High Altitude': 8, 'Forward': 7, 'CI Ops': 9, 'Deputation': 3}
            hi = hardship[ptype] + random.uniform(-1, 1)
            hi = max(0, min(10, round(hi, 1)))

            start = doj + timedelta(days=j * random.randint(365, 1095))
            end = start + timedelta(days=random.randint(365, 1095))
            is_current = 1 if j == num_postings - 1 else 0

            if end > datetime(2026, 4, 1):
                end = None

            cursor.execute('''
                INSERT INTO postings (personnel_id, unit_id, location, posting_type,
                hardship_index, start_date, end_date, is_current)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (pid, uid, loc, ptype, hi,
                  start.strftime('%Y-%m-%d'),
                  end.strftime('%Y-%m-%d') if end else None,
                  is_current))

    # Update unit current strengths
    cursor.execute('''
        UPDATE units SET current_strength = (
            SELECT COUNT(*) FROM personnel WHERE personnel.unit_id = units.id AND personnel.status = 'Active'
        )
    ''')

    conn.commit()

    # Print summary
    cursor.execute('SELECT COUNT(*) FROM personnel')
    print(f"Personnel records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM skills')
    print(f"Skill records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM training_records')
    print(f"Training records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM medical_records')
    print(f"Medical records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM performance_records')
    print(f"Performance records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM postings')
    print(f"Posting records: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM units')
    print(f"Units: {cursor.fetchone()[0]}")
    cursor.execute('SELECT COUNT(*) FROM users')
    print(f"Users: {cursor.fetchone()[0]}")

    conn.close()
    print(f"\nDatabase seeded successfully at: {db_path}")


if __name__ == '__main__':
    db_path = os.path.join(os.path.dirname(__file__), 'cadre.db')
    seed_database(db_path)
