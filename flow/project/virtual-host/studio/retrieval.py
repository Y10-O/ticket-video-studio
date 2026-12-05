"""Local Chinese semantic retrieval over one product's reviewed questions."""
from functools import lru_cache
from threading import Lock

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

from .catalog import ROOT

class QuestionMatcher:
    def __init__(self):
        directory = ROOT / "resources" / "bge-small-zh-v1.5"
        self.tokenizer = Tokenizer.from_file(str(directory / "tokenizer.json"))
        self.tokenizer.enable_truncation(max_length=192)
        self.tokenizer.enable_padding(pad_id=0,pad_token="[PAD]")
        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        options.inter_op_num_threads = 1
        self.model = ort.InferenceSession(str(directory / "model_quantized.onnx"), options, providers=["CPUExecutionProvider"])
        self.lock = Lock()

    def encode(self, texts):
        with self.lock:
            encoded = self.tokenizer.encode_batch(texts)
            features = {"input_ids":[x.ids for x in encoded], "attention_mask":[x.attention_mask for x in encoded],
                        "token_type_ids":[x.type_ids for x in encoded]}
            inputs = {i.name:np.asarray(features[i.name],dtype=np.int64) for i in self.model.get_inputs()}
            vectors = self.model.run(None,inputs)[0][:,0,:]
        return vectors / np.maximum(np.linalg.norm(vectors,axis=1,keepdims=True), 1e-9)

    @lru_cache(maxsize=64)
    def catalog_vectors(self, questions):
        # Bound the memory cost of large editable catalogs.
        return np.concatenate([self.encode(list(questions[i:i+32])) for i in range(0,len(questions),32)])

    def ranked(self, product, question):
        queries = tuple(q for row in product["faq"] for q in row["questions"])
        scores = self.catalog_vectors(queries) @ self.encode([question])[0]
        results = []
        start = 0
        for row in product["faq"]:
            end = start + len(row["questions"])
            results.append((float(scores[start:end].max()), row["answer"]))
            start = end
        return sorted(results, reverse=True)

@lru_cache(maxsize=1)
def matcher():
    return QuestionMatcher()
