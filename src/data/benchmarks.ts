import type { LanguageKey } from './languages';

export interface FormatStat {
  label: string;
  score: number;
}

export interface FormatProfile {
  key: string;
  name: string;
  url?: string;
  verdict?: string;
  stats: FormatStat[];
}

export interface BenchmarkRow {
  name: string;
  val: number;
  ops?: string;
  ratio?: string;
  sizeBytes?: number;
  highlight?: boolean;
  baseline?: boolean;
}

export interface BenchmarkCategory {
  title: string;
  unit: string;
  maxVal: number;
  methodology: string;
  rows: BenchmarkRow[];
}

export type EsBenchmarkRow = BenchmarkRow;
export type EsBenchmarkCategory = BenchmarkCategory;

export interface LanguageBenchmarkSuite {
  key: LanguageKey;
  label: string;
  shortLabel: string;
  headingPrefix: string;
  href: string;
  ctaLabel: string;
  competitorsLabel: string;
  heroSummaryHtml: string;
  categories: BenchmarkCategory[];
  butterflyEncodeRows: BenchmarkRow[];
  butterflyDecodeRows: BenchmarkRow[];
  hardwareLines: string[];
  environmentParagraphs: string[];
}

export const formatProfiles: Record<string, FormatProfile> = {
  omnibuf: {
    key: 'omnibuf',
    name: 'OmniBuf',
    verdict:
      "Each radar chart plots five numbers from our benchmark suite. Encode and Decode Speed time turning native structs into bytes and reading every field back out. Memory Efficiency tracks heap allocations (buffer reuse and zeroCopy strings keep Go at zero). Wire Size is the encoded byte length of our 11-field PeerUpdate packet. Field Lookup times grabbing one nested field straight out of raw bytes: jumping by byte length beats scanning Protobuf varints, though FlatBuffers and Cap'n Proto are still faster here since they jump straight to an offset.",
    stats: [
      { label: 'Wire Size', score: 94 },
      { label: 'Encode Speed', score: 100 },
      { label: 'Decode Speed', score: 100 },
      { label: 'Field Lookup', score: 78 },
      { label: 'Memory Efficiency', score: 98 },
    ],
  },
  protobuf: {
    key: 'protobuf',
    name: 'Protobuf',
    url: 'https://protobuf.dev/',
    verdict:
      'Protobuf is about 7% smaller on the wire (341 B vs 366 B) and has twenty years of ecosystem support behind it. OmniBuf keeps the same .proto schemas and generated structs, encodes in one pass (around 6x faster in Go), decodes around 5x faster, and lets you inspect a raw packet with no .proto file on hand.',
    stats: [
      { label: 'Wire Size', score: 100 },
      { label: 'Encode Speed', score: 45 },
      { label: 'Decode Speed', score: 42 },
      { label: 'Field Lookup', score: 72 },
      { label: 'Memory Efficiency', score: 65 },
    ],
  },
  flatbuffers: {
    key: 'flatbuffers',
    name: 'FlatBuffers',
    url: 'https://flatbuffers.dev/',
    verdict:
      'FlatBuffers reads fields straight out of a buffer by vtable offset. Hard to beat if you want two fields out of a massive blob. The tradeoff is learning .fbs schemas and wiring up arena builders, which most teams do not want across their whole codebase. On regular Go structs or TypeScript objects, OmniBuf is about 39% smaller on the wire and much faster to encode.',
    stats: [
      { label: 'Wire Size', score: 57 },
      { label: 'Encode Speed', score: 60 },
      { label: 'Decode Speed', score: 90 },
      { label: 'Field Lookup', score: 98 },
      { label: 'Memory Efficiency', score: 98 },
    ],
  },
  capnproto: {
    key: 'capnproto',
    name: "Cap'n Proto",
    url: 'https://capnproto.org/',
    verdict:
      "Cap'n Proto lays messages out in memory as fixed-offset pointer graphs and brings its own RPC protocol with promise pipelining. A single field read in place takes around 6 ns. If your code works with normal language structs, though, you still end up copying fields into segment builders: OmniBuf is roughly 35% smaller and several times faster on full encode and decode.",
    stats: [
      { label: 'Wire Size', score: 61 },
      { label: 'Encode Speed', score: 56 },
      { label: 'Decode Speed', score: 68 },
      { label: 'Field Lookup', score: 95 },
      { label: 'Memory Efficiency', score: 72 },
    ],
  },
  msgpack: {
    key: 'msgpack',
    name: 'MessagePack',
    url: 'https://msgpack.org/',
    verdict:
      'MessagePack is handy for arbitrary, untyped maps with no schema at all. Because it is basically binary JSON, an array of structs still repeats every string key on every item. OmniBuf is 44% smaller (and still about 4% smaller with Field #0 names turned on, since array field names only go out once) and way faster in both Go and JS.',
    stats: [
      { label: 'Wire Size', score: 52 },
      { label: 'Encode Speed', score: 15 },
      { label: 'Decode Speed', score: 18 },
      { label: 'Field Lookup', score: 42 },
      { label: 'Memory Efficiency', score: 25 },
    ],
  },
  json: {
    key: 'json',
    name: 'JSON',
    url: 'https://www.json.org/',
    verdict:
      'JSON is the only format here that passes the "send a friend a curl example" test with zero extra tooling. Nobody thinks JSON is fast or compact, though. Once parsing CPU or payload size actually starts hurting, OmniBuf keeps the same Go struct-tag workflow (and defineMessage in TypeScript) at less than half the wire size and a fraction of the CPU.',
    stats: [
      { label: 'Wire Size', score: 42 },
      { label: 'Encode Speed', score: 12 },
      { label: 'Decode Speed', score: 10 },
      { label: 'Field Lookup', score: 10 },
      { label: 'Memory Efficiency', score: 38 },
    ],
  },
  avro: {
    key: 'avro',
    name: 'Apache Avro',
    url: 'https://avro.apache.org/',
    verdict:
      "Avro is everywhere in Kafka and Spark. Raw Avro drops every field tag and byte length (313 B vs OmniBuf's 366 B), which works fine when a schema registry pins the exact writer schema alongside the stream. Lose that writer schema and you can't even skip a field. Avro container files (OCF) go the opposite direction and stuff the entire JSON schema into the header (1,359 B).",
    stats: [
      { label: 'Wire Size', score: 98 },
      { label: 'Encode Speed', score: 58 },
      { label: 'Decode Speed', score: 66 },
      { label: 'Field Lookup', score: 48 },
      { label: 'Memory Efficiency', score: 78 },
    ],
  },
  parquet: {
    key: 'parquet',
    name: 'Apache Parquet',
    url: 'https://parquet.apache.org/',
    verdict:
      'Parquet is not in the single-message charts on purpose. It is a columnar file format built for analytics scans over thousands of rows, not RPC packets. Even a 1-row Parquet file carries column chunks, page headers, and a multi-kilobyte Thrift footer. Use Parquet for event batches in S3 heading to DuckDB or Spark; use OmniBuf for messages on the wire.',
    stats: [
      { label: 'Wire Size', score: 15 },
      { label: 'Encode Speed', score: 8 },
      { label: 'Decode Speed', score: 10 },
      { label: 'Field Lookup', score: 20 },
      { label: 'Memory Efficiency', score: 20 },
    ],
  },
};

export const opponentKeys = [
  'protobuf',
  'flatbuffers',
  'capnproto',
  'avro',
  'parquet',
  'msgpack',
  'json',
] as const;

// Go results from omnibuf-go/testdata/benchmarks.json (Go 1.28rc1, Apple M1 Pro)
export const benchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      "Serializes the 11-field Go struct into a reused byte slice. FlatBuffers and Cap'n Proto times include building the buffer from the struct.",
    rows: [
      { name: 'OmniBuf (Generated)', val: 97, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 151 },
      { name: 'OmniBuf (Go Struct Tags)', val: 373, highlight: true },
      { name: 'Avro (Raw Binary)', val: 401 },
      { name: 'FlatBuffers', val: 560 },
      { name: 'Protobuf', val: 565 },
      { name: "Cap'n Proto", val: 699 },
      { name: 'JSON (encoding/json)', val: 1277 },
      { name: 'JSON (encoding/json/v2)', val: 1283 },
      { name: 'MessagePack', val: 1508 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 3500,
    methodology:
      'Unpacks and reads all 11 fields. Includes both zero-copy reuse (OmniBuf, vtprotobuf, FlatBuffers) and safe fresh-allocation decode (OmniBuf Safe Alloc, vtprotobuf Safe, official Protobuf).',
    rows: [
      { name: 'OmniBuf (Generated)', val: 102, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 158 },
      { name: 'FlatBuffers', val: 214 },
      { name: 'OmniBuf (Go Struct Tags)', val: 336, highlight: true },
      { name: 'OmniBuf (Safe Alloc)', val: 376, highlight: true },
      { name: 'Avro (Raw Binary)', val: 403 },
      { name: "Cap'n Proto", val: 545 },
      { name: 'Protobuf (vtprotobuf Safe)', val: 559 },
      { name: 'Protobuf', val: 893 },
      { name: 'MessagePack', val: 2067 },
      { name: 'JSON (encoding/json/v2)', val: 2396 },
      { name: 'JSON (encoding/json)', val: 3114 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1400,
    methodology:
      "Reads a nested string field directly from the raw byte slice. Cap'n Proto and FlatBuffers use offset tables; OmniBuf hops over preceding field headers by length.",
    rows: [
      { name: "Cap'n Proto", val: 5 },
      { name: 'FlatBuffers', val: 27 },
      { name: 'OmniBuf', val: 79, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 202 },
      { name: 'Avro (Raw Binary)', val: 465 },
      { name: 'MessagePack', val: 593 },
      { name: 'Protobuf', val: 941 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 5500,
    methodology:
      'Checks a nested city string, increments the 64-bit sequence counter, and returns the updated packet. OmniBuf splices the field in place; the others decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 220, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 353 },
      { name: 'FlatBuffers', val: 784 },
      { name: 'Avro (Raw Binary)', val: 833 },
      { name: "Cap'n Proto", val: 1394 },
      { name: 'Protobuf', val: 1563 },
      { name: 'MessagePack', val: 3740 },
      { name: 'JSON (encoding/json/v2)', val: 3750 },
      { name: 'JSON (encoding/json)', val: 4540 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 38000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested sub-messages exceed the 2-byte 16,383 B length reservation and trigger 2B-to-4B header shifts.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 651, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 701 },
      { name: 'FlatBuffers', val: 1129 },
      { name: 'OmniBuf (Go Struct Tags)', val: 1178, highlight: true },
      { name: 'Protobuf', val: 1722 },
      { name: 'Avro (Raw Binary)', val: 6254 },
      { name: "Cap'n Proto", val: 7305 },
      { name: 'MessagePack', val: 11429 },
      { name: 'JSON (encoding/json/v2)', val: 30584 },
      { name: 'JSON (encoding/json)', val: 32351 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 843, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 2354 },
      { name: 'FlatBuffers', val: 3012 },
      { name: 'Avro (Raw Binary)', val: 5756 },
      { name: 'Protobuf', val: 6700 },
      { name: "Cap'n Proto", val: 7336 },
      { name: 'MessagePack', val: 23580 },
      { name: 'JSON (encoding/json/v2)', val: 30528 },
      { name: 'JSON (encoding/json)', val: 34120 },
    ],
  },
  {
    title: 'Packet Size on the Wire',
    unit: 'B',
    maxVal: 1400,
    methodology:
      'Encoded byte size for the 11-field PeerUpdate message. Raw Avro omits all tags and lengths (requiring the writer schema to read), and Avro OCF embeds the JSON schema header.',
    rows: [
      { name: 'Avro (Raw, No Field Tags)', val: 313 },
      { name: 'Protobuf', val: 341 },
      { name: 'OmniBuf', val: 365, highlight: true, baseline: true },
      { name: "Cap'n Proto", val: 560 },
      { name: 'FlatBuffers', val: 600 },
      { name: 'OmniBuf (With Field #0 Names)', val: 630, highlight: true },
      { name: 'MessagePack', val: 656 },
      { name: 'JSON', val: 803 },
      { name: 'Avro OCF (With Schema Header)', val: 1359 },
    ],
  },
];

// TypeScript results from omnibuf-es/testdata/benchmarks.json (Node.js v26.5.0)
export const esBenchmarkCategories: EsBenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 28000,
    methodology: 'Serializes the 11-field PeerUpdate object into a fresh Uint8Array (366 B).',
    rows: [
      {
        name: 'OmniBuf',
        val: 544,
        ops: '1,838,794 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Avro (Raw Binary)', val: 1107, ops: '903,496 ops/s', sizeBytes: 309 },
      { name: 'protobufjs', val: 1224, ops: '816,981 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 1750, ops: '571,510 ops/s', sizeBytes: 791 },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 2160, ops: '463,026 ops/s', sizeBytes: 341 },
      { name: '@msgpack/msgpack', val: 3383, ops: '295,575 ops/s', sizeBytes: 622 },
      { name: 'FlatBuffers', val: 3654, ops: '273,695 ops/s', sizeBytes: 600 },
      { name: 'google-protobuf', val: 4553, ops: '219,633 ops/s', sizeBytes: 341 },
      { name: "Cap'n Proto", val: 26584, ops: '37,617 ops/s', sizeBytes: 560 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 28000,
    methodology: 'Decodes Uint8Array into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf', val: 758, ops: '1,318,406 ops/s', highlight: true, baseline: true },
      { name: 'Avro (Raw Binary)', val: 1127, ops: '887,233 ops/s' },
      { name: 'protobufjs', val: 1723, ops: '580,396 ops/s' },
      { name: 'FlatBuffers', val: 2084, ops: '479,749 ops/s' },
      { name: 'JSON', val: 2237, ops: '447,030 ops/s' },
      { name: '@msgpack/msgpack', val: 2674, ops: '373,917 ops/s' },
      { name: 'google-protobuf', val: 2837, ops: '352,438 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 3255, ops: '307,227 ops/s' },
      { name: "Cap'n Proto", val: 26062, ops: '38,370 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 3400,
    methodology:
      "Reads a nested city string from a Uint8Array. Cap'n Proto and FlatBuffers jump by offset; OmniBuf skips preceding fields by byte length, while the Protobuf, JSON, and MsgPack libraries decode the full message.",
    rows: [
      { name: "Cap'n Proto", val: 112, ops: '8,923,294 ops/s' },
      { name: 'FlatBuffers', val: 114, ops: '8,770,892 ops/s' },
      { name: 'Avro (Raw Binary)', val: 311, ops: '3,215,495 ops/s' },
      { name: 'OmniBuf', val: 318, ops: '3,146,064 ops/s', highlight: true, baseline: true },
      { name: 'protobufjs', val: 1133, ops: '882,357 ops/s' },
      { name: 'JSON', val: 2069, ops: '483,369 ops/s' },
      { name: '@msgpack/msgpack', val: 2576, ops: '388,267 ops/s' },
      { name: 'google-protobuf', val: 2725, ops: '366,964 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 3018, ops: '331,360 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 8000,
    methodology:
      'Checks a nested city string, increments the sequence number from the packet, and returns an updated Uint8Array.',
    rows: [
      { name: 'OmniBuf', val: 1349, ops: '741,182 ops/s', highlight: true, baseline: true },
      { name: 'Avro (Raw Binary)', val: 2239, ops: '446,579 ops/s' },
      { name: "Cap'n Proto", val: 2840, ops: '352,079 ops/s' },
      { name: 'JSON', val: 3102, ops: '322,373 ops/s' },
      { name: 'protobufjs', val: 3129, ops: '319,546 ops/s' },
      { name: 'FlatBuffers', val: 5523, ops: '181,069 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 5532, ops: '180,751 ops/s' },
      { name: '@msgpack/msgpack', val: 5964, ops: '167,668 ops/s' },
      { name: 'google-protobuf', val: 7304, ops: '136,906 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 95000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested messages exceed the 2-byte 16,383 B length reservation.',
    rows: [
      {
        name: 'OmniBuf',
        val: 4745,
        ops: '210,751 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'FlatBuffers', val: 7834, ops: '127,657 ops/s', sizeBytes: 39488 },
      { name: 'Avro (Raw Binary)', val: 9721, ops: '102,872 ops/s', sizeBytes: 39191 },
      { name: 'protobufjs', val: 11679, ops: '85,624 ops/s', sizeBytes: 39227 },
      { name: 'google-protobuf', val: 11847, ops: '84,408 ops/s', sizeBytes: 39227 },
      {
        name: '@bufbuild/protobuf (protobuf-es)',
        val: 18040,
        ops: '55,433 ops/s',
        sizeBytes: 39227,
      },
      { name: 'JSON', val: 31989, ops: '31,261 ops/s', sizeBytes: 39669 },
      { name: "Cap'n Proto", val: 44086, ops: '22,683 ops/s', sizeBytes: 39448 },
      { name: '@msgpack/msgpack', val: 89328, ops: '11,195 ops/s', sizeBytes: 39504 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 185000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries and emits an updated Uint8Array.',
    rows: [
      { name: 'OmniBuf', val: 5744, ops: '174,085 ops/s', highlight: true, baseline: true },
      { name: 'JSON', val: 14936, ops: '66,954 ops/s' },
      { name: 'Avro (Raw Binary)', val: 15014, ops: '66,604 ops/s' },
      { name: 'protobufjs', val: 19087, ops: '52,391 ops/s' },
      { name: 'FlatBuffers', val: 20135, ops: '49,665 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 27610, ops: '36,219 ops/s' },
      { name: 'google-protobuf', val: 28439, ops: '35,163 ops/s' },
      { name: '@msgpack/msgpack', val: 79641, ops: '12,556 ops/s' },
      { name: "Cap'n Proto", val: 178079, ops: '5,615 ops/s' },
    ],
  },
];

// Rust results from omnibuf-rs/testdata/benchmarks.json (rustc 1.94.0)
export const rsBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology: 'Serializes PeerUpdate into a freshly allocated Vec<u8> across every library.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 66,
        ops: '15,224,263 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 70,
        ops: '14,297,664 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'buffa (Protobuf)', val: 174, ops: '5,736,841 ops/s', sizeBytes: 341 },
      { name: "Cap'n Proto", val: 172, ops: '5,819,819 ops/s', sizeBytes: 560 },
      { name: 'prost (Protobuf)', val: 239, ops: '4,189,478 ops/s', sizeBytes: 341 },
      { name: 'FlatBuffers', val: 347, ops: '2,885,748 ops/s', sizeBytes: 600 },
      { name: 'rmp-serde (MessagePack)', val: 656, ops: '1,524,992 ops/s', sizeBytes: 626 },
      { name: 'serde_json', val: 777, ops: '1,287,459 ops/s', sizeBytes: 803 },
      { name: 'Avro (Raw Binary)', val: 1067, ops: '937,463 ops/s', sizeBytes: 309 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Unpacks &[u8] and reads all 11 fields. Includes both zero-allocation struct reuse (OmniBuf unmarshal_omnibuf / decode_into, buffa clear + merge_from_slice, prost clear + merge) and fresh zero-copy borrowed views (OmniBuf PeerUpdateBorrowed vs buffa PeerUpdateView).',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 77,
        ops: '13,012,736 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 75,
        ops: '13,354,531 ops/s',
        highlight: true,
      },
      {
        name: 'OmniBuf (Zero-Copy Borrowed)',
        val: 147,
        ops: '6,805,942 ops/s',
        highlight: true,
      },
      { name: "Cap'n Proto", val: 283, ops: '3,535,597 ops/s' },
      { name: 'buffa (Zero-Copy View)', val: 342, ops: '2,925,636 ops/s' },
      { name: 'buffa (Protobuf)', val: 433, ops: '2,311,546 ops/s' },
      { name: 'FlatBuffers', val: 459, ops: '2,177,064 ops/s' },
      { name: 'prost (Protobuf)', val: 560, ops: '1,784,882 ops/s' },
      { name: 'Avro (Raw Binary)', val: 787, ops: '1,270,998 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 875, ops: '1,142,850 ops/s' },
      { name: 'serde_json', val: 1281, ops: '780,603 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      "Borrows a nested &str directly from &[u8] via FlatBuffers vtables, Cap'n Proto pointers, or OpaquePeerUpdate vs buffa PeerUpdateView and full decode.",
    rows: [
      { name: 'FlatBuffers', val: 12, ops: '86,721,416 ops/s' },
      { name: "Cap'n Proto", val: 46, ops: '21,529,390 ops/s' },
      {
        name: 'OmniBuf (Generated)',
        val: 77,
        ops: '12,918,562 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 332, ops: '3,008,033 ops/s' },
      { name: 'Avro (Raw Binary)', val: 387, ops: '2,581,697 ops/s' },
      { name: 'prost (Protobuf)', val: 678, ops: '1,474,979 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 864, ops: '1,157,473 ops/s' },
      { name: 'serde_json', val: 1272, ops: '786,212 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Checks a nested city string and splices an incremented 64-bit sequence counter into &[u8] vs decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 222,
        ops: '4,502,116 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 489, ops: '2,045,026 ops/s' },
      { name: 'buffa (Protobuf)', val: 714, ops: '1,400,168 ops/s' },
      { name: 'FlatBuffers', val: 800, ops: '1,249,278 ops/s' },
      { name: 'prost (Protobuf)', val: 937, ops: '1,066,816 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 1532, ops: '652,550 ops/s' },
      { name: 'Avro (Raw Binary)', val: 1870, ops: '534,667 ops/s' },
      { name: 'serde_json', val: 2125, ops: '470,540 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 4-byte container length pre-sizing vs two-pass sizing in buffa and prost.',
    rows: [
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 1035,
        ops: '966,352 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      {
        name: 'OmniBuf (Generated)',
        val: 924,
        ops: '1,082,277 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 1052, ops: '950,521 ops/s', sizeBytes: 39227 },
      { name: 'prost (Protobuf)', val: 931, ops: '1,074,395 ops/s', sizeBytes: 39227 },
      { name: 'rmp-serde (MessagePack)', val: 1693, ops: '590,519 ops/s', sizeBytes: 39508 },
      { name: 'Avro (Raw Binary)', val: 1670, ops: '598,803 ops/s', sizeBytes: 39191 },
      { name: "Cap'n Proto", val: 1869, ops: '534,939 ops/s', sizeBytes: 39448 },
      { name: 'FlatBuffers', val: 1326, ops: '754,326 ops/s', sizeBytes: 39488 },
      { name: 'serde_json', val: 14525, ops: '68,847 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 1956,
        ops: '511,249 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 2029, ops: '492,902 ops/s' },
      { name: 'buffa (Protobuf)', val: 3539, ops: '282,575 ops/s' },
      { name: 'FlatBuffers', val: 3874, ops: '258,158 ops/s' },
      { name: 'prost (Protobuf)', val: 4023, ops: '248,575 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 6536, ops: '153,002 ops/s' },
      { name: 'Avro (Raw Binary)', val: 7623, ops: '131,181 ops/s' },
      { name: 'serde_json', val: 15567, ops: '64,238 ops/s' },
    ],
  },
];

// Python results from omnibuf-py/testdata/benchmarks.json (Python 3.14.5, rustc 1.94.0)
export const pyBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 72000,
    methodology:
      "Serializes PeerUpdate into fresh bytes across omnibuf, upb, protobuf-py, msgspec, msgpack, stdlib json, Cap'n Proto, Avro, and FlatBuffers.",
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 188,
        ops: '5,314,728 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (@dataclass)',
        val: 190,
        ops: '5,252,298 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'google.protobuf (upb)', val: 457, ops: '2,186,845 ops/s', sizeBytes: 341 },
      { name: 'msgspec', val: 643, ops: '1,556,287 ops/s', sizeBytes: 634 },
      { name: 'protobuf-py', val: 957, ops: '1,044,651 ops/s', sizeBytes: 341 },
      { name: 'msgpack', val: 1695, ops: '589,921 ops/s', sizeBytes: 634 },
      { name: 'json (stdlib)', val: 4845, ops: '206,409 ops/s', sizeBytes: 874 },
      { name: "Cap'n Proto", val: 5896, ops: '169,603 ops/s', sizeBytes: 560 },
      { name: 'Avro (Raw Binary)', val: 13758, ops: '72,685 ops/s', sizeBytes: 309 },
      { name: 'FlatBuffers', val: 67546, ops: '14,805 ops/s', sizeBytes: 600 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 48000,
    methodology:
      'Decodes bytes and reads all 11 fields in Python. Accessing every field forces upb to materialize Python strings and sub-messages out of its C arena.',
    rows: [
      { name: 'OmniBuf (@dataclass)', val: 1766, ops: '566,348 ops/s', highlight: true },
      {
        name: 'OmniBuf (Generated)',
        val: 1769,
        ops: '565,308 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'msgspec', val: 2295, ops: '435,659 ops/s' },
      { name: 'protobuf-py', val: 3178, ops: '314,656 ops/s' },
      { name: 'msgpack', val: 4147, ops: '241,126 ops/s' },
      { name: 'google.protobuf (upb)', val: 4402, ops: '227,183 ops/s' },
      { name: 'json (stdlib)', val: 6083, ops: '164,393 ops/s' },
      { name: 'Avro (Raw Binary)', val: 8983, ops: '111,318 ops/s' },
      { name: "Cap'n Proto", val: 14380, ops: '69,540 ops/s' },
      { name: 'FlatBuffers', val: 45769, ops: '21,849 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 7000,
    methodology: 'OpaquePeerUpdate header-hop lookup vs native C and Rust extension decode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 468,
        ops: '2,136,499 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google.protobuf (upb)', val: 987, ops: '1,013,684 ops/s' },
      { name: 'msgspec', val: 1179, ops: '848,177 ops/s' },
      { name: "Cap'n Proto", val: 1636, ops: '611,135 ops/s' },
      { name: 'protobuf-py', val: 2204, ops: '453,818 ops/s' },
      { name: 'FlatBuffers', val: 2724, ops: '367,051 ops/s' },
      { name: 'msgpack', val: 2735, ops: '365,664 ops/s' },
      { name: 'json (stdlib)', val: 4832, ops: '206,949 ops/s' },
      { name: 'Avro (Raw Binary)', val: 6538, ops: '152,960 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 120000,
    methodology:
      'Checks a nested city string and splices an updated sequence number vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 755,
        ops: '1,325,141 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google.protobuf (upb)', val: 1582, ops: '631,943 ops/s' },
      { name: 'msgspec', val: 1911, ops: '523,197 ops/s' },
      { name: "Cap'n Proto", val: 2844, ops: '351,592 ops/s' },
      { name: 'protobuf-py', val: 3318, ops: '301,364 ops/s' },
      { name: 'msgpack', val: 4572, ops: '218,723 ops/s' },
      { name: 'json (stdlib)', val: 9975, ops: '100,247 ops/s' },
      { name: 'Avro (Raw Binary)', val: 21484, ops: '46,547 ops/s' },
      { name: 'FlatBuffers', val: 114381, ops: '8,743 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 80000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested strings trigger 4-byte container length pre-sizing.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 1818,
        ops: '550,164 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (@dataclass)',
        val: 1879,
        ops: '532,306 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'msgspec', val: 1936, ops: '516,483 ops/s', sizeBytes: 39516 },
      { name: 'google.protobuf (upb)', val: 2401, ops: '416,495 ops/s', sizeBytes: 39227 },
      { name: 'msgpack', val: 3262, ops: '306,582 ops/s', sizeBytes: 39516 },
      { name: 'protobuf-py', val: 3449, ops: '289,935 ops/s', sizeBytes: 39227 },
      { name: "Cap'n Proto", val: 11623, ops: '86,038 ops/s', sizeBytes: 39472 },
      { name: 'Avro (Raw Binary)', val: 18262, ops: '54,758 ops/s', sizeBytes: 39191 },
      { name: 'json (stdlib)', val: 66490, ops: '15,040 ops/s', sizeBytes: 39752 },
      { name: 'FlatBuffers', val: 74358, ops: '13,448 ops/s', sizeBytes: 39488 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 430000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 3052,
        ops: '327,668 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google.protobuf (upb)', val: 4850, ops: '206,181 ops/s' },
      { name: "Cap'n Proto", val: 6871, ops: '145,532 ops/s' },
      { name: 'msgspec', val: 7182, ops: '139,232 ops/s' },
      { name: 'protobuf-py', val: 13662, ops: '73,194 ops/s' },
      { name: 'msgpack', val: 19082, ops: '52,405 ops/s' },
      { name: 'json (stdlib)', val: 65252, ops: '15,325 ops/s' },
      { name: 'Avro (Raw Binary)', val: 80933, ops: '12,356 ops/s' },
      { name: 'FlatBuffers', val: 409168, ops: '2,444 ops/s' },
    ],
  },
];

// C++20 results from omnibuf-cpp/testdata/benchmarks.json (Apple Clang 21.0.0 -O3, libprotobuf 36.2)
export const cppBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 600,
    methodology:
      "Serializes PeerUpdate into a reused byte buffer across generated OmniBuf, reflected C++ structs, Cap'n Proto, official libprotobuf, FlatBuffers, Avro, JSON, and msgpack-cxx.",
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 64,
        ops: '15,517,383 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (C++ Struct)',
        val: 141,
        ops: '7,069,591 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: "Cap'n Proto", val: 139, ops: '7,208,640 ops/s', sizeBytes: 560 },
      { name: 'Protobuf (libprotobuf)', val: 218, ops: '4,581,343 ops/s', sizeBytes: 341 },
      { name: 'FlatBuffers', val: 311, ops: '3,211,988 ops/s', sizeBytes: 600 },
      { name: 'Avro (Raw Binary)', val: 334, ops: '2,993,156 ops/s', sizeBytes: 309 },
      { name: 'JSON', val: 420, ops: '2,380,752 ops/s', sizeBytes: 803 },
      { name: 'MessagePack (msgpack-cxx)', val: 444, ops: '2,250,333 ops/s', sizeBytes: 626 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Decodes PeerUpdate into a reused struct (zero-copy PeerUpdateBorrowed for generated code) and touches all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 86,
        ops: '11,640,896 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'FlatBuffers', val: 92, ops: '10,918,784 ops/s' },
      { name: "Cap'n Proto", val: 141, ops: '7,074,165 ops/s' },
      { name: 'OmniBuf (C++ Struct)', val: 165, ops: '6,073,639 ops/s', highlight: true },
      { name: 'Protobuf (libprotobuf)', val: 343, ops: '2,912,293 ops/s' },
      { name: 'Avro (Raw Binary)', val: 626, ops: '1,596,601 ops/s' },
      { name: 'JSON', val: 965, ops: '1,036,589 ops/s' },
      { name: 'MessagePack (msgpack-cxx)', val: 993, ops: '1,006,801 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      "Returns std::string_view into the packet via FlatBuffers vtables, OpaquePeerUpdate, or Cap'n Proto pointers vs scanning or full message decode.",
    rows: [
      { name: 'FlatBuffers', val: 5, ops: '213,390,942 ops/s' },
      {
        name: 'OmniBuf (Generated)',
        val: 42,
        ops: '23,856,307 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 43, ops: '23,141,929 ops/s' },
      { name: 'Avro (Raw Binary)', val: 150, ops: '6,669,412 ops/s' },
      { name: 'MessagePack (msgpack-cxx)', val: 211, ops: '4,732,206 ops/s' },
      { name: 'Protobuf (libprotobuf)', val: 346, ops: '2,891,428 ops/s' },
      { name: 'JSON', val: 954, ops: '1,047,692 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 177,
        ops: '5,638,138 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 306, ops: '3,264,617 ops/s' },
      { name: 'FlatBuffers', val: 325, ops: '3,073,063 ops/s' },
      { name: 'Protobuf (libprotobuf)', val: 568, ops: '1,759,100 ops/s' },
      { name: 'Avro (Raw Binary)', val: 958, ops: '1,043,339 ops/s' },
      { name: 'JSON', val: 1386, ops: '721,332 ops/s' },
      { name: 'MessagePack (msgpack-cxx)', val: 1435, ops: '696,957 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 50000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion vs Protobuf two-pass sizing.',
    rows: [
      { name: 'FlatBuffers', val: 888, ops: '1,126,064 ops/s', sizeBytes: 39480 },
      { name: 'Avro (Raw Binary)', val: 886, ops: '1,128,477 ops/s', sizeBytes: 39191 },
      { name: 'MessagePack (msgpack-cxx)', val: 976, ops: '1,024,938 ops/s', sizeBytes: 39508 },
      {
        name: 'OmniBuf (C++ Struct)',
        val: 1176,
        ops: '850,624 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      {
        name: 'OmniBuf (Generated)',
        val: 1095,
        ops: '912,992 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 1825, ops: '547,956 ops/s', sizeBytes: 39448 },
      { name: 'Protobuf (libprotobuf)', val: 2398, ops: '416,956 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 39957, ops: '25,027 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via single-pass Opaque sub-message splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 674,
        ops: '1,484,572 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 1617, ops: '618,272 ops/s', sizeBytes: 22616 },
      { name: 'FlatBuffers', val: 1763, ops: '567,294 ops/s', sizeBytes: 22688 },
      { name: 'Protobuf (libprotobuf)', val: 3687, ops: '271,214 ops/s', sizeBytes: 21923 },
      { name: 'Avro (Raw Binary)', val: 4451, ops: '224,667 ops/s', sizeBytes: 21735 },
      { name: 'MessagePack (msgpack-cxx)', val: 6533, ops: '153,074 ops/s', sizeBytes: 23237 },
      { name: 'JSON', val: 27456, ops: '36,422 ops/s', sizeBytes: 23914 },
    ],
  },
];

// Java results from omnibuf-java/testdata/benchmarks.json (OpenJDK 25.0.5, protobuf-java 4.37.1)
export const javaBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      "Serializes PeerUpdate into a fresh byte[] across generated OmniBuf, protobuf-java 4.37.1 (with cached memoizedSize), Cap'n Proto, Avro, FlatBuffers, and Jackson.",
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 189,
        ops: '5,296,234 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 190, ops: '5,263,119 ops/s', sizeBytes: 341 },
      { name: "Cap'n Proto", val: 342, ops: '2,920,209 ops/s', sizeBytes: 560 },
      { name: 'Avro (Raw Binary)', val: 441, ops: '2,265,012 ops/s', sizeBytes: 313 },
      {
        name: 'OmniBuf (@OmniBufField)',
        val: 472,
        ops: '2,120,589 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'FlatBuffers', val: 780, ops: '1,282,710 ops/s', sizeBytes: 600 },
      {
        name: 'OmniBuf (Protobuf)',
        val: 1012,
        ops: '987,752 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'JSON (Jackson)', val: 1465, ops: '682,396 ops/s', sizeBytes: 803 },
      { name: 'MessagePack (Jackson)', val: 1736, ops: '576,060 ops/s', sizeBytes: 626 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2700,
    methodology:
      'Decodes byte[] into a fresh PeerUpdate object and reads all 11 fields (with full byte-for-byte checksum parity verified before timing).',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 256,
        ops: '3,902,486 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'FlatBuffers', val: 513, ops: '1,949,493 ops/s' },
      { name: 'OmniBuf (@OmniBufField)', val: 627, ops: '1,593,941 ops/s', highlight: true },
      { name: 'Protobuf (protobuf-java)', val: 775, ops: '1,290,283 ops/s' },
      { name: 'Avro (Raw Binary)', val: 776, ops: '1,288,218 ops/s' },
      { name: "Cap'n Proto", val: 841, ops: '1,189,704 ops/s' },
      { name: 'OmniBuf (Protobuf)', val: 1863, ops: '536,898 ops/s', highlight: true },
      { name: 'JSON (Jackson)', val: 2022, ops: '494,494 ops/s' },
      { name: 'MessagePack (Jackson)', val: 2421, ops: '413,027 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2700,
    methodology:
      "Reads a nested city string via FlatBuffers vtables, Cap'n Proto pointers, Avro skipping, or OpaquePeerUpdate vs full decode.",
    rows: [
      { name: 'FlatBuffers', val: 16, ops: '61,132,452 ops/s' },
      { name: "Cap'n Proto", val: 56, ops: '17,787,852 ops/s' },
      { name: 'Avro (Raw Binary)', val: 61, ops: '16,402,736 ops/s' },
      {
        name: 'OmniBuf (Generated)',
        val: 79,
        ops: '12,585,990 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 770, ops: '1,299,428 ops/s' },
      { name: 'JSON (Jackson)', val: 2018, ops: '495,601 ops/s' },
      { name: 'MessagePack (Jackson)', val: 2470, ops: '404,831 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4800,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 237,
        ops: '4,217,082 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 809, ops: '1,235,494 ops/s' },
      { name: 'Protobuf (protobuf-java)', val: 1036, ops: '965,222 ops/s' },
      { name: 'Avro (Raw Binary)', val: 1087, ops: '919,843 ops/s' },
      { name: 'FlatBuffers', val: 1103, ops: '906,899 ops/s' },
      { name: 'JSON (Jackson)', val: 3382, ops: '295,665 ops/s' },
      { name: 'MessagePack (Jackson)', val: 4313, ops: '231,881 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 98000,
    methodology:
      "Serializes a 39 KiB packet with >16 KiB nested strings using direct exact-sized encoding against protobuf-java, Cap'n Proto, Avro, FlatBuffers, and Jackson.",
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 3385,
        ops: '295,418 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 3929, ops: '254,530 ops/s', sizeBytes: 39227 },
      {
        name: 'OmniBuf (@OmniBufField)',
        val: 4049,
        ops: '246,972 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: "Cap'n Proto", val: 4711, ops: '212,267 ops/s', sizeBytes: 39448 },
      {
        name: 'OmniBuf (Protobuf)',
        val: 5067,
        ops: '197,352 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'Avro (Raw Binary)', val: 5400, ops: '185,199 ops/s', sizeBytes: 39196 },
      { name: 'JSON (Jackson)', val: 49297, ops: '20,285 ops/s', sizeBytes: 39681 },
      { name: 'FlatBuffers', val: 59489, ops: '16,810 ops/s', sizeBytes: 39488 },
      { name: 'MessagePack (Jackson)', val: 91431, ops: '10,937 ops/s', sizeBytes: 39508 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 70000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 2372,
        ops: '421,602 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: "Cap'n Proto", val: 5595, ops: '178,746 ops/s' },
      { name: 'Avro (Raw Binary)', val: 6253, ops: '159,926 ops/s' },
      { name: 'Protobuf (protobuf-java)', val: 18995, ops: '52,645 ops/s' },
      { name: 'FlatBuffers', val: 35504, ops: '28,166 ops/s' },
      { name: 'JSON (Jackson)', val: 38396, ops: '26,045 ops/s' },
      { name: 'MessagePack (Jackson)', val: 66109, ops: '15,127 ops/s' },
    ],
  },
];

// Kotlin results from omnibuf-kt/testdata/benchmarks.json (Kotlin 2.2.10 / OpenJDK 21.0.13)
export const ktBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Serializes PeerUpdate into a fresh ByteArray across generated OmniBuf, protobuf-kotlin (cached memoizedSize), kotlinx.serialization.protobuf, and kotlinx.serialization.json.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 206,
        ops: '4,849,291 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-kotlin)', val: 243, ops: '4,117,646 ops/s', sizeBytes: 341 },
      {
        name: 'kotlinx.serialization.protobuf',
        val: 1162,
        ops: '860,384 ops/s',
        sizeBytes: 355,
      },
      {
        name: 'OmniBuf (Protobuf)',
        val: 1271,
        ops: '787,067 ops/s',
        sizeBytes: 365,
        highlight: true,
      },
      { name: 'kotlinx.serialization.json', val: 1864, ops: '536,482 ops/s', sizeBytes: 803 },
      {
        name: 'OmniBuf (kotlinx.serialization)',
        val: 1921,
        ops: '520,452 ops/s',
        sizeBytes: 365,
        highlight: true,
      },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 5000,
    methodology:
      'Decodes a PeerUpdate packet into a fresh Kotlin object and reads every field back out across generated OmniBuf, protobuf-kotlin, kotlinx.serialization.protobuf, and JSON.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 610,
        ops: '1,639,181 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-kotlin)', val: 854, ops: '1,170,560 ops/s' },
      { name: 'OmniBuf (Protobuf)', val: 2079, ops: '480,891 ops/s', highlight: true },
      { name: 'kotlinx.serialization.protobuf', val: 2398, ops: '417,067 ops/s' },
      {
        name: 'OmniBuf (kotlinx.serialization)',
        val: 3116,
        ops: '320,970 ops/s',
        highlight: true,
      },
      { name: 'kotlinx.serialization.json', val: 4265, ops: '234,465 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 5000,
    methodology:
      'Reads location.city straight out of raw wire bytes via OpaquePeerUpdate vs full message deserialization.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 111,
        ops: '8,985,388 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-kotlin)', val: 805, ops: '1,242,741 ops/s' },
      { name: 'kotlinx.serialization.protobuf', val: 2393, ops: '417,934 ops/s' },
      { name: 'kotlinx.serialization.json', val: 4002, ops: '249,884 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 8000,
    methodology:
      'Inspects location.city and splices a new 64-bit sequence number via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 272,
        ops: '3,677,614 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-kotlin)', val: 1157, ops: '863,956 ops/s' },
      { name: 'kotlinx.serialization.protobuf', val: 3400, ops: '294,091 ops/s' },
      { name: 'kotlinx.serialization.json', val: 5840, ops: '171,230 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Serializes a 39 KiB packet containing nested >16 KiB strings with 2-to-4-byte length slot backpatching.',
    rows: [
      { name: 'Protobuf (protobuf-kotlin)', val: 3897, ops: '256,620 ops/s', sizeBytes: 39227 },
      {
        name: 'OmniBuf (Generated)',
        val: 5282,
        ops: '189,328 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Protobuf)',
        val: 10935,
        ops: '91,450 ops/s',
        sizeBytes: 39255,
        highlight: true,
      },
      {
        name: 'OmniBuf (kotlinx.serialization)',
        val: 11240,
        ops: '88,965 ops/s',
        sizeBytes: 39255,
        highlight: true,
      },
      {
        name: 'kotlinx.serialization.protobuf',
        val: 12234,
        ops: '81,742 ops/s',
        sizeBytes: 39241,
      },
      { name: 'kotlinx.serialization.json', val: 15271, ops: '65,485 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 4773,
        ops: '209,515 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-kotlin)', val: 19831, ops: '50,427 ops/s' },
      { name: 'kotlinx.serialization.protobuf', val: 21993, ops: '45,468 ops/s' },
      { name: 'kotlinx.serialization.json', val: 31529, ops: '31,717 ops/s' },
    ],
  },
];

// C# results from omnibuf-cs/testdata/benchmarks.json (.NET 8.0.29)
export const csBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2700,
    methodology: 'Serializes PeerUpdate into a fresh byte[] on .NET 8 RyuJIT.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 163,
        ops: '6,137,378 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf ([OmniBufField])',
        val: 271,
        ops: '3,694,192 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'MessagePack-CSharp', val: 291, ops: '3,438,629 ops/s', sizeBytes: 626 },
      { name: 'Google.Protobuf', val: 497, ops: '2,011,826 ops/s', sizeBytes: 341 },
      { name: 'System.Text.Json', val: 878, ops: '1,139,141 ops/s', sizeBytes: 803 },
      { name: 'FlatBuffers', val: 888, ops: '1,125,510 ops/s', sizeBytes: 600 },
      { name: 'Avro (Raw Binary)', val: 1223, ops: '817,949 ops/s', sizeBytes: 309 },
      { name: "Cap'n Proto", val: 2431, ops: '411,346 ops/s', sizeBytes: 560 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2800,
    methodology:
      'Decodes ReadOnlySpan<byte> into a fresh PeerUpdate instance and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 298,
        ops: '3,354,331 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf ([OmniBufField])', val: 506, ops: '1,974,611 ops/s', highlight: true },
      { name: 'Google.Protobuf', val: 701, ops: '1,425,899 ops/s' },
      { name: 'FlatBuffers', val: 744, ops: '1,343,559 ops/s' },
      { name: 'MessagePack-CSharp', val: 856, ops: '1,168,793 ops/s' },
      { name: 'Avro (Raw Binary)', val: 1435, ops: '697,084 ops/s' },
      { name: "Cap'n Proto", val: 1705, ops: '586,438 ops/s' },
      { name: 'System.Text.Json', val: 2518, ops: '397,155 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2700,
    methodology:
      "Reads a nested city string via Cap'n Proto pointers, FlatBuffers vtables, or OpaquePeerUpdate vs Avro skipping and full message decode.",
    rows: [
      { name: "Cap'n Proto", val: 17, ops: '57,219,204 ops/s' },
      { name: 'FlatBuffers', val: 25, ops: '39,720,447 ops/s' },
      {
        name: 'OmniBuf (Generated)',
        val: 106,
        ops: '9,422,099 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Avro (Raw Binary)', val: 175, ops: '5,704,324 ops/s' },
      { name: 'Google.Protobuf', val: 645, ops: '1,551,322 ops/s' },
      { name: 'MessagePack-CSharp', val: 780, ops: '1,282,795 ops/s' },
      { name: 'System.Text.Json', val: 2443, ops: '409,340 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4500,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 284,
        ops: '3,515,331 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 1090, ops: '917,850 ops/s' },
      { name: 'Google.Protobuf', val: 1169, ops: '855,095 ops/s' },
      { name: 'FlatBuffers', val: 1588, ops: '629,875 ops/s' },
      { name: 'Avro (Raw Binary)', val: 2644, ops: '378,205 ops/s' },
      { name: 'System.Text.Json', val: 3361, ops: '297,496 ops/s' },
      { name: "Cap'n Proto", val: 4091, ops: '244,442 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 22000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 3475,
        ops: '287,787 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 3522, ops: '283,922 ops/s', sizeBytes: 39508 },
      {
        name: 'OmniBuf ([OmniBufField])',
        val: 4306,
        ops: '232,228 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'FlatBuffers', val: 5087, ops: '196,595 ops/s', sizeBytes: 39488 },
      { name: 'System.Text.Json', val: 6755, ops: '148,032 ops/s', sizeBytes: 39681 },
      { name: 'Avro (Raw Binary)', val: 7374, ops: '135,606 ops/s', sizeBytes: 39191 },
      { name: "Cap'n Proto", val: 9698, ops: '103,110 ops/s', sizeBytes: 39448 },
      { name: 'Google.Protobuf', val: 19921, ops: '50,198 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 3529,
        ops: '283,328 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 5819, ops: '171,836 ops/s' },
      { name: 'FlatBuffers', val: 8316, ops: '120,250 ops/s' },
      { name: 'Avro (Raw Binary)', val: 12989, ops: '76,989 ops/s' },
      { name: 'Google.Protobuf', val: 14625, ops: '68,377 ops/s' },
      { name: 'System.Text.Json', val: 15581, ops: '64,182 ops/s' },
      { name: "Cap'n Proto", val: 18094, ops: '55,266 ops/s' },
    ],
  },
];

// Swift results from omnibuf-swift/testdata/benchmarks.json (Swift 6.3.2, Apple M1 Pro)
export const swiftBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 17000,
    methodology: 'Serializes PeerUpdate into a fresh byte buffer in Swift 6 release mode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 273, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1054, sizeBytes: 341 },
      { name: 'OmniBuf (Struct Schema)', val: 2053, sizeBytes: 365, highlight: true },
      { name: 'JSON (Foundation)', val: 14104, sizeBytes: 791 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 18000,
    methodology: 'Decodes raw bytes into a fresh PeerUpdate value and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 736, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1731 },
      { name: 'OmniBuf (Struct Schema)', val: 4572, highlight: true },
      { name: 'JSON (Foundation)', val: 15986 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 18000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 114, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1780 },
      { name: 'JSON (Foundation)', val: 16094 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 35000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 399, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 2918 },
      { name: 'JSON (Foundation)', val: 30922 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 1707, sizeBytes: 39255, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 2560, sizeBytes: 39227 },
      { name: 'OmniBuf (Struct Schema)', val: 5240, sizeBytes: 39255, highlight: true },
      { name: 'JSON (Foundation)', val: 89033, sizeBytes: 39669 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 160000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 1166, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 13709 },
      { name: 'JSON (Foundation)', val: 144223 },
    ],
  },
];

// Dart results from omnibuf-dart/testdata/benchmarks.json (Dart 3.14.1 AOT, Apple M1 Pro)
export const dartBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 10000,
    methodology: 'Serializes PeerUpdate into a fresh Uint8List in Dart 3 AOT native binary.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 635, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'OmniBuf (Schema)', val: 1208, sizeBytes: 365, highlight: true },
      { name: 'package:protobuf', val: 2477, sizeBytes: 343 },
      { name: 'dart:convert (JSON)', val: 7424, sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 5000,
    methodology: 'Decodes Uint8List into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 810, highlight: true, baseline: true },
      { name: 'OmniBuf (Schema)', val: 2011, highlight: true },
      { name: 'package:protobuf', val: 2259 },
      { name: 'dart:convert (JSON)', val: 4228 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 5000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (Opaque)', val: 330, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 2238 },
      { name: 'dart:convert (JSON)', val: 4186 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 15000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 1166, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 4716 },
      { name: 'dart:convert (JSON)', val: 11563 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 200000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 38198,
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'package:protobuf', val: 91559, sizeBytes: 39229 },
      { name: 'dart:convert (JSON)', val: 144584, sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 150000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 31236, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 67519 },
      { name: 'dart:convert (JSON)', val: 120030 },
    ],
  },
];

// PHP results from omnibuf-php/testdata/benchmarks.json (PHP 8.6.0, rustc 1.101.0, Apple M1 Pro)
export const phpBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 150000,
    methodology:
      'Serializes PeerUpdate into a PHP binary string on PHP 8.6 via the public PHP APIs (marshalOmnibuf / OmniBuf::marshal) with the optional 100% Rust ext-omnibuf extension, PECL google/protobuf (C ext), pure-PHP OmniBuf, pure-PHP google/protobuf, and stdlib JSON.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 123,
        ops: '8,149,773 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf Attributes (ext-omnibuf)',
        val: 384,
        ops: '2,603,605 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'google/protobuf (C ext)', val: 399, ops: '2,505,689 ops/s', sizeBytes: 341 },
      { name: 'JSON (stdlib)', val: 1457, ops: '686,435 ops/s', sizeBytes: 803 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 4788, sizeBytes: 365, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 12159, sizeBytes: 366, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 89912, ops: '11,122 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 80000,
    methodology: 'Decodes a binary string into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 1957,
        ops: '510,987 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf Attributes (ext-omnibuf)',
        val: 1981,
        ops: '504,817 ops/s',
        highlight: true,
      },
      { name: 'google/protobuf (C ext)', val: 3688, ops: '271,146 ops/s' },
      { name: 'JSON (stdlib)', val: 4308, ops: '232,149 ops/s' },
      { name: 'OmniBuf (Pure PHP Generated)', val: 16943, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 27081, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 53372, ops: '18,736 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 60000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 439,
        ops: '2,276,453 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google/protobuf (C ext)', val: 851, ops: '1,175,773 ops/s' },
      { name: 'JSON (stdlib)', val: 3740, ops: '267,402 ops/s' },
      { name: 'OmniBuf (Pure PHP Generated)', val: 6041, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 48336, ops: '20,689 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 200000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 955,
        ops: '1,047,020 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google/protobuf (C ext)', val: 1392, ops: '718,476 ops/s' },
      { name: 'JSON (stdlib)', val: 5196, ops: '192,462 ops/s' },
      { name: 'OmniBuf (Pure PHP Generated)', val: 15276, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 140341, ops: '7,126 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 1500000,
    methodology:
      'Serializes a 39 KiB packet with >16 KiB nested sub-messages across ext-omnibuf, PECL google/protobuf (C ext), pure PHP, and JSON.',
    rows: [
      { name: 'google/protobuf (C ext)', val: 2281, ops: '438,433 ops/s', sizeBytes: 39227 },
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 2705,
        ops: '369,644 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf Attributes (ext-omnibuf)',
        val: 2809,
        ops: '355,948 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'OmniBuf (Pure PHP Generated)', val: 8489, sizeBytes: 39255, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 19824, sizeBytes: 39256, highlight: true },
      { name: 'JSON (stdlib)', val: 23716, ops: '42,165 ops/s', sizeBytes: 39681 },
      { name: 'google/protobuf (pure PHP)', val: 1169031, ops: '855 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 1500000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 4053,
        ops: '246,758 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google/protobuf (C ext)', val: 5749, ops: '173,942 ops/s' },
      { name: 'OmniBuf (Pure PHP Generated)', val: 15439, highlight: true },
      { name: 'JSON (stdlib)', val: 31186, ops: '32,066 ops/s' },
      { name: 'google/protobuf (pure PHP)', val: 1157721, ops: '864 ops/s' },
    ],
  },
];

// Elixir results from omnibuf-elixir/testdata/benchmarks.json (Elixir 1.18.6 / OTP 27, rustc 1.101.0, Apple M1 Pro)
export const elixirBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 8000,
    methodology:
      'Serializes PeerUpdate to a flat binary on BEAM OTP 27 across optional Rustler NIF (omnibuf-rs), pure-Elixir iodata, OTP 27 :json (stdlib), Jason JSON, and elixir-protobuf.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 964, sizeBytes: 358, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 2826, sizeBytes: 358, highlight: true },
      { name: 'OTP :json (stdlib)', val: 3622, sizeBytes: 803 },
      { name: 'Jason (JSON)', val: 4963, sizeBytes: 803 },
      { name: 'elixir-protobuf', val: 5850, sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 8000,
    methodology: 'Decodes a binary into a fresh PeerUpdate struct and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 1527, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 4171, highlight: true },
      { name: 'elixir-protobuf', val: 4286 },
      { name: 'OTP :json (stdlib)', val: 4536 },
      { name: 'Jason (JSON)', val: 5733 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 8000,
    methodology: 'Reads a nested city string via PeerUpdate.Opaque vs full message decode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 408, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 1461, highlight: true },
      { name: 'elixir-protobuf', val: 4309 },
      { name: 'OTP :json (stdlib)', val: 4585 },
      { name: 'Jason (JSON)', val: 5806 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 15000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via zero-copy BEAM sub-binaries vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 1173, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 3581, highlight: true },
      { name: 'OTP :json (stdlib)', val: 8397 },
      { name: 'elixir-protobuf', val: 10207 },
      { name: 'Jason (JSON)', val: 10851 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 150000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 4217, sizeBytes: 39250, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 102178, sizeBytes: 39250, highlight: true },
      { name: 'OTP :json (stdlib)', val: 31602, sizeBytes: 39681 },
      { name: 'Jason (JSON)', val: 81507, sizeBytes: 39681 },
      { name: 'elixir-protobuf', val: 105681, sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 150000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 5702, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 58809, highlight: true },
      { name: 'OTP :json (stdlib)', val: 53821 },
      { name: 'Jason (JSON)', val: 86190 },
      { name: 'elixir-protobuf', val: 102615 },
    ],
  },
];

// C99 Nano results from omnibuf-nano/testdata/benchmarks.json (Apple Clang -O3, Apple M1 Pro)
export const nanoBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Serializes a static 976-byte PeerUpdate C99 struct into a fixed stack buffer (zero malloc) using descriptor tables in RODATA, comparing omnibuf-nano against nanopb 0.4.9.1.',
    rows: [
      {
        name: 'OmniBuf Nano (C99)',
        val: 295,
        ops: '3,394,412 ops/s',
        sizeBytes: 358,
        highlight: true,
        baseline: true,
      },
      { name: 'nanopb (C99)', val: 1781, ops: '561,344 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Zero-initializes and decodes a full 11-field PeerUpdate packet into a static 976-byte C99 struct using streaming input callbacks.',
    rows: [
      {
        name: 'OmniBuf Nano (C99)',
        val: 283,
        ops: '3,532,218 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'nanopb (C99)', val: 1725, ops: '579,656 ops/s' },
    ],
  },
];

// Ruby results from omnibuf-rb/testdata/benchmarks.json (Ruby 3.4.13, Apple M1 Pro)
export const rbBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Serializes PeerUpdate into a binary Ruby string across the prebuilt Rust native extension, google-protobuf (C ext), and stdlib JSON.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 233,
        ops: '4,299,233 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 548, ops: '1,825,964 ops/s', sizeBytes: 341 },
      { name: 'JSON (stdlib)', val: 1218, ops: '820,965 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 15000,
    methodology: 'Decodes raw bytes into a fresh Ruby PeerUpdate instance and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 2600,
        ops: '384,569 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'JSON (stdlib)', val: 4127, ops: '242,322 ops/s' },
      { name: 'google-protobuf (C ext)', val: 11068, ops: '90,349 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 4000,
    methodology: 'Reads a nested city string via OmniBuf::Opaque header hopping vs full decode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 441,
        ops: '2,267,703 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 2309, ops: '433,138 ops/s' },
      { name: 'JSON (stdlib)', val: 2990, ops: '334,395 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 6000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OmniBuf::Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 732,
        ops: '1,366,166 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 3164, ops: '316,034 ops/s' },
      { name: 'JSON (stdlib)', val: 4521, ops: '221,210 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 8000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 1820,
        ops: '549,368 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 3067, ops: '326,017 ops/s', sizeBytes: 39227 },
      { name: 'JSON (stdlib)', val: 6720, ops: '148,816 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 3142,
        ops: '318,297 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 8450, ops: '118,346 ops/s' },
      { name: 'JSON (stdlib)', val: 15465, ops: '64,661 ops/s' },
    ],
  },
];

// Zig results from omnibuf-zig/testdata/benchmarks.json (Zig 0.17.1 ReleaseFast, zig-protobuf v7.0.0, Apple M1 Pro)
export const zigBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1100,
    methodology:
      'Serializes PeerUpdate in Zig ReleaseFast using comptime struct codecs and @Vector SIMD into a reused buffer against zig-protobuf v7.0.0 and std.json.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 59,
        ops: '16,903,626 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 252, ops: '3,975,568 ops/s', sizeBytes: 341 },
      { name: 'JSON (std.json)', val: 984, ops: '1,016,207 ops/s', sizeBytes: 824 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Decodes raw wire bytes into a Zig PeerUpdate struct using a symmetrical request-scoped arena across OmniBuf, zig-protobuf, and std.json, reading all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 66,
        ops: '15,052,528 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 388, ops: '2,580,096 ops/s' },
      { name: 'JSON (std.json)', val: 2401, ops: '416,531 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Borrows a nested city slice via zero-copy Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 43,
        ops: '23,071,942 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 391, ops: '2,555,276 ops/s' },
      { name: 'JSON (std.json)', val: 2377, ops: '420,759 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4200,
    methodology:
      'Checks a nested city string and splices an updated sequence counter in place via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 81,
        ops: '12,375,879 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 739, ops: '1,352,813 ops/s' },
      { name: 'JSON (std.json)', val: 3812, ops: '262,335 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 32000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B length header expansion.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 1129,
        ops: '885,547 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 2634, ops: '379,709 ops/s', sizeBytes: 39227 },
      { name: 'JSON (std.json)', val: 28826, ops: '34,690 ops/s', sizeBytes: 39702 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 625,
        ops: '1,600,018 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 3353, ops: '298,199 ops/s', sizeBytes: 21923 },
      { name: 'JSON (std.json)', val: 27343, ops: '36,572 ops/s', sizeBytes: 23935 },
    ],
  },
];

// Blood results from omnibuf-blood/testdata/benchmarks.json (Blood 0.0.28 --opt 3, pkg/proto, std.json, Apple M1 Pro)
export const bloodBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 800,
    methodology:
      'Serializes PeerUpdate in pure safe Blood (caps: [], zero std.Unsafe) into a reused Encoder buffer against Blood official pkg/proto and std.json (@derive(std.Json)).',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 51,
        ops: '19,531,250 ops/s',
        sizeBytes: 358,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 113, ops: '8,880,994 ops/s', sizeBytes: 341 },
      { name: 'JSON (std.json)', val: 585, ops: '1,708,233 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Decodes raw wire bytes into a Blood PeerUpdate struct and reads every field across OmniBuf, pkg/proto, and std.json.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 77,
        ops: '12,919,896 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 382, ops: '2,621,231 ops/s' },
      { name: 'JSON (std.json)', val: 1042, ops: '960,061 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Reads nested location.city directly out of raw bytes via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 58,
        ops: '17,361,111 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 386, ops: '2,592,688 ops/s' },
      { name: 'JSON (std.json)', val: 1047, ops: '955,018 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Checks nested location.city and splices an incremented 64-bit sequence counter via Opaque.splice_u64 vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 52,
        ops: '19,417,475 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 492, ops: '2,032,520 ops/s' },
      { name: 'JSON (std.json)', val: 1660, ops: '602,554 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 6000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages exercise 4-byte Prefix-Varint container lengths.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 744,
        ops: '1,343,363 ops/s',
        sizeBytes: 39250,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 1162, ops: '860,807 ops/s', sizeBytes: 39227 },
      { name: 'JSON (std.json)', val: 4892, ops: '204,402 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 10000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via single-pass Opaque.splice_submsg_field vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 465,
        ops: '2,151,000 ops/s',
        sizeBytes: 21893,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 3125, ops: '319,969 ops/s', sizeBytes: 21923 },
      { name: 'JSON (std.json)', val: 8268, ops: '120,952 ops/s', sizeBytes: 23914 },
    ],
  },
];

// Unity results from omnibuf-unity/testdata/benchmarks.json (.NET 8.0.29, Apple M1 Pro)
export const unityBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Serializes PeerUpdate with the IL2CPP-safe Roslyn source generator into a fresh byte[] against MessagePack-CSharp, Google.Protobuf, and System.Text.Json.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 189,
        ops: '5,296,760 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 305, ops: '3,277,426 ops/s', sizeBytes: 626 },
      { name: 'Google.Protobuf', val: 631, ops: '1,584,556 ops/s', sizeBytes: 341 },
      { name: 'System.Text.Json', val: 1024, ops: '976,542 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Decodes ReadOnlySpan<byte> into a fresh PeerUpdate struct and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 355,
        ops: '2,814,719 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 903, ops: '1,106,999 ops/s' },
      { name: 'Google.Protobuf', val: 916, ops: '1,091,443 ops/s' },
      { name: 'System.Text.Json', val: 2570, ops: '389,107 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Reads a nested city string via generated OmniBufOpaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 80,
        ops: '12,543,622 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 302, ops: '3,312,480 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 820, ops: '1,218,826 ops/s' },
      { name: 'Google.Protobuf', val: 890, ops: '1,123,163 ops/s' },
      { name: 'System.Text.Json', val: 2454, ops: '407,467 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OmniBufOpaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 244,
        ops: '4,092,272 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 484, ops: '2,068,194 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 1093, ops: '915,005 ops/s' },
      { name: 'Google.Protobuf', val: 1480, ops: '675,599 ops/s' },
      { name: 'System.Text.Json', val: 3369, ops: '296,850 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 3447,
        ops: '290,131 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 3780, ops: '264,579 ops/s', sizeBytes: 39508 },
      { name: 'System.Text.Json', val: 7059, ops: '141,660 ops/s', sizeBytes: 39681 },
      { name: 'Google.Protobuf', val: 21096, ops: '47,402 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 20000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 2131,
        ops: '469,228 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 3584, ops: '279,011 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 6152, ops: '162,553 ops/s' },
      { name: 'System.Text.Json', val: 16488, ops: '60,650 ops/s' },
      { name: 'Google.Protobuf', val: 17209, ops: '58,108 ops/s' },
    ],
  },
];

// Godot 4 results from omnibuf-godot/testdata/benchmarks.json (Godot 4.7.2, godobuf 0.7.0, Apple M1 Pro)
export const godotBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 130000,
    methodology:
      'Serializes a Godot Dictionary PeerUpdate payload into a PackedByteArray across the C++20 SIMD GDExtension, Godot var_to_bytes, Godot JSON, pure GDScript OmniBuf, and godobuf 0.7.0.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 1415,
        ops: '706,589 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 5289, ops: '189,069 ops/s', sizeBytes: 1200 },
      { name: 'Godot JSON', val: 15430, ops: '64,808 ops/s', sizeBytes: 803 },
      {
        name: 'OmniBuf (GDScript)',
        val: 27028,
        ops: '36,998 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'Protobuf (godobuf)', val: 117928, ops: '8,480 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 225000,
    methodology:
      'Eagerly decodes a PackedByteArray into a full 11-field Godot Dictionary (with field-for-field checksum parity verified before timing).',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 3180,
        ops: '314,482 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 5642, ops: '177,256 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 15374, ops: '65,047 ops/s', highlight: true },
      { name: 'Godot JSON', val: 15966, ops: '62,632 ops/s' },
      { name: 'Protobuf (godobuf)', val: 207689, ops: '4,815 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 225000,
    methodology:
      'Reads a nested city string straight from a PackedByteArray via Opaque header hopping vs full Variant, JSON, or godobuf decode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 234,
        ops: '4,280,089 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 6063, ops: '164,946 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 12437, ops: '80,403 ops/s', highlight: true },
      { name: 'Godot JSON', val: 16193, ops: '61,756 ops/s' },
      { name: 'Protobuf (godobuf)', val: 204858, ops: '4,881 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 325000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter in place via OmniBufNative / OmniBufOpaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 414,
        ops: '2,416,626 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 11086, ops: '90,204 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 13041, ops: '76,684 ops/s', highlight: true },
      { name: 'Godot JSON', val: 34207, ops: '29,234 ops/s' },
      { name: 'Protobuf (godobuf)', val: 303405, ops: '3,296 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 300000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 7222,
        ops: '138,473 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 82393, ops: '12,137 ops/s', sizeBytes: 40076 },
      {
        name: 'OmniBuf (GDScript)',
        val: 116993,
        ops: '8,548 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'Godot JSON', val: 154499, ops: '6,473 ops/s', sizeBytes: 39681 },
      { name: 'Protobuf (godobuf)', val: 276695, ops: '3,614 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 1450000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 4417,
        ops: '226,422 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (GDScript)',
        val: 82200,
        ops: '12,165 ops/s',
        sizeBytes: 21935,
        highlight: true,
      },
      { name: 'Godot var_to_bytes', val: 85937, ops: '11,636 ops/s', sizeBytes: 25640 },
      { name: 'Godot JSON', val: 215349, ops: '4,644 ops/s', sizeBytes: 24064 },
      { name: 'Protobuf (godobuf)', val: 1372349, ops: '729 ops/s', sizeBytes: 21923 },
    ],
  },
];

// Luau results from omnibuf-luau/testdata/benchmarks.json (Luau 0.751 native codegen, protoc-gen-luau v2.1.0, Apple M1 Pro)
export const luauBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 15000,
    methodology:
      'Serializes PeerUpdate into a native Luau buffer under --!native codegen against protoc-gen-luau v2.1.0 and JSON.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1254,
        ops: '797,448 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      { name: 'JSON (Luau)', val: 6323, ops: '158,153 ops/s', sizeBytes: 803 },
      { name: 'Protobuf (protoc-gen-luau)', val: 11476, ops: '87,138 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 30000,
    methodology: 'Decodes a Luau buffer into a fresh PeerUpdate table and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1265,
        ops: '790,514 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 13325, ops: '75,047 ops/s' },
      { name: 'JSON (Luau)', val: 19366, ops: '51,637 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Reads a nested city string from a Luau buffer via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 450,
        ops: '2,222,222 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 13301, ops: '75,182 ops/s' },
      { name: 'JSON (Luau)', val: 19238, ops: '51,980 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 830,
        ops: '1,204,819 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 25730, ops: '38,865 ops/s' },
      { name: 'JSON (Luau)', val: 26160, ops: '38,226 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 400000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1833,
        ops: '545,554 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 78263, ops: '12,777 ops/s', sizeBytes: 39227 },
      { name: 'JSON (Luau)', val: 274335, ops: '3,645 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 300000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1896,
        ops: '527,426 ops/s',
        sizeBytes: 21927,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 135921, ops: '7,357 ops/s', sizeBytes: 21923 },
      { name: 'JSON (Luau)', val: 253074, ops: '3,951 ops/s', sizeBytes: 23914 },
    ],
  },
];

// GameMaker results from omnibuf-gamemaker/testdata/benchmarks.json (Apple Clang 21.0.0 C99, protobuf-c 1.5.2, Apple M1 Pro)
export const gamemakerBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Serializes PeerUpdate using the ISO C99 native GameMaker extension (libomnibuf_gm) against protobuf-c 1.5.2 and JSON.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 121,
        ops: '8,265,132 ops/s',
        sizeBytes: 358,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 447, ops: '2,235,361 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 2062, ops: '484,942 ops/s', sizeBytes: 821 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1000,
    methodology:
      'Decodes wire bytes into a zero-copy PeerUpdate view backed by a stack arena across OmniBuf, protobuf-c (with a stack ProtobufCAllocator), and JSON, reading all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 76,
        ops: '13,114,891 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 514, ops: '1,944,258 ops/s' },
      { name: 'JSON', val: 765, ops: '1,306,991 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1000,
    methodology:
      'Reads a nested city string straight from a buffer via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 52,
        ops: '19,389,155 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 506, ops: '1,976,559 ops/s' },
      { name: 'JSON', val: 767, ops: '1,303,002 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 75,
        ops: '13,407,043 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 952, ops: '1,050,456 ops/s' },
      { name: 'JSON', val: 3112, ops: '321,326 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 752,
        ops: '1,330,196 ops/s',
        sizeBytes: 39250,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 3141, ops: '318,329 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 82645, ops: '12,100 ops/s', sizeBytes: 39699 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 80000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 387,
        ops: '2,587,307 ops/s',
        sizeBytes: 21893,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 6030, ops: '165,849 ops/s', sizeBytes: 21923 },
      { name: 'JSON', val: 54178, ops: '18,458 ops/s', sizeBytes: 23932 },
    ],
  },
];

// Unreal Engine 5 results from omnibuf-unreal/testdata/benchmarks.json (Apple Clang 21.0.0 UE5 C++20, libprotobuf 36.2, Apple M1 Pro)
export const unrealBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 600,
    methodology:
      'Serializes a UE5 PeerUpdate struct (FString, TArray, TMap) into a fresh TArray<uint8> against official libprotobuf 36.2 and JSON.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 88,
        ops: '11,313,617 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 253, ops: '3,947,985 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 459, ops: '2,179,765 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Decodes wire bytes into a fresh UE5 PeerUpdate struct (with FString UTF-8 conversion) and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 426,
        ops: '2,346,956 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 844, ops: '1,184,689 ops/s' },
      { name: 'JSON', val: 1640, ops: '609,581 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Reads a nested city string via zero-copy Opaque header hopping vs full UE5 struct or libprotobuf decode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 43,
        ops: '23,370,933 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 426,
        ops: '2,344,724 ops/s',
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 837, ops: '1,194,039 ops/s' },
      { name: 'JSON', val: 1637, ops: '610,715 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque SaveGame helpers vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 215,
        ops: '4,647,248 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 519,
        ops: '1,928,640 ops/s',
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 1105, ops: '904,868 ops/s' },
      { name: 'JSON', val: 2150, ops: '465,180 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 50000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 2559,
        ops: '390,710 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 2543, ops: '393,275 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 40423, ops: '24,738 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 768,
        ops: '1,302,603 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 4788,
        ops: '208,858 ops/s',
        sizeBytes: 21935,
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 5876, ops: '170,170 ops/s', sizeBytes: 21923 },
      { name: 'JSON', val: 30819, ops: '32,447 ops/s', sizeBytes: 23914 },
    ],
  },
];

const goSpeedCategories = benchmarkCategories.filter((cat) => cat.unit !== 'B');
const goEncodeCat = benchmarkCategories.find((cat) => cat.title === 'Full Message Encode Speed');
const goDecodeCat = benchmarkCategories.find((cat) => cat.title === 'Full Message Decode Speed');
const esEncodeCat = esBenchmarkCategories.find((cat) => cat.title === 'Full Message Encode Speed');
const esDecodeCat = esBenchmarkCategories.find((cat) => cat.title === 'Full Message Decode Speed');
const rsEncodeCat = rsBenchmarkCategories[0];
const rsDecodeCat = rsBenchmarkCategories[1];
const pyEncodeCat = pyBenchmarkCategories[0];
const pyDecodeCat = pyBenchmarkCategories[1];
const cppEncodeCat = cppBenchmarkCategories[0];
const cppDecodeCat = cppBenchmarkCategories[1];
const javaEncodeCat = javaBenchmarkCategories[0];
const javaDecodeCat = javaBenchmarkCategories[1];
const ktEncodeCat = ktBenchmarkCategories[0];
const ktDecodeCat = ktBenchmarkCategories[1];
const csEncodeCat = csBenchmarkCategories[0];
const csDecodeCat = csBenchmarkCategories[1];
const swiftEncodeCat = swiftBenchmarkCategories[0];
const swiftDecodeCat = swiftBenchmarkCategories[1];
const dartEncodeCat = dartBenchmarkCategories[0];
const dartDecodeCat = dartBenchmarkCategories[1];
const phpEncodeCat = phpBenchmarkCategories[0];
const phpDecodeCat = phpBenchmarkCategories[1];
const elixirEncodeCat = elixirBenchmarkCategories[0];
const elixirDecodeCat = elixirBenchmarkCategories[1];
const nanoEncodeCat = nanoBenchmarkCategories[0];
const nanoDecodeCat = nanoBenchmarkCategories[1];
const rbEncodeCat = rbBenchmarkCategories[0];
const rbDecodeCat = rbBenchmarkCategories[1];
const zigEncodeCat = zigBenchmarkCategories[0];
const zigDecodeCat = zigBenchmarkCategories[1];
const bloodEncodeCat = bloodBenchmarkCategories[0];
const bloodDecodeCat = bloodBenchmarkCategories[1];
const unityEncodeCat = unityBenchmarkCategories[0];
const unityDecodeCat = unityBenchmarkCategories[1];
const godotEncodeCat = godotBenchmarkCategories[0];
const godotDecodeCat = godotBenchmarkCategories[1];
const luauEncodeCat = luauBenchmarkCategories[0];
const luauDecodeCat = luauBenchmarkCategories[1];
const gamemakerEncodeCat = gamemakerBenchmarkCategories[0];
const gamemakerDecodeCat = gamemakerBenchmarkCategories[1];
const unrealEncodeCat = unrealBenchmarkCategories[0];
const unrealDecodeCat = unrealBenchmarkCategories[1];

const primaryAndCompetitors = (rows: BenchmarkRow[]) =>
  rows.filter((r) => Boolean(r.baseline) || !r.highlight);

export const languageBenchmarks: Record<LanguageKey, LanguageBenchmarkSuite> = {
  go: {
    key: 'go',
    label: 'Go',
    shortLabel: 'Go',
    headingPrefix: 'Go',
    href: '/benchmarks?lang=go',
    ctaLabel: 'See full results',
    competitorsLabel: "Protobuf, vtprotobuf, FlatBuffers, Avro, Cap'n Proto, MsgPack, JSON",
    heroSummaryHtml:
      'In Go, OmniBuf encodes and decodes <strong>around 6x to 11x faster</strong> than official Protobuf and beats static-codegen <code>vtprotobuf</code> across every benchmark, including both zero-copy and safe allocating decode. Plain Go structs with struct tags run <strong>around 4x to 9x faster</strong> than standard JSON at roughly half the wire size. Explore the <a href="/go" class="doc-link">Go runtime</a>.',
    categories: goSpeedCategories,
    butterflyEncodeRows: (goEncodeCat?.rows ?? []).filter(
      (r) => (r.baseline || !r.highlight) && r.name !== 'JSON (encoding/json/v2)',
    ),
    butterflyDecodeRows: (goDecodeCat?.rows ?? []).filter(
      (r) =>
        (r.baseline || !r.highlight) &&
        r.name !== 'JSON (encoding/json/v2)' &&
        r.name !== 'Protobuf (vtprotobuf Safe)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Go 1.28rc1',
      'Samples: 5 × 250 ms, CPU=1',
    ],
    environmentParagraphs: [
      'Go 1.28rc1 (<code>GOEXPERIMENT=jsonv2</code>, <code>-benchtime=250ms -count=5 -cpu=1</code>). Source: <a href="https://github.com/omnibuf/omnibuf-go/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-go/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  es: {
    key: 'es',
    label: 'TypeScript & JS',
    shortLabel: 'TS / JS',
    headingPrefix: 'TypeScript & JS',
    href: '/benchmarks?lang=es',
    ctaLabel: 'See full results',
    competitorsLabel:
      "protobufjs, protobuf-es, google-protobuf, FlatBuffers, Cap'n Proto, Avro, MsgPack, JSON",
    heroSummaryHtml:
      'TypeScript and JavaScript apps encode and decode <strong>around 4x faster</strong> with OmniBuf than with Protobuf-ES, and read individual nested fields <strong>over 9x faster</strong>. Against built-in JSON in Node.js and browsers, OmniBuf runs <strong>around 3x faster</strong> at less than half the byte size, and beats FlatBuffers, Cap&apos;n Proto, and Avro on full encode and decode. Explore the <a href="/es" class="doc-link">TypeScript runtime</a>.',
    categories: esBenchmarkCategories,
    butterflyEncodeRows: esEncodeCat?.rows ?? [],
    butterflyDecodeRows: esDecodeCat?.rows ?? [],
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Node.js v26.5.0 (V8)',
      'Command: pnpm run bench',
    ],
    environmentParagraphs: [
      'Node.js v26.5.0 (<code>pnpm run bench</code>). Source: <a href="https://github.com/omnibuf/omnibuf-es/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-es/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  rs: {
    key: 'rs',
    label: 'Rust',
    shortLabel: 'Rust',
    headingPrefix: 'Rust',
    href: '/benchmarks?lang=rs',
    ctaLabel: 'See full results',
    competitorsLabel: "buffa, prost, FlatBuffers, Cap'n Proto, Avro, rmp-serde, serde_json",
    heroSummaryHtml:
      'OmniBuf&apos;s Rust crate encodes <strong>over 2x faster</strong> than buffa and Cap&apos;n Proto and <strong>over 3x faster</strong> than prost, while decoding <strong>over 5x faster</strong> than buffa, <strong>over 6x faster</strong> than FlatBuffers, and <strong>over 17x faster</strong> than JSON. Zero-copy views borrow nested strings <strong>over 4x faster</strong> than buffa and splice single-field updates <strong>over 3x faster</strong>. Explore the <a href="/rs" class="doc-link">Rust runtime</a>.',
    categories: rsBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(rsEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(rsDecodeCat.rows).filter(
      (r) => r.name !== 'buffa (Zero-Copy View)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: rustc 1.94.0 (--release)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      '<code>rustc 1.94.0</code> (<code>--release</code>). Source: <a href="https://github.com/omnibuf/omnibuf-rs/tree/main/crates/omnibuf-bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">crates/omnibuf-bench/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-rs/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  py: {
    key: 'py',
    label: 'Python',
    shortLabel: 'Python',
    headingPrefix: 'Python',
    href: '/benchmarks?lang=py',
    ctaLabel: 'See full results',
    competitorsLabel: "protobuf-py, upb, msgspec, msgpack, FlatBuffers, Cap'n Proto, Avro, json",
    heroSummaryHtml:
      'Python&apos;s compiled Rust extension outpaces Google&apos;s C Protobuf backend, msgspec, Cap&apos;n Proto, Avro, FlatBuffers, and stdlib JSON across every workload. Full message encoding and decoding finish <strong>over 2x faster</strong> than Google Protobuf, and lazy views read nested fields <strong>over 2x faster</strong>. Explore the <a href="/py" class="doc-link">Python runtime</a>.',
    categories: pyBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(pyEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(pyDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Python 3.14.5 + rustc 1.94.0',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'CPython 3.14.5 with compiled native codecs (Rust/C). Source: <a href="https://github.com/omnibuf/omnibuf-py/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-py/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  cpp: {
    key: 'cpp',
    label: 'C++',
    shortLabel: 'C++',
    headingPrefix: 'C++',
    href: '/benchmarks?lang=cpp',
    ctaLabel: 'See full results',
    competitorsLabel: "libprotobuf, FlatBuffers, Cap'n Proto, Avro, msgpack-cxx, JSON",
    heroSummaryHtml:
      'The header-only C++20 library encodes <strong>over 3x faster</strong> and decodes <strong>4x faster</strong> than official <code>libprotobuf</code>, while encoding <strong>over 2x faster</strong> than Cap&apos;n Proto and <strong>nearly 5x faster</strong> than FlatBuffers. Zero-copy views read nested string slices <strong>over 8x faster</strong> than <code>libprotobuf</code> and splice growing embedded messages <strong>over 5x faster</strong>. Explore the <a href="/cpp" class="doc-link">C++ runtime</a>.',
    categories: cppBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(cppEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(cppDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (-O3, C++20)',
      "Peers: libprotobuf 36.2, FlatBuffers, Cap'n Proto, Avro, msgpack-cxx, JSON",
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Apple Clang 21.0.0 (<code>-O3 -DNDEBUG -std=c++20</code>) vs <code>libprotobuf</code> 36.2, FlatBuffers, Cap\'n Proto, Avro, <code>msgpack-cxx</code>, and JSON. Source: <a href="https://github.com/omnibuf/omnibuf-cpp/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-cpp/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  java: {
    key: 'java',
    label: 'Java',
    shortLabel: 'Java',
    headingPrefix: 'Java',
    href: '/benchmarks?lang=java',
    ctaLabel: 'See full results',
    competitorsLabel:
      "protobuf-java, FlatBuffers, Cap'n Proto, Avro, Jackson JSON, Jackson MsgPack",
    heroSummaryHtml:
      'Java services decode <strong>over 3x faster</strong> with OmniBuf than with <code>protobuf-java</code>, Avro, or Cap&apos;n Proto and <strong>2x faster</strong> than FlatBuffers, while running <strong>nearly 8x faster</strong> than Jackson JSON. Generated views read nested fields <strong>nearly 10x faster</strong> than Protobuf and splice single-field updates <strong>over 4x faster</strong>. Explore the <a href="/java" class="doc-link">Java runtime</a>.',
    categories: javaBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(javaEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(javaDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: OpenJDK 25.0.5 (Temurin C2)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'OpenJDK 25.0.5 (Temurin C2) vs <code>protobuf-java 4.37.1</code>, FlatBuffers, Cap\'n Proto, Avro, and Jackson. Source: <a href="https://github.com/omnibuf/omnibuf-java/tree/main/src/test/java/com/omnibuf/bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/test/java/com/omnibuf/bench/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-java/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  kt: {
    key: 'kt',
    label: 'Kotlin',
    shortLabel: 'Kotlin',
    headingPrefix: 'Kotlin',
    href: '/benchmarks?lang=kt',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobuf-kotlin, kotlinx.serialization.protobuf, kotlinx.serialization.json',
    heroSummaryHtml:
      'On Kotlin, generated OmniBuf codecs beat <code>protobuf-kotlin</code> on both full encode and full decode while encoding <strong>over 5x faster</strong> than <code>kotlinx.serialization.protobuf</code> and <strong>over 7x faster</strong> than <code>kotlinx.serialization.json</code>. Lazy views read nested fields <strong>nearly 8x faster</strong> than Protobuf and splice single-field updates <strong>over 4x faster</strong>. Explore the <a href="/kt" class="doc-link">Kotlin runtime</a>.',
    categories: ktBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(ktEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(ktDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Kotlin 2.2.10 / OpenJDK 21.0.13 (Temurin C2)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Kotlin 2.2.10 on OpenJDK 21.0.13 vs <code>protobuf-kotlin 4.36.2</code>, <code>kotlinx.serialization.protobuf</code>, and <code>kotlinx.serialization.json</code>. Source: <a href="https://github.com/omnibuf/omnibuf-kt/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-kt/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  cs: {
    key: 'cs',
    label: 'C# / .NET',
    shortLabel: 'C#',
    headingPrefix: 'C# & .NET',
    href: '/benchmarks?lang=cs',
    ctaLabel: 'See full results',
    competitorsLabel:
      "Google.Protobuf, MessagePack-CSharp, FlatBuffers, Cap'n Proto, Avro, System.Text.Json",
    heroSummaryHtml:
      'On .NET, OmniBuf encodes <strong>over 3x faster</strong> and decodes <strong>over 2x faster</strong> than Google Protobuf and FlatBuffers, and decodes <strong>over 8x faster</strong> than System.Text.Json. Span-based views read nested fields <strong>over 6x faster</strong> than Protobuf and splice single-field updates <strong>over 4x faster</strong>. Explore the <a href="/cs" class="doc-link">C# runtime</a>.',
    categories: csBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(csEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(csDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: .NET 8.0.29 (RyuJIT Tier-1 PGO)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      '.NET 8.0.29 (Release, Dynamic PGO). Source: <a href="https://github.com/omnibuf/omnibuf-cs/tree/main/src/OmniBuf.Benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/OmniBuf.Benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-cs/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  swift: {
    key: 'swift',
    label: 'Swift',
    shortLabel: 'Swift',
    headingPrefix: 'Swift',
    href: '/benchmarks?lang=swift',
    ctaLabel: 'See full results',
    competitorsLabel: 'SwiftProtobuf, Foundation JSON',
    heroSummaryHtml:
      'On Swift 6, OmniBuf encodes <strong>nearly 4x faster</strong> and decodes <strong>over 2x faster</strong> than SwiftProtobuf. Lazy views read nested strings <strong>around 15x faster</strong> than SwiftProtobuf and splice single-field updates <strong>about 7x faster</strong>. Explore the <a href="/swift" class="doc-link">Swift runtime</a>.',
    categories: swiftBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(swiftEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(swiftDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Swift 6.3.2 (-c release)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Swift 6.3.2 (<code>-c release</code>). Source: <a href="https://github.com/omnibuf/omnibuf-swift/tree/main/Sources/OmniBufBench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">Sources/OmniBufBench/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-swift/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  dart: {
    key: 'dart',
    label: 'Dart',
    shortLabel: 'Dart',
    headingPrefix: 'Dart',
    href: '/benchmarks?lang=dart',
    ctaLabel: 'See full results',
    competitorsLabel: 'package:protobuf, dart:convert (JSON)',
    heroSummaryHtml:
      'Compiled Dart 3 AOT binaries encode <strong>over 5x faster</strong> and decode <strong>nearly 3x faster</strong> with OmniBuf than with <code>package:protobuf</code>. Lazy views read nested fields <strong>over 7x faster</strong> and splice single-field mutations <strong>over 4x faster</strong>. Explore the <a href="/dart" class="doc-link">Dart runtime</a>.',
    categories: dartBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(dartEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(dartDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Dart 3.14.1 (AOT native)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Dart 3.14.1 (AOT native). Source: <a href="https://github.com/omnibuf/omnibuf-dart/tree/main/benchmark" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmark/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-dart/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  php: {
    key: 'php',
    label: 'PHP',
    shortLabel: 'PHP',
    headingPrefix: 'PHP',
    href: '/benchmarks?lang=php',
    ctaLabel: 'See full results',
    competitorsLabel: 'google/protobuf (C ext & pure PHP), JSON (C stdlib)',
    heroSummaryHtml:
      'With the optional pure-Rust <code>ext-omnibuf</code> extension loaded, PHP encodes <strong>over 3x faster</strong> than PECL <code>ext-protobuf</code> (C) and <strong>over 11x faster</strong> than C stdlib JSON, decodes <strong>over 2x faster</strong> than <code>ext-protobuf</code>, and reads nested fields <strong>nearly 9x faster</strong> than JSON. Without any extension installed, pure-PHP OmniBuf encodes <strong>over 19x faster</strong> than pure-PHP Protobuf. Explore the <a href="/php" class="doc-link">PHP runtime</a>.',
    categories: phpBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(phpEncodeCat.rows).filter(
      (r) => r.name !== 'google/protobuf (pure PHP)',
    ),
    butterflyDecodeRows: primaryAndCompetitors(phpDecodeCat.rows).filter(
      (r) => r.name !== 'google/protobuf (pure PHP)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: PHP 8.6.0 (ext-omnibuf Rust, ext-protobuf 5.36.2 C, pure PHP)',
      'Command: PROTOBUF_EXT=protobuf.so php -d extension=ext/modules/omnibuf.so benchmarks/bench.php',
    ],
    environmentParagraphs: [
      'PHP 8.6.0 with <code>ext-omnibuf</code> (Rust), PECL <code>ext-protobuf</code> 5.36.2 (C), and pure-PHP builds. Source: <a href="https://github.com/omnibuf/omnibuf-php/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-php/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  elixir: {
    key: 'elixir',
    label: 'Elixir',
    shortLabel: 'Elixir',
    headingPrefix: 'Elixir',
    href: '/benchmarks?lang=elixir',
    ctaLabel: 'See full results',
    competitorsLabel: 'elixir-protobuf, OTP :json (stdlib), Jason (JSON)',
    heroSummaryHtml:
      'On the BEAM, OmniBuf with its optional Rust NIF encodes <strong>over 6x faster</strong> than <code>elixir-protobuf</code> and <strong>over 3x faster</strong> than OTP 27 <code>:json</code>. Lazy views read nested strings <strong>over 10x faster</strong> and splice single-field updates <strong>over 9x faster</strong>. Explore the <a href="/elixir" class="doc-link">Elixir runtime</a>.',
    categories: elixirBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(elixirEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(elixirDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Elixir 1.18.6 / Erlang OTP 27 (+ Rust NIF)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Elixir 1.18.6 on Erlang/OTP 27 (+ Rustler NIF). Source: <a href="https://github.com/omnibuf/omnibuf-elixir/tree/main/bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">bench/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-elixir/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  nano: {
    key: 'nano',
    label: 'C (Nano)',
    shortLabel: 'C99',
    headingPrefix: 'C99 Nano',
    href: '/benchmarks?lang=nano',
    ctaLabel: 'See full results',
    competitorsLabel: 'nanopb 0.4.9.1 (C99)',
    heroSummaryHtml:
      'Built for microcontrollers with zero dynamic allocation, OmniBuf Nano encodes <strong>over 6x faster</strong> and decodes <strong>over 6x faster</strong> than <code>nanopb</code> with 0 bytes of static RAM (<code>.data</code>/<code>.bss</code>). Explore <a href="/nano" class="doc-link">C (Nano)</a>.',
    categories: nanoBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(nanoEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(nanoDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang (-O3 -DNDEBUG -std=c99)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Apple Clang (<code>-O3 -DNDEBUG -std=c99</code>) vs <code>nanopb 0.4.9.1</code> (976 B static struct; 12,461 B <code>__TEXT</code> at <code>-Os</code>, 0 B <code>.data</code>/<code>.bss</code>). Source: <a href="https://github.com/omnibuf/omnibuf-nano/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-nano/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  rb: {
    key: 'rb',
    label: 'Ruby',
    shortLabel: 'Ruby',
    headingPrefix: 'Ruby',
    href: '/benchmarks?lang=rb',
    ctaLabel: 'See full results',
    competitorsLabel: 'google-protobuf (C ext), JSON (stdlib)',
    heroSummaryHtml:
      'The prebuilt Rust native extension encodes <strong>over 2x faster</strong> and decodes <strong>over 4x faster</strong> than <code>google-protobuf</code> (C ext), while beating stdlib JSON across every workload. Opaque views read nested fields <strong>over 5x faster</strong> than Protobuf and splice updates <strong>over 4x faster</strong>. Explore the <a href="/rb" class="doc-link">Ruby runtime</a>.',
    categories: rbBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(rbEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(rbDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Ruby 3.4.13 (+ Rust native ext)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Ruby 3.4.13 (+ Rust native ext) vs <code>google-protobuf</code> (C ext) and JSON. Source: <a href="https://github.com/omnibuf/omnibuf-rb/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-rb/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  zig: {
    key: 'zig',
    label: 'Zig',
    shortLabel: 'Zig',
    headingPrefix: 'Zig',
    href: '/benchmarks?lang=zig',
    ctaLabel: 'See full results',
    competitorsLabel: 'zig-protobuf v7.0.0, JSON (std.json)',
    heroSummaryHtml:
      'In Zig ReleaseFast, comptime OmniBuf codecs encode <strong>over 4x faster</strong> and decode <strong>nearly 6x faster</strong> than <code>zig-protobuf</code>, while decoding <strong>over 36x faster</strong> than <code>std.json</code>. Zero-copy views read nested strings <strong>over 9x faster</strong> and splice updates <strong>over 9x faster</strong>. Explore the <a href="/zig" class="doc-link">Zig runtime</a>.',
    categories: zigBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(zigEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(zigDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Zig 0.17.1 (ReleaseFast)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Zig 0.17.1 (<code>ReleaseFast</code>) vs <code>zig-protobuf</code> v7.0.0 and <code>std.json</code>. Source: <a href="https://github.com/omnibuf/omnibuf-zig/blob/main/benchmarks/src/bench_main.zig" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/src/bench_main.zig</a> &middot; <a href="https://github.com/omnibuf/omnibuf-zig/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  blood: {
    key: 'blood',
    label: 'Blood',
    shortLabel: 'Blood',
    headingPrefix: 'Blood',
    href: '/benchmarks?lang=blood',
    ctaLabel: 'See full results',
    competitorsLabel: 'pkg/proto, std.json',
    heroSummaryHtml:
      'Pure safe Blood (<code>caps: []</code>, zero <code>std.Unsafe</code>) encodes <strong>over 2x faster</strong> and decodes <strong>over 4x faster</strong> than official <code>pkg/proto</code>, while decoding <strong>nearly 14x faster</strong> than <code>std.json</code>. Zero-decode Opaque views read nested strings <strong>over 5x faster</strong> and splice updates <strong>nearly 10x faster</strong>. Explore the <a href="/blood" class="doc-link">Blood runtime</a>.',
    categories: bloodBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(bloodEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(bloodDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Blood 0.0.28 (--opt 3)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Blood 0.0.28 (<code>--opt 3</code>, <code>caps: []</code>) vs <code>pkg/proto</code> and <code>std.json</code>. Source: <a href="https://github.com/omnibuf/omnibuf-blood/blob/main/benchmarks/main.blood" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/main.blood</a> &middot; <a href="https://github.com/omnibuf/omnibuf-blood/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  unity: {
    key: 'unity',
    label: 'Unity',
    shortLabel: 'Unity',
    headingPrefix: 'Unity',
    href: '/benchmarks?lang=unity',
    ctaLabel: 'See full results',
    competitorsLabel: 'MessagePack-CSharp, Google.Protobuf, System.Text.Json',
    heroSummaryHtml:
      'The IL2CPP-safe Roslyn source generator for Unity encodes <strong>over 3x faster</strong> and decodes <strong>over 2x faster</strong> than <code>Google.Protobuf</code>, while beating MessagePack-CSharp across all six workloads. Opaque views read nested fields <strong>over 10x faster</strong> than Protobuf and splice updates <strong>over 6x faster</strong>. Explore the <a href="/unity" class="doc-link">Unity runtime</a>.',
    categories: unityBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(unityEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(unityDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: .NET 8.0.29 (netstandard2.1 core + Roslyn SG)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      '.NET 8.0.29 (<code>netstandard2.1</code> core + Roslyn source generator). Source: <a href="https://github.com/omnibuf/omnibuf-unity/tree/main/src/OmniBuf.Unity.Benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/OmniBuf.Unity.Benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-unity/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  godot: {
    key: 'godot',
    label: 'Godot',
    shortLabel: 'Godot',
    headingPrefix: 'Godot 4',
    href: '/benchmarks?lang=godot',
    ctaLabel: 'See full results',
    competitorsLabel: 'Godot var_to_bytes, Godot JSON, godobuf 0.7.0',
    heroSummaryHtml:
      'In Godot 4, the C++20 SIMD GDExtension encodes <strong>nearly 4x faster</strong> and decodes <strong>nearly 2x faster</strong> than <code>var_to_bytes</code> at under a third of the wire size, and decodes <strong>over 65x faster</strong> than <code>godobuf</code> and <strong>around 5x faster</strong> than Godot JSON. Native Opaque views read nested fields and splice updates <strong>around 26x faster</strong> than <code>var_to_bytes</code>. Explore the <a href="/godot" class="doc-link">Godot 4 runtime</a>.',
    categories: godotBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(godotEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(godotDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Godot 4.7.2 (GDExtension C++20 SIMD + GDScript)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Godot 4.7.2 headless (C++20 SIMD GDExtension + GDScript) vs <code>var_to_bytes</code>, JSON, and <code>godobuf</code> 0.7.0. Source: <a href="https://github.com/omnibuf/omnibuf-godot/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-godot/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  luau: {
    key: 'luau',
    label: 'Luau / Lua',
    shortLabel: 'Luau',
    headingPrefix: 'Luau & Lua',
    href: '/benchmarks?lang=luau',
    ctaLabel: 'See full results',
    competitorsLabel: 'protoc-gen-luau v2.1.0, JSON (Luau)',
    heroSummaryHtml:
      'Under Luau native codegen, OmniBuf buffer codecs encode <strong>over 9x faster</strong> and decode <strong>over 10x faster</strong> than <code>protoc-gen-luau</code>, while decoding <strong>over 15x faster</strong> than JSON. Lazy Opaque views read nested fields <strong>nearly 30x faster</strong> and splice updates <strong>over 33x faster</strong>. Explore the <a href="/luau" class="doc-link">Luau / Lua runtime</a>.',
    categories: luauBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(luauEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(luauDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Luau 0.751 (--!native codegen)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Luau 0.751 (<code>--!native</code>) vs <code>protoc-gen-luau</code> v2.1.0 and JSON. Source: <a href="https://github.com/omnibuf/omnibuf-luau/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-luau/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  gamemaker: {
    key: 'gamemaker',
    label: 'GameMaker',
    shortLabel: 'GameMaker',
    headingPrefix: 'GameMaker',
    href: '/benchmarks?lang=gamemaker',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobuf-c 1.5.2, JSON',
    heroSummaryHtml:
      'GameMaker&apos;s ISO C99 native extension encodes <strong>nearly 4x faster</strong> and decodes <strong>over 6x faster</strong> than <code>protobuf-c</code>, while decoding <strong>nearly 10x faster</strong> than JSON. Opaque header hopping reads nested strings <strong>over 10x faster</strong> than <code>protobuf-c</code> and splices updates <strong>over 13x faster</strong>. Explore the <a href="/gamemaker" class="doc-link">GameMaker runtime</a>.',
    categories: gamemakerBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(gamemakerEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(gamemakerDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (ISO C99 Native Extension)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Apple Clang 21.0.0 (<code>-O3 -std=c99</code>) vs <code>protobuf-c</code> 1.5.2 and JSON. Source: <a href="https://github.com/omnibuf/omnibuf-gamemaker/tree/main/native/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">native/benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-gamemaker/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  unreal: {
    key: 'unreal',
    label: 'Unreal Engine',
    shortLabel: 'Unreal',
    headingPrefix: 'Unreal Engine 5',
    href: '/benchmarks?lang=unreal',
    ctaLabel: 'See full results',
    competitorsLabel: 'libprotobuf 36.2, JSON',
    heroSummaryHtml:
      'In Unreal Engine 5, OmniBuf C++20 struct adapters encode <strong>nearly 3x faster</strong> and decode <strong>over 2x faster</strong> than official <code>libprotobuf</code>, while decoding <strong>nearly 4x faster</strong> than JSON. Opaque SaveGame views read nested strings <strong>nearly 20x faster</strong> and splice updates <strong>nearly 5x faster</strong>. Explore the <a href="/unreal" class="doc-link">Unreal Engine runtime</a>.',
    categories: unrealBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(unrealEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(unrealDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (UE5 C++20, libprotobuf 36.2)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Apple Clang 21.0.0 (<code>-O3 -std=c++20</code>) vs <code>libprotobuf</code> 36.2 and JSON. Source: <a href="https://github.com/omnibuf/omnibuf-unreal/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> &middot; <a href="https://github.com/omnibuf/omnibuf-unreal/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
};

export const languageBenchmarkList: LanguageBenchmarkSuite[] = [
  languageBenchmarks.go,
  languageBenchmarks.es,
  languageBenchmarks.rs,
  languageBenchmarks.py,
  languageBenchmarks.cpp,
  languageBenchmarks.nano,
  languageBenchmarks.java,
  languageBenchmarks.kt,
  languageBenchmarks.cs,
  languageBenchmarks.swift,
  languageBenchmarks.dart,
  languageBenchmarks.php,
  languageBenchmarks.elixir,
  languageBenchmarks.rb,
  languageBenchmarks.zig,
  languageBenchmarks.blood,
  languageBenchmarks.unity,
  languageBenchmarks.godot,
  languageBenchmarks.luau,
  languageBenchmarks.gamemaker,
  languageBenchmarks.unreal,
];
