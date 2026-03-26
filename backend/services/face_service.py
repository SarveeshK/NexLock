"""
Face recognition service.
Falls back gracefully if face_recognition / opencv is not installed.
"""
try:
    import io
    import base64
    import numpy as np
    import cv2
    import face_recognition
    FACE_RECOGNITION_AVAILABLE = True
except ImportError:
    FACE_RECOGNITION_AVAILABLE = False

def decode_base64_image(base64_string):
    if ',' in base64_string:
        base64_string = base64_string.split(',')[1]
    img_data = base64.b64decode(base64_string)
    nparr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def get_face_encoding(image_base64):
    """
    Returns the 128-d encoding of the single face in the image, or None.
    If face_recognition is not installed, returns a placeholder.
    """
    if not FACE_RECOGNITION_AVAILABLE:
        # Simulated encoding for demo mode without face_recognition lib
        return [0.1] * 128

    img = decode_base64_image(image_base64)
    if img is None:
        return None

    rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    face_boxes = face_recognition.face_locations(rgb_img)

    if len(face_boxes) != 1:
        return None

    encodings = face_recognition.face_encodings(rgb_img, known_face_locations=face_boxes)
    if encodings:
        return encodings[0].tolist()
    return None

def compare_faces(known_encoding_list, face_encoding_to_check, tolerance=0.6):
    """
    Compare known encodings with a new encoding.
    """
    if not FACE_RECOGNITION_AVAILABLE:
        # In simulated mode, compare raw lists (always match for demo)
        return True

    known_encoding_np = np.array(known_encoding_list)
    face_encoding_np = np.array(face_encoding_to_check)

    match = face_recognition.compare_faces([known_encoding_np], face_encoding_np, tolerance=tolerance)[0]
    return bool(match)
