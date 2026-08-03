"""
Trains the personality-trait model and saves it to disk.

Run once (and any time you want to retrain):
    python -m app.insights.ai.train

Produces: app/insights/ai/model/trait_model.joblib
"""

import os

import joblib
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler

from .features import TRAITS, feature_names
from .generate_datasets import generate

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "trait_model.joblib")


def train():
    print("Generating synthetic training data...")
    X, Y = generate(n_samples=8000)

    X_train, X_test, y_train, y_test = train_test_split(
        X, Y, test_size=0.15, random_state=42
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("Training MLPRegressor...")
    model = MLPRegressor(
        hidden_layer_sizes=(32, 16),
        activation="relu",
        solver="adam",
        alpha=1e-3,
        learning_rate_init=1e-3,
        max_iter=500,
        early_stopping=True,
        n_iter_no_change=15,
        random_state=42,
    )
    model.fit(X_train_scaled, y_train)

    train_r2 = model.score(X_train_scaled, y_train)
    test_r2 = model.score(X_test_scaled, y_test)
    preds = model.predict(X_test_scaled)
    mae = np.mean(np.abs(preds - y_test))

    print(f"Train R^2: {train_r2:.4f}")
    print(f"Test  R^2: {test_r2:.4f}")
    print(f"Test  MAE: {mae:.4f}")

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(
        {
            "model": model,
            "scaler": scaler,
            "traits": TRAITS,
            "feature_names": feature_names(),
        },
        MODEL_PATH,
    )
    print(f"Saved model to {MODEL_PATH}")


if __name__ == "__main__":
    train()