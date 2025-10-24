# train_model.py
import os
import sys
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

# ----------------------------
# STEP 1: Locate the dataset
# ----------------------------
candidates = [
    os.path.join("data", "india_city_flood_risk.csv"),
    "flood_risk_dataset_india.csv"
]
CSV = next((p for p in candidates if os.path.exists(p)), None)

if CSV is None:
    csvs = [f for f in os.listdir('.') if f.lower().endswith('.csv')]
    CSV = csvs[0] if csvs else None

if CSV is None:
    print("❌ ERROR: No CSV found. Place dataset in 'data/' or project root and rerun.")
    sys.exit(2)

print(f"✅ Using dataset: {CSV}")
df = pd.read_csv(CSV)
print("📋 Columns:", list(df.columns)[:12])

# ----------------------------
# STEP 2: Detect target column
# ----------------------------
possible_targets = ["Risk", "risk", "label", "target", "risk_level"]
target = next((col for col in possible_targets if col in df.columns), df.columns[-1])
print(f"🎯 Target column: {target}")

# ----------------------------
# STEP 3: Encode categorical data
# ----------------------------
encoders = {}
for col in df.select_dtypes(include=['object', 'category']).columns:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str))
    encoders[col] = le
    print(f"🔠 Encoded column: {col}")

# ----------------------------
# STEP 4: Split data
# ----------------------------
X = df.drop(columns=[target])
y = df[target]
print(f"📊 Feature shape: {X.shape}, Target shape: {y.shape}")

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ----------------------------
# STEP 5: Train the model
# ----------------------------
print("🚀 Training RandomForest model...")
model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

train_acc = model.score(X_train, y_train)
test_acc = model.score(X_test, y_test)

print(f"✅ Training Accuracy: {train_acc:.3f}")
print(f"🧠 Testing Accuracy: {test_acc:.3f}")

# ----------------------------
# STEP 6: Save model & encoders
# ----------------------------
joblib.dump(model, "flood_model.pkl")
joblib.dump(encoders, "label_encoders.pkl")
print("💾 Model and encoders saved as 'flood_model.pkl' and 'label_encoders.pkl'")
