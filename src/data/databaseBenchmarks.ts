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
          "Counts rows matching location.city across 1,000,000 PeerUpdate payloads, querying either by numeric field ID ('9.3') or embedded field name ('location.city').",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 214.29,
            display: '214.3 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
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
            name: 'OmniBuf by field ID',
            val: 1226.41,
            display: '1.23 s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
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
          'Total SQLite database file size for 1,000,000 PeerUpdate rows compared against SQLite JSONB and JSON.',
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
            name: 'OmniBuf with field names',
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
      "Measured against built-in SQLite <code>json_extract</code> and <code>jsonb_extract</code> over 1,000,000 identical 11-field <code>PeerUpdate</code> rows. Querying by field ID uses compact packets (<code>'9.3'</code>; variadic integer arguments <code>9, 3</code> run in 202.8 ms); querying by field name resolves embedded Field #0 metadata (<code>'location.city'</code>).",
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
          "Counts rows matching location.city across 1,000,000 PeerUpdate payloads (35.7M rows/s by field ID '9.3', 22.7M rows/s by field name 'location.city').",
        metricHeader: 'Latency, log scale (shorter = faster)',
        unitKind: 'latency',
        logScale: true,
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 28,
            display: '28 ms',
            ops: '35.7M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
            val: 44,
            display: '44 ms',
            ops: '22.7M rows/s',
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
            name: 'OmniBuf by field ID',
            val: 31,
            display: '31 ms',
            ops: '32.3M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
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
          'Compressed DuckDB database file size on disk across 1,000,000 PeerUpdate payloads.',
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
            name: 'OmniBuf with field names',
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
      "Measured against DuckDB built-in <code>json_extract_string</code> and the <code>protoduck</code> Protobuf community extension. Querying by field ID uses compact packets (<code>'9.3'</code>); querying by field name resolves embedded Field #0 metadata (<code>'location.city'</code>).",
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
          "Counts rows matching location.city across 1,000,000 PeerUpdate rows on a single PostgreSQL worker, by field ID ('9.3') or embedded field name ('location.city').",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 151.79,
            display: '151.8 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
            val: 195.46,
            display: '195.5 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 443.11, display: '443.1 ms' },
          { name: 'pgproto (Protobuf)', val: 993.55, display: '993.6 ms' },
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
            name: 'OmniBuf by field ID',
            val: 224.78,
            display: '224.8 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
            val: 263.24,
            display: '263.2 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 607.57, display: '607.6 ms' },
          { name: 'pgproto (Protobuf)', val: 1069.46, display: '1.07 s' },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Total PostgreSQL relation size including heap and TOAST pages across 1,000,000 PeerUpdate rows.',
        metricHeader: 'Relation size (shorter = smaller)',
        unitKind: 'size',
        rows: [
          { name: 'pgproto (Protobuf)', val: 372.5, display: '372.5 MB' },
          {
            name: 'OmniBuf compact',
            val: 390.2,
            display: '390.2 MB',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf with field names',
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
            name: 'OmniBuf by field ID',
            val: 58.19,
            display: '58.2 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name',
            val: 74.68,
            display: '74.7 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 162.9, display: '162.9 ms' },
          { name: 'pgproto (Protobuf)', val: 348.02, display: '348.0 ms' },
        ],
      },
      {
        title: '1M-row parallel GROUP BY city',
        summary: 'Parallel hash aggregation grouped by nested city string across 1,000,000 rows.',
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 83.24,
            display: '83.2 ms',
            highlight: true,
            baseline: true,
          },
          { name: 'pgproto (Protobuf)', val: 375.5, display: '375.5 ms' },
          { name: 'PostgreSQL jsonb', val: 610.96, display: '611.0 ms' },
        ],
      },
      {
        title: 'Expression index scan (100k matches)',
        summary: "B-tree expression index lookup over (payload ->> '9.3') matching 100,000 rows.",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          { name: 'pgproto (Protobuf) index', val: 16.7, display: '16.7 ms' },
          {
            name: 'OmniBuf expression index',
            val: 17.36,
            display: '17.4 ms',
            highlight: true,
            baseline: true,
          },
          { name: 'PostgreSQL jsonb index', val: 28.07, display: '28.1 ms' },
        ],
      },
    ],
    hardwareLines: [
      'Apple M1 Pro (darwin-arm64)',
      'PostgreSQL 17.12 · pgrx 0.20.1',
      '1,000,000 PeerUpdate rows · median of 5 runs',
    ],
    environmentParagraphs: [
      "Measured against native PostgreSQL <code>jsonb</code> and <code>pgproto</code> (native C proto3 extension compiled with <code>-O3</code>) on identical 11-field <code>PeerUpdate</code> payloads. Querying by field ID uses compact packets (<code>'9.3'</code>); querying by field name resolves embedded Field #0 metadata (<code>'location.city'</code>).",
      'Full harness and raw output live in <code>omnibuf-postgres/testdata/benchmarks.json</code>.',
    ],
  },
];
