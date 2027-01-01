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
          "Counts rows matching location.city across 1,000,000 PeerUpdate payloads, by field ID ('9.3') or by field name ('location.city') using a normalized schema table.",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 197.91,
            display: '197.9 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 231.2,
            display: '231.2 ms',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 256.06,
            display: '256.1 ms',
            highlight: true,
          },
          { name: 'SQLite jsonb_extract', val: 318.68, display: '318.7 ms' },
          { name: 'SQLite json_extract', val: 1323.25, display: '1.32 s' },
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
            val: 1132.75,
            display: '1.13 s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 1249.44,
            display: '1.25 s',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 1284.04,
            display: '1.28 s',
            highlight: true,
          },
          { name: 'SQLite jsonb_extract', val: 1408.6, display: '1.41 s' },
          { name: 'SQLite json_extract', val: 2436.33, display: '2.44 s' },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Total SQLite database file size for 1,000,000 PeerUpdate rows. Storing Field #0 once in a schemas table adds 4 KB total.',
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
            name: 'OmniBuf split schema',
            val: 373.31,
            display: '373.3 MB',
            highlight: true,
          },
          {
            name: 'OmniBuf inline field names',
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
      "Measured against built-in SQLite <code>json_extract</code> and <code>jsonb_extract</code> over 1,000,000 identical 11-field <code>PeerUpdate</code> rows. Split schema stores Field #0 once in a <code>schemas</code> table and passes it to <code>omnibuf_get_text(payload, 'location.city', s.meta)</code>.",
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
          "Counts rows matching location.city across 1,000,000 PeerUpdate payloads (41.7M rows/s by field ID '9.3', 38.5M rows/s by field name with split schema).",
        metricHeader: 'Latency, log scale (shorter = faster)',
        unitKind: 'latency',
        logScale: true,
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 24,
            display: '24 ms',
            ops: '41.7M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 26,
            display: '26 ms',
            ops: '38.5M rows/s',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 37,
            display: '37 ms',
            ops: '27.0M rows/s',
            highlight: true,
          },
          {
            name: 'DuckDB json_extract_string',
            val: 97,
            display: '97 ms',
            ops: '10.3M rows/s',
          },
          {
            name: 'protoduck (Protobuf)',
            val: 9647,
            display: '9.65 s',
            ops: '104k rows/s',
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
            val: 27,
            display: '27 ms',
            ops: '37.0M rows/s',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 27,
            display: '27 ms',
            ops: '37.0M rows/s',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 44,
            display: '44 ms',
            ops: '22.7M rows/s',
            highlight: true,
          },
          {
            name: 'DuckDB json_extract_string',
            val: 95,
            display: '95 ms',
            ops: '10.5M rows/s',
          },
          {
            name: 'protoduck (Protobuf)',
            val: 9553,
            display: '9.55 s',
            ops: '105k rows/s',
          },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Compressed DuckDB database size on disk. Putting Field #0 in its own schema column lets DuckDB dictionary-compress 1M copies into 0.3 MB.',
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
          {
            name: 'OmniBuf split schema',
            val: 120.6,
            display: '120.6 MB',
            highlight: true,
          },
          { name: 'JSON', val: 226.5, display: '226.5 MB' },
          {
            name: 'OmniBuf inline field names',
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
      "Measured against DuckDB built-in <code>json_extract_string</code> and the <code>protoduck</code> Protobuf community extension. Split schema stores <code>(schema BLOB, payload BLOB)</code> via <code>omnibuf_extract_schema</code> and <code>omnibuf_strip_schema</code> and queries by field name with <code>omnibuf_get_text(payload, 'location.city', schema)</code>.",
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
          "Counts rows matching location.city across 1,000,000 PeerUpdate rows on a single PostgreSQL worker, by field ID ('9.3') or by field name ('location.city').",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          {
            name: 'OmniBuf by field ID',
            val: 155.41,
            display: '155.4 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 188.37,
            display: '188.4 ms',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 239.97,
            display: '240.0 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 428.15, display: '428.2 ms' },
          { name: 'pgproto (Protobuf)', val: 991.73, display: '991.7 ms' },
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
            val: 221.64,
            display: '221.6 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 259.95,
            display: '260.0 ms',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 273.33,
            display: '273.3 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 607.82, display: '607.8 ms' },
          { name: 'pgproto (Protobuf)', val: 1080.42, display: '1.08 s' },
        ],
      },
      {
        title: 'Storage size on disk (1M rows)',
        summary:
          'Total PostgreSQL relation size including heap and TOAST pages. Storing Field #0 once in a schemas table keeps rows compact.',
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
            name: 'OmniBuf split schema',
            val: 396.2,
            display: '396.2 MB',
            highlight: true,
          },
          {
            name: 'OmniBuf inline field names',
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
            val: 60.17,
            display: '60.2 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (inline)',
            val: 72.4,
            display: '72.4 ms',
            highlight: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 89.59,
            display: '89.6 ms',
            highlight: true,
          },
          { name: 'PostgreSQL jsonb', val: 161.11, display: '161.1 ms' },
          { name: 'pgproto (Protobuf)', val: 352.58, display: '352.6 ms' },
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
            val: 82.59,
            display: '82.6 ms',
            highlight: true,
            baseline: true,
          },
          {
            name: 'OmniBuf by field name (split schema)',
            val: 111.93,
            display: '111.9 ms',
            highlight: true,
          },
          { name: 'pgproto (Protobuf)', val: 376.93, display: '376.9 ms' },
          { name: 'PostgreSQL jsonb', val: 611.63, display: '611.6 ms' },
        ],
      },
      {
        title: 'Expression index scan (100k matches)',
        summary: "B-tree expression index lookup over (payload ->> '9.3') matching 100,000 rows.",
        metricHeader: 'Latency (shorter = faster)',
        unitKind: 'latency',
        rows: [
          { name: 'pgproto (Protobuf) index', val: 17.07, display: '17.1 ms' },
          {
            name: 'OmniBuf expression index',
            val: 17.75,
            display: '17.8 ms',
            highlight: true,
            baseline: true,
          },
          { name: 'PostgreSQL jsonb index', val: 32.66, display: '32.7 ms' },
        ],
      },
    ],
    hardwareLines: [
      'Apple M1 Pro (darwin-arm64)',
      'PostgreSQL 17.12 · pgrx 0.20.1',
      '1,000,000 PeerUpdate rows · median of 5 runs',
    ],
    environmentParagraphs: [
      'Measured against native PostgreSQL <code>jsonb</code> and <code>pgproto</code> (native C proto3 extension compiled with <code>-O3</code>) on identical 11-field <code>PeerUpdate</code> payloads. Split schema stores Field #0 once in <code>bench_schemas</code> and joins on <code>schema_id</code>.',
      'Full harness and raw output live in <code>omnibuf-postgres/testdata/benchmarks.json</code>.',
    ],
  },
];
