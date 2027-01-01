import type { DatabaseKey } from './languages';

export interface DatabaseBenchmarkRow {
  name: string;
  val: number;
  display: string;
  ratio?: string;
  ops?: string;
  highlight?: boolean;
  baseline?: boolean;
}

export interface DatabaseBenchmarkCategory {
  title: string;
  summary: string;
  metricHeader: string;
  unitKind: 'latency' | 'size';
  logScale?: boolean;
  rows: DatabaseBenchmarkRow[];
}

export interface DatabaseBenchmarkSuite {
  key: DatabaseKey;
  label: string;
  shortLabel: string;
  headingPrefix: string;
  href: string;
  benchmarkCodeUrl: string;
  categories: DatabaseBenchmarkCategory[];
  hardwareLines: string[];
  environmentParagraphs: string[];
}

export const databaseBenchmarkList: DatabaseBenchmarkSuite[] = [
  {
    key: 'sqlite',
    label: 'SQLite',
    shortLabel: 'SQLite',
    headingPrefix: 'SQLite',
    href: '/sqlite',
    benchmarkCodeUrl: 'https://github.com/omnibuf/omnibuf-sqlite/blob/main/tests/bench.py',
    categories: [
      {
        title: '1M-row nested WHERE filter',
        summary:
          'Counts rows matching location.city across 1,000,000 11-field PeerUpdate rows without decoding earlier fields.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf variadic int',
            val: 202.84,
            display: '202.8 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf dot path',
            val: 214.29,
            display: '214.3 ms',
            highlight: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 270.71,
            display: '270.7 ms',
            highlight: true,
          },
          { name: 'SQLite jsonb_extract', val: 335.4, display: '335.4 ms' },
          { name: 'SQLite json_extract', val: 1406.43, display: '1.41 s' },
        ],
      },
      {
        title: '1M-row GROUP BY city',
        summary:
          'Groups all 1,000,000 PeerUpdate rows by nested city string extracted directly from raw BLOB payloads.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf dot path',
            val: 1226.41,
            display: '1.23 s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 1405.07,
            display: '1.41 s',
            highlight: true,
          },
          { name: 'SQLite jsonb_extract', val: 1596.75, display: '1.60 s' },
          { name: 'SQLite json_extract', val: 2645.45, display: '2.65 s' },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Total SQLite database file size for 1,000,000 11-field PeerUpdate rows compared against SQLite JSONB and JSON.',
        metricHeader: 'File size (shorter = smaller)',
        unitKind: 'size',
        rows: [
          {
            name: 'OmniBuf compact',
            val: 373.3,
            display: '373.3 MB',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf + Field #0',
            val: 684.4,
            display: '684.4 MB',
            highlight: true,
          },
          { name: 'SQLite JSONB', val: 821.3, display: '821.3 MB' },
          { name: 'SQLite JSON', val: 821.3, display: '821.3 MB' },
        ],
      },
    ],
    hardwareLines: [
      'Apple M1 Pro (darwin-arm64)',
      'SQLite 3.55.0',
      '1,000,000 PeerUpdate rows · median of 5 runs',
    ],
    environmentParagraphs: [
      'Measured against built-in SQLite <code>json_extract</code> and <code>jsonb_extract</code> over 1,000,000 identical 11-field <code>PeerUpdate</code> rows. Path strings and Field #0 schema prefixes are cached per statement via <code>sqlite3_get_auxdata</code>.',
      'Full harness and raw output live in <code>omnibuf-sqlite/testdata/benchmarks.json</code>.',
    ],
  },
  {
    key: 'duckdb',
    label: 'DuckDB',
    shortLabel: 'DuckDB',
    headingPrefix: 'DuckDB',
    href: '/duckdb',
    benchmarkCodeUrl: 'https://github.com/omnibuf/omnibuf-duckdb/blob/main/bench/run_bench.py',
    categories: [
      {
        title: '1M-row nested WHERE filter',
        summary:
          'Counts rows matching location.city across 1,000,000 11-field PeerUpdate payloads (35.7M rows/s on OmniBuf).',
        metricHeader: 'Latency, log scale (shorter = faster)',
        unitKind: 'latency',
        logScale: true,
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 28,
            display: '28 ms',
            ops: '35.7M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 44,
            display: '44 ms',
            ops: '22.7M rows/s',
            highlight: true,
          },
          {
            name: 'OmniBuf Field #0 numeric',
            val: 50,
            display: '50 ms',
            ops: '20.0M rows/s',
            highlight: true,
          },
          {
            name: 'DuckDB json_extract_string',
            val: 106,
            display: '106 ms',
            ops: '9.4M rows/s',
          },
          {
            name: 'protoduck (Protobuf)',
            val: 8801,
            display: '8.80 s',
            ops: '114k rows/s',
          },
        ],
      },
      {
        title: '1M-row GROUP BY city',
        summary:
          'Groups all 1,000,000 PeerUpdate rows by nested city string in vectorized 2,048-row DataChunk batches.',
        metricHeader: 'Latency, log scale (shorter = faster)',
        unitKind: 'latency',
        logScale: true,
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 31,
            display: '31 ms',
            ops: '32.3M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 numeric',
            val: 37,
            display: '37 ms',
            ops: '27.0M rows/s',
            highlight: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 42,
            display: '42 ms',
            ops: '23.8M rows/s',
            highlight: true,
          },
          {
            name: 'DuckDB json_extract_string',
            val: 111,
            display: '111 ms',
            ops: '9.0M rows/s',
          },
          {
            name: 'protoduck (Protobuf)',
            val: 10008,
            display: '10.01 s',
            ops: '100k rows/s',
          },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Compressed DuckDB database file size on disk across 1,000,000 11-field PeerUpdate payloads.',
        metricHeader: 'File size (shorter = smaller)',
        unitKind: 'size',
        rows: [
          { name: 'Protobuf raw', val: 100.9, display: '100.9 MB' },
          {
            name: 'OmniBuf compact',
            val: 120.3,
            display: '120.3 MB',
            highlight: true,
            baseline: true,
          },
          { name: 'JSON', val: 226.5, display: '226.5 MB' },
          {
            name: 'OmniBuf + Field #0',
            val: 268.7,
            display: '268.7 MB',
            highlight: true,
          },
        ],
      },
    ],
    hardwareLines: [
      'Apple M1 Pro (darwin_arm64)',
      'DuckDB v2.0.1',
      '1,000,000 PeerUpdate rows · median of 5 runs',
    ],
    environmentParagraphs: [
      'Measured against DuckDB built-in <code>json_extract_string</code> and the <code>protoduck</code> Protobuf community extension. Constant paths resolve once per 2,048-row DataChunk, and Field #0 schemas are verified per row against a thread-local MRU cache.',
      'Full harness and raw output live in <code>omnibuf-duckdb/testdata/benchmarks.json</code>.',
    ],
  },
  {
    key: 'postgres',
    label: 'PostgreSQL',
    shortLabel: 'PostgreSQL',
    headingPrefix: 'PostgreSQL',
    href: '/postgres',
    benchmarkCodeUrl: 'https://github.com/omnibuf/omnibuf-postgres/blob/main/benches/run_bench.sh',
    categories: [
      {
        title: '1M-row nested WHERE filter',
        summary:
          'Counts rows matching location.city across 1,000,000 11-field PeerUpdate rows on a single PostgreSQL worker.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 159.42,
            display: '159.4 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 189.82,
            display: '189.8 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 463.49, display: '463.5 ms' },
        ],
      },
      {
        title: '1M-row GROUP BY city',
        summary:
          'Groups all 1,000,000 PeerUpdate rows by nested city string on a single PostgreSQL worker.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 239.2,
            display: '239.2 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 279.9,
            display: '279.9 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 646.33, display: '646.3 ms' },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Total PostgreSQL relation size including heap and TOAST pages across 1,000,000 11-field PeerUpdate rows.',
        metricHeader: 'Relation size (shorter = smaller)',
        unitKind: 'size',
        rows: [
          {
            name: 'OmniBuf compact',
            val: 390.2,
            display: '390.2 MB',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf + Field #0',
            val: 630.4,
            display: '630.4 MB',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 1170.7, display: '1.17 GB' },
        ],
      },
      {
        title: '1M-row parallel WHERE filter',
        summary: 'Parallel sequential scan using IMMUTABLE STRICT PARALLEL SAFE path extractors.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 63.04,
            display: '63.0 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf Field #0 named',
            val: 80.06,
            display: '80.1 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 166.83, display: '166.8 ms' },
        ],
      },
      {
        title: '1M-row parallel GROUP BY city',
        summary: 'Parallel hash aggregation grouped by nested city string across 1,000,000 rows.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf numeric path',
            val: 88.98,
            display: '89.0 ms',
            highlight: true,
            baseline: true,
          },
          { name: 'PostgreSQL jsonb', val: 645.58, display: '645.6 ms' },
        ],
      },
      {
        title: 'Expression index scan (100k matches)',
        summary: "B-tree expression index lookup over (payload ->> '9.3') matching 100,000 rows.",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf expression index',
            val: 17.89,
            display: '17.9 ms',
            highlight: true,
            baseline: true,
          },
          { name: 'PostgreSQL jsonb index', val: 32.2, display: '32.2 ms' },
        ],
      },
    ],
    hardwareLines: [
      'Apple M1 Pro (darwin-arm64)',
      'PostgreSQL 17.12 · pgrx 0.20.1',
      '1,000,000 PeerUpdate rows · median of 5 runs',
    ],
    environmentParagraphs: [
      'Measured against native PostgreSQL <code>jsonb</code> on identical 11-field <code>PeerUpdate</code> payloads. Direct V1 entrypoints unpack inline varlenas without copying and cache constant paths and Field #0 schemas in <code>fn_extra</code>.',
      'Full harness and raw output live in <code>omnibuf-postgres/testdata/benchmarks.json</code>.',
    ],
  },
];
