"""ECHO backend: accounts, saved reports and WhatsApp sharing. The files in site/ are never modified."""
import hashlib, hmac, json, os, re, secrets, sqlite3, time, urllib.parse, urllib.request
from contextlib import contextmanager
from pathlib import Path
from fastapi import Cookie, Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

HERE = Path(__file__).parent
SITE = HERE.parent / "site"
DB = os.getenv("ECHO_DB", str(HERE / "echo.db"))
WEEK = 7 * 24 * 3600
app = FastAPI(title="ECHO API")

@contextmanager
def db():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    try:
        with con:
            yield con
    finally:
        con.close()

with db() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, salt BLOB, pw BLOB);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires REAL);
    CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, user_id INTEGER, body TEXT, phone TEXT, created REAL);
    """)

class Login(BaseModel):
    email: str = Field(max_length=120)
    password: str = Field(max_length=128)

class Signup(Login):
    name: str = Field(max_length=60)

class Share(BaseModel):
    phone: str = Field(max_length=25)
    body: str = Field(min_length=1, max_length=20000)

def hashpw(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

def start_session(res, user_id):
    token = secrets.token_urlsafe(32)
    with db() as c:
        c.execute("INSERT INTO sessions VALUES(?,?,?)", (digest(token), user_id, time.time() + WEEK))
    res.set_cookie("echo_session", token, max_age=WEEK, httponly=True, samesite="lax",
                   secure=os.getenv("ECHO_HTTPS") == "1")

def current_user(echo_session: str | None = Cookie(None)):
    with db() as c:
        row = c.execute("SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id "
                        "WHERE s.token=? AND s.expires>?", (digest(echo_session or ""), time.time())).fetchone()
    if not row:
        raise HTTPException(401, "Please log in to continue.")
    return dict(row)

FAILS = {}

@app.post("/api/signup", status_code=201)
def signup(d: Signup, res: Response):
    name, email = d.name.strip(), d.email.strip().lower()
    if not name:
        raise HTTPException(400, "Enter your name.")
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(400, "Enter a valid email address.")
    if len(d.password) < 8:
        raise HTTPException(400, "Use at least 8 characters for the password.")
    salt = secrets.token_bytes(16)
    try:
        with db() as c:
            uid = c.execute("INSERT INTO users(name,email,salt,pw) VALUES(?,?,?,?)",
                            (name, email, salt, hashpw(d.password, salt))).lastrowid
    except sqlite3.IntegrityError:
        raise HTTPException(409, "That email already has an account. Log in instead.")
    start_session(res, uid)
    return {"name": name, "email": email}

@app.post("/api/login")
def login(d: Login, req: Request, res: Response):
    email = d.email.strip().lower()
    key = (req.client.host, email)
    recent = [t for t in FAILS.get(key, []) if t > time.time() - 300]
    if len(recent) >= 5:
        raise HTTPException(429, "Too many attempts. Try again in 5 minutes.")
    with db() as c:
        u = c.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
    if not u or not hmac.compare_digest(u["pw"], hashpw(d.password, u["salt"])):
        FAILS[key] = recent + [time.time()]
        raise HTTPException(401, "Email or password is incorrect.")
    FAILS.pop(key, None)
    start_session(res, u["id"])
    return {"name": u["name"], "email": email}

@app.post("/api/logout")
def logout(res: Response, echo_session: str | None = Cookie(None)):
    with db() as c:
        c.execute("DELETE FROM sessions WHERE token=?", (digest(echo_session or ""),))
    res.delete_cookie("echo_session")
    return {"ok": True}

@app.get("/api/me")
def me(echo_session: str | None = Cookie(None)):
    try:
        return current_user(echo_session)
    except HTTPException:
        return None  # logged out is a normal state, not an error

@app.post("/api/share")
def share(d: Share, user=Depends(current_user)):
    phone = re.sub(r"[\s()+-]", "", d.phone)
    if re.fullmatch(r"[6-9]\d{9}", phone):
        phone = "91" + phone
    if not re.fullmatch(r"[1-9]\d{10,14}", phone):
        raise HTTPException(400, "Enter the number with its country code, e.g. +91 98765 43210.")
    with db() as c:
        c.execute("INSERT INTO reports(user_id,body,phone,created) VALUES(?,?,?,?)",
                  (user["id"], d.body, phone, time.time()))
    text = d.body if len(d.body) <= 3500 else d.body[:3500] + "\n...(shortened)"
    token, pid = os.getenv("WHATSAPP_TOKEN"), os.getenv("WHATSAPP_PHONE_ID")
    if token and pid:
        payload = {"messaging_product": "whatsapp", "to": phone, "type": "text", "text": {"body": text[:4096]}}
        rq = urllib.request.Request(f"https://graph.facebook.com/{os.getenv('WHATSAPP_API_VERSION', 'v23.0')}/{pid}/messages",
                                    json.dumps(payload).encode(),
                                    {"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
        try:
            urllib.request.urlopen(rq, timeout=10).close()
            return {"sent": True}
        except OSError:
            pass  # fall back to the click-to-chat link
    return {"sent": False, "url": f"https://wa.me/{phone}?text={urllib.parse.quote(text)}"}

@app.get("/api/reports")
def reports(user=Depends(current_user)):
    with db() as c:
        rows = c.execute("SELECT id,body,phone,created FROM reports WHERE user_id=? ORDER BY id DESC LIMIT 10", (user["id"],))
        return [dict(r) for r in rows]

def demo_login(res, echo_session):
    """Demo mode: visitors who are not signed in get the demo account."""
    try:
        current_user(echo_session)
    except HTTPException:
        with db() as c:
            # Empty password hash: nobody can log in to this account with a password.
            c.execute("INSERT OR IGNORE INTO users(name,email,salt,pw) VALUES(?,?,?,?)",
                      ("Demo User", "demo@echo.local", b"", b""))
            uid = c.execute("SELECT id FROM users WHERE email=?", ("demo@echo.local",)).fetchone()["id"]
        start_session(res, uid)

@app.get("/project-report.pdf")
def project_report():
    return FileResponse(HERE / "ECHO-project-report.pdf", media_type="application/pdf")

@app.get("/account.js")
def account_js():
    return FileResponse(HERE / "account.js", media_type="text/javascript")

@app.get("/")
@app.get("/{page}.html")
def html_page(page: str = "index", echo_session: str | None = Cookie(None)):
    f = SITE / f"{page}.html"
    if not f.is_file():
        raise HTTPException(404, "Page not found.")
    html = f.read_text(encoding="utf-8")
    tag = '<script src="/account.js" defer></script>'
    i = html.rfind("</body>")
    res = HTMLResponse(html[:i] + tag + html[i:] if i >= 0 else html + tag)
    demo_login(res, echo_session)
    return res

app.mount("/", StaticFiles(directory=SITE), name="site")
