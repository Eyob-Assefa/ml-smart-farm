# SmartFarm AI - Greenhouse Automation

A full-stack machine learning dashboard that predicts actuator states (Cooling Fan, Watering Pump, Main Water Pump) based on environmental IoT sensor data.

## Machine Learning Implementation

* **Algorithm:** Random Forest Classifier trained on chronological agricultural IoT data. The full ML process is found in the `ml_process.ipynb` at the root directory.
* **Other Algorithms Implemented:** XGBoost, ANN (Artificial Neural Network), and LSTM (Long Short-Term Memory) 
* **Explainable AI (XAI):** Integrated **SHAP (SHapley Additive exPlanations)** to provide feature-level importance scores. The model's decision weights are extracted and translated into a human-readable text for agricultural operators.

* **Target Variables (Multi-Label):**
  1. Cooling Fan State (ON/OFF)
  2. Plant Watering Pump State (ON/OFF)
  3. Main Water Pump State (ON/OFF)

## How to Run the App

You will need **two** separate terminal windows to run the frontend and backend simultaneously.

### 1. Start the Python Backend
Open a terminal and navigate to the `backend` folder:
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows: venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn main:app --reload # The backend API will run on http://127.0.0.1:8000
```

2. Start the Next.js Frontend
Open a second terminal and navigate to the frontend folder:

```bash
cd frontend

# Install Node dependencies
npm install

# Start the development server
npm run dev # Open your browser and navigate to http://localhost:3000 to view the dashboard
```