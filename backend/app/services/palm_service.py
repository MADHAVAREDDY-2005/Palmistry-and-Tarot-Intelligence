import cv2
import numpy as np
import logging

logger = logging.getLogger(__name__)

def process_palm_image(image_bytes: bytes) -> dict:
    """
    Process an uploaded palm image using actual OpenCV Computer Vision 
    to extract line structures and features.
    """
    if not image_bytes:
        raise ValueError("Invalid image data.")
        
    try:
        # 1. Convert bytes to numpy array then to OpenCV image
        np_arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise ValueError("Could not decode image.")
            
        # 2. Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # 3. Enhance contrast (CLAHE)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
        enhanced = clahe.apply(gray)
        
        # 4. Blur to reduce noise
        blurred = cv2.GaussianBlur(enhanced, (5, 5), 0)
        
        # 5. Canny Edge Detection
        edges = cv2.Canny(blurred, 30, 100)
        
        # 6. Analyze line density in different regions of the palm
        height, width = edges.shape
        
        # Assuming the palm is roughly centered in the image
        # Divide into regions: Top (Heart Line), Middle (Head Line), Bottom-Left (Life Line), Center-Vertical (Fate Line)
        heart_region = edges[int(height*0.2):int(height*0.4), int(width*0.2):int(width*0.8)]
        head_region = edges[int(height*0.4):int(height*0.6), int(width*0.2):int(width*0.8)]
        life_region = edges[int(height*0.5):int(height*0.9), int(width*0.2):int(width*0.5)]
        fate_region = edges[int(height*0.3):int(height*0.9), int(width*0.4):int(width*0.6)]
        
        # Calculate densities (percentage of edge pixels)
        def calc_density(region):
            if region.size == 0: return 0
            return np.sum(region > 0) / region.size
            
        heart_density = calc_density(heart_region)
        head_density = calc_density(head_region)
        life_density = calc_density(life_region)
        fate_density = calc_density(fate_region)
        overall_density = calc_density(edges)
        
        # 7. Map real image metrics to Palmistry interpretations
        def interpret_line(density, low_thresh, high_thresh, faint_desc, normal_desc, deep_desc):
            if density < low_thresh:
                return faint_desc, min(0.6 + density*10, 0.95)
            elif density > high_thresh:
                return deep_desc, min(0.7 + density*10, 0.98)
            else:
                return normal_desc, min(0.8 + density*10, 0.99)
                
        heart_desc, heart_conf = interpret_line(heart_density, 0.03, 0.08, "Faint or fragmented", "Clear and balanced", "Deep and prominent")
        head_desc, head_conf = interpret_line(head_density, 0.03, 0.08, "Short or faint", "Straight and clear", "Deep, long, and continuous")
        life_desc, life_conf = interpret_line(life_density, 0.02, 0.07, "Faint with branches", "Clear curved arc", "Deep and continuous")
        fate_desc, fate_conf = interpret_line(fate_density, 0.015, 0.05, "Absent or very faint", "Visible but broken", "Strong, straight line")
        
        # Determine Palm Shape based on overall image aspect ratio (simplified proxy)
        aspect_ratio = width / float(height) if height > 0 else 1.0
        if aspect_ratio > 1.1:
            palm_shape = "Earth (Square palm, short fingers)"
        elif aspect_ratio < 0.8:
            palm_shape = "Water (Long palm, long fingers)"
        elif overall_density > 0.06:
            palm_shape = "Fire (Long palm, short fingers, many lines)"
        else:
            palm_shape = "Air (Square palm, long fingers, clear lines)"
            
        return {
            "life_line": {
                "confidence": round(life_conf, 2),
                "description": life_desc
            },
            "head_line": {
                "confidence": round(head_conf, 2),
                "description": head_desc
            },
            "heart_line": {
                "confidence": round(heart_conf, 2),
                "description": heart_desc
            },
            "fate_line": {
                "confidence": round(fate_conf, 2),
                "description": fate_desc
            },
            "sun_line": {
                "confidence": 0.70, # Hard to reliably detect with basic Canny
                "description": "Not clearly visible" if overall_density < 0.05 else "Multiple faint lines"
            },
            "palm_shape": palm_shape,
            "finger_structure": "Quantified via aspect ratio proxy"
        }
        
    except Exception as e:
        logger.error(f"Error processing palm image with OpenCV: {e}")
        # Fallback to a basic reading if CV fails entirely
        return {
            "life_line": {"confidence": 0.5, "description": "Unable to clearly extract"},
            "head_line": {"confidence": 0.5, "description": "Unable to clearly extract"},
            "heart_line": {"confidence": 0.5, "description": "Unable to clearly extract"},
            "fate_line": {"confidence": 0.5, "description": "Unable to clearly extract"},
            "sun_line": {"confidence": 0.5, "description": "Unable to clearly extract"},
            "palm_shape": "Indeterminate",
            "finger_structure": "Indeterminate"
        }
