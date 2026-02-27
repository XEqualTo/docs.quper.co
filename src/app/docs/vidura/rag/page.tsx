import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function RagPage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">RAG</Badge>
        <Badge variant="secondary">Milvus</Badge>
        <Badge variant="secondary">Vector Search</Badge>
      </div>

      <h1>RAG Knowledge Base</h1>

      <p>
        The RAG (Retrieval-Augmented Generation) system provides the LangChain
        agent with access to AWS Redshift documentation. When a user asks a
        conceptual question about Redshift best practices, the{" "}
        <code>book_qa()</code> tool searches the vector database for relevant
        documentation chunks and returns them as context.
      </p>

      <h2>Knowledge Base</h2>

      <p>
        The knowledge base consists of two AWS documentation files totaling
        approximately 7.5 MB:
      </p>

      <div className="not-prose overflow-x-auto my-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3 font-semibold border-b border-border">File</th>
              <th className="text-left p-3 font-semibold border-b border-border">Size</th>
              <th className="text-left p-3 font-semibold border-b border-border">Content</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["redshift-dg.txt", "5.2 MB", "Amazon Redshift Developer Guide — SQL syntax, query optimization, distribution styles, sort keys, and performance tuning"],
              ["redshift-mgmt.txt", "2.3 MB", "Amazon Redshift Management Guide — Cluster management, maintenance windows, snapshots, resizing, and security"],
            ].map(([file, size, content]) => (
              <tr key={file} className="border-b border-border">
                <td className="p-3 font-mono text-xs text-primary">{file}</td>
                <td className="p-3 text-xs text-muted-foreground">{size}</td>
                <td className="p-3 text-sm text-muted-foreground">{content}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Vector Database Configuration</h2>

      <CodeBlock
        filename="Milvus Collection Schema"
        language="python"
        code={`from pymilvus import CollectionSchema, FieldSchema, DataType

fields = [
    FieldSchema(
        name="id",
        dtype=DataType.INT64,
        is_primary=True,
        auto_id=True        # Milvus auto-generates IDs
    ),
    FieldSchema(
        name="embedding",
        dtype=DataType.FLOAT_VECTOR,
        dim=384             # MiniLM-L6-v2 output dimension
    ),
    FieldSchema(
        name="text",
        dtype=DataType.VARCHAR,
        max_length=65535    # Full chunk text storage
    ),
    FieldSchema(
        name="source",
        dtype=DataType.VARCHAR,
        max_length=500      # Source filename
    ),
]

schema = CollectionSchema(fields, description="Redshift Documentation")
collection = Collection("redshift_books", schema)`}
      />

      <h2>Index Configuration</h2>

      <CodeBlock
        filename="IVF_FLAT Index"
        language="python"
        code={`# Index type: IVF_FLAT
# Inverted File Index with flat (brute-force) search within clusters
index_params = {
    "index_type": "IVF_FLAT",
    "metric_type": "COSINE",  # Cosine similarity (normalized dot product)
    "params": {"nlist": 1024} # Number of Voronoi cells/clusters
}

collection.create_index(field_name="embedding", index_params=index_params)

# Search parameters
search_params = {
    "metric_type": "COSINE",
    "params": {"nprobe": 10}  # Search 10 nearest clusters
}
# nprobe=10 means: find 10 most relevant clusters, then brute-force search within them
# Higher nprobe = more accurate but slower`}
      />

      <h2>Ingestion Pipeline</h2>

      <CodeBlock
        filename="Document Ingestion (ingest_books.py)"
        language="python"
        code={`from langchain.text_splitter import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer

# Text splitter configuration
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,      # Max characters per chunk
    chunk_overlap=150,    # Overlap to preserve context across chunks
    separators=["\n\n", "\n", " ", ""]  # Split hierarchy
)

# Embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")
# Output: 384-dimensional float vectors
# Model size: ~22MB, runs on CPU efficiently

def ingest_file(filepath: str, collection: Collection):
    with open(filepath, 'r') as f:
        text = f.read()

    chunks = splitter.split_text(text)
    embeddings = model.encode(chunks, batch_size=32, show_progress_bar=True)

    # Insert into Milvus
    collection.insert([
        embeddings.tolist(),      # float32 vectors
        chunks,                   # original text
        [filepath] * len(chunks)  # source filename
    ])`}
      />

      <h2>Retrieval Algorithm</h2>

      <CodeBlock
        filename="book_qa() Retrieval"
        language="python"
        code={`def get_book_context(query: str, top_k: int = 5) -> str:
    # 1. Embed the query using the same model
    query_embedding = model.encode([query])[0].tolist()

    # 2. Search Milvus for nearest neighbors
    results = collection.search(
        data=[query_embedding],
        anns_field="embedding",
        param=search_params,     # nprobe=10, COSINE metric
        limit=top_k,             # Return top 5 chunks
        output_fields=["text", "source"]
    )

    # 3. Format results
    contexts = []
    for hit in results[0]:
        score = hit.score         # COSINE similarity (0-1, higher=better)
        text = hit.entity.text
        source = hit.entity.source
        contexts.append(f"[Score: {score:.3f} | Source: {source}]\n{text}")

    return "\n\n---\n\n".join(contexts)`}
      />

      <h2>Cosine Similarity Explained</h2>

      <p>
        Cosine similarity measures the angle between two vectors in the
        embedding space, regardless of their magnitude:
      </p>

      <CodeBlock
        language="python"
        code={`# Cosine similarity formula:
# sim(A, B) = (A · B) / (||A|| × ||B||)
#
# Where:
# - A · B is the dot product of the two vectors
# - ||A|| is the Euclidean norm of vector A
# - Result ranges from -1 (opposite) to 1 (identical)
#
# For sentence embeddings, this measures semantic similarity:
# - 0.9+ = Very similar meaning
# - 0.7-0.9 = Related topic
# - < 0.5 = Likely unrelated`}
      />

      <Callout type="info" title="Why MiniLM-L6-v2?">
        The <code>all-MiniLM-L6-v2</code> model from Sentence Transformers
        offers an excellent speed/quality tradeoff for retrieval tasks. At 384
        dimensions, it&apos;s compact enough to run on CPU while maintaining high
        semantic accuracy for technical documentation search.
      </Callout>
    </article>
  );
}
