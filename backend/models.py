from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    pin_hash = db.Column(db.String(120), nullable=True)
    pattern_hash = db.Column(db.String(120), nullable=True)
    face_encoding = db.Column(db.Text, nullable=True)  # Store JSON array or base64

    def set_pin(self, pin):
        self.pin_hash = generate_password_hash(pin)

    def check_pin(self, pin):
        return check_password_hash(self.pin_hash, pin)

    def set_pattern(self, pattern):
        self.pattern_hash = generate_password_hash(pattern)

    def check_pattern(self, pattern):
        return check_password_hash(self.pattern_hash, pattern)
