import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    try:
        conn = psycopg2.connect(
            host=os.getenv('DB_HOST'),
            database=os.getenv('DB_NAME'),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASS'),
            port=os.getenv('DB_PORT')
        )
        conn.autocommit = True # Enable autocommit for Stored Procedures with COMMIT
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None

def query_db(query, args=(), one=False):
    conn = get_db_connection()
    if conn is None:
        return None
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(query, args)

        # Check if query returned any rows (SELECT, INSERT...RETURNING, etc.)
        if cur.description:
            rv = cur.fetchall()
            cur.close()
            conn.close()
            return (rv[0] if rv else None) if one else rv
        else:
            conn.commit()
            cur.close()
            conn.close()
            return True # Success
    except Exception as e:
        print(f"Query Error: {e}")
        if conn:
            conn.rollback()
            conn.close()
        return None
