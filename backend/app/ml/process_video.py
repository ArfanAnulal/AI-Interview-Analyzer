import cv2
import math
import logging

# Blink detection constants
EAR_THRESHOLD = 0.21
# Posture detection constants
SHOULDER_ANGLE_THRESHOLD = 5.0  # degrees

try:
    import mediapipe as mp
    mp_face_mesh = mp.solutions.face_mesh
    mp_pose = mp.solutions.pose
    MEDIAPIPE_AVAILABLE = True
except (ImportError, AttributeError) as e:
    logging.warning(f"MediaPipe not available (requires Python <= 3.12). Falling back to mock metrics: {e}")
    MEDIAPIPE_AVAILABLE = False
    mp_face_mesh = None
    mp_pose = None
# Left and right eye landmark indices in MediaPipe Face Mesh
# Right eye landmarks (on the actual face, left side of image)
RIGHT_EYE = [33, 160, 158, 133, 153, 144]
# Left eye landmarks
LEFT_EYE = [362, 385, 387, 263, 373, 380]

def euclidean_distance(p1, p2):
    return math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2)

def calculate_ear(eye_landmarks, all_landmarks):
    # eye_landmarks is a list of 6 indices
    p1 = all_landmarks[eye_landmarks[0]]
    p2 = all_landmarks[eye_landmarks[1]]
    p3 = all_landmarks[eye_landmarks[2]]
    p4 = all_landmarks[eye_landmarks[3]]
    p5 = all_landmarks[eye_landmarks[4]]
    p6 = all_landmarks[eye_landmarks[5]]
    
    # Calculate vertical distances
    v1 = euclidean_distance(p2, p6)
    v2 = euclidean_distance(p3, p5)
    
    # Calculate horizontal distance
    h = euclidean_distance(p1, p4)
    
    # EAR formula
    ear = (v1 + v2) / (2.0 * h) if h > 0 else 0
    return ear

def calculate_shoulder_angle(left_shoulder, right_shoulder):
    # Calculate horizontal angle between shoulders in degrees
    # Note: mediapipe origin (0,0) is top-left
    dy = right_shoulder.y - left_shoulder.y
    dx = right_shoulder.x - left_shoulder.x
    
    angle_rad = math.atan2(dy, dx)
    angle_deg = math.degrees(angle_rad)
    
    # We expect angle to be near 0 (or 180 if dx < 0 and we want absolute alignment)
    # The actual angle of the line between shoulders
    if angle_deg < 0:
        angle_deg += 180
    if angle_deg > 90:
        angle_deg = 180 - angle_deg
        
    return abs(angle_deg)

def analyze_video_metrics(video_path: str) -> dict:
    """
    Analyzes an interview video for blinks and posture.
    Returns:
        dict: {"blink_count": int, "poor_posture": bool}
    """
    # If mediapipe could not be loaded, return mock values
    if not MEDIAPIPE_AVAILABLE:
        logging.info(f"Skipping video analysis for {video_path} due to missing mediapipe.")
        return {"blink_count": 0, "poor_posture": False}

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return {"blink_count": 0, "poor_posture": False}

    blink_count = 0
    is_eyes_closed = False
    
    shoulder_angles = []
    shoulder_y_coords = []
    
    frame_count = 0
    
    # Initialize MediaPipe models (running on CPU)
    # Using 'with' manages resources properly
    face_mesh = mp_face_mesh.FaceMesh(
        max_num_faces=1,
        refine_landmarks=True,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5
    )
    pose = mp_pose.Pose(
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5
    )

    try:
        while True:
            success, frame = cap.read()
            if not success:
                break
                
            # Process every 10th frame
            if frame_count % 10 != 0:
                frame_count += 1
                continue
                
            frame_count += 1
            
            # Convert the BGR image to RGB
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            frame_rgb.flags.writeable = False
            
            # --- Blink Detection (Face Mesh) ---
            face_results = face_mesh.process(frame_rgb)
            if face_results.multi_face_landmarks:
                landmarks = face_results.multi_face_landmarks[0].landmark
                
                left_ear = calculate_ear(LEFT_EYE, landmarks)
                right_ear = calculate_ear(RIGHT_EYE, landmarks)
                avg_ear = (left_ear + right_ear) / 2.0
                
                if avg_ear < EAR_THRESHOLD:
                    is_eyes_closed = True
                else:
                    if is_eyes_closed:
                        blink_count += 1
                        is_eyes_closed = False
                        
            # --- Posture Evaluation (Pose) ---
            pose_results = pose.process(frame_rgb)
            if pose_results.pose_landmarks:
                landmarks = pose_results.pose_landmarks.landmark
                left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
                right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
                
                # We only consider them if they are visible
                if left_shoulder.visibility > 0.5 and right_shoulder.visibility > 0.5:
                    angle = calculate_shoulder_angle(left_shoulder, right_shoulder)
                    shoulder_angles.append(angle)
                    
                    # Track average y coordinate of shoulders (to detect slouching variance)
                    avg_y = (left_shoulder.y + right_shoulder.y) / 2.0
                    shoulder_y_coords.append(avg_y)

    finally:
        cap.release()
        face_mesh.close()
        pose.close()

    # Determine poor posture
    poor_posture = False
    if shoulder_angles:
        avg_angle = sum(shoulder_angles) / len(shoulder_angles)
        if avg_angle > SHOULDER_ANGLE_THRESHOLD:
            poor_posture = True
            
    # Also check for high variance in vertical position (slouching/moving up and down a lot)
    if shoulder_y_coords and not poor_posture and len(shoulder_y_coords) > 1:
        mean_y = sum(shoulder_y_coords) / len(shoulder_y_coords)
        variance_y = sum((y - mean_y) ** 2 for y in shoulder_y_coords) / (len(shoulder_y_coords) - 1)
        # If standard deviation of y goes beyond 0.05 of the frame height
        std_dev_y = math.sqrt(variance_y)
        if std_dev_y > 0.05:
            poor_posture = True

    return {
        "blink_count": blink_count,
        "poor_posture": poor_posture
    }
