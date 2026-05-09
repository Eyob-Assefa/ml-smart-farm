from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
import shap

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained model AND the scaler
model = joblib.load('random_forest_model.pkl')
scaler = joblib.load('scaler.pkl') 
explainer = shap.TreeExplainer(model)

class SensorData(BaseModel):
    tempreature: float
    humidity: float
    water_level: float
    N: float
    P: float
    K: float
    hour: int
    minute: int

@app.post("/predict")
def predict_state(data: SensorData):
    # Convert input to DataFrame
    input_df = pd.DataFrame([data.dict()])
    
    # Force the columns to be in the exact order the model expects
    expected_features = model.feature_names_in_
    input_df = input_df[expected_features]
    
    # Apply the exact scaling learned during training
    scaled_array = scaler.transform(input_df)
    scaled_df = pd.DataFrame(scaled_array, columns=expected_features)
    
    # Make Prediction on the SCALED data
    predictions = model.predict(scaled_df)[0] 
    
    # Calculate SHAP values on the SCALED data
    shap_values = explainer.shap_values(scaled_df)
    
    # Safe SHAP Array Parsing
    cf_shap = wp_shap = mw_shap = [0] * len(expected_features)
    try:
        if isinstance(shap_values, list):
            cf_shap = shap_values[0][0].tolist() if len(shap_values) > 0 else cf_shap
            wp_shap = shap_values[1][0].tolist() if len(shap_values) > 1 else cf_shap
            mw_shap = shap_values[2][0].tolist() if len(shap_values) > 2 else cf_shap
        else:
            shap_array = np.array(shap_values)
            if shap_array.ndim == 3:
                cf_shap = shap_array[0, :, 0].tolist()
                wp_shap = shap_array[0, :, 1].tolist()
                mw_shap = shap_array[0, :, 2].tolist()
            elif shap_array.ndim == 2:
                cf_shap = wp_shap = mw_shap = shap_array[0].tolist()
    except Exception as e:
        importances = model.feature_importances_.tolist()
        cf_shap = wp_shap = mw_shap = importances

    # Send back the response
    response = {
        "predictions": {
            "Cooling_Fan": bool(predictions[0]),
            "Watering_Pump": bool(predictions[1]),
            "Main_Water_Pump": bool(predictions[2])
        },
        "shap_explanations": {
            "Cooling_Fan": dict(zip(expected_features, cf_shap)),
            "Watering_Pump": dict(zip(expected_features, wp_shap)),
            "Main_Water_Pump": dict(zip(expected_features, mw_shap))
        }
    }
    return response