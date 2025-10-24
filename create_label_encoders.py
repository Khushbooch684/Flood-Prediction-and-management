import pandas as pd, joblib
from sklearn.preprocessing import LabelEncoder

df = pd.read_csv("flood_risk_dataset_india.csv")

encoders = {}
for col in ['Land Cover','Soil Type']:
    if col in df.columns:
        le = LabelEncoder()
        le.fit(df[col].astype(str))
        encoders[col] = le
        print(f"✅ Fitted encoder for {col}: {len(le.classes_)} classes")
    else:
        print(f"⚠️ Column {col} not found in dataset")

joblib.dump(encoders,'label_encoders.pkl')
print("✅ Saved label_encoders.pkl successfully")  
