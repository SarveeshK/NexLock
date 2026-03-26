from flask import Blueprint, request, jsonify
from models import db, User
from flask_jwt_extended import create_access_token
from services.face_service import get_face_encoding, compare_faces
import json

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    pin = data.get('pin')
    pattern = data.get('pattern')

    if not username:
        return jsonify({"msg": "Username is required"}), 400

    # Upsert: create if not exists, otherwise update credentials
    user = User.query.filter_by(username=username).first()
    if not user:
        user = User(username=username)
        db.session.add(user)

    if pin:
        user.set_pin(pin)
    if pattern:
        user.set_pattern(pattern)

    db.session.commit()
    return jsonify({"msg": "Credentials saved successfully"}), 200

@auth_bp.route('/login/pin', methods=['POST'])
def login_pin():
    data = request.get_json()
    username = data.get('username')
    pin = data.get('pin')

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_pin(pin):
        return jsonify({"msg": "Invalid credentials"}), 401

    access_token = create_access_token(identity=user.id)
    return jsonify(access_token=access_token, msg="Login successful"), 200

@auth_bp.route('/login/pattern', methods=['POST'])
def login_pattern():
    data = request.get_json()
    username = data.get('username')
    pattern = data.get('pattern')

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_pattern(pattern):
        return jsonify({"msg": "Invalid credentials"}), 401

    access_token = create_access_token(identity=user.id)
    return jsonify(access_token=access_token, msg="Login successful"), 200

@auth_bp.route('/register/face', methods=['POST'])
def register_face():
    data = request.get_json()
    username = data.get('username')
    image_b64 = data.get('image')

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"msg": "User not found"}), 404

    encoding = get_face_encoding(image_b64)
    if not encoding:
        return jsonify({"msg": "Could not detect exactly one face in image"}), 400

    user.face_encoding = json.dumps(encoding)
    db.session.commit()
    return jsonify({"msg": "Face registered successfully"}), 200

@auth_bp.route('/login/face', methods=['POST'])
def login_face():
    data = request.get_json()
    username = data.get('username')
    image_b64 = data.get('image')

    user = User.query.filter_by(username=username).first()
    if not user or not user.face_encoding:
        return jsonify({"msg": "Invalid credentials or face not registered"}), 401
    
    known_encoding = json.loads(user.face_encoding)
    current_encoding = get_face_encoding(image_b64)

    if not current_encoding or not compare_faces(known_encoding, current_encoding):
        return jsonify({"msg": "Face mismatch or undectable"}), 401

    access_token = create_access_token(identity=user.id)
    return jsonify(access_token=access_token, msg="Login successful"), 200

@auth_bp.route('/users', methods=['GET'])
def get_users():
    users = User.query.all()
    user_data = [{"id": u.id, "username": u.username, "has_pin": bool(u.pin_hash), "has_pattern": bool(u.pattern_hash), "has_face": bool(u.face_encoding)} for u in users]
    return jsonify(user_data), 200
