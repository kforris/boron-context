#!/usr/bin/env python3
"""Optional offline encoder for Boron. Point BORON_LOCAL_MODEL at a trusted local snapshot."""
import json
import os
import sys
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"
from sentence_transformers import SentenceTransformer

model_dir = Path(os.environ["BORON_LOCAL_MODEL"]).resolve(strict=True)
model = SentenceTransformer(str(model_dir), local_files_only=True, trust_remote_code=False)
items = json.load(sys.stdin)
vectors = model.encode(items, normalize_embeddings=True, show_progress_bar=False)
json.dump(vectors.tolist(), sys.stdout, allow_nan=False)