import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";

export default function QuperSyncInfrastructurePage() {
  return (
    <article className="prose-doc">
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default">QuperSync</Badge>
        <Badge variant="secondary">Infrastructure</Badge>
        <Badge variant="secondary">Database Adapters</Badge>
      </div>

      <h1>Infrastructure Layer</h1>

      <p>
        The infrastructure layer provides concrete implementations of the
        repository interfaces defined in the domain layer. It handles all
        database interactions, connection management, and external system
        integrations.
      </p>

      <h2>Database Adapters</h2>

      <h3>Redshift Adapter</h3>

      <p>
        The <code>RedshiftAdapter</code> connects to Amazon Redshift using the
        official <code>redshift-connector</code> library. Since this library is
        synchronous, all queries are executed in a thread pool via{" "}
        <code>anyio.to_thread.run_sync()</code>:
      </p>

      <CodeBlock
        filename="infrastructure/redshift/adapter.py"
        language="python"
        code={`import redshift_connector
import anyio
from typing import Any

class RedshiftAdapter:
    def __init__(self, config: RedshiftConfig):
        self.config = config

    async def execute_query(self, sql: str) -> list[dict[str, Any]]:
        """Execute a SQL query and return results as list of dicts."""
        return await anyio.to_thread.run_sync(
            lambda: self._execute_sync(sql)
        )

    def _execute_sync(self, sql: str) -> list[dict]:
        conn = None
        try:
            conn = redshift_connector.connect(
                host=self.config.host,
                port=self.config.port,
                database=self.config.database,
                user=self.config.user,
                password=self.config.password,
                ssl=True,
                timeout=30
            )
            cursor = conn.cursor()
            cursor.execute(sql)
            if cursor.description is None:
                return []
            columns = [desc[0] for desc in cursor.description]
            rows = cursor.fetchall()
            return [dict(zip(columns, row)) for row in rows]
        finally:
            if conn:
                conn.close()`}
      />

      <h3>PostgreSQL Repository (Target)</h3>

      <p>
        The PostgreSQL repository uses <strong>SQLAlchemy async</strong> for all
        write operations. The <code>asyncpg</code> driver provides high-throughput
        async inserts:
      </p>

      <CodeBlock
        filename="infrastructure/postgres/repository.py"
        language="python"
        code={`from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.dialects.postgresql import insert

class PostgresRepository:
    def __init__(self, connection_url: str):
        # asyncpg driver for async PostgreSQL
        self.engine = create_async_engine(
            connection_url.replace("postgresql://", "postgresql+asyncpg://"),
            pool_size=10,
            max_overflow=20,
            pool_pre_ping=True   # Validate connections before use
        )

    async def upsert_batch(
        self,
        model,              # SQLAlchemy model class
        rows: list[dict],
        unique_keys: list[str],
        batch_size: int = 1000
    ) -> int:
        total = 0
        async with AsyncSession(self.engine) as session:
            for i in range(0, len(rows), batch_size):
                batch = rows[i:i + batch_size]
                stmt = insert(model).values(batch)
                stmt = stmt.on_conflict_do_update(
                    index_elements=unique_keys,
                    set_={col: stmt.excluded[col]
                          for col in rows[0].keys()
                          if col not in unique_keys}
                )
                result = await session.execute(stmt)
                total += result.rowcount
            await session.commit()
        return total`}
      />

      <h2>SQLAlchemy Models</h2>

      <p>
        PostgreSQL schema models define the target table structure. All tables
        are in the <code>quper</code> schema:
      </p>

      <CodeBlock
        filename="infrastructure/postgres/models.py"
        language="python"
        code={`from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class TableStatsModel(Base):
    __tablename__ = "table_stats"
    __table_args__ = {"schema": "quper"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    schema = Column(String, nullable=False)
    table_name = Column(String, nullable=False)
    table_id = Column(Integer, nullable=False)
    tbl_rows = Column(Integer)
    size_mb = Column(Float)
    unsorted_pct = Column(Float)
    pct_skew_across_slices = Column(Float)
    diststyle = Column(String)
    sort_key1 = Column(String)
    encoded = Column(String)
    pct_rows_marked_for_deletion = Column(Float)
    last_vacuum_date = Column(DateTime)
    synced_at = Column(DateTime)

    __table_args__ = (
        # Unique constraint for upsert conflict resolution
        UniqueConstraint("schema", "table_name", name="uq_table_stats"),
        {"schema": "quper"}
    )`}
      />

      <h2>Alembic Migrations</h2>

      <p>
        Database schema changes are managed via Alembic migrations. The
        migration history is tracked in the <code>alembic/versions/</code>{" "}
        directory:
      </p>

      <CodeBlock
        filename="Run Migrations"
        language="bash"
        code={`# Apply all pending migrations
alembic upgrade head

# Create a new migration (after model changes)
alembic revision --autogenerate -m "add_query_history_table"

# Check current revision
alembic current

# Downgrade one revision
alembic downgrade -1`}
      />

      <h2>Connection Configuration</h2>

      <CodeBlock
        filename="infrastructure/config.py"
        language="python"
        code={`from pydantic import BaseSettings

class RedshiftConfig(BaseSettings):
    host: str
    port: int = 5439
    database: str
    user: str
    password: str

    class Config:
        env_prefix = "REDSHIFT_"

class PostgresConfig(BaseSettings):
    host: str = "localhost"
    port: int = 5432
    database: str = "quper"
    user: str
    password: str

    @property
    def connection_url(self) -> str:
        return f"postgresql://{self.user}:{self.password}@{self.host}:{self.port}/{self.database}"

    class Config:
        env_prefix = "POSTGRES_"`}
      />

      <Callout type="info" title="Connection Pooling">
        The SQLAlchemy async engine maintains a connection pool with{" "}
        <code>pool_size=10</code> base connections and{" "}
        <code>max_overflow=20</code> additional connections during peak load.{" "}
        <code>pool_pre_ping=True</code> validates connections before use to
        handle network interruptions gracefully.
      </Callout>
    </article>
  );
}
