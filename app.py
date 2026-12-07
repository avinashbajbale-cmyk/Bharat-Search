import os
import sqlite3

from flask import (
    Flask,
    send_from_directory,
    request,
    jsonify,
    session,
    redirect,
    render_template_string
)

from ddgs import DDGS
from urllib.parse import urlparse
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)


# APP SETUP
app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "bharat-search-local-secret-key-change-this"
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "users.db")


# DATABASE SETUP
def init_db():

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fullname TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


init_db()


# HOME PAGE
@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


# LOGIN PAGE
@app.route("/login.html")
def login():
    return send_from_directory(BASE_DIR, "login.html")


# RESULTS PAGE
@app.route("/results.html")
def results():
    return send_from_directory(BASE_DIR, "results.html")


# SIGNUP API
@app.route("/api/signup", methods=["POST"])
def signup():

    data = request.get_json(silent=True) or {}

    fullname = data.get("fullname", "").strip()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not fullname or not username or not password:
        return jsonify({
            "message": "All fields are required"
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must be at least 8 characters"
        }), 400

    try:

        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        hashed_password = generate_password_hash(password)

        cursor.execute(
            """
            INSERT INTO users (fullname, username, password)
            VALUES (?, ?, ?)
            """,
            (fullname, username, hashed_password)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "message": "Signup successful!"
        })

    except sqlite3.IntegrityError:

        return jsonify({
            "message": "Username already exists"
        }), 409


# LOGIN API
@app.route("/api/login", methods=["POST"])
def login_api():

    data = request.get_json(silent=True) or {}

    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({
            "message": "Enter username and password"
        }), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT fullname, username, password
        FROM users
        WHERE username = ?
        """,
        (username,)
    )

    user = cursor.fetchone()
    conn.close()

    if user and check_password_hash(user[2], password):

        session["fullname"] = user[0]
        session["username"] = user[1]

        return jsonify({
            "message": "Login successful!"
        })

    return jsonify({
        "message": "Invalid username or password"
    }), 401


# DASHBOARD
@app.route("/dashboard")
def dashboard():

    if "username" not in session:
        return redirect("/login.html")

    return render_template_string("""
    <!DOCTYPE html>
    <html>
    <head>
        <title>Bharat Search Dashboard</title>

        <meta name="viewport"
        content="width=device-width, initial-scale=1">

        <style>

            body {
                background: #071526;
                color: white;
                font-family: Arial;
                text-align: center;
                padding: 60px 15px;
            }

            .box {
                background: #142b45;
                padding: 35px;
                border-radius: 18px;
                max-width: 450px;
                margin: auto;
                border: 1px solid cyan;
            }

            h1 {
                color: cyan;
            }

            button {
                padding: 14px 30px;
                background: cyan;
                border: none;
                border-radius: 10px;
                cursor: pointer;
                font-weight: bold;
            }

        </style>
    </head>

    <body>

        <div class="box">

            <h1>🇮🇳 Bharat Search</h1>

            <h2>Welcome, {{ fullname }}!</h2>

            <p>Your Username: {{ username }}</p>

            <p>Welcome to your Dashboard.</p>

            <br>

            <a href="/">
                <button>Go to Search</button>
            </a>

            <br><br>

            <a href="/logout">
                <button>Logout</button>
            </a>

        </div>

    </body>
    </html>
    """,
    fullname=session["fullname"],
    username=session["username"])


# LOGOUT
@app.route("/logout")
def logout():

    session.clear()

    return redirect("/login.html")


# SEARCH API
@app.route("/api/search")
def search():

    query = request.args.get("q", "").strip()
    search_type = request.args.get("type", "text").lower()

    if not query:
        return jsonify({"results": []})

    try:

        with DDGS() as ddgs:

            if search_type == "images":

                data = list(
                    ddgs.images(
                        query,
                        max_results=8,
                        safesearch="on"
                    )
                )

            elif search_type == "videos":

                try:
                    data = list(
                        ddgs.videos(
                            query,
                            max_results=8
                        )
                    )

                except Exception:
                    data = []

                if not data:

                    data = list(
                        ddgs.text(
                            query + " site:youtube.com/watch",
                            max_results=8,
                            safesearch="on"
                        )
                    )

            elif search_type == "news":

                data = list(
                    ddgs.news(
                        query,
                        max_results=8,
                        safesearch="on"
                    )
                )

            else:

                data = list(
                    ddgs.text(
                        query,
                        max_results=8,
                        safesearch="on"
                    )
                )

        results_list = []

        for item in data:

            href = item.get("href") or item.get("url", "")

            results_list.append({

                "title": item.get("title", "Untitled"),

                "href": href,

                "body": item.get("body") or item.get("description", ""),

                "image": item.get("image") or item.get("thumbnail", ""),

                "source": item.get("source") or urlparse(href).netloc,

                "date": item.get("date") or item.get("published", "")

            })

        return jsonify({
            "results": results_list
        })

    except Exception as e:

        print("Search Error:", e)

        return jsonify({
            "error": "Search could not be completed."
        }), 500


# SERVE CSS, JS AND IMAGE FILES
@app.route("/<path:filename>")
def files(filename):

    allowed = {
        ".css",
        ".js",
        ".png",
        ".jpg",
        ".jpeg",
        ".gif",
        ".svg",
        ".ico",
        ".webp"
    }

    extension = os.path.splitext(filename)[1].lower()

    if extension not in allowed:
        return "Not Found", 404

    return send_from_directory(BASE_DIR, filename)


# START SERVER
if __name__ == "__main__":

    port = int(os.environ.get("PORT", 5001))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )