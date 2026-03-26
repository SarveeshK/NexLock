from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.mock_mqtt import mock_mqtt

lock_bp = Blueprint('lock', __name__)

@lock_bp.route('/status', methods=['GET'])
# @jwt_required()
def get_status():
    """Get the current simulated lock status"""
    return jsonify({"status": mock_mqtt.get_state()}), 200

@lock_bp.route('/control', methods=['POST'])
# @jwt_required()
def control_lock():
    """Trigger lock or unlock command"""
    data = request.get_json()
    command = data.get('command')
    
    if command not in ["LOCK", "UNLOCK"]:
        return jsonify({"error": "Invalid command"}), 400
    
    # Simulate publishing to MQTT broker
    mock_mqtt.publish("nexlock/control", command)
    
    return jsonify({"message": f"Command {command} sent", "new_status": mock_mqtt.get_state()}), 200
