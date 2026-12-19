from flask import Flask, render_template, request, redirect, url_for, flash
import mysql.connector
from werkzeug.security import generate_password_hash

app = Flask(
    __name__,
    template_folder="../templates",
    static_folder="../static/static"
)

app.secret_key = "change-this-to-a-long-random-secret"

# MySQL Database Connection
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="placex_user",
        password="PlaceX@2112",
        database="placex_db"
    )


# Home Page
@app.route('/')
def home():
    return render_template('index.html')


# Database Test
@app.route('/db-test')
def db_test():
    try:
        db = get_db_connection()
        cursor = db.cursor()
        cursor.execute("SELECT DATABASE()")
        result = cursor.fetchone()

        cursor.close()
        db.close()

        return f"Database connected successfully: {result[0]}"

    except mysql.connector.Error as e:
        return f"Database connection failed: {e}"


# Student Registration
@app.route('/register', methods=['GET', 'POST'])
def register():

    if request.method == 'POST':

        fullname = request.form.get('fullname', '').strip()
        email = request.form.get('email', '').strip().lower()
        phone = request.form.get('phone', '').strip()
        dob = request.form.get('dob')
        college = request.form.get('college', '').strip()
        branch = request.form.get('branch')
        semester = request.form.get('semester')
        cgpa = request.form.get('cgpa')
        backlogs = request.form.get('backlogs')
        password = request.form.get('password', '')
        confirm_password = request.form.get('confirm_password', '')

        # Check required fields
        if not all([fullname, email, phone, dob, college,
                    branch, semester, cgpa, backlogs, password]):
            flash("Please fill all required fields.")
            return render_template('register.html')

        # Check password
        if password != confirm_password:
            flash("Passwords do not match!")
            return render_template('register.html')

        if len(password) < 6:
            flash("Password must contain at least 6 characters.")
            return render_template('register.html')

        db = None
        cursor = None

        try:
            db = get_db_connection()
            cursor = db.cursor()

            # Check duplicate email
            cursor.execute(
                "SELECT student_id FROM students WHERE email = %s",
                (email,)
            )

            if cursor.fetchone():
                flash("This email is already registered!")
                return render_template('register.html')

            # Securely hash password
            hashed_password = generate_password_hash(password)

            # Insert student details
            query = """
                INSERT INTO students
                (name, email, phone, dob, college, branch,
                 semester, cgpa, backlogs, password)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """

            values = (
                fullname, email, phone, dob, college, branch,
                int(semester), float(cgpa), int(backlogs),
                hashed_password
            )

            cursor.execute(query, values)
            db.commit()

            flash("Registration successful! You can now login.")
            return redirect(url_for('register'))

        except mysql.connector.Error as e:
            if db and db.is_connected():
                db.rollback()

            print("Database Error:", e)
            flash("Registration failed. Please check your details and database.")

        except (ValueError, TypeError):
            flash("Please enter valid academic details.")

        finally:
            if cursor:
                cursor.close()
            if db and db.is_connected():
                db.close()

    return render_template('register.html')


if __name__ == '__main__':
    app.run(debug=True)