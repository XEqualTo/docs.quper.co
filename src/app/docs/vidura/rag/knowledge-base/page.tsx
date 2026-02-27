import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";

export default function KnowledgeBasePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">Vidura</Badge>
        <Badge variant="secondary">RAG</Badge>
      </div>

      <h1>Knowledge Base</h1>

      <p>
        The RAG (Retrieval-Augmented Generation) knowledge base stores pre-processed
        AWS Redshift documentation as vector embeddings. When a user asks a conceptual
        question about Redshift internals, best practices, or configuration options,
        the agent queries this knowledge base to retrieve authoritative documentation
        context before synthesizing an answer.
      </p>

      <h2>Source Documents</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">File</th>
              <th className="px-4 py-3 text-left font-medium">Size</th>
              <th className="px-4 py-3 text-left font-medium">Chunks</th>
              <th className="px-4 py-3 text-left font-medium">Topics Covered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift-dg.txt</td>
              <td className="px-4 py-3">5.2 MB</td>
              <td className="px-4 py-3">~5,200</td>
              <td className="px-4 py-3">SQL syntax, query optimization, distribution styles, sort keys, WLM configuration, system tables and views, window functions, COPY and UNLOAD commands</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">redshift-mgmt.txt</td>
              <td className="px-4 py-3">2.3 MB</td>
              <td className="px-4 py-3">~2,300</td>
              <td className="px-4 py-3">Cluster management, maintenance windows, snapshots, resizing operations, security and IAM, parameter groups, VPC configuration, monitoring and logging</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Processing Pipeline</h2>

      <p>
        Each source document goes through the following processing steps before
        being stored in Milvus:
      </p>

      <ol>
        <li>
          <strong>Text Extraction</strong>: Raw text files are loaded directly
          (documents were pre-converted from AWS official PDF documentation to plain
          text).
        </li>
        <li>
          <strong>Chunking</strong>: Split into overlapping chunks using
          LangChain&apos;s <code>RecursiveCharacterTextSplitter</code>:
          <ul>
            <li>Chunk size: 1,000 characters</li>
            <li>Overlap: 150 characters (ensures context continuity at chunk boundaries)</li>
          </ul>
        </li>
        <li>
          <strong>Embedding</strong>: Each chunk is embedded using{" "}
          <strong>all-MiniLM-L6-v2</strong>, a 384-dimensional sentence transformer
          model from HuggingFace. Chosen for its balance of embedding quality and
          inference speed.
        </li>
        <li>
          <strong>Indexing</strong>: Embeddings stored in <strong>Milvus</strong>{" "}
          with an IVF_FLAT index (1,024 cells) using COSINE similarity metric.
        </li>
      </ol>

      <h2>Retrieval Configuration</h2>

      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Parameter</th>
              <th className="px-4 py-3 text-left font-medium">Value</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-xs">embedding_model</td>
              <td className="px-4 py-3">all-MiniLM-L6-v2</td>
              <td className="px-4 py-3">384-dimensional sentence transformer from HuggingFace</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">vector_db</td>
              <td className="px-4 py-3">Milvus</td>
              <td className="px-4 py-3">Open-source vector database for similarity search</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">index_type</td>
              <td className="px-4 py-3">IVF_FLAT</td>
              <td className="px-4 py-3">Inverted file index with flat quantization — exact search within cells</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">nlist</td>
              <td className="px-4 py-3">1,024</td>
              <td className="px-4 py-3">Number of cluster cells in the IVF index</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">metric_type</td>
              <td className="px-4 py-3">COSINE</td>
              <td className="px-4 py-3">Cosine similarity for semantic distance measurement</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-xs">top_k</td>
              <td className="px-4 py-3">5</td>
              <td className="px-4 py-3">Number of most similar chunks returned per query</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>When the Agent Uses book_qa</h2>

      <p>
        The agent calls <code>book_qa(question)</code> when the user asks
        conceptual questions where documentation context is more reliable than
        real-time data. Typical triggers:
      </p>

      <ul>
        <li>&quot;What is the difference between KEY and EVEN distribution styles?&quot;</li>
        <li>&quot;How does WLM queue concurrency scaling work?&quot;</li>
        <li>&quot;What are the best practices for choosing a sort key?&quot;</li>
        <li>&quot;Explain what the stl_alert_event_log table records&quot;</li>
        <li>&quot;When should I use VACUUM SORT ONLY vs. VACUUM DELETE ONLY?&quot;</li>
      </ul>

      <Callout type="info" title="RAG vs. Real-Time Data">
        For operational questions (&quot;which tables need vacuuming right now?&quot;), the
        agent uses the Redshift performance tools to query live data. For conceptual
        questions about how Redshift works, the agent uses <code>book_qa</code> to
        retrieve documentation. The agent&apos;s system prompt guides it to choose the
        appropriate tool type for each question category.
      </Callout>
    </article>
  );
}
