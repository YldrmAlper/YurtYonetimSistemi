from flask import Flask, jsonify, request
from flask_cors import CORS
from db_utils import query_db, get_db_connection
import psycopg2
import psycopg2.extras

app = Flask(__name__, static_folder='../', static_url_path='/')
CORS(app)

@app.route('/')
def index():
    return app.send_static_file('index.html')

# Helper for standard response
def response(success, data=None, message=None):
    return jsonify({"success": success, "data": data, "message": message})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    tc = data.get('tc')
    password = data.get('password')
    
    try:
        # 1. Use Stored Procedure for Login Check
        # The SP raises an exception if invalid.
        user_lite = query_db("SELECT * FROM sp_login_check(%s, %s)", (tc, password), one=True)
        
        # If we got here, login is valid.
    
        # 2. Fetch full user details. 
        # SP returns 'user_id' based on debug logs.
        user_id = user_lite.get('user_id') if user_lite else None
        if not user_id:
             raise Exception("Procedure returned no ID")

        # We perform a direct SQL query as requested to avoid ORM.
        user = query_db("SELECT * FROM Users WHERE id = %s", (user_id,), one=True)
        
        user['created_at'] = str(user['created_at'])
        
        safe_user = {
            "id": user['id'],
            "tc": user['tc_no'],
            "name": user['name'],
            "surname": user['surname'],
            "role": user['role'].lower()
        }
        
        if safe_user['role'] == 'student':
            student_info = query_db("SELECT id FROM Students WHERE tc_no = %s", (tc,), one=True)
            if student_info:
                safe_user['student_id'] = student_info['id']
                # Use Student ID as primary ID for students
                safe_user['id'] = student_info['id']

        return jsonify({"success": True, "user": safe_user})
        
    except Exception as e:
        # Catch DB exception (likely from RAISE EXCEPTION in SP)
        err_msg = str(e)
        if "Hatalı TC" in err_msg or "Hatalı TC veya Şifre" in err_msg:
             return jsonify({"success": False, "message": "Hatalı TC Kimlik No veya Şifre!"})
        return jsonify({"success": False, "message": "Giriş başarısız. Detay: " + str(e)})

@app.route('/api/stats', methods=['GET'])
def get_dashboard_stats():
    # 1. Use Stored Procedure for main stats
    # sp_dashboard_stats returns: total_students, pending_permissions_count, occupancy_rate
    sp_stats = query_db("SELECT * FROM sp_dashboard_stats()", one=True)
    
    # 2. Direct SQL for missing fields required by frontend
    in_dorm = query_db("SELECT COUNT(*) as count FROM Students WHERE is_in_dorm = TRUE", one=True)['count']
    
    # 3. Direct SQL for Logs
    logs_raw = query_db("SELECT * FROM Logs ORDER BY created_at DESC LIMIT 10")
    
    logs = []
    if logs_raw:
        for l in logs_raw:
            logs.append({
                "id": l['id'],
                "action": l['action'],
                "date": str(l['created_at'])
            })
            
    return jsonify({
        "studentsInDorm": in_dorm,
        "totalStudents": sp_stats['total_students'],
        "pendingPermissions": sp_stats['pending_permissions_count'],
        "occupancyRate": sp_stats['occupancy_rate'], # Adding this just in case, though frontend calculates or not used?
        # Frontend keeps previous props:
        "recentLogs": logs
    })

@app.route('/api/students', methods=['GET', 'POST'])
def handle_students():
    if request.method == 'GET':
        sql = """
            SELECT s.*, d.name as department_name 
            FROM Students s 
            LEFT JOIN Departments d ON s.department_id = d.id
            ORDER BY s.id DESC
        """
        students = query_db(sql)
        result = []
        if students:
            for s in students:
                result.append({
                    "id": s['id'],
                    "tc": s['tc_no'],
                    "name": s['name'],
                    "surname": s['surname'],
                    "department": s['department_name'],
                    "roomNo": s['room_no'],
                    "isInDorm": s['is_in_dorm']
                })
        return jsonify(result)

    if request.method == 'POST':
        data = request.json
        dept_id = data.get('department_id')
        
        # Validate TC Length checks
        if not data.get('tc') or len(str(data['tc'])) != 11 or not str(data['tc']).isdigit():
            return jsonify({"success": False, "message": "HATA: TC Kimlik Numarası 11 haneli rakamlardan oluşmalıdır!"})
        
        # Check Room Capacity Manually (Fallback for Trigger)
        room_check = query_db("SELECT capacity, current_occupancy FROM Rooms WHERE room_no = %s", (data['roomNo'],), one=True)
        if room_check:
            if room_check['current_occupancy'] >= room_check['capacity']:
                 return jsonify({"success": False, "message": f"HATA: {data['roomNo']} numaralı oda tamamen dolu! (Kapasite: {room_check['capacity']})"})
        
        # Insert Logic using Triggers
        # We ONLY insert into Students.
        # Triggers:
        # - sync_student_to_user_func: Creates User record
        # - add_initial_debt_func: Creates Payment record (1500 TL)
        # - log_new_student_func: Creates Log record
        # - trg_func_prevent_over_capacity: Checks room capacity (Raises Exception)
        # - trg_func_update_room_occupancy: Increments room occupancy
        
        sql = """
            INSERT INTO Students (tc_no, name, surname, department_id, room_no, is_in_dorm)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id
        """
        try:
            res = query_db(sql, (
                data['tc'], 
                data['name'], 
                data['surname'], 
                dept_id, 
                data['roomNo'], 
                False # is_in_dorm default False as requested
            ), one=True)
            
            if res is None:
                # query_db swallowed the exception (likely Duplicate TC based on logs)
                return jsonify({"success": False, "message": "Kayıt başarısız! Girilen TC Kimlik No sistemde zaten kayıtlı."})
                
            return jsonify({"success": True, "id": res['id']})
        except Exception as e:
            # Catch trigger exceptions (like Over Capacity)
            return jsonify({"success": False, "message": str(e)})

@app.route('/api/students/<int:id>', methods=['PUT', 'DELETE'])
def single_student(id):
    if request.method == 'DELETE':
        # Trigger `log_new_student_func` handles insert log? No, that's for INSERT.
        # We might need manual log for DELETE unless there is a delete trigger not shown.
        # The user images show `log_new_student_func` (INSERT) and `log_permission_changes` (UPDATE).
        # `sync_student_to_user` (INSERT).
        # `trg_func_update_room_occupancy` handles DELETE for rooms.
        # I will keep manual log for delete as requested "system logs" logic but use SQL.
        
        s = query_db("SELECT name, surname, room_no FROM Students WHERE id = %s", (id,), one=True)
        if not s:
            return jsonify({"success": False, "message": "Not found"})
            
        try:
            query_db("DELETE FROM Students WHERE id = %s", (id,))
            # Log manually since no DELETE trigger for logs was provided
            query_db("INSERT INTO Logs (action) VALUES (%s)", (f"{s['name']} {s['surname']} silindi.",))
            return jsonify({"success": True})
        except Exception as e:
            return jsonify({"success": False, "message": str(e)})

    elif request.method == 'PUT':
        data = request.json
        
        # Validate TC Length checks
        if not data.get('tc') or len(str(data['tc'])) != 11 or not str(data['tc']).isdigit():
            return jsonify({"success": False, "message": "HATA: TC Kimlik Numarası 11 haneli rakamlardan oluşmalıdır!"})
        
        # Check Room Capacity if changing rooms
        current_student = query_db("SELECT room_no FROM Students WHERE id = %s", (id,), one=True)
        if current_student and str(current_student['room_no']) != str(data['roomNo']):
             room_check = query_db("SELECT capacity, current_occupancy FROM Rooms WHERE room_no = %s", (data['roomNo'],), one=True)
             if room_check:
                if room_check['current_occupancy'] >= room_check['capacity']:
                     return jsonify({"success": False, "message": f"HATA: {data['roomNo']} numaralı oda tamamen dolu! (Kapasite: {room_check['capacity']})"})
        
        sql = """
            UPDATE Students 
            SET name=%s, surname=%s, tc_no=%s, department_id=%s, room_no=%s, is_in_dorm=%s
            WHERE id=%s
        """
        try:
            query_db(sql, (
                data['name'],
                data['surname'],
                data['tc'],
                data['department_id'],
                data['roomNo'],
                data['isInDorm'],
                id
            ))
            return jsonify({"success": True})
        except Exception as e:
             return jsonify({"success": False, "message": str(e)})

@app.route('/api/change-password', methods=['POST'])
def change_password():
    data = request.json
    student_id = data.get('student_id')
    new_pass = data.get('new_password')
    
    student = query_db("SELECT tc_no FROM Students WHERE id = %s", (student_id,), one=True)
    if not student:
         return jsonify({"success": False, "message": "Student not found"})
         
    try:
        query_db("UPDATE Users SET password = %s WHERE tc_no = %s", (new_pass, student['tc_no']))
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})
        
@app.route('/api/self-change-password', methods=['POST'])
def self_change_password():
    data = request.json
    user_id = data.get('student_id')
    old_pass = data.get('old_password')
    new_pass = data.get('new_password')
    
    student = query_db("SELECT tc_no FROM Students WHERE id = %s", (user_id,), one=True)
    if not student:
        return jsonify({"success": False, "message": "User not found"})
    
    user = query_db("SELECT * FROM Users WHERE tc_no = %s", (student['tc_no'],), one=True)
    if not user:
        return jsonify({"success": False, "message": "User login record not found"})
        
    if user['password'] != old_pass:
        return jsonify({"success": False, "message": "Eski şifre hatalı!"})
        
    query_db("UPDATE Users SET password = %s WHERE tc_no = %s", (new_pass, student['tc_no']))
    return jsonify({"success": True})

@app.route('/api/rooms', methods=['GET', 'POST'])
def handle_rooms():
    if request.method == 'GET':
        # Use simple SQL, trust 'current_occupancy' column maintained by Triggers
        rooms = query_db("SELECT * FROM Rooms ORDER BY room_no")
        result = []
        if rooms:
            for r in rooms:
                # Need detailed students list for room detail view?
                # The frontend dashboard might hover/click?
                # Original mock sent 'students' array.
                # Let's fetch it via subquery or join for compatibility.
                students = query_db("SELECT name, surname, tc_no, is_in_dorm FROM Students WHERE room_no = %s", (r['room_no'],))
                students_list = []
                if students:
                    for s in students:
                        students_list.append({
                            "name": s['name'],
                            "surname": s['surname'],
                            "tc": s['tc_no'],
                            "isInDorm": s['is_in_dorm']
                        })
                        
                result.append({
                    "roomNo": str(r['room_no']),
                    "capacity": r['capacity'],
                    "occupancy": r['current_occupancy'], # Use Trigger-maintained column
                    "students": students_list
                })
        return jsonify(result)
        
    if request.method == 'POST':
        data = request.json
        try:
            query_db("INSERT INTO Rooms (room_no, capacity) VALUES (%s, %s)", (data['roomNo'], data['capacity']))
            return jsonify({"success": True})
        except Exception as e:
            return jsonify({"success": False, "message": str(e)})

@app.route('/api/rooms/<int:room_no>', methods=['DELETE'])
def delete_room(room_no):
    try:
        query_db("DELETE FROM Rooms WHERE room_no = %s", (room_no,))
        return jsonify({"success": True})
    except Exception as e:
         return jsonify({"success": False, "message": str(e)})

@app.route('/api/permissions', methods=['GET', 'POST'])
def handle_permissions():
    if request.method == 'GET':
        sql = """
            SELECT p.*, s.name, s.surname, s.tc_no 
            FROM Permissions p
            JOIN Students s ON p.student_id = s.id
            ORDER BY (CASE WHEN p.status = 'Pending' THEN 0 ELSE 1 END) ASC, p.id DESC
        """
        perms = query_db(sql)
        result = []
        if perms:
            for p in perms:
                result.append({
                    "id": p['id'],
                    "studentId": p['student_id'],
                    "studentName": f"{p['name']} {p['surname']}",
                    "tc": p['tc_no'],
                    "startDate": str(p['start_date']),
                    "endDate": str(p['end_date']),
                    "reason": p['reason'],
                    "status": p['status']
                })
        return jsonify(result)

    if request.method == 'POST':
        data = request.json
        try:
            query_db("INSERT INTO Permissions (student_id, start_date, end_date, reason) VALUES (%s, %s, %s, %s)",
                     (data['student_id'], data['startDate'], data['endDate'], data['reason']))
            return jsonify({"success": True})
        except Exception as e:
             return jsonify({"success": False, "message": str(e)})

@app.route('/api/permissions/<int:id>/status', methods=['PUT'])
def update_permission(id):
    data = request.json
    status = data.get('status')
    try:
        # Use Stored Procedure for approval/rejection
        # sp_approve_permission handles UPDATE and Logging trigger
        query_db("CALL sp_approve_permission(%s, %s)", (id, status))
            
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/payments', methods=['GET'])
def get_payments():
    # Direct SQL
    sql = """
        SELECT s.id, s.name, s.surname, s.tc_no, s.room_no,
        COALESCE(p.amount, 0) as debt
        FROM Students s
        LEFT JOIN Payments p ON s.id = p.student_id
    """
    rows = query_db(sql)
    result = []
    if rows:
        for r in rows:
            result.append({
                "id": r['id'],
                "name": r['name'],
                "surname": r['surname'],
                "tc": r['tc_no'],
                "roomNo": r['room_no'],
                "debt": float(r['debt'])
            })
    return jsonify(result)

@app.route('/api/payments/<int:student_id>', methods=['PUT', 'POST'])
def update_debt(student_id):
    data = request.json
    amount = data.get('amount')
    exists = query_db("SELECT id FROM Payments WHERE student_id = %s", (student_id,), one=True)
    try:
        if exists:
            query_db("UPDATE Payments SET amount = %s, last_update_date = CURRENT_TIMESTAMP WHERE student_id = %s", (amount, student_id))
        else:
            query_db("INSERT INTO Payments (student_id, amount) VALUES (%s, %s)", (student_id, amount))
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/departments', methods=['GET'])
def get_departments():
    depts = query_db("SELECT * FROM Departments ORDER BY name")
    res = []
    if depts:
        for d in depts:
            res.append({"id": d['id'], "name": d['name']})
    return jsonify(res)

@app.route('/api/student-profile/<int:id>', methods=['GET'])
def student_profile(id):
    sql = """
        SELECT s.*, d.name as department_name, 
        COALESCE(p.amount, 0) as debt
        FROM Students s
        LEFT JOIN Departments d ON s.department_id = d.id
        LEFT JOIN Payments p ON s.id = p.student_id
        WHERE s.id = %s
    """
    student = query_db(sql, (id,), one=True)
    if not student:
        return jsonify({"success": False, "message": "Not found"})
        
    profile = {
        "id": student['id'],
        "tc": student['tc_no'],
        "name": student['name'],
        "surname": student['surname'],
        "department": student['department_name'],
        "classLevel": "N/A",
        "university": "N/A",
        "roomNo": student['room_no'],
        "debt": float(student['debt']),
        "isInDorm": student['is_in_dorm']
    }
    
    roommates_sql = "SELECT name, surname, is_in_dorm FROM Students WHERE room_no = %s AND id != %s"
    roommates_raw = query_db(roommates_sql, (student['room_no'], id))
    roommates = []
    if roommates_raw:
        for r in roommates_raw:
            roommates.append({
                "name": r['name'],
                "surname": r['surname'],
                "isInDorm": r['is_in_dorm']
            })
            
    return jsonify({"profile": profile, "roommates": roommates})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
