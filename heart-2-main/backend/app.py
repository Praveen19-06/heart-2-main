# app.py
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
from datetime import datetime
import time

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Mock database (replace with real database in production)
users = {
    "user1": {
        "id": "user1",
        "fullName": "John Doe",
        "age": 30,
        "weight": 75,
        "height": 175,
        "heartRate": 72,
        "heartRateHistory": [
            {"value": 72, "timestamp": 1717027200},
            {"value": 75, "timestamp": 1717113600},
            {"value": 69, "timestamp": 1717200000}
        ]
    }
}

@app.route('/api/profile', methods=['GET', 'PUT'])
def user_profile():
    user_id = "user1"  # In real app, get from authentication
    user = users.get(user_id)
    
    if request.method == 'GET':
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        return jsonify({
            "fullName": user["fullName"],
            "age": user["age"],
            "weight": user["weight"],
            "height": user["height"],
            "heartRate": user["heartRate"]
        })
        
    elif request.method == 'PUT':
        data = request.get_json()
        user.update({
            "fullName": data.get("fullName", user["fullName"]),
            "age": data.get("age", user["age"]),
            "weight": data.get("weight", user["weight"]),
            "height": data.get("height", user["height"]),
            "heartRate": data.get("heartRate", user["heartRate"])
        })
        return jsonify({"message": "Profile updated successfully"})

@app.route('/api/heart-rate', methods=['GET', 'POST'])
def heart_rate():
    user_id = "user1"  # In real app, get from authentication
    user = users.get(user_id)
    
    if request.method == 'GET':
        return jsonify(user["heartRateHistory"])
        
    elif request.method == 'POST':
        data = request.get_json()
        new_entry = {
            "value": data["value"],
            "timestamp": int(time.time())
        }
        user["heartRateHistory"].append(new_entry)
        user["heartRate"] = data["value"]  # Update latest heart rate
        return jsonify(new_entry), 201

@app.errorhandler(404)
def not_found(error):
    return make_response(jsonify({'error': 'Not found'}), 404)

if __name__ == '__main__':
    app.run(debug=True, port=5000)