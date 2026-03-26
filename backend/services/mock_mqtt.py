import time
import threading

class MockMQTTClient:
    def __init__(self):
        self.lock_state = "LOCKED"
        print("[Mock MQTT] Client Initialized")

    def publish(self, topic, message):
        print(f"[Mock MQTT] Published to {topic}: {message}")
        if topic == "nexlock/control":
            if message == "UNLOCK":
                self.lock_state = "UNLOCKED"
            elif message == "LOCK":
                self.lock_state = "LOCKED"
            # Simulate a status update after a brief delay
            timer = threading.Timer(0.5, self._simulate_hardware_reply)
            timer.start()

    def _simulate_hardware_reply(self):
        print(f"[Mock MQTT] Simulating Hardware Reply on nexlock/status: {self.lock_state}")

    def get_state(self):
        return self.lock_state

mock_mqtt = MockMQTTClient()
